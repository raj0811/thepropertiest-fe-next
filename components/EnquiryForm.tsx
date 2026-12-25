"use client";

import { API } from "@/lib/api";
import { useState } from "react";

const moving = [
  ["IMMEDIATELY", "Immediately"],
  ["WITHIN_1_MONTH", "Within a month"],
  ["WITHIN_3_MONTHS", "Within 3 months"],
  ["WITHIN_6_MONTHS", "Within 6 months"],
  ["JUST_EXPLORING", "Just exploring"],
];

export default function EnquiryForm({ propertyId }: { propertyId?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== "")) as Record<string, string>;
    setState("sending");
    setError("");
    try {
      const res = await fetch(`${API}/enquiries/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          budget: data.budget ? Number(data.budget) : undefined,
          enquiryType: propertyId ? "PROPERTY" : "GENERAL",
          propertyId,
        }),
      });
      if (!res.ok) throw new Error();
      setState("sent");
    } catch {
      setState("idle");
      setError("Your enquiry wasn’t sent. Check your details and try again.");
    }
  }

  if (state === "sent") return <p role="status" className="text-2xl">Enquiry sent. Keep your phone close.</p>;

  return (
    <form onSubmit={submit} className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      <label className="text-sm font-medium">Name<input className="field" name="name" required minLength={2} autoComplete="name" /></label>
      <label className="text-sm font-medium">Phone<input className="field" name="number" type="tel" required pattern="[0-9+\-\s]{8,15}" autoComplete="tel" /></label>
      <label className="text-sm font-medium">Email<input className="field" name="email" type="email" required autoComplete="email" /></label>
      <label className="text-sm font-medium">
        Moving in
        <select className="field" name="movingInTime" defaultValue="">
          <option value="">Not sure yet</option>
          {moving.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      {!propertyId && (
        <>
          <label className="text-sm font-medium">
            Looking to
            <select className="field" name="listingType" defaultValue="SELL">
              <option value="SELL">Buy</option>
              <option value="RENT">Rent</option>
              <option value="LEASE">Lease</option>
              <option value="NOT_SURE">Not sure</option>
            </select>
          </label>
          <label className="text-sm font-medium">Preferred area<input className="field" name="preferredArea" maxLength={200} /></label>
          <label className="text-sm font-medium">Budget in rupees<input className="field" name="budget" type="number" min={0} /></label>
        </>
      )}
      <label className="text-sm font-medium sm:col-span-2">Message<textarea className="field" name="message" rows={3} maxLength={1000} /></label>
      <div className="sm:col-span-2">
        {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
        <button className="btn" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send enquiry"}</button>
      </div>
    </form>
  );
}
