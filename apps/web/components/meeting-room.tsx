"use client";

import { useMemo, useState } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
  useParticipants,
  useRoomContext,
} from "@livekit/components-react";
import { languageLabel, languages } from "@live-translate/brand";
import type { JoinChoices } from "@/components/room-lobby";
import "@livekit/components-styles";

type CaptionLine = {
  id: string;
  speaker: string;
  original: string;
  translated: string;
};

export function MeetingRoom({
  token,
  serverUrl,
  title,
  choices,
}: {
  token: string;
  serverUrl: string;
  title: string;
  choices: JoinChoices;
}) {
  return (
    <LiveKitRoom
      token={token}
      serverUrl={serverUrl}
      connect
      audio
      video={false}
      className="min-h-screen bg-canvas"
    >
      <RoomAudioRenderer />
      <MeetingShell title={title} choices={choices} />
    </LiveKitRoom>
  );
}

function MeetingShell({ title, choices }: { title: string; choices: JoinChoices }) {
  const room = useRoomContext();
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const [muted, setMuted] = useState(false);
  const [hearLang, setHearLang] = useState(choices.hearLang);
  const [showOriginal, setShowOriginal] = useState(true);
  const captions = useMemo<CaptionLine[]>(() => [], []);

  async function toggleMute() {
    const next = !muted;
    await localParticipant.setMicrophoneEnabled(!next);
    setMuted(next);
  }

  async function changeHearLang(next: string) {
    setHearLang(next);
    await localParticipant.setAttributes({
      speakLang: choices.speakLang,
      hearLang: next,
    });
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
      <aside>
        <p className="text-sm text-muted">In this room</p>
        <h1 className="mt-1 font-serif text-2xl">{title}</h1>
        <ul className="mt-6 space-y-3">
          {participants.map((participant) => (
            <li key={participant.identity}>
              <p>{participant.name || participant.identity}</p>
              <p className="text-sm text-muted">
                {languageLabel(participant.attributes.speakLang ?? choices.speakLang)} →{" "}
                {languageLabel(participant.attributes.hearLang ?? hearLang)}
              </p>
            </li>
          ))}
        </ul>
      </aside>

      <section className="flex min-h-[70vh] flex-col">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleMute}
            className="min-h-11 rounded-[8px] border border-line px-4"
          >
            {muted ? "Unmute" : "Mute"}
          </button>
          <label className="flex items-center gap-2 text-sm">
            Read in
            <select
              value={hearLang}
              onChange={(event) => void changeHearLang(event.target.value)}
              className="min-h-11 rounded-[8px] border border-line bg-surface px-3"
            >
              {languages
                .filter((language) => language.code !== "auto")
                .map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.label}
                  </option>
                ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showOriginal}
              onChange={(event) => setShowOriginal(event.target.checked)}
            />
            Show original text
          </label>
          <button
            type="button"
            onClick={() => room.disconnect()}
            className="ml-auto min-h-11 rounded-[8px] border border-line px-4"
          >
            Leave
          </button>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto rounded-[12px] bg-caption p-5 text-caption-ink">
          <p className="text-sm text-[#cfc6b8]">Captions</p>
          {captions.length === 0 ? (
            <p className="mt-6 text-lg">
              Waiting for speech. Translated lines will appear here with the speaker name.
            </p>
          ) : (
            <ol className="mt-4 space-y-4">
              {captions.map((line) => (
                <li key={line.id}>
                  <p className="text-sm text-[#cfc6b8]">{line.speaker}</p>
                  <p className="text-xl">{line.translated}</p>
                  {showOriginal ? (
                    <p className="mt-1 text-sm text-[#cfc6b8]">{line.original}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}
