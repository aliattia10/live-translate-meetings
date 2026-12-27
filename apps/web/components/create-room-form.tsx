"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiPath } from "@/lib/api-path";

export function CreateRoomForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch(apiPath("/api/rooms"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const payload = (await response.json()) as { slug?: string; error?: string };
    setPending(false);
    if (!response.ok || !payload.slug) {
      setError(payload.error ?? "Could not create the room.");
      return;
    }
    router.push(`/room/${payload.slug}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label htmlFor="room-title" className="block text-sm text-muted">
        Room title
      </label>
      <input
        id="room-title"
        required
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className="min-h-11 w-full rounded-[8px] border border-line bg-surface px-3"
        placeholder="Tuesday cohort"
      />
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-[8px] bg-accent px-4 text-accent-ink disabled:opacity-60"
      >
        Create room
      </button>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </form>
  );
}
