import Link from "next/link";
import { brand, languages, plans } from "@live-translate/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WaitlistForm } from "@/components/waitlist-form";
import { hasSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

const speakable = languages.filter((language) => language.code !== "auto");

export default async function HomePage() {
  let signedIn = false;
  if (process.env.GITHUB_PAGES !== "1" && hasSupabaseEnv()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims);
  }

  return (
    <>
      <SiteHeader signedIn={signedIn} />
      <main>
        <section className="mx-auto grid max-w-5xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <h1 className="max-w-xl font-serif text-4xl leading-tight sm:text-5xl">
              Run the session in one language. Let every participant follow in theirs.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">{brand.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={signedIn ? "/dashboard" : "/login"}
                className="inline-flex min-h-11 items-center rounded-[8px] bg-accent px-4 text-accent-ink"
              >
                {signedIn ? "Open dashboard" : "Create a host account"}
              </Link>
              <Link
                href="/listen"
                className="inline-flex min-h-11 items-center rounded-[8px] border border-line px-4"
              >
                Hear a Zoom or Meet call
              </Link>
            </div>
          </div>
          <aside className="rounded-[12px] bg-caption p-5 text-caption-ink">
            <p className="text-sm text-[#cfc6b8]">Live captions</p>
            <p className="mt-4 text-sm text-[#cfc6b8]">Maya · English</p>
            <p className="mt-1 text-xl">Please open the worksheet to page four.</p>
            <p className="mt-5 text-sm text-[#cfc6b8]">Shown to a Spanish reader</p>
            <p className="mt-1 text-xl">Abran la hoja de trabajo en la página cuatro.</p>
          </aside>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-serif text-3xl">Already in Zoom or Google Meet</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Each attendant can hear the call in their own language. Share the meeting audio from this browser, or send a visible bot that the host admits.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/listen"
                className="inline-flex min-h-11 items-center rounded-[8px] bg-accent px-4 text-accent-ink"
              >
                Listen beside the call
              </Link>
              <Link
                href="/bot"
                className="inline-flex min-h-11 items-center rounded-[8px] border border-line px-4"
              >
                Send a meeting bot
              </Link>
            </div>
          </div>
        </section>

        <section id="how" className="border-t border-line">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-serif text-3xl">How it works</h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              <li>
                <p className="text-sm text-muted">1</p>
                <h3 className="mt-2 text-xl">Host creates a room</h3>
                <p className="mt-2 text-muted">
                  Sign in, name the session, and copy the join link. Guests do not install an app.
                </p>
              </li>
              <li>
                <p className="text-sm text-muted">2</p>
                <h3 className="mt-2 text-xl">Each person picks languages</h3>
                <p className="mt-2 text-muted">
                  Choose the language you speak, with optional auto-detect, and the language you want to read.
                </p>
              </li>
              <li>
                <p className="text-sm text-muted">3</p>
                <h3 className="mt-2 text-xl">Captions follow the speaker</h3>
                <p className="mt-2 text-muted">
                  The room shows who spoke and the line in your language. Transcripts stay with the host after the call.
                </p>
              </li>
            </ol>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-serif text-3xl">Languages</h2>
            <p className="mt-3 max-w-2xl text-muted">
              English, Spanish, and French are the first classroom set. The picker also includes the languages below.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {speakable.map((language) => (
                <li
                  key={language.code}
                  className="rounded-[8px] border border-line bg-surface px-3 py-1 text-sm"
                >
                  {language.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="pricing" className="border-t border-line">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-serif text-3xl">Pricing</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Checkout is not live yet. These planned limits are here so a pilot can see the shape of the offer.
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {plans.map((plan) => (
                <article key={plan.id}>
                  <h3 className="text-xl">{plan.name}</h3>
                  <p className="mt-3 font-serif text-4xl">{plan.priceLabel}</p>
                  <p className="text-sm text-muted">{plan.cadence}</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
                    {plan.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-serif text-3xl">FAQ</h2>
            <dl className="mt-8 space-y-6">
              <div>
                <dt className="text-lg">Do guests need an account?</dt>
                <dd className="mt-1 text-muted">
                  No. A join link, a display name, a microphone check, and two language choices are enough.
                </dd>
              </div>
              <div>
                <dt className="text-lg">Does this work on a phone?</dt>
                <dd className="mt-1 text-muted">
                  Yes. The lobby and room run in a current mobile browser. Allow microphone access when asked.
                </dd>
              </div>
              <div>
                <dt className="text-lg">When do translated captions appear?</dt>
                <dd className="mt-1 text-muted">
                  After you join, the caption panel is ready. Translated lines appear as people speak, once live translation is connected.
                </dd>
              </div>
              <div>
                <dt className="text-lg">Where do transcripts go?</dt>
                <dd className="mt-1 text-muted">
                  Final lines stay with the host. Download as text, Markdown, or SRT is part of the transcript release.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-serif text-3xl">Start a room or join the waitlist</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Hosts sign in with a magic link or Google. If you are evaluating this for a cohort, leave an email.
            </p>
            <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-[8px] bg-accent px-4 text-accent-ink"
              >
                Host sign in
              </Link>
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
