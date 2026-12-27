import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CreateRoomForm } from "@/components/create-room-form";
import { SignOutButton } from "@/components/sign-out-button";
import { hasSupabaseEnv } from "@/lib/env";
import { formatDateTime, formatMinutes } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  if (process.env.GITHUB_PAGES === "1" || !hasSupabaseEnv()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    redirect("/login");
  }

  const [{ data: rooms }, { data: usage }, { data: transcripts }] = await Promise.all([
    supabase
      .from("rooms")
      .select("id, slug, title, status, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("usage_minutes").select("minutes"),
    supabase
      .from("transcript_segments")
      .select("id, room_id, speaker_name, original_text, started_at")
      .order("started_at", { ascending: false })
      .limit(8),
  ]);

  const usedMinutes = (usage ?? []).reduce(
    (sum, row) => sum + Number(row.minutes ?? 0),
    0,
  );

  return (
    <>
      <SiteHeader signedIn />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl">Host dashboard</h1>
            <p className="mt-2 text-muted">Create a room, share the link, and review usage.</p>
          </div>
          <SignOutButton />
        </div>

        <section className="mt-10">
          <h2 className="text-xl">New room</h2>
          <div className="mt-4 max-w-md">
            <CreateRoomForm />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl">Rooms</h2>
          {(rooms ?? []).length === 0 ? (
            <p className="mt-3 text-muted">No rooms yet. Create one to get a join link.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {(rooms ?? []).map((room) => (
                <li key={room.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p>{room.title}</p>
                    <p className="text-sm text-muted">
                      {room.status} · {formatDateTime(room.created_at)}
                    </p>
                  </div>
                  <Link href={`/room/${room.slug}`} className="text-sm underline">
                    Open /room/{room.slug}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-xl">Minute usage</h2>
          <p className="mt-3 font-serif text-4xl">{formatMinutes(usedMinutes)}</p>
          <p className="mt-1 text-sm text-muted">Recorded participant-minutes for this account.</p>
        </section>

        <section className="mt-12">
          <h2 className="text-xl">Recent transcript lines</h2>
          {(transcripts ?? []).length === 0 ? (
            <p className="mt-3 text-muted">
              Transcripts appear here after a meeting saves finalized speech.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {(transcripts ?? []).map((line) => (
                <li key={line.id}>
                  <p className="text-sm text-muted">
                    {line.speaker_name} · {formatDateTime(line.started_at)}
                  </p>
                  <p>{line.original_text}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
