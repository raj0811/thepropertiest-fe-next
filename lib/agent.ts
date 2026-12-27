// Server-only calls to the backend as the signed-in agent. The token never reaches page scripts.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND } from "@/lib/server";

export const agentToken = async () => (await cookies()).get("agent_token")?.value;

export const agentFetch = (token: string, path: string, init?: RequestInit) =>
  fetch(`${BACKEND}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
  });

/** Passes a route handler's JSON body on to the backend and returns its answer. */
export async function forward(request: Request, method: string, path: string) {
  const token = await agentToken();
  if (!token) return NextResponse.json({ error: "Your session has ended. Sign in again." }, { status: 401 });
  try {
    const res = await agentFetch(token, path, { method, body: await request.text() });
    const json = await res.json().catch(() => null);
    if (res.ok) return NextResponse.json(json);
    const message = [json?.message].flat().join(" ") || "That didn’t save.";
    return NextResponse.json({ error: message }, { status: res.status });
  } catch {
    return NextResponse.json({ error: "The service can’t be reached. Try again shortly." }, { status: 502 });
  }
}

/** Keeps the agent signed in. Page scripts cannot read this cookie. */
export async function signIn(token: string) {
  (await cookies()).set("agent_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}
