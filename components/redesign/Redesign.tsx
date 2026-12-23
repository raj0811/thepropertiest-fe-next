"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AskResults from "./AskResults";
import startEffects from "./effects";
import { css, fonts, html } from "./markup";
import { budgetOptions, type Query } from "./search";
import SearchResults from "./SearchResults";

const markup = { __html: html };

// Keeps the whole search box on the first screen of laptop-height windows.
const fitHero = `
@media (max-height:900px){
  .hero{min-height:100vh;padding-top:92px}
  .hero h1{font-size:clamp(40px,min(7vw,9vh),96px);margin:10px 0 14px}
  .hero-sub{font-size:16px;line-height:1.5}
  .search{margin-top:18px}
  .hero-content{padding-bottom:3vh}
  .scroll-cue{display:none}
}`;

// The search box leads the hero, above the headline.
const searchFirst = `
.hero-content .pr-wrap>.search{margin:0 0 28px}
@media (max-height:900px){.hero-content .pr-wrap>.search{margin:0 0 18px}}`;

// "Ask AI" swaps the three filters for one plain-language box.
const askStyles = `
.hero-row>div:has(.search.ai){flex:1 1 640px}
.search.ai{width:min(920px,100%)}
.search.ai .fields{grid-template-columns:1fr auto}
.search.ai .pr-field:nth-child(2),.search.ai .pr-field:nth-child(3){display:none}
@media (max-width:680px){.search.ai .fields{grid-template-columns:1fr}.tabs{flex-wrap:wrap}}`;

/** Connects the hero's search box to the listing service. */
function wireSearch(root: HTMLElement, onSearch: (q: Query) => void, onAsk: (text: string) => void) {
  const form = root.querySelector<HTMLFormElement>("form.search")!;
  const input = form.querySelector("input")!;
  const [configuration, budget] = form.querySelectorAll("select");
  const tabs = [...form.querySelectorAll<HTMLButtonElement>(".tab")];

  input.setAttribute("aria-label", "Location");
  configuration.setAttribute("aria-label", "Configuration");
  budget.setAttribute("aria-label", "Budget");
  // The listing service only knows whole bedrooms.
  [...configuration.options].find((o) => o.text === "1 RK")?.remove();

  const ask = document.createElement("button");
  ask.type = "button";
  ask.className = "tab";
  ask.textContent = "Ask AI";
  form.querySelector(".tabs")!.append(ask);
  const label = form.querySelector("label")!;
  const usual = { label: label.textContent, hint: input.placeholder };

  [...tabs, ask].forEach((tab) =>
    tab.addEventListener("click", () => {
      [...tabs, ask].forEach((other) => other.classList.toggle("on", other === tab));
      const asking = tab === ask;
      form.classList.toggle("ai", asking);
      label.textContent = asking ? "Describe the home you want" : usual.label;
      input.placeholder = asking ? "2 BHK near Chembur, parking, gated society" : usual.hint;
      input.setAttribute("aria-label", label.textContent!);
      input.maxLength = asking ? 300 : 100;
      budget.replaceChildren(...budgetOptions(tab.textContent === "Rent").map((text) => new Option(text)));
    }),
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (form.classList.contains("ai")) {
      if (input.value.trim().length < 3) input.focus();
      else onAsk(input.value.trim());
      return;
    }
    onSearch({
      tab: form.querySelector(".tab.on")?.textContent ?? "Buy",
      location: input.value.trim(),
      configuration: configuration.value,
      budget: budget.value,
    });
  });
}

export default function Redesign() {
  const root = useRef<HTMLDivElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState<{ id: number; query?: Query; text?: string } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stop = startEffects();
    const signIn = el.querySelector<HTMLAnchorElement>(".nav-cta .btn-gold")!;
    signIn.href = "/agent/login";
    signIn.textContent = "Agent Login";
    const show = (next: { query?: Query; text?: string }) => setSearch((old) => ({ id: (old?.id ?? 0) + 1, ...next }));
    wireSearch(el, (query) => show({ query }), (text) => show({ text }));
    el.querySelector(".hero-content .pr-wrap")!.prepend(el.querySelector("form.search")!);
    // Results appear directly under the hero.
    const results = document.createElement("div");
    el.querySelector("#hero")!.after(results);
    setSlot(results);
    return () => {
      stop();
      setSlot(null);
      // Start again from clean markup if the effect runs twice.
      el.innerHTML = html;
    };
  }, []);

  // The styles sit inside the page, so they leave with it and cannot affect other pages.
  return (
    <>
      <link rel="stylesheet" href={fonts} precedence="default" />
      <style dangerouslySetInnerHTML={{ __html: css + fitHero + askStyles + searchFirst }} />
      <div ref={root} dangerouslySetInnerHTML={markup} />
      {slot &&
        search &&
        createPortal(
          search.query ? <SearchResults key={search.id} query={search.query} /> : <AskResults key={search.id} text={search.text!} />,
          slot,
        )}
    </>
  );
}
