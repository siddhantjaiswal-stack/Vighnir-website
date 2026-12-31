// The Shutter, small: the button is the shutter. It goes up at once, and in the light behind it somebody is busy.
// Joined: the shutter rolls away and the words stand in the light.
import { OUT, mk, play, fade } from '../stage.mjs';
import { layer } from './slot.mjs';

export function mountButton(el, { reduced = false } = {}) {
  const s = layer(el, 'bsh', `
.bsh{background:radial-gradient(70% 160% at 50% 100%,#FFF0CB,#FFD48F 55%,#F0A657);color:#2A1430}
.bsh .by{bottom:0;left:0;width:36px;height:24px}
.bsh .by div{bottom:-3px;width:17px;height:27px;background:radial-gradient(50% 62% at 50% 100%,rgba(84,30,14,.95),rgba(104,44,24,.62) 58%,rgba(104,44,24,0))}
.bsh .say{top:4px}
.bsh .up{inset:0;background:repeating-linear-gradient(#7667F0 0 1px,#6C5CE7 1px 7px,#5747D2 7px 8.5px,#4C3DC4 8.5px 9px);box-shadow:0 4px 9px -3px rgba(60,22,20,.55);color:#fff;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.bsh .up i{position:absolute;left:0;right:0;bottom:0;height:3px;background:#3F319F}
.bsh .up i:after{content:"";position:absolute;left:50%;top:0;width:30px;margin-left:-15px;height:3px;border-radius:2px;background:#C9BFFF}`);
  const by = mk(s.root, 'by', 'opacity:0');
  /* Somebody inside, seen as the shadows of two feet. */
  const feet = [2, 19].map((x) => mk(by, '', `left:${x}px`));
  const wait = s.say('One moment');
  const up = mk(s.root, 'up');
  up.textContent = s.words;
  up.append(document.createElement('i'));
  /* What is left of it at the top once it is up. */
  const open = `translateY(${9 - s.h}px)`;
  if (reduced) {
    up.style.transform = open;
    up.style.color = 'transparent';
    wait.style.opacity = 1;
  } else {
    play(up, [{ transform: 'none' }, { transform: `translateY(${5 - s.h}px)`, offset: .74 }, { transform: open }], { duration: 380, delay: 40, easing: 'cubic-bezier(.4,0,.25,1)' });
    fade(wait, 0, 1, 180, 180);
    fade(by, 0, 1, 220, 220);
    play(by, [{ transform: 'translateX(-10px)' }, { transform: `translateX(${s.w - 20}px)` }], { duration: 1700, delay: -350, iterations: Infinity, direction: 'alternate', easing: 'cubic-bezier(.4,.1,.6,.9)' });
    feet.forEach((foot, n) => play(foot, [{ opacity: 1, transform: 'translateY(0)' }, { opacity: .45, transform: 'translateY(-4px)' }], { duration: 170, delay: n * 170, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
  }
  return {
    stop: s.stop,
    joined: s.ending(() => {
      const say = s.say();
      fade(wait, 1, 0, 120);
      if (reduced) {
        fade(say, 0, 1, 200, 80);
        fade(up, 1, 0, 200);
        return 600;
      }
      fade(by, 1, 0, 160);
      s.rise(say, 100, 240);
      play(up, [{ transform: open }, { transform: `translateY(${-s.h - 10}px)` }], { duration: 340, delay: 60, easing: 'cubic-bezier(.55,0,.2,1)' });
      const flash = mk(s.root, '', 'inset:0;background:#FFF8E8;mix-blend-mode:soft-light');
      play(flash, [{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 560, delay: 140, easing: OUT });
      return 700;
    }),
  };
}
