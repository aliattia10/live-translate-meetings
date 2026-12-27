import { NextResponse } from "next/server";
import { languages } from "@live-translate/brand";

const hearCodes = new Set(
  languages.filter((language) => language.code !== "auto").map((language) => language.code),
);
const speakCodes = new Set(languages.map((language) => language.code));

function gladiaBase() {
  return process.env.GLADIA_API_URL ?? "https://eu.api.gladia.io";
}

export async function POST(request: Request) {
  const apiKey = process.env.GLADIA_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ fallback: true }, { status: 503 });
  }

  const body = (await request.json()) as { speakLang?: string; hearLang?: string };
  const speakLang = body.speakLang?.trim() ?? "auto";
  const hearLang = body.hearLang?.trim() ?? "";
  if (!hearCodes.has(hearLang as "en") || !speakCodes.has(speakLang as "en")) {
    return NextResponse.json({ error: "Choose a supported language." }, { status: 400 });
  }

  const payload: Record<string, unknown> = {
    encoding: "wav/pcm",
    sample_rate: 16000,
    bit_depth: 16,
    channels: 1,
    model: "solaria-3-fast",
    target_languages: [hearLang],
    speech: {
      voice: process.env.GLADIA_VOICE_ID || "default",
      sample_rate: 24000,
      speed: 1.05,
    },
  };
  if (speakLang !== "auto") payload.source_language = speakLang;

  try {
    const response = await fetch(`${gladiaBase()}/v2/speech-translation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-gladia-key": apiKey,
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return NextResponse.json({ fallback: true }, { status: 502 });
    }
    const session = (await response.json()) as { url?: string };
    if (!session.url) {
      return NextResponse.json({ fallback: true }, { status: 502 });
    }
    return NextResponse.json({ url: session.url });
  } catch {
    return NextResponse.json({ fallback: true }, { status: 502 });
  }
}
