import Link from "next/link";
import { brand } from "@live-translate/brand";

export function SiteHeader({ signedIn }: { signedIn?: boolean }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="font-serif text-xl tracking-tight">
          {brand.name}
        </Link>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link href="/listen" className="text-muted hover:text-ink">
            Listen
          </Link>
          <Link href="/bot" className="text-muted hover:text-ink">
            Bot
          </Link>
          <Link href="/#pricing" className="text-muted hover:text-ink">
            Pricing
          </Link>
          <Link href="/legal/privacy" className="text-muted hover:text-ink">
            Legal
          </Link>
          {signedIn ? (
            <Link
              href="/dashboard"
              className="whitespace-nowrap rounded-[8px] bg-accent px-3 py-2 text-accent-ink"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="whitespace-nowrap rounded-[8px] bg-accent px-3 py-2 text-accent-ink"
            >
              Host sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
