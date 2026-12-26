// The design was drawn dark. This makes its colours switchable, with light as the default.
// Under light, the names keep their roles: --ink is the page and --ivory is the text.

const dark = `--ink:#0d0f12;--ink-2:#15181d;--ink-3:#1d2128;--ivory:#f4efe6;--ivory-2:#e9e2d4;--muted:#9a948a;--gold:#c8a56a;--gold-2:#e3c995;--line:rgba(244,239,230,.12);--bg-rgb:13,15,18;--fg-rgb:244,239,230;`;
const light = `--ink:#ffffff;--ink-2:#f7f5f1;--ink-3:#efebe4;--ivory:#16181c;--ivory-2:#2a2d33;--muted:#5f5a52;--gold:#8a6b36;--gold-2:#76592a;--line:rgba(22,24,28,.12);--bg-rgb:255,255,255;--fg-rgb:22,24,28;`;

const isLight = ":root:not([data-home-theme=dark])";

const overrides = `
:root{${light}}
:root[data-home-theme=dark]{${dark}}
/* Cards with white lettering over a photo stay dark in both themes. */
.prop,.band,.coll,.cta-box{${dark}color:var(--ivory)}
/* A white wash only behind the lettering, so the photo keeps its colour elsewhere. */
${isLight} .hero::before{background:
  linear-gradient(90deg,rgba(255,255,255,.86) 0%,rgba(255,255,255,.66) 30%,rgba(255,255,255,0) 62%),
  linear-gradient(180deg,rgba(255,255,255,.85) 0%,rgba(255,255,255,0) 22%,rgba(255,255,255,0) 72%,#fff 100%)}
${isLight} .hero-sub{color:var(--ivory);font-weight:400}
${isLight} .slide-cap{color:var(--ivory);padding:10px 16px;border-radius:12px;background:rgba(255,255,255,.82)}
@media (max-width:680px){${isLight} .hero::before{background:linear-gradient(180deg,rgba(255,255,255,.85) 0%,rgba(255,255,255,.6) 60%,#fff 100%)}}
${isLight} .hscroll{background:var(--ink-2);color:var(--ivory)}
${isLight} .hprogress{background:var(--line)}
${isLight} .hprogress i{background:var(--ivory)}
.post .pimg > img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.4s var(--ease)}
.post:hover .pimg > img{transform:scale(1.08)}
.about-img .badge text{fill:var(--ink)}
.theme-toggle{width:44px;height:44px;flex-shrink:0;border:1px solid var(--line);border-radius:50%;background:none;color:var(--ivory);font-size:18px;cursor:pointer}
.theme-toggle:hover{border-color:var(--ivory)}`;

export const themed = (css: string) =>
  css.replace(/rgba\(244,239,230,/g, "rgba(var(--fg-rgb),").replace(/rgba\(13,15,18,/g, "rgba(var(--bg-rgb),") + overrides;

const KEY = "home-theme";

/** Adds the light/dark button to the nav and remembers the choice. Returns a cleanup. */
export function wireTheme(root: HTMLElement) {
  const page = document.documentElement;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "theme-toggle";

  const apply = (isDark: boolean) => {
    page.dataset.homeTheme = isDark ? "dark" : "light";
    button.textContent = isDark ? "☀" : "☾";
    button.title = isDark ? "Switch to light theme" : "Switch to dark theme";
    button.setAttribute("aria-label", button.title);
  };

  // Storage can be blocked; the theme still switches, it just is not remembered.
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  apply(saved === "dark");

  button.addEventListener("click", () => {
    const isDark = page.dataset.homeTheme !== "dark";
    apply(isDark);
    try {
      localStorage.setItem(KEY, page.dataset.homeTheme!);
    } catch {}
  });
  root.querySelector(".nav-cta")!.prepend(button);

  return () => {
    delete page.dataset.homeTheme;
  };
}
