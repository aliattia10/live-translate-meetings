type Progress = (message: string) => void;

type Transcriber = (
  audio: string,
  options?: { language?: string; task?: string },
) => Promise<{ text: string }>;

type OpusTranslator = (text: string) => Promise<Array<{ translation_text: string }>>;

type M2MTranslator = (
  text: string,
  options: { src_lang: string; tgt_lang: string },
) => Promise<Array<{ translation_text: string }>>;

type Engine = { kind: "opus"; model: string } | { kind: "m2m" };

const whisperLanguage: Record<string, string> = {
  en: "english",
  es: "spanish",
  fr: "french",
  pt: "portuguese",
  de: "german",
  it: "italian",
  ar: "arabic",
  zh: "chinese",
  ja: "japanese",
  ko: "korean",
  hi: "hindi",
  nl: "dutch",
  pl: "polish",
  tr: "turkish",
  ru: "russian",
  uk: "ukrainian",
  sv: "swedish",
  id: "indonesian",
  vi: "vietnamese",
};

const speechLanguage: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  pt: "pt-BR",
  de: "de-DE",
  it: "it-IT",
  ar: "ar-SA",
  zh: "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
  hi: "hi-IN",
  nl: "nl-NL",
  pl: "pl-PL",
  tr: "tr-TR",
  ru: "ru-RU",
  uk: "uk-UA",
  sv: "sv-SE",
  id: "id-ID",
  vi: "vi-VN",
};

const toEnglish: Record<string, Engine> = {
  es: { kind: "m2m" },
  fr: { kind: "opus", model: "Xenova/opus-mt-fr-en" },
  pt: { kind: "m2m" },
  de: { kind: "opus", model: "Xenova/opus-mt-de-en" },
  it: { kind: "opus", model: "Xenova/opus-mt-it-en" },
  ar: { kind: "opus", model: "Xenova/opus-mt-ar-en" },
  zh: { kind: "opus", model: "Xenova/opus-mt-zh-en" },
  ja: { kind: "opus", model: "Xenova/opus-mt-ja-en" },
  ko: { kind: "opus", model: "Xenova/opus-mt-ko-en" },
  hi: { kind: "m2m" },
  nl: { kind: "opus", model: "Xenova/opus-mt-nl-en" },
  pl: { kind: "opus", model: "Xenova/opus-mt-pl-en" },
  tr: { kind: "opus", model: "Xenova/opus-mt-tr-en" },
  ru: { kind: "opus", model: "Xenova/opus-mt-ru-en" },
  uk: { kind: "opus", model: "Xenova/opus-mt-uk-en" },
  sv: { kind: "opus", model: "Xenova/opus-mt-sv-en" },
  id: { kind: "opus", model: "Xenova/opus-mt-id-en" },
  vi: { kind: "opus", model: "Xenova/opus-mt-vi-en" },
};

const fromEnglish: Record<string, Engine> = {
  es: { kind: "opus", model: "Xenova/opus-mt-en-es" },
  fr: { kind: "opus", model: "Xenova/opus-mt-en-fr" },
  pt: { kind: "opus", model: "Douglasrambo/opus-mt-tc-big-en-pt-onnx" },
  de: { kind: "opus", model: "Xenova/opus-mt-en-de" },
  it: { kind: "opus", model: "Xenova/opus-mt-en-it" },
  ar: { kind: "m2m" },
  zh: { kind: "opus", model: "Xenova/opus-mt-en-zh" },
  ja: { kind: "m2m" },
  ko: { kind: "m2m" },
  hi: { kind: "m2m" },
  nl: { kind: "opus", model: "Xenova/opus-mt-en-nl" },
  pl: { kind: "m2m" },
  tr: { kind: "m2m" },
  ru: { kind: "opus", model: "Xenova/opus-mt-en-ru" },
  uk: { kind: "opus", model: "Xenova/opus-mt-en-uk" },
  sv: { kind: "opus", model: "Xenova/opus-mt-en-sv" },
  id: { kind: "opus", model: "Xenova/opus-mt-en-id" },
  vi: { kind: "m2m" },
};

let transcriberPromise: Promise<Transcriber> | null = null;
let m2mPromise: Promise<M2MTranslator> | null = null;
const opusTranslators = new Map<string, Promise<OpusTranslator>>();

function report(progress: Progress | undefined, info: { status?: string; progress?: number }) {
  if (!progress || info.status !== "progress" || typeof info.progress !== "number") return;
  progress(`Downloading the free translator: ${Math.round(info.progress)}%`);
}

async function loadTranscriber(progress?: Progress) {
  const { pipeline } = await import("@huggingface/transformers");
  transcriberPromise ??= pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
    dtype: "q8",
    progress_callback: (info) => report(progress, info),
  }) as Promise<Transcriber>;
  return transcriberPromise;
}

async function loadOpus(model: string, progress?: Progress) {
  const existing = opusTranslators.get(model);
  if (existing) return existing;
  const { pipeline } = await import("@huggingface/transformers");
  const pending = pipeline("translation", model, {
    dtype: "q8",
    progress_callback: (info) => report(progress, info),
  }) as Promise<OpusTranslator>;
  opusTranslators.set(model, pending);
  return pending;
}

async function loadM2M(progress?: Progress) {
  const { pipeline } = await import("@huggingface/transformers");
  m2mPromise ??= pipeline("translation", "Xenova/m2m100_418M", {
    dtype: "q8",
    progress_callback: (info) => report(progress, info),
  }) as Promise<M2MTranslator>;
  return m2mPromise;
}

