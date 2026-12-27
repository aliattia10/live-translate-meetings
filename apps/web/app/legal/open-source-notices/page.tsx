import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const notices = [
  ["Next.js", "MIT", "https://github.com/vercel/next.js"],
  ["React", "MIT", "https://github.com/facebook/react"],
  ["Tailwind CSS", "MIT", "https://github.com/tailwindlabs/tailwindcss"],
  ["Supabase JS", "MIT", "https://github.com/supabase/supabase-js"],
  ["LiveKit client and server SDKs", "Apache-2.0", "https://github.com/livekit"],
  ["Lucide", "ISC", "https://github.com/lucide-icons/lucide"],
  ["Transformers.js", "Apache-2.0", "https://github.com/huggingface/transformers.js"],
  ["Whisper", "MIT", "https://github.com/openai/whisper"],
  ["OPUS-MT", "Apache-2.0 and CC-BY-4.0", "https://github.com/Helsinki-NLP/Opus-MT"],
  ["M2M100", "MIT", "https://huggingface.co/facebook/m2m100_418M"],
];

export default function OpenSourcePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-serif text-4xl">Open source notices</h1>
        <p className="mt-4 text-muted">
          This product uses the libraries below. It does not include OmniVoice, espeak-ng, phonemizer, or pykakasi.
        </p>
        <ul className="mt-8 space-y-3">
          {notices.map(([name, license, href]) => (
            <li key={name}>
              <a href={href} className="underline">
                {name}
              </a>
              <span className="text-muted"> · {license}</span>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
