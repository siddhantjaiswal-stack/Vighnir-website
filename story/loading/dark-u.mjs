// The Dark U: a house at night, one letter in each window. Six lights go on and off as people come and go.
// The u stays dark until the page is ready: then it lights, and we walk up to that window and go in.
import { GO, mk, night, play, fade, hold, scene } from './stage.mjs';
import { letter } from './letters.mjs';

const X = [18.5, 63.5, 108.5, 168.5, 213.5, 258.5, 303.5], TOP = 68, U = 5;
const ON = [240, 500, 130, 40, 660, 0, 360], OFF = [2100, 3900, 700, 3000, 4800, 0, 1150];
/* One window's break: out, dark for a while, on again. */
const BREAK = [{ offset: 0, opacity: 1 }, { offset: .02, opacity: 0 }, { offset: .2, opacity: 0 }, { offset: .23, opacity: 1 }, { offset: 1, opacity: 1 }];

export function mount(host, { reduced = false } = {}) {
  const wall = '#3A2A63', dark = '#1A1030', ink = '#5C4994';
  const s = scene(host, 'ldu', '#38223A', `
.ldu{background:${night('radial-gradient(75vmax 42vmax at 50% 40%,rgba(124,86,196,.3),rgba(124,86,196,0) 70%)')}}
.ldu .st{left:-700px;top:204px;width:1760px;height:900px;background:linear-gradient(rgba(150,118,214,.34) 0 1px,rgba(10,5,22,.5) 1px,rgba(10,5,22,0) 190px)}
.ldu .spill{left:-90px;top:148px;width:540px;height:380px;background:radial-gradient(closest-side,rgba(242,166,90,.2),rgba(242,166,90,.08) 55%,rgba(242,166,90,0))}
.ldu .rf{top:207px;width:38px;height:190px;opacity:0;background:repeating-linear-gradient(rgba(27,15,44,0) 0 10px,rgba(27,15,44,.4) 13px,rgba(27,15,44,0) 17px 27px,rgba(27,15,44,.3) 29px,rgba(27,15,44,0) 34px 41px),radial-gradient(50% 100% at 50% 0,rgba(255,196,120,.5),rgba(242,166,90,.18) 55%,rgba(242,166,90,0))}
.ldu .a{width:38px;height:58px;border-radius:19px 19px 3px 3px;overflow:hidden;background:${dark}}
.ldu .l{inset:0;opacity:0;overflow:hidden;background:linear-gradient(#F2A65A,#FFD48F 80%,#FFE3AE)}
.ldu .b{height:3px;left:-700px;width:1760px;background:${wall}}
.ldu .s{height:4px;width:44px;border-radius:1px;background:#4B3880}
.ldu .w{width:24px;height:32px;border-radius:12px 12px 2px 2px;top:6px;background:${wall};opacity:.85}
.ldu .g{width:170px;height:170px;opacity:0;background:radial-gradient(closest-side,rgba(255,190,110,.55),rgba(242,166,90,.2) 45%,rgba(242,166,90,0))}`, 360, 168, .4, 1.9);
  const all = mk(s.box, '', 'inset:0;transform-origin:277.5px 97px');
  for (let x = -640.5; x < 1000; x += 60) mk(all, 'w', `left:${x}px`);
  mk(all, 'b', 'top:46px'); mk(all, 'b', 'top:148px');
  const glow = mk(all, 'g', `left:${X[U] - 66}px;top:${TOP - 56}px`);
  /* The pavement in front of the house, and what each window leaves on it. */
  mk(all, 'st'); mk(all, 'spill');
  const wet = X.map((x) => mk(all, 'rf', `left:${x}px`));
  const lit = X.map((x, i) => {
    const c = 'TheClub'[i], a = mk(all, 'a', `left:${x}px;top:${TOP}px`);
    const text = (ink) => letter(c, 21, ink, `left:50%;top:16px;transform:translateX(-50%)`);
    a.innerHTML = text(ink);
    mk(all, 's', `left:${x - 3}px;top:${TOP + 58}px`);
    return mk(a, 'l', '', text('#2A1430'));
  });
  /* Behind the windows: a curtain that is pulled, and somebody who walks past. */
  const curtain = mk(lit[1], '', 'left:0;top:0;bottom:0;width:38px;background:rgba(190,92,52,.62);transform-origin:0 0;transform:scaleX(.16)');
  const person = mk(lit[3], '', 'left:8px;bottom:0;width:22px;height:26px', '<svg width="22" height="26" fill="#2A1430" fill-opacity=".42"><circle cx="11" cy="7" r="6"/><path d="M0 26c0-8 5-11.5 11-11.5S22 18 22 26z"/></svg>');
  if (reduced) person.style.display = 'none';
  lit.forEach((l, i) => {
    if (i === U) return;
    if (reduced) { l.style.opacity = wet[i].style.opacity = 1; return; }
    for (const e of [l, wet[i]]) {
      play(e, i ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: .9, offset: .25 }, { opacity: .2, offset: .5 }, { opacity: 1 }], { duration: i ? 110 : 240, delay: ON[i], fill: 'forwards' });
      play(e, BREAK, { duration: 6000, delay: OFF[i] + 200, iterations: Infinity, fill: 'none' });
    }
  });
  if (!reduced) {
    play(curtain, [{ transform: 'scaleX(.16)' }, { transform: 'scaleX(1)', offset: .14 }, { transform: 'scaleX(1)', offset: .6 }, { transform: 'scaleX(.16)', offset: .74 }, { transform: 'scaleX(.16)' }], { duration: 3600, delay: 620, iterations: Infinity, easing: 'ease-in-out' });
    play(person, [{ transform: 'translate(-30px,0)' }, { transform: 'translate(-15px,-1.5px)' }, { transform: 'translate(0,0)' }, { transform: 'translate(15px,-1.5px)' }, { transform: 'translate(30px,0)' }], { duration: 2200, delay: -550, iterations: Infinity });
  }
  const u = lit[U];
  s.say(166);
  return {
    destroy: s.destroy,
    finish: s.finish(() => {
      if (reduced) { fade(u, 0, 1, 180); return fade(s.root, 1, 0, 300, 200); }
      let n = 0;
      lit.forEach((l, i) => {
        if (i === U) return;
        const now = getComputedStyle(l).opacity;
        hold(l); hold(wet[i]);
        if (now < .99) for (const e of [l, wet[i]]) play(e, [{ opacity: now }, { opacity: 1 }], { duration: 90, delay: 18 * n++ });
      });
      fade(wet[U], 0, 1, 200, 80);
      play(u, [{ opacity: 0 }, { opacity: .85, offset: .3 }, { opacity: .35, offset: .5 }, { opacity: 1 }], { duration: 220, delay: 50 });
      play(glow, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.15)' }], { duration: 420, delay: 90, easing: 'cubic-bezier(.16,1,.3,1)' });
      /* The whole house comes towards us, the lit window into the middle of the screen. */
      play(all, [{ transform: 'none' }, { transform: 'translate(-97.5px,10px) scale(2.6)' }], { duration: 420, delay: 230, easing: GO });
      /* Only our window grows. The rest of the house and the letters are gone before it is big, or giant cut-off letters would lie over the page. */
      const ours = u.parentNode;
      for (const e of all.children) if (e !== ours && e !== glow) fade(e, getComputedStyle(e).opacity, 0, 120, 250);
      ours.querySelectorAll('svg').forEach((e) => fade(e, 1, 0, 110, 280));
      fade(ours, 1, 0, 200, 340);
      return fade(s.root, 1, 0, 340, 280, 'ease-in-out');
    }),
  };
}
