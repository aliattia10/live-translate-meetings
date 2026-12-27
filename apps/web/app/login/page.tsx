import { brand } from "@live-translate/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LoginForm } from "@/components/login-form";
import { hasSupabaseEnv } from "@/lib/env";

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-serif text-4xl">Host sign in</h1>
        <p className="mt-3 text-muted">
          Use a magic link or Google to manage {brand.name} rooms. Guests join with a link and do not sign in.
        </p>
        {hasSupabaseEnv() ? (
          <div className="mt-8">
            <LoginForm />
          </div>
        ) : (
          <p className="mt-8 text-muted">
            Add the Supabase URL and publishable key to <code>apps/web/.env.local</code> to enable sign-in.
          </p>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
