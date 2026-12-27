import { NextResponse } from "next/server";
import { languages } from "@live-translate/brand";
import { hasGroqEnv, isUsableTranscript, transcribeAudio, translateText } from "@/lib/translate";

const hearCodes = new Set(
  languages.filter((language) => language.code !== "auto").map((language) => language.code),
);
const speakCodes = new Set(languages.map((language) => language.code));

export async function POST(request: Request) {
  if (!hasGroqEnv()) {
    return NextResponse.json(
      { error: "Add GROQ_API_KEY to translate meeting audio." },
      { status: 503 },
    );
  }

  const form = await request.formData();
  const audio = form.get("audio");
  const hearLang = String(form.get("hearLang") ?? "");
  const speakLang = String(form.get("speakLang") ?? "auto");

  if (!(audio instanceof Blob) || audio.size < 800) {
    return NextResponse.json({ error: "No speech in that clip." }, { status: 400 });
  }
  if (audio.size > 2_000_000) {
    return NextResponse.json({ error: "That clip is too large." }, { status: 413 });
  }
  if (!hearCodes.has(hearLang as "en") || !speakCodes.has(speakLang as "en")) {
    return NextResponse.json({ error: "Choose a supported language." }, { status: 400 });
  }

  try {
    const original = await transcribeAudio(audio, speakLang);
    if (!isUsableTranscript(original)) {
      return NextResponse.json({ original: "", translated: "" });
    }
    const translated =
      speakLang === hearLang ? original : await translateText(original, hearLang);
    return NextResponse.json({ original, translated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not translate that clip.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
