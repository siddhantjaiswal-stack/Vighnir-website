// What the four loading animations share: a full screen layer that brings its own styles, a box in the middle that fits
// any screen, and a clean end. Everything moves by transform and opacity only, so it goes on evenly while the page builds.
export const OUT = 'cubic-bezier(.2,.8,.2,1)', GO = 'cubic-bezier(.6,0,.2,1)';
export const NIGHT = '#0B0614', PAPER = '#ECEAE5';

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

/**
 * p: the prefix of this animation's class names. w, h: the size the picture is drawn in. at: where its middle stands,
 * as a part of the screen's height. It never takes more than a little over half the height, so the lower part stays free.
 */
export function scene(host, p, css, w, h, at = .4, most = 1.5) {
  const root = mk(host, p);
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<style>.${p},.${p} *{box-sizing:border-box;margin:0;padding:0;border:0}.${p}{position:absolute;inset:0;overflow:hidden;text-align:left;pointer-events:none;contain:strict}.${p} div{position:absolute;display:block}.${p} svg{position:absolute;display:block;max-width:none;overflow:visible}.${p} .club-say{left:0;right:0;text-align:center;font:500 16px/24px 'Inter Variable',system-ui,sans-serif}${css}</style>`;
  const size = () => ({ W: host.clientWidth || innerWidth, H: host.clientHeight || innerHeight });
  const box = mk(root, '');
  const fit = () => {
    const { W, H } = size(), k = Math.min(most, W / w, H * .52 / h), top = Math.max(H * at - h / 2, (h * k - h) / 2 + H * .06);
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
    say(y, light, into = root) {
      if (!host.dataset.say) return;
      const n = mk(into, 'club-say', `color:${light ? '#4A2352' : '#C9BFE0'}`);
      n.textContent = host.dataset.say;
      under = { n, y };
      fit();
    },
    /* The end: "last" is the animation after which nothing is to be seen. In a hidden tab it never ends by itself. */
    finish: (run) => () => done || (done = new Promise((res) => {
      free = res;
      if (under) fade(under.n, 1, 0, 150);
      const last = run();
      timer = setTimeout(res, 2000);
      last.finished.then(() => { clearTimeout(timer); res(); }, res);
    })),
    destroy() {
      clearTimeout(timer);
      removeEventListener('resize', fit);
      root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      root.remove();
      free?.();
    },
  };
}
