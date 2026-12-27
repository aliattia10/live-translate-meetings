/**
 * Central brand config. Change `name` here to rename the product everywhere.
 * Keep this file free of secrets.
 */
export const brand = {
  name: "BRAND_NAME",
  shortName: "BRAND_NAME",
  tagline: "Live translated meetings for multilingual cohorts.",
  description:
    "Host a browser meeting. Each person picks the language they speak and the language they want to read. Captions and transcripts follow.",
  supportEmail: "hello@example.com",
  legalEntity: "BRAND_NAME",
} as const;

export const plans = [
  {
    id: "free",
    name: "Free",
    priceLabel: "$0",
    cadence: "to try a session",
    minutes: 60,
    features: [
      "Host rooms from the dashboard",
      "Share a join link",
      "Live captions in the room",
      "60 participant-minutes included",
    ],
  },
  {
    id: "workshop",
    name: "Workshop",
    priceLabel: "$29",
    cadence: "per month, planned",
    minutes: 1500,
    features: [
      "Everything in Free",
      "1,500 participant-minutes",
      "Downloadable transcripts",
      "Translated voice as an optional listen mode",
    ],
    highlighted: true,
  },
  {
    id: "cohort",
    name: "Cohort",
    priceLabel: "$79",
    cadence: "per month, planned",
    minutes: 6000,
    features: [
      "Everything in Workshop",
      "6,000 participant-minutes",
      "Promo codes for pilot partners",
      "Usage visible in the dashboard",
    ],
  },
] as const;

export const languages = [
  { code: "auto", label: "Auto-detect", speakOnly: true },
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "pt", label: "Portuguese" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "ar", label: "Arabic" },
  { code: "zh", label: "Chinese" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "hi", label: "Hindi" },
  { code: "nl", label: "Dutch" },
  { code: "pl", label: "Polish" },
  { code: "tr", label: "Turkish" },
  { code: "ru", label: "Russian" },
  { code: "uk", label: "Ukrainian" },
  { code: "sv", label: "Swedish" },
  { code: "id", label: "Indonesian" },
  { code: "vi", label: "Vietnamese" },
] as const;

export type LanguageCode = (typeof languages)[number]["code"];

export function languageLabel(code: string) {
  return languages.find((item) => item.code === code)?.label ?? code;
}
