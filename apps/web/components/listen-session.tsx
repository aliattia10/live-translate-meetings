"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { languages } from "@live-translate/brand";
import { gladiaAvailable, startGladiaListen } from "@/lib/gladia-listen";
import {
  prepareLocalTranslator,
  speakTranslation,
  stopSpeaking,
  translateClip,
} from "@/lib/local-translate";

type Line = { id: string; original: string; translated: string };

const speakOptions = languages;
const hearOptions = languages.filter((language) => language.code !== "auto");

function pickMimeType() {
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return types.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

async function recordClip(stream: MediaStream, mimeType: string, ms: number) {
  const recorder = mimeType
    ? new MediaRecorder(stream, { mimeType })
    : new MediaRecorder(stream);
  const parts: BlobPart[] = [];
  const done = new Promise<Blob>((resolve) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) parts.push(event.data);
    };
    recorder.onstop = () => resolve(new Blob(parts, { type: recorder.mimeType || "audio/webm" }));
  });
  recorder.start();
  await new Promise((resolve) => setTimeout(resolve, ms));
  if (recorder.state !== "inactive") recorder.stop();
  return done;
}

export function ListenSession() {
  const [speakLang, setSpeakLang] = useState("auto");
  const [hearLang, setHearLang] = useState("es");
  const [showOriginal, setShowOriginal] = useState(true);
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState(
    "Pick your language channel, then share the meeting tab or screen with audio on. Turn the meeting volume down and listen here.",
  );
  const [error, setError] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const activeRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const stopGladiaRef = useRef<(() => void) | null>(null);
  const langsRef = useRef({ speakLang, hearLang });
  langsRef.current = { speakLang, hearLang };

  useEffect(() => {
    speechSynthesis.getVoices();
    return () => {
      activeRef.current = false;
      stopGladiaRef.current?.();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      stopSpeaking();
    };
  }, []);

  function addLine(original: string, translated: string) {
    setLines((current) => [
      ...current,
      { id: crypto.randomUUID(), original, translated },
    ]);
  }

  async function startLocal(stream: MediaStream) {
    await prepareLocalTranslator(
      langsRef.current.speakLang,
      langsRef.current.hearLang,
      setStatus,
    );
    setStatus("Listening on your language channel. The translation is spoken here a few seconds after each phrase.");
    const mimeType = pickMimeType();
    let nextClip = recordClip(stream, mimeType, 4000);
    while (activeRef.current) {
      const clip = await nextClip;
      if (!activeRef.current) break;
      nextClip = recordClip(stream, mimeType, 4000);
      if (clip.size < 800) continue;
      try {
        const result = await translateClip(
          clip,
          langsRef.current.speakLang,
          langsRef.current.hearLang,
        );
        if (!activeRef.current || !result.translated) continue;
        if (!result.sameLanguage) {
          speakTranslation(result.translated, langsRef.current.hearLang);
        }
        addLine(result.original, result.translated);
      } catch {
        setError("That phrase could not be translated. Listening continues.");
      }
    }
  }

  async function start(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError("This browser cannot share meeting audio. Use Chrome or Edge on a computer.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
        systemAudio: "include",
      } as DisplayMediaStreamOptions);
      if (stream.getAudioTracks().length === 0) {
        stream.getTracks().forEach((track) => track.stop());
        setError("No audio was shared. Choose the meeting tab and turn on Share tab audio, or share the screen with system audio.");
        return;
      }
      streamRef.current = stream;
      activeRef.current = true;
      setListening(true);
      stream.getVideoTracks()[0]?.addEventListener("ended", stop);

      let startedGladia = false;
      let useGladia = false;
      try {
        useGladia = await gladiaAvailable();
      } catch {
        useGladia = false;
      }
      if (useGladia) {
        try {
          stopGladiaRef.current = await startGladiaListen(
            stream,
            langsRef.current.speakLang,
            langsRef.current.hearLang,
            {
              onLine: (line) => addLine(line.original, line.translated),
              onStatus: setStatus,
              onError: setError,
            },
          );
          startedGladia = true;
        } catch {
          setStatus("Gladia could not start this channel. Using the free translator.");
        }
      }
      if (!startedGladia) {
        try {
          await startLocal(stream);
        } catch {
          setError("The free translator could not load. Check the connection and try again.");
          stop();
        }
      }
    } catch {
      setError("Sharing was cancelled. Start again and allow the meeting tab or screen.");
    }
  }

  function stop() {
    activeRef.current = false;
    stopGladiaRef.current?.();
    stopGladiaRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    stopSpeaking();
    setListening(false);
    setStatus("Stopped. Share the meeting again to keep translating.");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <form onSubmit={start} className="space-y-5">
        <div>
          <label htmlFor="listen-speak" className="block text-sm text-muted">
            Meeting language
          </label>
          <select
            id="listen-speak"
            value={speakLang}
            onChange={(event) => setSpeakLang(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-[8px] border border-line bg-surface px-3"
          >
            {speakOptions.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="listen-hear" className="block text-sm text-muted">
            Your language channel
          </label>
          <select
            id="listen-hear"
            value={hearLang}
            onChange={(event) => setHearLang(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-[8px] border border-line bg-surface px-3"
          >
            {hearOptions.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>
          <p className="mt-2 text-sm text-muted">
            Each person picks one channel. Spanish and French can listen to the same call at the same time.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showOriginal}
            onChange={(event) => setShowOriginal(event.target.checked)}
          />
          Show original text
        </label>
        {listening ? (
          <button
            type="button"
            onClick={stop}
            className="min-h-11 w-full rounded-[8px] border border-line px-4"
          >
            Stop listening
          </button>
        ) : (
          <button
            type="submit"
            className="min-h-11 w-full rounded-[8px] bg-accent px-4 text-accent-ink"
          >
            Share meeting audio
          </button>
        )}
        <p className="text-sm text-muted">{status}</p>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
      </form>

      <section className="min-h-[50vh] rounded-[12px] bg-caption p-5 text-caption-ink">
        <p className="text-sm text-[#cfc6b8]">Spoken translation</p>
        {lines.length === 0 ? (
          <p className="mt-6 text-lg">
            After you share the meeting audio, each phrase is spoken here in your language channel.
          </p>
        ) : (
          <ol className="mt-4 space-y-4">
            {lines.map((line) => (
              <li key={line.id}>
                <p className="text-xl">{line.translated}</p>
                {showOriginal ? (
                  <p className="mt-1 text-sm text-[#cfc6b8]">{line.original}</p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
