import { AccessToken } from "livekit-server-sdk";
import { NextResponse } from "next/server";
import { hasLiveKitEnv, hasSupabaseEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type TokenBody = {
  slug?: string;
  displayName?: string;
  speakLang?: string;
  hearLang?: string;
};

export async function POST(request: Request) {
  if (!hasSupabaseEnv() || !hasLiveKitEnv() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "LiveKit or Supabase is not configured." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as TokenBody;
  const slug = body.slug?.trim();
  const displayName = body.displayName?.trim();
  const speakLang = body.speakLang?.trim();
  const hearLang = body.hearLang?.trim();

  if (!slug || !displayName || !speakLang || !hearLang) {
    return NextResponse.json({ error: "Missing join details." }, { status: 400 });
  }

  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: room } = await admin
    .from("rooms")
    .select("id, slug, title, status")
    .eq("slug", slug)
    .maybeSingle();
  if (!room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }
  if (room.status === "ended") {
    return NextResponse.json({ error: "This room has ended." }, { status: 410 });
  }

  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub ?? null;
  const identity = userId ?? `guest-${crypto.randomUUID()}`;

  await admin.from("room_participants").upsert(
    {
      room_id: room.id,
      user_id: userId,
      identity,
      display_name: displayName,
      speak_lang: speakLang,
      hear_lang: hearLang,
    },
    { onConflict: "room_id,identity" },
  );

  if (room.status === "waiting") {
    await admin.from("rooms").update({ status: "live" }).eq("id", room.id);
  }

  const token = new AccessToken(
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET,
    {
      identity,
      name: displayName,
      ttl: "6h",
      metadata: JSON.stringify({ speakLang, hearLang }),
      attributes: { speakLang, hearLang },
    },
  );
  token.addGrant({
    roomJoin: true,
    room: room.slug,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    canUpdateOwnMetadata: true,
  });

  return NextResponse.json({
    token: await token.toJwt(),
    url: process.env.LIVEKIT_URL,
    identity,
  });
}
