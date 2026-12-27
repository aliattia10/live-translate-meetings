"use client";

import { FormEvent, useState } from "react";
import { apiPath } from "@/lib/api-path";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    const response = await fetch(apiPath("/api/waitlist"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus("error");
      setMessage(payload.error ?? "Could not save that email.");
      return;
    }
    setStatus("done");
    setMessage("You are on the list. We will write when a cohort seat opens.");
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-3">
      <label htmlFor="waitlist-email" className="text-sm text-muted">
        Waitlist email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="waitlist-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-h-11 flex-1 rounded-[8px] border border-line bg-surface px-3"
          autoComplete="email"
        />
        <button
          type="submit"
          disabled={status === "saving"}
          className="min-h-11 rounded-[8px] bg-accent px-4 text-accent-ink disabled:opacity-60"
        >
          Join waitlist
        </button>
      </div>
      {message ? (
        <p className={status === "error" ? "text-sm text-danger" : "text-sm text-muted"}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
