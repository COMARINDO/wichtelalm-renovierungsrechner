import type { Route } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SITE_GATE_COOKIE,
  gateCookieMatches,
} from "@/lib/site-auth";
import { Lock } from "lucide-react";

type Props = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const sp = await searchParams;
  const cookieStore = await cookies();
  const existing = cookieStore.get(SITE_GATE_COOKIE)?.value;
  if (await gateCookieMatches(existing)) {
    const next =
      typeof sp.next === "string" &&
      sp.next.startsWith("/") &&
      !sp.next.startsWith("//")
        ? sp.next
        : "/";
    redirect(next as Route);
  }

  const next =
    typeof sp.next === "string" &&
    sp.next.startsWith("/") &&
    !sp.next.startsWith("//")
      ? sp.next
      : "/";
  const showError = sp.error === "1";

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card w-full max-w-sm">
        <div className="card-header flex flex-col items-stretch gap-1">
          <div className="flex items-center gap-2 text-wichtel-900">
            <Lock className="h-5 w-5 text-wichtel-600" />
            <span className="font-semibold">Zugang</span>
          </div>
          <p className="text-xs font-normal text-wichtel-600">
            Bitte Passwort eingeben, um den Renovierungsrechner zu öffnen.
          </p>
        </div>
        <form className="card-body space-y-4" action="/api/auth" method="post">
          <input type="hidden" name="next" value={next} />
          {showError ? (
            <p className="text-sm text-red-700" role="alert">
              Passwort ist falsch.
            </p>
          ) : null}
          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-xs font-medium text-wichtel-700"
            >
              Passwort
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-wichtel-200 bg-white px-3 py-2 text-sm text-wichtel-900 outline-none ring-wichtel-400 focus:ring-2"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-wichtel-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wichtel-800"
          >
            Anmelden
          </button>
        </form>
      </div>
    </div>
  );
}
