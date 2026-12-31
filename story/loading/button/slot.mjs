// What the button animations share: a layer that lies exactly over the button (the button keeps its size), the happy
// ending's words, and a clean way out. "el" is the button, or an element that fills it.
import { OUT, mk, play, fade } from '../stage.mjs';

export function layer(el, p, css) {
  const button = el.closest('button') || el;
  /* The layer needs something to lie in: the element itself, or the button if the element has no size of its own. */
  const host = el.clientHeight < 20 ? button : el;
  if (getComputedStyle(host).position === 'static') {
    host.style.position = 'relative';
    host.dataset.wlMoved = '';
  }
  /* The button's own words, without anything an animation has put in. */
  const copy = button.cloneNode(true);
  copy.querySelectorAll('[data-wl],[data-busy],style').forEach((n) => n.remove());
  const words = copy.textContent.trim();
  const root = mk(el, p);
  root.setAttribute('aria-hidden', 'true');
  root.dataset.wl = '';
  root.style.borderRadius = getComputedStyle(button).borderRadius;
  root.innerHTML = `<style>.${p},.${p} *{box-sizing:border-box;margin:0;padding:0;border:0}.${p}{position:absolute;inset:0;overflow:hidden;isolation:isolate;pointer-events:none;background:#6C5CE7;color:#fff;text-align:left;text-shadow:none}.${p} div{position:absolute;display:block}.${p} svg{position:absolute;display:block;max-width:none;overflow:visible}.${p} .say{inset:0;display:flex;align-items:center;justify-content:center;white-space:nowrap;line-height:1.2;opacity:0}${css}</style>`;
  const w = root.offsetWidth, h = root.offsetHeight;
  let gone = false, joining = null, free = null, timer = 0;
  const remove = () => {
    clearTimeout(timer);
    root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    root.remove();
    if ('wlMoved' in host.dataset && !host.querySelector('[data-wl]')) {
      delete host.dataset.wlMoved;
      host.style.position = '';
      if (!host.getAttribute('style')) host.removeAttribute('style');
    }
    free?.();
  };
  return {
    root, w, h, words,
    say(text = 'You’re on the list') {
      const n = mk(root, 'say');
      n.textContent = text;
      return n;
    },
    rise: (n, delay = 0, duration = 220) => play(n, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration, delay, easing: OUT }),
    /* The happy ending: run() draws it and returns how long it takes. */
    ending: (run) => () => joining || (joining = new Promise((res) => {
      if (gone) return res();
      free = res;
      const ms = run();
      const last = play(root, [{ opacity: 1 }, { opacity: 1 }], ms);
      timer = setTimeout(res, ms + 1000);
      last.finished.then(() => { clearTimeout(timer); res(); }, res);
    })),
    /* Refused, a fault, or a box to tick: it goes quietly and the button is as it was. */
    stop() {
      if (gone) return;
      gone = true;
      free?.();
      root.getAnimations({ subtree: true }).forEach((a) => a.pause());
      fade(root, 1, 0, 150).finished.then(remove, remove);
      timer = setTimeout(remove, 400);
    },
  };
}
