"use client";

export default function SignOut() {
  async function signOut() {
    await fetch("/agent/session", { method: "DELETE" });
    window.location.assign("/agent/login");
  }
  return (
    <button className="plain" onClick={signOut}>
      Sign out
    </button>
  );
}
