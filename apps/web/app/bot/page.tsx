import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BotForm } from "@/components/bot-form";

export default function BotPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-serif text-4xl">Send a bot into the call</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Paste a Zoom or Google Meet link. The bot joins with a visible name and waits to be admitted. Each person then opens the caption page and picks their language.
        </p>
        <div className="mt-8">
          <BotForm />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
