"use client";

import { useEffect, useState } from "react";
import { languages } from "@live-translate/brand";
import { apiPath } from "@/lib/api-path";

type Line = {
  id: string;
  speaker: string;
  original: string;
  translated: string;
};

const hearOptions = languages.filter((language) => language.code !== "auto");

export function BotCaptions({ id }: { id: string }) {
  const [hearLang, setHearLang] = useState("es");
  const [showOriginal, setShowOriginal] = useState(true);
  const [status, setStatus] = useState("Waiting for the bot");
  const [botName, setBotName] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const response = await fetch(apiPath(`/api/bots/${id}?lang=${hearLang}`));
      const payload = (await response.json()) as {
        botName?: string;
        status?: string;
        lines?: Line[];
        error?: string;
      };
      if (cancelled) return;
      if (!response.ok) {
        setError(payload.error ?? "Could not load captions.");
        setStatus("");
        setBotName("");
        return;
      }
      setError("");
      setBotName(payload.botName ?? "");
      setStatus(payload.status ?? "");
      setLines(payload.lines ?? []);
    }
    void load();
    const timer = setInterval(() => void load(), 2000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id, hearLang]);

  return (
    <div>
      {botName || status ? (
        <p className="text-sm text-muted">
          {botName} · {status}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          Read in
          <select
            value={hearLang}
            onChange={(event) => setHearLang(event.target.value)}
            className="min-h-11 rounded-[8px] border border-line bg-surface px-3"
          >
            {hearOptions.map((language) => (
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
      </div>
      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      {error ? null : (
      <section className="mt-6 min-h-[50vh] rounded-[12px] bg-caption p-5 text-caption-ink">
        {lines.length === 0 ? (
          <p className="text-lg">
            Admit {botName || "the bot"} in the meeting. Captions appear here after someone speaks.
          </p>
        ) : (
          <ol className="space-y-4">
            {lines.map((line) => (
              <li key={line.id}>
                <p className="text-sm text-[#cfc6b8]">{line.speaker}</p>
                <p className="text-xl">{line.translated || line.original}</p>
                {showOriginal && line.translated ? (
                  <p className="mt-1 text-sm text-[#cfc6b8]">{line.original}</p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
      )}
    </div>
  );
}
