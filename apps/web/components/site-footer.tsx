import Link from "next/link";
import { brand } from "@live-translate/brand";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          {brand.name} · {brand.supportEmail}
        </p>
        <div className="flex gap-4">
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/terms">Terms</Link>
          <Link href="/legal/open-source-notices">Open source</Link>
        </div>
      </div>
    </footer>
  );
}