async function loadEngine(engine: Engine, progress?: Progress) {
  if (engine.kind === "m2m") await loadM2M(progress);
  else await loadOpus(engine.model, progress);
}

function enginesFor(speakLang: string, hearLang: string) {
  const engines: Engine[] = [];
  if (speakLang === "auto") engines.push({ kind: "m2m" });
  else if (speakLang !== "en") {
    const engine = toEnglish[speakLang];
    if (engine) engines.push(engine);
  }
  if (hearLang !== "en") {
    const engine = fromEnglish[hearLang];
    if (engine) engines.push(engine);
  }
  return engines;
}

export async function prepareLocalTranslator(
  speakLang: string,
  hearLang: string,
  progress?: Progress,
) {
  progress?.("Loading the free speech translator. The first visit downloads the models.");
  await loadTranscriber(progress);
  const seen = new Set<string>();
  for (const engine of enginesFor(speakLang, hearLang)) {
    const key = engine.kind === "m2m" ? "m2m" : engine.model;
    if (seen.has(key)) continue;
    seen.add(key);
    await loadEngine(engine, progress);
  }
  progress?.("Translator ready.");
}

function usable(text: string) {
  return (text.match(/[\p{L}\p{N}]/gu) ?? []).length >= 2;
}

function sentences(text: string) {
  const parts = text
    .split(/(?<=[.!?。！？])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text];
}

function readyEnglish(text: string) {
  return text
    .replace(/\b(muted|silenced) (your |the )?(microphone|mic)\b/gi, "turned off your microphone")
    .replace(/\b(mute|silence) (your |the )?(microphone|mic)\b/gi, "turn off your microphone");
}

function guessLanguage(text: string) {
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/[\u3040-\u30FF]/.test(text)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(text)) return "ko";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0400-\u04FF]/.test(text)) return /[іїєґ]/i.test(text) ? "uk" : "ru";

  const words = text.toLowerCase().match(/[\p{L}]+/gu) ?? [];
  const scores: Record<string, number> = {
    en: 0,
    es: 0,
    fr: 0,
    pt: 0,
    de: 0,
    it: 0,
    nl: 0,
    pl: 0,
    tr: 0,
    sv: 0,
    id: 0,
    vi: 0,
  };
  const hints: Record<string, string[]> = {
    en: ["the", "and", "you", "that", "this", "with"],
    es: ["que", "de", "la", "el", "los", "por", "para"],
    fr: ["les", "des", "une", "est", "pour", "dans"],
    pt: ["não", "uma", "para", "com", "você"],
    de: ["und", "der", "die", "das", "nicht", "ich"],
    it: ["che", "per", "non", "sono", "della"],
    nl: ["het", "een", "van", "niet", "voor"],
    pl: ["nie", "się", "jest", "czy"],
    tr: ["bir", "ve", "için", "değil"],
    sv: ["och", "att", "det", "inte"],
    id: ["yang", "dan", "untuk", "tidak"],
    vi: ["không", "của", "và", "một"],
  };
  for (const word of words) {
    for (const [code, list] of Object.entries(hints)) {
      if (list.includes(word)) scores[code] += 1;
    }
  }
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return ranked[0][1] > 0 ? ranked[0][0] : "en";
}

async function runEngine(
  engine: Engine,
  text: string,
  source: string,
  target: string,
  progress?: Progress,
) {
  if (engine.kind === "m2m") {
    const translator = await loadM2M(progress);
    const result = await translator(text, { src_lang: source, tgt_lang: target });
    return result[0]?.translation_text?.trim() ?? "";
  }
  const translator = await loadOpus(engine.model, progress);
  const result = await translator(text);
  return result[0]?.translation_text?.trim() ?? "";
}

async function translateSentence(
  text: string,
  source: string,
  hearLang: string,
  progress?: Progress,
) {
  if (source === hearLang) return text;
  if (!whisperLanguage[source] || !speechLanguage[hearLang]) {
    throw new Error("Choose a supported language.");
  }

  let english = text;
  if (source !== "en") {
    const engine = toEnglish[source];
    if (!engine) throw new Error("Choose a supported language.");
    english = await runEngine(engine, text, source, "en", progress);
  }
  if (!english || hearLang === "en") return english;

  const engine = fromEnglish[hearLang];
  if (!engine) throw new Error("Choose a supported language.");
  return runEngine(engine, readyEnglish(english), "en", hearLang, progress);
}

async function translateText(text: string, source: string, hearLang: string, progress?: Progress) {
  const translated = [];
  for (const sentence of sentences(text)) {
    const line = await translateSentence(sentence, source, hearLang, progress);
    if (line) translated.push(line);
  }
  return translated.join(" ");
}

export async function translateClip(
  clip: Blob,
  speakLang: string,
  hearLang: string,
  progress?: Progress,
) {
  const transcriber = await loadTranscriber(progress);
  const url = URL.createObjectURL(clip);
  try {
    const language = speakLang === "auto" ? undefined : whisperLanguage[speakLang];
    const heard = await transcriber(url, { language, task: "transcribe" });
    const original = heard.text.trim();
    if (!usable(original)) return { original: "", translated: "", sameLanguage: false };

    const source = speakLang === "auto" ? guessLanguage(original) : speakLang;
    const translated = await translateText(original, source, hearLang, progress);
    return { original, translated, sameLanguage: source === hearLang };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function speakTranslation(text: string, hearLang: string) {
  if (!text || typeof speechSynthesis === "undefined") return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechLanguage[hearLang] ?? hearLang;
  const voice = speechSynthesis
    .getVoices()
    .find((item) => item.lang.toLowerCase().startsWith(hearLang));
  if (voice) utterance.voice = voice;
  speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
}
