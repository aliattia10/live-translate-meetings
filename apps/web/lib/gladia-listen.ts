import { apiPath } from "@/lib/api-path";

type GladiaHandlers = {
  onLine: (line: { original: string; translated: string; speak: boolean }) => void;
  onStatus: (message: string) => void;
  onError: (message: string) => void;
};

type GladiaMessage = {
  type?: string;
  data?: {
    text?: string;
    source_text?: string;
    copy?: boolean;
    audio?: string;
    sample_rate?: number;
    target_language?: string;
  };
};

const TARGET_RATE = 16000;

function resample(input: Float32Array, fromRate: number, toRate: number) {
  if (fromRate === toRate) return input;
  const ratio = fromRate / toRate;
  const length = Math.max(1, Math.round(input.length / ratio));
  const output = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    const position = i * ratio;
    const left = Math.floor(position);
    const right = Math.min(left + 1, input.length - 1);
    const mix = position - left;
    output[i] = input[left] * (1 - mix) + input[right] * mix;
  }
  return output;
}

function toPcm16(samples: Float32Array) {
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    pcm[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }
  return pcm;
}

function decodePcm(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  const pcm = new Int16Array(bytes.buffer);
  const samples = new Float32Array(pcm.length);
  for (let i = 0; i < pcm.length; i += 1) samples[i] = pcm[i] / 0x8000;
  return samples;
}

export async function gladiaAvailable() {
  const response = await fetch(apiPath("/api/listen/engine"));
  if (!response.ok) return false;
  const body = (await response.json()) as { gladia?: boolean };
  return Boolean(body.gladia);
}

export async function startGladiaListen(
  stream: MediaStream,
  speakLang: string,
  hearLang: string,
  handlers: GladiaHandlers,
) {
  const response = await fetch(apiPath("/api/listen/gladia"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ speakLang, hearLang }),
  });
  const body = (await response.json()) as { url?: string; fallback?: boolean };
  if (!response.ok || !body.url || body.fallback) {
    throw new Error("fallback");
  }

  const socket = new WebSocket(body.url);
  socket.binaryType = "arraybuffer";
  const context = new AudioContext();
  const source = context.createMediaStreamSource(stream);
  const processor = context.createScriptProcessor(4096, 1, 1);
  const silence = context.createGain();
  silence.gain.value = 0;
  let pending = new Float32Array(0);
  let playing = false;
  const queue: Array<{ samples: Float32Array; sampleRate: number }> = [];
  let closed = false;

  function playNext() {
    if (playing || queue.length === 0 || closed) return;
    const next = queue.shift();
    if (!next) return;
    playing = true;
    const buffer = context.createBuffer(1, next.samples.length, next.sampleRate);
    const channel = new Float32Array(next.samples.length);
    channel.set(next.samples);
    buffer.copyToChannel(channel, 0);
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(context.destination);
    node.onended = () => {
      playing = false;
      playNext();
    };
    node.start();
  }

  await new Promise<void>((resolve, reject) => {
    socket.onopen = () => resolve();
    socket.onerror = () => reject(new Error("fallback"));
  });

  socket.onmessage = (event) => {
    if (typeof event.data !== "string") return;
    const message = JSON.parse(event.data) as GladiaMessage;
    if (message.type === "translation_chunk" && message.data?.text) {
      handlers.onLine({
        original: message.data.source_text ?? "",
        translated: message.data.text,
        speak: false,
      });
    }
    if (message.type === "translation_audio" && message.data?.audio) {
      queue.push({
        samples: decodePcm(message.data.audio),
        sampleRate: message.data.sample_rate ?? 24000,
      });
      playNext();
    }
  };
  socket.onclose = () => {
    if (!closed) handlers.onError("The spoken translation stopped. Share the meeting again.");
  };

  processor.onaudioprocess = (event) => {
    if (socket.readyState !== WebSocket.OPEN) return;
    const input = event.inputBuffer.getChannelData(0);
    const converted = resample(input, context.sampleRate, TARGET_RATE);
    const merged = new Float32Array(pending.length + converted.length);
    merged.set(pending);
    merged.set(converted, pending.length);
    const frame = 1600;
    let offset = 0;
    while (offset + frame <= merged.length) {
      socket.send(toPcm16(merged.subarray(offset, offset + frame)));
      offset += frame;
    }
    pending = merged.subarray(offset);
  };

  source.connect(processor);
  processor.connect(silence);
  silence.connect(context.destination);
  handlers.onStatus("Listening on your language channel. The translation is spoken here.");

  return () => {
    closed = true;
    processor.disconnect();
    source.disconnect();
    silence.disconnect();
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "stop_recording" }));
      socket.close();
    }
    void context.close();
  };
}
