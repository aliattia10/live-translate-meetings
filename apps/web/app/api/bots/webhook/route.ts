import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionByBotId } from "@/lib/bot-store";

function tokenMatches(given: string, expected: string) {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const expected = process.env.MEETSTREAM_WEBHOOK_SECRET ?? "";
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!expected || !tokenMatches(token, expected)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json()) as {
    bot_id?: string;
    speakerName?: string;
    transcript?: string;
    utterance?: string;
    transcription_mode?: string;
    is_final?: boolean;
    end_of_turn?: boolean;
    timestamp?: string;
  };

  const session = body.bot_id ? getSessionByBotId(body.bot_id) : null;
  if (!session) {
    return NextResponse.json({ ok: true });
  }

  const final =
    body.transcription_mode === "sentence" ||
    body.transcription_mode === "word_level" ||
    body.is_final === true ||
    body.end_of_turn === true;
  const text = (body.transcript || body.utterance || "").trim();
  if (final && text) {
    session.lines.push({
      id: crypto.randomUUID(),
      speaker: body.speakerName?.trim() || "Speaker",
      original: text,
      at: body.timestamp ?? new Date().toISOString(),
      translations: {},
    });
    session.status = "Live";
  }

  return NextResponse.json({ ok: true });
}
