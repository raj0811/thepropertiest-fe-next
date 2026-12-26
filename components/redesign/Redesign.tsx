"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { searchHref } from "@/lib/search";
import startEffects from "./effects";
import { css, fonts, html } from "./markup";
import { budgetOptions, resultsPage, type Query } from "./search";
import SearchResults from "./SearchResults";
import { themed, wireTheme } from "./theme";

const markup = { __html: html };
const everything: Query = { tab: "All", location: "", configuration: "", budget: "" };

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

const styles = { __html: themed(css + fitHero + askStyles + searchFirst) };

/** Connects the hero's search box to the search page. */
function wireSearch(root: HTMLElement, onAgents: (q: Query) => void) {
  const form = root.querySelector<HTMLFormElement>("form.search")!;
  const input = form.querySelector("input")!;
  const [configuration, budget] = form.querySelectorAll("select");
  const tabs = [...form.querySelectorAll<HTMLButtonElement>(".tab")];

  input.setAttribute("aria-label", "Location");
  configuration.setAttribute("aria-label", "Configuration");
  budget.setAttribute("aria-label", "Budget");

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
      else window.location.assign(searchHref({ q: input.value.trim() }));
      return;
    }
    const query: Query = {
      tab: form.querySelector(".tab.on")?.textContent ?? "Buy",
      location: input.value.trim(),
      configuration: configuration.value,
      budget: budget.value,
    };
    // There is no agent search yet, so that tab answers here.
    if (query.tab === "Find Agent") onAgents(query);
    else window.location.assign(resultsPage(query));
  });
}

export default function Redesign() {
  const root = useRef<HTMLDivElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [allSlot, setAllSlot] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState<{ id: number; query: Query } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stop = startEffects();
    const dropTheme = wireTheme(el);
    const signIn = el.querySelector<HTMLAnchorElement>(".nav-cta .btn-gold")!;
    signIn.href = "/agent/login";
    signIn.textContent = "Agent Login";
    wireSearch(el, (query) => setSearch((old) => ({ id: (old?.id ?? 0) + 1, query })));
    el.querySelector(".hero-content .pr-wrap")!.prepend(el.querySelector("form.search")!);
    // Results appear directly under the hero.
    const results = document.createElement("div");
    el.querySelector("#hero")!.after(results);
    setSlot(results);
    // The full list sits just above "A smarter way to find home".
    const all = document.createElement("div");
    all.id = "all";
    all.style.scrollMarginTop = "80px";
    el.querySelector("#agents")!.before(all);
    setAllSlot(all);
    return () => {
      stop();
      dropTheme();
      setSlot(null);
      setAllSlot(null);
      // Start again from clean markup if the effect runs twice.
      el.innerHTML = html;
    };
  }, []);

  // The styles sit inside the page, so they leave with it and cannot affect other pages.
  return (
    <>
      <link rel="stylesheet" href={fonts} precedence="default" />
      <style dangerouslySetInnerHTML={styles} />
      <div ref={root} dangerouslySetInnerHTML={markup} />
      {allSlot && createPortal(<SearchResults query={everything} title="All properties" />, allSlot)}
      {slot &&
        search &&
        createPortal(
          <SearchResults key={search.id} query={search.query} />,
          slot,
        )}
    </>
  );
}
