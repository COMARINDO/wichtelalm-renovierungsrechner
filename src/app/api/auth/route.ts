import { NextRequest, NextResponse } from "next/server";
import {
  SITE_GATE_COOKIE,
  expectedGateToken,
  sitePassword,
} from "@/lib/site-auth";

function safeNextUrl(request: NextRequest, next: string | null): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//")) {
    return "/";
  }
  try {
    return new URL(next, request.url).pathname + new URL(next, request.url).search;
  } catch {
    return "/";
  }
}

function gateCookieOptions(maxAge: number) {
  return {
    httpOnly: true as const,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const password = String(formData.get("password") ?? "");
  const nextRaw = formData.get("next");
  const next = safeNextUrl(
    request,
    typeof nextRaw === "string" ? nextRaw : null,
  );

  if (password !== sitePassword()) {
    const fail = new URL("/login", request.url);
    fail.searchParams.set("error", "1");
    fail.searchParams.set("next", next);
    return NextResponse.redirect(fail);
  }

  const token = await expectedGateToken();
  const res = NextResponse.redirect(new URL(next, request.url));
  res.cookies.set(SITE_GATE_COOKIE, token, gateCookieOptions(60 * 60 * 24 * 30));
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SITE_GATE_COOKIE, "", { ...gateCookieOptions(0), maxAge: 0 });
  return res;
}
