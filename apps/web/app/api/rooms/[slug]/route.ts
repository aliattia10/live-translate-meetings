import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  if (!hasSupabaseEnv() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { slug } = await context.params;
  const admin = createAdminClient();
  const { data: room, error } = await admin
    .from("rooms")
    .select("id, slug, title, status")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  return NextResponse.json({
    id: room.id,
    slug: room.slug,
    title: room.title,
    status: room.status,
  });
}
