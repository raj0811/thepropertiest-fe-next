// Creates an agent account and signs the new agent in.
import { NextResponse } from "next/server";
import { signIn } from "@/lib/agent";
import { BACKEND } from "@/lib/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const required = ["name", "email", "phone", "address", "password"];
  if (!body || required.some((key) => typeof body[key] !== "string" || !body[key].trim())) {
    return NextResponse.json({ error: "Fill in all the required fields." }, { status: 400 });
  }
  let res: Response;
  try {
    res = await fetch(`${BACKEND}/agent/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return NextResponse.json({ error: "The service can’t be reached. Try again shortly." }, { status: 502 });
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.token) {
    const message = [json?.message].flat().join(" ") || "That didn’t go through.";
    return NextResponse.json({ error: message }, { status: res.ok ? 502 : res.status });
  }
  await signIn(json.token);
  return NextResponse.json({ ok: true });
}
