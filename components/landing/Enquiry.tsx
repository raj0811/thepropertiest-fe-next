"use client";

import { API } from "@/lib/api";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";

const opt = (value: string, label: string) => ({ value, label });
const moving = [
  opt("unsure", "Not sure yet"), opt("IMMEDIATELY", "Immediately"), opt("WITHIN_1_MONTH", "Within a month"),
  opt("WITHIN_3_MONTHS", "Within 3 months"), opt("WITHIN_6_MONTHS", "Within 6 months"), opt("JUST_EXPLORING", "Just exploring"),
];
const looking = [opt("SELL", "Buy"), opt("RENT", "Rent"), opt("LEASE", "Lease"), opt("NOT_SURE", "Not sure")];
const empty = { name: "", number: "", email: "", movingInTime: "unsure", listingType: "SELL", preferredArea: "", budget: "", message: "" };

// The same rules the current form enforces through the browser.
function check(v: typeof empty) {
  const errors: Partial<Record<keyof typeof empty, string>> = {};
  if (v.name.trim().length < 2) errors.name = "Enter your name.";
  if (!/^[0-9+\-\s]{8,15}$/.test(v.number)) errors.number = "Enter 8 to 15 digits.";
  if (!/^\S+@\S+\.\S+$/.test(v.email)) errors.email = "Enter a valid email address.";
  return errors;
}

export default function Enquiry() {
  const [values, setValues] = useState(empty);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState(false);
  const errors = tried ? check(values) : {};
  const set = (key: keyof typeof empty) => (v: string | null) => setValues((old) => ({ ...old, [key]: v ?? "" }));
  const status = (key: keyof typeof empty) => (errors[key] ? { type: "error" as const, message: errors[key] } : undefined);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (Object.keys(check(values)).length) return;
    setState("sending");
    setFailed(false);
    const data = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== "" && v !== "unsure"));
    try {
      const res = await fetch(`${API}/enquiries/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, budget: values.budget ? Number(values.budget) : undefined, enquiryType: "GENERAL" }),
      });
      if (!res.ok) throw new Error();
      setState("sent");
    } catch {
      setState("idle");
      setFailed(true);
    }
  }

  if (state === "sent") return <Banner status="success" title="Enquiry sent. Keep your phone close." />;

  return (
    <Card padding={6}>
      <form onSubmit={submit} noValidate>
        <VStack gap={4}>
          <Grid columns={{ minWidth: 260, max: 2 }} gap={4}>
            <TextInput label="Name" isRequired autoComplete="name" value={values.name} onChange={set("name")} status={status("name")} />
            <TextInput label="Phone" type="tel" isRequired autoComplete="tel" value={values.number} onChange={set("number")} status={status("number")} />
            <TextInput label="Email" type="email" isRequired autoComplete="email" value={values.email} onChange={set("email")} status={status("email")} />
            <Selector label="Moving in" options={moving} value={values.movingInTime} onChange={set("movingInTime")} />
            <Selector label="Looking to" options={looking} value={values.listingType} onChange={set("listingType")} />
            <TextInput label="Preferred area" value={values.preferredArea} onChange={(v) => set("preferredArea")(v.slice(0, 200))} />
            <TextInput label="Budget in rupees" inputMode="numeric" value={values.budget} onChange={(v) => set("budget")(v.replace(/\D/g, ""))} />
          </Grid>
          <TextArea label="Message" rows={3} htmlMaxLength={1000} value={values.message} onChange={set("message")} />
          {failed && <Banner status="error" title="Your enquiry wasn’t sent. Check your details and try again." />}
          <HStack>
            <Button label="Send enquiry" type="submit" variant="primary" size="lg" isLoading={state === "sending"} />
          </HStack>
        </VStack>
      </form>
    </Card>
  );
}
