import { answer, read, signal } from "./choice";

/**
 * The cookie question: a small card at the lower edge. On the home page it comes with the loading screen and stays until
 * it is answered; "Cookie choice" in the foot of every page opens it again. Two buttons that look the same, no answer
 * chosen beforehand, no way to close it that counts as an answer.
 *
 * It never lies over words: while something to read, a button or the address field is underneath, or somebody types, it
 * steps aside (not visible, not reachable with the keyboard) and comes back when the place is free.
 *
 * It lives in a shadow root, and its outer element draws nothing, so that no style of a design or of the site reaches it. Plain code, no React: the home page
 * shows it before React is there.
 */
const STYLE = `
.c{position:fixed;z-index:2147483001;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom));margin:0 auto;width:min(880px,calc(100% - 48px));transition:opacity .25s,transform .25s,visibility 0s}
.aside{opacity:0;visibility:hidden;transform:translateY(12px);transition:opacity .2s,transform .2s,visibility 0s .2s}
.c{box-sizing:border-box;display:flex;align-items:center;gap:12px 24px;padding:14px 16px 14px 20px;border-radius:18px;background:#1A112E;border:1px solid rgba(183,171,255,.3);box-shadow:0 14px 44px -10px rgba(0,0,0,.6);color:#F3EFFB;font:450 15px/1.42 "Inter Variable",Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;text-align:left}
p{margin:0;flex:1;outline:none}
span{display:block}
.s{color:#C9BFE0;font-size:.93em}
code{font:500 12px/1.4 ui-monospace,Menlo,monospace;overflow-wrap:anywhere;user-select:all}
a{color:inherit;text-underline-offset:3px}
.b{display:flex;gap:10px;flex:none}
button{all:unset;box-sizing:border-box;flex:1 0 136px;width:136px;height:44px;border-radius:12px;background:#3A2E5E;color:#fff;font-weight:600;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
button:hover{background:#4A3C75}
button:focus-visible,a:focus-visible{outline:3px solid #B7ABFF;outline-offset:2px}
@media(max-width:700px){.c{width:auto;left:10px;right:10px;margin:0;bottom:max(8px,env(safe-area-inset-bottom));flex-direction:column;align-items:stretch;gap:9px;padding:11px 14px 12px;border-radius:16px;font-size:14px;line-height:1.36}button{width:auto;flex:1 1 0}}
@media(prefers-reduced-motion:reduce){.c,.aside{transition:none;transform:none}}`;

const QUESTION = "We show four different home pages and want to see which one works. May we recognise this browser when it comes back?";
const SIGNAL = "Your browser asks websites not to track it (Do Not Track, or Global Privacy Control). So we don’t ask you, we keep nothing, and we send nothing about your visit to PostHog.";
const PRIVACY = '<a href="/privacy#website">Privacy</a>';

/* What the card must not cover. */
const WORDS = "h1,h2,h3,p,dt,dd,label,input,button,a,address,b";
const ID = "cookie-card";

function covers(box: HTMLElement): boolean {
  /* offset…, not the drawn place: it is moved while it stands aside. */
  const left = box.offsetLeft, top = box.offsetTop, right = left + box.offsetWidth, bottom = top + box.offsetHeight;
  const veil = document.querySelector("#veil:not(.open)");
  if (!veil && document.activeElement?.matches("input,textarea")) return true;
  const places = veil ? veil.querySelectorAll<HTMLElement>("b,p,button") : document.querySelectorAll<HTMLElement>(["header", "main", "footer"].flatMap((q) => WORDS.split(",").map((w) => `${q} ${w}`)).join());
  for (const el of places) {
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3 || r.left >= right || r.right <= left || r.top >= bottom || r.bottom <= top) continue;
    if (veil || (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true } as CheckVisibilityOptions) ?? true)) return true;
  }
  return false;
}

/** opener: the link in the foot that was pressed; without it this is the first question on the home page. */
export function openCard(opener?: HTMLElement): void {
  document.getElementById(ID)?.dispatchEvent(new Event("close"));
  const root = document.documentElement;
  const card = document.createElement("div");
  card.id = ID;
  card.style.cssText = "all:initial!important;display:contents!important";
  const shadow = card.attachShadow({ mode: "open" });
  const said = opener && read();
  const now = !said ? "" : said.answer === "no" ? "<span>Your answer now: no.</span>" : `<span>Your answer now: yes. The id of this browser: <code></code></span>`;
  const no = signal();
  shadow.innerHTML = `<style>${STYLE}</style><div class="c" role="region" aria-label="Cookie choice"><p tabindex="-1">${no ? `<span>${SIGNAL}</span><span class="s">${PRIVACY}</span>` : `<span>${QUESTION}</span>${now}<span class="s">For six months, for people of 18 and over. ${PRIVACY}</span>`}</p><div class="b" role="group" aria-label="Your answer">${no ? '<button type="button">OK</button>' : '<button type="button" value="yes">Yes, that’s fine</button><button type="button" value="no">No, thanks</button>'}</div></div>`;
  const box = shadow.querySelector<HTMLElement>(".c")!;
  const code = shadow.querySelector("code");
  if (code && said?.answer === "yes") code.textContent = said.id;

  let timer = 0;
  const close = () => {
    clearInterval(timer);
    removeEventListener("keydown", escape);
    root.classList.remove("cookie-question");
    card.remove();
  };
  /* Only what was opened by hand can be closed without an answer: then the old one stays. */
  const escape = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    close();
    opener?.focus({ preventScroll: true });
  };
  card.addEventListener("close", close);
  for (const b of shadow.querySelectorAll("button")) {
    b.addEventListener("click", () => {
      close();
      if (b.value) answer(b.value === "yes");
      /* On the loading screen the keyboard goes on with its button. */
      (opener ?? document.querySelector<HTMLElement>("#veil:not(.open) .yes"))?.focus({ preventScroll: true });
    });
  }

  /* On the home page beside the loading screen, inside what React leaves alone: this runs before React has started. */
  const here = document.currentScript?.parentElement;
  if (here && !opener) here.insertBefore(card, document.currentScript);
  else document.body.append(card);

  if (opener) {
    addEventListener("keydown", escape);
    shadow.querySelector("p")!.focus({ preventScroll: true });
    return;
  }
  root.classList.add("cookie-question"); // the loading screen makes room on a small phone: FRAME in scripts/story-build.mjs
  const look = () => box.classList.toggle("aside", !box.matches(":focus-within") && covers(box));
  look();
  timer = window.setInterval(look, 300);
}
