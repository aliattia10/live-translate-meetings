import { NextResponse } from "next/server";
import { languages } from "@live-translate/brand";
import { getSession } from "@/lib/bot-store";
import { hasGroqEnv, translateText } from "@/lib/translate";

const hearCodes = new Set(
  languages.filter((language) => language.code !== "auto").map((language) => language.code),
);

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const session = getSession(id);
  if (!session) {
    return NextResponse.json({ error: "That caption page was not found." }, { status: 404 });
  }

  const hearLang = new URL(request.url).searchParams.get("lang") ?? "en";
  if (!hearCodes.has(hearLang as "en")) {
    return NextResponse.json({ error: "Choose a supported language." }, { status: 400 });
  }

  if (hasGroqEnv()) {
    for (const line of session.lines) {
      if (!line.translations[hearLang]) {
        try {
          line.translations[hearLang] = await translateText(line.original, hearLang);
        } catch {
          line.translations[hearLang] = "";
        }
      }
    }
  }

  return NextResponse.json({
    botName: session.botName,
    platform: session.platform,
    status: session.status,
    lines: session.lines.map((line) => ({
      id: line.id,
      speaker: line.speaker,
      original: line.original,
      translated: line.translations[hearLang] ?? "",
      at: line.at,
    })),
  });
}
