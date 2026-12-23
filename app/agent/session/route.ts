// Signs an agent in and out. The token stays in a cookie that page scripts cannot read.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND } from "@/lib/server";

const COOKIE = "agent_token";

export async function POST(request: Request) {
  const { email, password } = await request.json().catch(() => ({}));
  if (typeof email !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }
  let res: Response;
  try {
    res = await fetch(`${BACKEND}/agent/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return NextResponse.json({ error: "The login service can’t be reached. Try again shortly." }, { status: 502 });
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.token) {
    // One message for a wrong email or password, so accounts can't be guessed.
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }
  (await cookies()).set(COOKIE, json.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return NextResponse.json({ ok: true });
}
