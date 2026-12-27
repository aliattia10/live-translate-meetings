import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/lib/env";
import { createRoomSlug } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    return NextResponse.json({ error: "Sign in to create a room." }, { status: 401 });
  }

  const body = (await request.json()) as { title?: string };
  const title = body.title?.trim();
  if (!title) {
    return NextResponse.json({ error: "Enter a room title." }, { status: 400 });
  }

  const slug = createRoomSlug();
  const { error } = await supabase.from("rooms").insert({
    host_id: userId,
    slug,
    title,
    status: "waiting",
  });

  if (error) {
    return NextResponse.json({ error: "Could not create the room." }, { status: 500 });
  }

  return NextResponse.json({ slug });
}
