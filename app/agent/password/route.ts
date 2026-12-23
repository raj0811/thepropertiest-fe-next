// Passes a password reset on to the backend, which decides whether it is allowed.
import { NextResponse } from "next/server";
import { BACKEND } from "@/lib/server";

export async function POST(request: Request) {
  const { email, newPassword } = await request.json().catch(() => ({}));
  try {
    const res = await fetch(`${BACKEND}/agent/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, newPassword }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) return NextResponse.json({ ok: true });
    const json = await res.json().catch(() => null);
    return NextResponse.json({ error: json?.message ?? "The password wasn’t changed." }, { status: res.status });
  } catch {
    return NextResponse.json({ error: "The service can’t be reached. Try again shortly." }, { status: 502 });
  }
}
