"use client";

import { useState } from "react";

const list = (value: string) => value.split(",").map((item) => item.trim()).filter(Boolean);

export default function RegisterForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const password = String(form.get("password"));
    const localities = list(text("localities"));

    setError("");
    if (password !== form.get("confirm")) return setError("The two passwords don’t match.");
    if (!localities.length) return setError("Add at least one locality.");
    setBusy(true);
    try {
      const res = await fetch("/agent/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          email: text("email"),
          phone: text("phone"),
          address: text("address"),
          localities,
          experience: Number(text("experience")),
          password,
          expertise: list(text("expertise")),
          bio: text("bio"),
        }),
      });
      if (res.ok) return window.location.assign("/agent");
      setError((await res.json()).error);
    } catch {
      setError("Registration failed. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <form className="wide" onSubmit={submit} method="post">
      <label>
        Full name
        <input name="name" required minLength={2} maxLength={100} autoComplete="name" />
      </label>
      <div className="row">
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" required pattern="\+?[0-9 \-]{10,15}" title="10 to 15 digits" autoComplete="tel" />
        </label>
      </div>
      <label>
        Office address
        <input name="address" required maxLength={500} autoComplete="street-address" />
      </label>
      <div className="row">
        <label>
          Localities you cover
          <input name="localities" required placeholder="Chembur, Bandra" />
        </label>
        <label>
          Experience (years)
          <input name="experience" type="number" required min={0} max={70} />
        </label>
      </div>
      <label>
        Expertise (optional)
        <input name="expertise" placeholder="Rentals, resale" />
      </label>
      <label>
        About you (optional)
        <textarea name="bio" rows={4} maxLength={1000} />
      </label>
      <div className="row">
        <label>
          Password
          <input name="password" type="password" required minLength={6} autoComplete="new-password" />
        </label>
        <label>
          Confirm password
          <input name="confirm" type="password" required minLength={6} autoComplete="new-password" />
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    </form>
  );
}
