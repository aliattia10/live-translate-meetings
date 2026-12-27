"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { brand } from "@live-translate/brand";
import { apiPath } from "@/lib/api-path";

export function BotForm() {
  const router = useRouter();
  const [meetingUrl, setMeetingUrl] = useState("");
  const [botName, setBotName] = useState(`${brand.name} translator`);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch(apiPath("/api/bots"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meetingUrl, botName }),
    });
    const payload = (await response.json()) as { id?: string; error?: string };
    setPending(false);
    if (!response.ok || !payload.id) {
      setError(payload.error ?? "Could not send the bot.");
      return;
    }
    router.push(`/bot/${payload.id}`);
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-5">
      <div>
        <label htmlFor="meeting-url" className="block text-sm text-muted">
          Meeting link
        </label>
        <input
          id="meeting-url"
          required
          value={meetingUrl}
          onChange={(event) => setMeetingUrl(event.target.value)}
          placeholder="https://meet.google.com/abc-defg-hij"
          className="mt-1 min-h-11 w-full rounded-[8px] border border-line bg-surface px-3"
        />
      </div>
      <div>
        <label htmlFor="bot-name" className="block text-sm text-muted">
          Name shown in the meeting
        </label>
        <input
          id="bot-name"
          required
          value={botName}
          onChange={(event) => setBotName(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-[8px] border border-line bg-surface px-3"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-[8px] bg-accent px-4 text-accent-ink disabled:opacity-60"
      >
        Send the bot
      </button>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </form>
  );
}
