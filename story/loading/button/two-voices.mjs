// Two Voices, small: two waves, a warm one and a white one, pass each other. Joined: they find each other, become
// one line, and the line stays under the words.
import { OUT, mk, play, fade, hold } from '../stage.mjs';
import { layer } from './slot.mjs';

const wave = (colour, width) => `<svg width="224" height="14" viewBox="0 0 224 14" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"><path d="M0 7q7 -7 14 0${'t14 0'.repeat(15)}"/></svg>`;

export function mountButton(el, { reduced = false } = {}) {
  const s = layer(el, 'btv', `
.btv .win{width:132px;height:20px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 18% 82%,transparent);mask-image:linear-gradient(90deg,transparent,#000 18% 82%,transparent)}
.btv .h{inset:0}
.btv .w{left:-46px;top:3px;width:224px;height:14px}
.btv .line{height:2.5px;border-radius:2px;background:#fff;opacity:0}
.btv .line div{inset:0;border-radius:inherit;background:#FFD48F;opacity:0}
.btv .say{font:inherit}`);
  const mid = s.h / 2, win = mk(s.root, 'win', `left:${(s.w - 132) / 2}px;top:${mid - 10}px`);
  const tall = mk(win, 'h');
  const voices = [['#FFD48F', 2.6, -28, 900], ['#fff', 2.2, 28, 1200]].map(([colour, width, way, time], n) => {
    const v = mk(tall, 'w', '', wave(colour, width));
    if (reduced) v.style.transform = `translateX(${n * 7}px)`;
    else play(v, [{ transform: 'translateX(0)' }, { transform: `translateX(${way}px)` }], { duration: time, iterations: Infinity });
    return v;
  });
  if (!reduced) {
    play(win, [{ opacity: 0, transform: 'scaleY(.1)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: OUT });
    play(tall, [{ transform: 'scaleY(.6)' }, { transform: 'scaleY(1.1)' }], { duration: 800, delay: 260, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', fill: 'none' });
  }
  fade(s.root, 0, 1, reduced ? 1 : 140);
  return {
    stop: s.stop,
    joined: s.ending(() => {
      const say = s.say();
      const text = document.createRange();
      text.selectNodeContents(say);
      const wide = Math.min(Math.ceil(text.getBoundingClientRect().width), s.w - 24), under = Math.min(s.h - 9, mid + 13);
      const line = mk(s.root, 'line', `left:${(s.w - wide) / 2}px;top:${under}px;width:${wide}px`), warm = mk(line, '');
      if (reduced) {
        fade(win, 1, 0, 160);
        fade(say, 0, 1, 200, 80);
        warm.style.opacity = 1;
        fade(line, 0, 1, 200, 80);
        return 600;
      }
      /* Now both together: the same place, the same step. */
      voices.forEach((v) => { hold(v); play(v, [{ transform: v.style.transform || 'none' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1)' }); });
      hold(tall);
      play(tall, [{ transform: tall.style.transform || 'none' }, { transform: 'scaleY(1.3)', offset: .55 }, { transform: 'scaleY(.05)' }], { duration: 420, delay: 180, easing: 'ease-in-out' });
      fade(win, 1, 0, 80, 560);
      const up = mid - 1.25 - under, narrow = Math.min(1, 104 / wide);
      play(line, [{ opacity: 0, transform: `translateY(${up}px) scaleX(${narrow})` }, { opacity: 1, transform: `translateY(${up}px) scaleX(${narrow})`, offset: .16 }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 540, easing: OUT });
      s.rise(say, 700, 240);
      fade(warm, 0, 1, 240, 760);
      /* The words stand for a moment before the thank-you takes their place. */
      return 1240;
    }),
  };
}
