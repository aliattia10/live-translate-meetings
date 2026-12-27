"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { languages } from "@live-translate/brand";

export type JoinChoices = {
  displayName: string;
  speakLang: string;
  hearLang: string;
};

const speakOptions = languages;
const hearOptions = languages.filter((language) => language.code !== "auto");

export function RoomLobby({
  room,
  onJoin,
}: {
  room: { title: string; status: string };
  onJoin: (choices: JoinChoices) => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState("");
  const [speakLang, setSpeakLang] = useState("en");
  const [hearLang, setHearLang] = useState("en");
  const [level, setLevel] = useState(0);
  const [micError, setMicError] = useState("");
  const [joinError, setJoinError] = useState("");
  const [pending, setPending] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let frame = 0;
    let audioContext: AudioContext | null = null;

    async function startMic() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteTimeDomainData(data);
          const peak = data.reduce((max, value) => Math.max(max, Math.abs(value - 128)), 0);
          setLevel(Math.min(100, Math.round((peak / 128) * 140)));
          frame = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setMicError("Microphone access is needed to join. Allow it in the browser and reload.");
      }
    }

    startMic();
    return () => {
      cancelAnimationFrame(frame);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      void audioContext?.close();
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setJoinError("");
    try {
      await onJoin({ displayName, speakLang, hearLang });
    } catch (error) {
      setJoinError(error instanceof Error ? error.message : "Could not join.");
      setPending(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <p className="text-sm text-muted">{room.status === "ended" ? "Ended" : "Join room"}</p>
      <h1 className="mt-2 font-serif text-4xl">{room.title}</h1>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="display-name" className="block text-sm text-muted">
            Display name
          </label>
          <input
            id="display-name"
            required
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-[8px] border border-line bg-surface px-3"
          />
        </div>
        <div>
          <label htmlFor="speak-lang" className="block text-sm text-muted">
            I speak
          </label>
          <select
            id="speak-lang"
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
          <label htmlFor="hear-lang" className="block text-sm text-muted">
            I want to read / hear in
          </label>
          <select
            id="hear-lang"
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
        </div>
        <div>
          <p className="text-sm text-muted">Microphone check</p>
          <div className="mt-2 h-2 overflow-hidden rounded-[8px] bg-line">
            <div className="h-full bg-accent" style={{ width: `${level}%` }} />
          </div>
          {micError ? <p className="mt-2 text-sm text-danger">{micError}</p> : null}
        </div>
        <button
          type="submit"
          disabled={pending || room.status === "ended"}
          className="min-h-11 w-full rounded-[8px] bg-accent px-4 text-accent-ink disabled:opacity-60"
        >
          Join meeting
        </button>
        {joinError ? <p className="text-sm text-danger">{joinError}</p> : null}
      </form>
    </main>
  );
}
