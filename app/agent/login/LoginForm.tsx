"use client";

import { useState } from "react";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/agent/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      if (res.ok) return window.location.assign("/agent");
      setError((await res.json()).error);
    } catch {
      setError("Login failed. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} method="post">
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Password
        <input name="password" type="password" required autoComplete="current-password" />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <a href="/agent/reset" className="muted">Reset password</a>
      <a href="/agent/register" className="muted">New agent? Register here</a>
    </form>
  );
}
