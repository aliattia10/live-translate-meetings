import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ListenSession } from "@/components/listen-session";

export default function ListenPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="font-serif text-4xl">Hear a Zoom or Meet call</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Stay in the call. Each person opens this page and picks a language channel, such as Spanish or French. Share the meeting tab in Chrome or Edge, turn on tab audio, and hear the speakers in that channel. The free translator runs in this browser. Tell the other people that the call is being translated.
        </p>
        <div className="mt-10">
          <ListenSession />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
