// The Dark U, small: seven windows in the button. People come and go behind six of them; the u waits.
// Joined: every window lights, the u last, and the button says so.
import { OUT, mk, play, fade, hold } from '../stage.mjs';
import { letter } from '../letters.mjs';
import { layer } from './slot.mjs';

const X = [0, 17, 34, 60, 77, 94, 111], U = 5, ROUND = 3600;
const OFF = [2300, 1100, 3000, 1900, 600, 0, 1500];
const BREAK = [{ offset: 0, opacity: 1 }, { offset: .03, opacity: 0 }, { offset: .3, opacity: 0 }, { offset: .33, opacity: 1 }, { offset: 1, opacity: 1 }];

export function mountButton(el, { light = false, reduced = false } = {}) {
  const s = layer(el, 'bdu', `
.bdu .row{width:125px;height:26px}
.bdu .a{top:0;width:14px;height:24px;border-radius:7px 7px 1.5px 1.5px;overflow:hidden;background:#32247C;box-shadow:0 2px 0 rgba(30,18,90,.5)}
.bdu .l{inset:0;overflow:hidden;opacity:0;background:linear-gradient(#FFC06E,#FFE3AE)}
.bdu .g{left:63px;top:-21px;width:66px;height:66px;opacity:0;background:radial-gradient(closest-side,rgba(255,214,150,${light ? '.45' : '.75'}),rgba(255,190,120,0))}
.bdu .say{font:inherit}`);
  const row = mk(s.root, 'row', `left:${(s.w - 125) / 2}px;top:${(s.h - 24) / 2}px`);
  const glow = mk(row, 'g');
  const lit = X.map((x, i) => {
    const a = mk(row, 'a', `left:${x}px`), text = (ink) => letter('TheClub'[i], 11, ink, 'left:50%;top:7px;transform:translateX(-50%)');
    a.innerHTML = text('#9C8DFF');
    const l = mk(a, 'l', '', text('#2A1430'));
    if (reduced) l.style.opacity = i === U ? 0 : 1;
    else {
      play(a, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: 40 + i * 30, easing: OUT });
      if (i !== U) {
        play(l, [{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: 120 + i * 40, fill: 'forwards' });
        play(l, BREAK, { duration: ROUND, delay: OFF[i] + 200, iterations: Infinity, fill: 'none' });
      }
    }
    return l;
  });
  fade(s.root, 0, 1, reduced ? 1 : 140);
  return {
    stop: s.stop,
    joined: s.ending(() => {
      const say = s.say();
      if (reduced) {
        fade(lit[U], 0, 1, 200);
        fade(row, 1, 0, 180, 300);
        fade(say, 0, 1, 200, 380);
        return 900;
      }
      let n = 0;
      lit.forEach((l, i) => {
        if (i === U) return;
        const now = getComputedStyle(l).opacity;
        hold(l);
        if (now < .99) play(l, [{ opacity: now }, { opacity: 1 }], { duration: 80, delay: 20 * n++ });
      });
      play(lit[U], [{ opacity: 0 }, { opacity: .85, offset: .3 }, { opacity: .35, offset: .5 }, { opacity: 1 }], { duration: 220, delay: 150 });
      play(glow, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.1)', offset: .6 }, { opacity: .7, transform: 'none' }], { duration: 440, delay: 220 });
      play(row, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 180, delay: 700, easing: 'ease-in' });
      s.rise(say, 880);
      /* The words stand for a moment before the thank-you takes their place. */
      return 1350;
    }),
  };
}
