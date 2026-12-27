import { languageLabel } from "@live-translate/brand";

const GROQ_URL = "https://api.groq.com/openai/v1";

export function hasGroqEnv() {
  return Boolean(process.env.GROQ_API_KEY);
}

export async function transcribeAudio(file: Blob, language?: string) {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    throw new Error("GROQ_API_KEY is not set.");
  }

  const body = new FormData();
  body.set("file", file, "chunk.webm");
  body.set("model", "whisper-large-v3-turbo");
  body.set("response_format", "json");
  body.set("temperature", "0");
  if (language && language !== "auto") {
    body.set("language", language);
  }

  const response = await fetch(`${GROQ_URL}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body,
  });
  if (!response.ok) {
    throw new Error("Speech recognition failed.");
  }
  const payload = (await response.json()) as { text?: string };
  return (payload.text ?? "").trim();
}

export async function translateText(text: string, targetLang: string) {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    throw new Error("GROQ_API_KEY is not set.");
  }

  const response = await fetch(`${GROQ_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Translate the user message into the requested language. Return only the translation. Keep names, numbers, and meaning. If the text is already in that language, return it unchanged.",
        },
        {
          role: "user",
          content: `Target language: ${languageLabel(targetLang)}\n\n${text}`,
        },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error("Translation failed.");
  }
  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return (payload.choices?.[0]?.message?.content ?? "").trim();
}

export function isUsableTranscript(text: string) {
  const cleaned = text.replace(/[^\p{L}\p{N}]+/gu, "");
  return cleaned.length >= 2;
}
