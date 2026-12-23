"use client";

import { useState } from "react";

export default function ResetForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/agent/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      if (res.ok) setDone(true);
      else setError((await res.json()).error);
    } catch {
      setError("The password wasn’t changed. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (done) {
    return (
      <p role="status">
        Password changed. <a href="/agent/login">Sign in with your new password</a>.
      </p>
    );
  }

  return (
    <form onSubmit={submit} method="post">
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        New password
        <input name="newPassword" type="password" required minLength={6} autoComplete="new-password" />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Saving…" : "Set new password"}</button>
      <a href="/agent/login" className="muted">Back to login</a>
    </form>
  );
}
