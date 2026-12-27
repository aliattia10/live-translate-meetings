"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function sendMagicLink(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setPending(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    setMessage("Check your email for the sign-in link.");
  }

  async function signInWithGoogle() {
    setPending(true);
    setError("");
    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (oauthError) {
      setPending(false);
      setError(oauthError.message);
    }
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={pending}
        className="min-h-11 w-full rounded-[8px] border border-line bg-surface px-4"
      >
        Continue with Google
      </button>
      <form onSubmit={sendMagicLink} className="space-y-3">
        <label htmlFor="email" className="block text-sm text-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-h-11 w-full rounded-[8px] border border-line bg-surface px-3"
          autoComplete="email"
        />
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 w-full rounded-[8px] bg-accent px-4 text-accent-ink disabled:opacity-60"
        >
          Email me a magic link
        </button>
      </form>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
