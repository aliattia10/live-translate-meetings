"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BotCaptions } from "@/components/bot-captions";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

function CaptionsFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-serif text-4xl">Call captions</h1>
        <p className="mt-3 text-muted">
          Choose the language you want to read. Share this page with the other attendants.
        </p>
        <div className="mt-8">
          {id ? (
            <BotCaptions id={id} />
          ) : (
            <p className="text-muted">Open the caption link from the bot page.</p>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export default function BotSessionPage() {
  return (
    <Suspense>
      <CaptionsFromQuery />
    </Suspense>
  );
}
