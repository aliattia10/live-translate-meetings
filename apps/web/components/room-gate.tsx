"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RoomLobby, type JoinChoices } from "@/components/room-lobby";
import { MeetingRoom } from "@/components/meeting-room";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { apiPath } from "@/lib/api-path";

type RoomInfo = {
  slug: string;
  title: string;
  status: string;
};

export function RoomGate({ slug }: { slug: string }) {
  const [room, setRoom] = useState<RoomInfo | null>(null);
  const [error, setError] = useState("");
  const [session, setSession] = useState<{
    token: string;
    url: string;
    choices: JoinChoices;
  } | null>(null);

  useEffect(() => {
    fetch(apiPath(`/api/rooms/${slug}`))
      .then(async (response) => {
        const payload = (await response.json()) as RoomInfo & { error?: string };
        if (!response.ok) {
          throw new Error(payload.error ?? "Room not found.");
        }
        setRoom(payload);
      })
      .catch((err: Error) => setError(err.message));
  }, [slug]);

  async function join(choices: JoinChoices) {
    const response = await fetch(apiPath("/api/livekit/token"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, ...choices }),
    });
    const payload = (await response.json()) as {
      token?: string;
      url?: string;
      error?: string;
    };
    if (!response.ok || !payload.token || !payload.url) {
      throw new Error(payload.error ?? "Could not join the room.");
    }
    setSession({ token: payload.token, url: payload.url, choices });
  }

  if (error) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-lg px-4 py-16">
          <h1 className="font-serif text-3xl">Room unavailable</h1>
          <p className="mt-3 text-muted">{error}</p>
          <Link href="/" className="mt-6 inline-flex min-h-11 items-center underline">
            Back to home
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (!room) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-lg px-4 py-16">
          <p className="text-muted">Loading room…</p>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (session) {
    return (
      <MeetingRoom
        token={session.token}
        serverUrl={session.url}
        title={room.title}
        choices={session.choices}
      />
    );
  }

  return (
    <>
      <SiteHeader />
      <RoomLobby room={room} onJoin={join} />
      <SiteFooter />
    </>
  );
}
