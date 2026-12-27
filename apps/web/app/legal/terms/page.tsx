import { brand } from "@live-translate/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-serif text-4xl">Terms</h1>
        <div className="mt-6 space-y-4 text-muted">
          <p>
            {brand.name} is an MVP for hosted multilingual meetings. Billing and downloadable transcripts are planned and are not live yet. A listen session can speak a translation of shared meeting audio in this browser.
          </p>
          <p>
            Hosts and attendants are responsible for telling participants that speech may be transcribed and translated, including when a bot joins a Zoom or Google Meet call. Do not use the service for unlawful recording.
          </p>
          <p>
            The service is provided as-is during the pilot. Contact {brand.supportEmail} with questions.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
