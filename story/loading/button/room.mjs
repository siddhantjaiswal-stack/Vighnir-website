// Room for One More, small: a table for two. A second chair comes up, politely stops short, steps back and tries
// again. Joined: it takes its place, the lamp comes on, and the button says so.
import { OUT, mk, play, fade, hold } from '../stage.mjs';
import { layer } from './slot.mjs';

const chair = (flip) => `<svg width="16" height="28" viewBox="0 0 16 28" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="transform:scaleX(${flip})"><path d="M2.5 2L4 16V26.5M4 16H13.5V26.5"/></svg>`;

export function mountButton(el, { light = false, reduced = false } = {}) {
  const s = layer(el, 'bro', `
.bro .row{width:96px;height:30px}
.bro .c{top:1px;width:16px;height:28px;transform-origin:50% 100%}
.bro .t{left:20px;top:13px;width:56px;height:3px;border-radius:2px;background:#FFC987}
.bro .t:before,.bro .t:after{content:"";position:absolute;top:2px;width:3px;height:14px;border-radius:2px;background:#FFC987}
.bro .t:before{left:9px}.bro .t:after{right:9px}
.bro .lamp{left:45px;top:1px;width:6px;height:6px;border-radius:50%;background:#FFF1D2;opacity:0}
.bro .lamp:before{content:"";position:absolute;left:-19px;top:-19px;width:44px;height:44px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,176,${light ? '.6' : '.85'}),rgba(255,226,176,0))}
.bro .say{right:auto;font:inherit}`);
  const row = mk(s.root, 'row', `left:${(s.w - 96) / 2}px;top:${(s.h - 30) / 2}px`);
  const table = mk(row, 't');
  const mine = mk(row, 'c', 'left:0', chair(1)), other = mk(row, 'c', 'left:80px', chair(-1));
  const lamp = mk(row, 'lamp');
  const step = (x, y = 0, r = 0) => `translate(${x}px,${y}px) rotate(${r}deg)`;
  if (reduced) other.style.transform = step(14);
  else {
    for (const e of [table, mine]) fade(e, 0, 1, 220);
    /* Three steps up to the table, and it stops a little short. */
    play(other, [{ transform: step(50), opacity: 0 }, { transform: step(44, -2.5, -7), opacity: 1 }, { transform: step(38), opacity: 1 }, { transform: step(32, -2.5, 7) }, { transform: step(26) }, { transform: step(20, -2.5, -7) }, { transform: step(14) }], { duration: 900, delay: 60, easing: 'ease-in-out' });
    play(other, [{ transform: step(14) }, { transform: step(14), offset: .26 }, { transform: step(20, -2.5, 6), offset: .36 }, { transform: step(26), offset: .46 }, { transform: step(26), offset: .66 }, { transform: step(20, -2.5, -6), offset: .74 }, { transform: step(14), offset: .82 }, { transform: step(14) }], { duration: 1900, delay: 960, iterations: Infinity, easing: 'ease-in-out', fill: 'none' });
  }
  fade(s.root, 0, 1, reduced ? 1 : 140);
  return {
    stop: s.stop,
    joined: s.ending(() => {
      const say = s.say();
      const wide = say.scrollWidth, all = 96 + 12 + wide, fits = all <= s.w - 16;
      hold(other);
      if (reduced) other.style.opacity = 1;
      const from = other.style.transform || 'none';
      play(other, [{ transform: from }, { transform: step(4, -5, -5), offset: .55 }, { transform: step(0, 1), offset: .82 }, { transform: step(0) }], { duration: reduced ? 1 : 340, easing: 'ease-in-out' });
      fade(lamp, 0, 1, 140, reduced ? 0 : 320);
      /* The two of them move aside for the words; in a narrow button they make way altogether. */
      const move = reduced ? 1 : 280, at = reduced ? 200 : 640;
      if (fits) {
        const left = (s.w - all) / 2;
        play(row, [{ transform: 'none' }, { transform: `translateX(${left - (s.w - 96) / 2}px)` }], { duration: move, delay: at, easing: OUT });
        say.style.left = `${left + 108}px`;
      } else {
        fade(row, 1, 0, 160, at);
        say.style.left = `${(s.w - wide) / 2}px`;
      }
      s.rise(say, at + 100);
      /* The words stand for a moment before the thank-you takes their place. */
      return at + 540;
    }),
  };
}
