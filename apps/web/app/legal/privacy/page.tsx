import { brand } from "@live-translate/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-serif text-4xl">Privacy</h1>
        <div className="mt-6 space-y-4 text-muted">
          <p>
            {brand.name} stores host account details, room records, participant display names, language choices, and transcript lines needed to run a meeting.
          </p>
          <p>
            Audio travels through LiveKit for the live session. Speech-to-text and translation providers process audio or text only when those services are configured. A listen session translates shared meeting audio in this browser when the free translator is used, and that audio is not uploaded. If a Gladia key is configured, the shared meeting audio is sent to Gladia so that language channel can be spoken. A meeting bot receives speech from the call after the host admits it.
          </p>
          <p>
            We do not sell meeting content. Hosts can request deletion of rooms and transcripts by writing to {brand.supportEmail}.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
