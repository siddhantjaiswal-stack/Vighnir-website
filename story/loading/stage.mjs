// What the four loading animations share: a full screen layer that brings its own styles, a box in the middle that fits
// any screen, and a clean end. Everything moves by transform and opacity only, so it goes on evenly while the page builds.
export const OUT = 'cubic-bezier(.2,.8,.2,1)', GO = 'cubic-bezier(.6,0,.2,1)';
/* The night every loading screen stands on, in every design. GROUND is its colour at the upper edge: the page and the browser's own bars take it
   too (story/veil), so that nothing ends in a band behind the clock. The lower edge ends in each animation's own "foot", the warm colour of its
   floor (scene() below). */
export const GROUND = '#140B27';
/* glow: the animation's own light, as background layers that lie on the night. */
export const night = (glow) => `${glow},linear-gradient(${GROUND},#1C1036 34%,#24142F 66%,var(--foot) 90%)`;

export const mk = (parent, cls, css, html) => {
  const n = document.createElement('div');
  if (cls) n.className = cls;
  if (css) n.style.cssText = css;
  if (html) n.innerHTML = html;
  parent.append(n);
  return n;
};

export const play = (el, frames, o) => el.animate(frames, typeof o === 'number' ? { duration: o, fill: 'both' } : { fill: 'both', ...o });
export const fade = (el, from, to, duration, delay = 0, easing = 'ease-out') => play(el, [{ opacity: from }, { opacity: to }], { duration, delay, easing });

/* Stops an element where it is now, so that the next movement starts from there. */
export const hold = (el) => {
  const s = getComputedStyle(el), t = s.transform, o = s.opacity;
  el.getAnimations().forEach((a) => a.cancel());
  el.style.transform = t === 'none' ? '' : t;
  el.style.opacity = o;
};
export const angle = (el) => { const m = new DOMMatrix(getComputedStyle(el).transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; };

/* Where the cookie question begins, while it lies over the lower part of the screen; the screen's height without it. */
const seen = (H) => {
  const card = document.getElementById('cookie-card')?.shadowRoot?.querySelector('.c:not(.aside)');
  return card && card.offsetTop > H * .4 ? card.offsetTop : H;
};

/**
 * p: the prefix of this animation's class names. foot: the colour of its lower edge. w, h: the size the picture is drawn in. at: where its middle stands, as a part of the height that
 * is seen (above the cookie question while that is there), or a function of the screen that gives it in pixels.
 *
 * Safari on an iPhone does not draw a fixed layer behind its own bar at the lower edge: it fills that part with one colour, the background colour of a
 * fixed element that stands at the edge. That is "sill", a thin strip beside the loading screen in the colour of its foot, and the last lines of the
 * picture run into that colour from edge to edge, so that the floor goes on behind the bar.
 *
 * Safari keeps that colour when the strip is only taken away and the page behind has a picture at its edge, and it does not look again at a strip
 * whose colour changes. So at the end, on an iPhone, a new strip in the night's GROUND takes its place and stays a moment longer than the screen.
 * It has to be as high as the first: Safari did not take the colour of one of 4 px.
 */
export function scene(host, p, foot, css, w, h, at = .45, most = 1.5) {
  const root = mk(host, p);
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<style>.${p},.${p} *{box-sizing:border-box;margin:0;padding:0;border:0}.${p}{--foot:${foot};position:absolute;inset:0;overflow:hidden;text-align:left;pointer-events:none;contain:strict}.${p} div{position:absolute;display:block}.${p} svg{position:absolute;display:block;max-width:none;overflow:visible}.${p} .club-say{left:0;right:0;text-align:center;font:500 16px/24px 'Inter Variable',system-ui,sans-serif;color:#E2DAF5}.${p}:after{content:"";position:absolute;left:0;right:0;bottom:0;height:90px;background:linear-gradient(${foot}00,${foot} calc(100% - 12px))}${css}</style>`;
  const sill = document.createElement('div');
  sill.setAttribute('aria-hidden', 'true');
  sill.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:12px;z-index:2147483000;pointer-events:none;background-color:${foot}`;
  host.after(sill);
  const size = () => { const W = host.clientWidth || innerWidth, H = host.clientHeight || innerHeight; return { W, H, V: seen(H) }; };
  const box = mk(root, '');
  const fit = () => {
    const at_ = size(), { W, V } = at_, k = Math.min(most, W / w, V * .56 / h);
    const middle = typeof at === 'function' ? at(at_) : V * at;
    const top = Math.max(middle - h / 2, (h * k - h) / 2 + V * .06);
    box.style.cssText = `left:${(W - w) / 2}px;top:${top}px;width:${w}px;height:${h}px;transform:scale(${k})`;
    if (under) under.n.style.top = `${top + h / 2 + (under.y - h / 2) * k}px`;
  };
  let under = null;
  fit();
  addEventListener('resize', fit);
  let done = null, timer = 0, free = null;
  return {
    root, box, size,
    /* The design's line of words under the picture (host's data-say), at its own size on every screen. y: in the picture's own
       px. into: the layer it stands on, and moves with; that layer starts at the top left of the screen. */
    say(y, into = root) {
      if (!host.dataset.say) return;
      const n = mk(into, 'club-say');
      n.textContent = host.dataset.say;
      under = { n, y };
      fit();
    },
    /* The end: "last" is the animation after which nothing is to be seen. In a hidden tab it never ends by itself. */
    finish: (run) => () => done || (done = new Promise((res) => {
      free = res;
      if (under) fade(under.n, 1, 0, 150);
      fade(sill, 1, 0, 300, 250);
      const last = run();
      timer = setTimeout(res, 2000);
      last.finished.then(() => { clearTimeout(timer); res(); }, res);
    })),
    destroy() {
      clearTimeout(timer);
      removeEventListener('resize', fit);
      root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      root.remove();
      if (CSS.supports('-webkit-touch-callout', 'none')) {
        const last = sill.cloneNode();
        last.style.backgroundColor = GROUND;
        sill.replaceWith(last);
        setTimeout(() => last.remove(), 1200);
      } else sill.remove();
      free?.();
    },
  };
}
