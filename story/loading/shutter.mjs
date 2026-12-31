// The Shutter: a closed shop, our name punched through the metal with the light behind it. It opens a little,
// somebody walks past inside, and when the page is ready the shutter goes up.
import { OUT, NIGHT, PAPER, mk, play, fade, hold, scene } from './stage.mjs';
import { name, WIDE } from './letters.mjs';

export function mount(host, { light = false, reduced = false } = {}) {
  const s = scene(host, 'lsh', `
.lsh .up{left:0;right:0;top:0;background:repeating-linear-gradient(${light ? '#D6CEF7 0 2px,#C3B8F0 2px 11px,#A89ADF 11px 13px' : '#3A2A66 0 2px,#2B1D50 2px 11px,#160D2C 11px 13px'})}
.lsh .up:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(9,4,20,${light ? '.16' : '.7'}),rgba(9,4,20,0) 22% 78%,rgba(9,4,20,${light ? '.16' : '.7'})),linear-gradient(rgba(9,4,20,${light ? '.14' : '.55'}),rgba(9,4,20,0) 34%)}
.lsh .in{left:0;right:0;top:0;overflow:hidden;background:radial-gradient(80% 300px at 50% 100%,#FFF0CB,#FFCF86 34%,#EB9A4C 70%,#8E4A26)}
.lsh .by{left:50%;width:0;height:0}
.lsh .ft{left:-23px;width:46px;background:radial-gradient(50% 72% at 50% 100%,rgba(66,22,14,.92),rgba(86,32,18,.6) 52%,rgba(96,40,22,0));transform-origin:50% 100%}
.lsh .cast{left:-34px;top:0;width:68px;height:150px;opacity:${light ? '.45' : '1'};background:radial-gradient(50% 100% at 50% 0,rgba(8,5,14,.8),rgba(8,5,14,.45) 45%,rgba(8,5,14,0))}
.lsh .fl{left:0;right:0;bottom:0;background:${light ? PAPER : NIGHT}}
.lsh .sp{left:-10%;right:-10%;top:0;height:130px;background:radial-gradient(52% 100% at 50% 0,rgba(255,184,104,${light ? '.6' : '.55'}),rgba(242,166,90,.2) 55%,rgba(242,166,90,0))}
.lsh .rail{left:0;right:0;bottom:0;height:11px;z-index:1;background:linear-gradient(#6553A8,#3A2A66 45%,#1C1238)}
.lsh .rail i{position:absolute;left:50%;top:3px;width:52px;height:5px;margin-left:-26px;border-radius:3px;background:#A99BFF}`, 360, 92, .34, 1.8);
  const { W, H } = s.size();
  /* The lower edge of the shutter. On a phone it stays above the cookie question. */
  const edge = () => {
    const { W, H } = s.size();
    return Math.round(W < 700 ? Math.min(.72 * H, Math.max(.6 * H, H - 196)) : .74 * H);
  };
  let D = edge();
  const gap = Math.round(Math.max(52, Math.min(96, .09 * H)));
  const room = mk(s.root, 'in', `height:${D}px`);
  const floor = mk(s.root, 'fl', `top:${D}px`);
  const spill = mk(floor, 'sp');
  /* Somebody inside: the shadows of two feet in the light, and what they cast out onto the street. */
  const by = mk(s.root, 'by', `top:${D}px`);
  const feet = [-20, 22].map((x) => {
    const foot = mk(by, '', `left:${x}px;top:0;width:0;height:0`);
    mk(foot, 'ft', `top:${-gap - 12}px;height:${gap + 12}px`);
    mk(foot, 'cast');
    return foot;
  });
  const up = mk(s.root, 'up', `height:${D}px`);
  mk(up, 'rail', '', '<i></i>');
  const sign = mk(up, '');
  sign.append(s.box);
  /* The name: metal with holes in it, and the light of the shop behind. */
  const dots = 'lsh' + Math.random().toString(36).slice(2, 7);
  const glow = light ? '' : `<g fill="none" stroke="#F2A65A" stroke-linejoin="round"><g stroke-width="150" stroke-opacity=".07">${name()}</g><g stroke-width="70" stroke-opacity=".12">${name()}</g></g>`;
  s.box.innerHTML = `<svg viewBox="0 -740 ${WIDE} 760" width="288" height="${(288 * 760 / WIDE).toFixed(1)}" style="left:36px;top:18px">
<defs><pattern id="${dots}" width="66" height="66" patternUnits="userSpaceOnUse"><circle cx="33" cy="33" r="30" fill="${light ? '#2A1430' : '#FFE2AE'}"/></pattern></defs>${glow}
<g fill="${light ? '#4A2F6E' : '#C9854E'}" fill-opacity="${light ? '.82' : '.62'}">${name()}</g><g fill="url(#${dots})">${name()}</g></svg>`;
  const open = `translateY(${-gap}px)`;
  if (reduced) {
    up.style.transform = open;
    by.style.transform = 'translateX(-20px)';
  } else {
    play(up, [{ transform: 'translateY(0)' }, { transform: open }], { duration: 460, delay: 60, easing: 'cubic-bezier(.2,1.25,.4,1)' });
    /* The arm that holds it gives a little, now and then. */
    play(up, [{ transform: open }, { transform: `translateY(${-gap - 6}px)`, offset: .02 }, { transform: `translateY(${-gap + 3}px)`, offset: .045 }, { transform: open, offset: .09 }, { transform: open }], { duration: 4600, delay: 1500, iterations: Infinity, fill: 'none' });
    play(s.box, [{ opacity: .25 }, { opacity: 1, offset: .35 }, { opacity: .45, offset: .5 }, { opacity: 1 }], { duration: 520, delay: 60 });
    /* In from the left, a short stop to look at something, and on. A foot that is lifted casts less. */
    const far = Math.round(W / 2 + 80), o = { duration: 4400, delay: -1000, iterations: Infinity };
    play(by, [{ transform: `translateX(${-far}px)` }, { transform: 'translateX(-10px)', offset: .36 }, { transform: 'translateX(-10px)', offset: .58 }, { transform: `translateX(${far}px)` }], o);
    const down = { opacity: 1, transform: 'translateX(0) scale(1)' }, lifted = { opacity: .4, transform: 'translateX(6px) scale(.82)' };
    feet.forEach((foot, n) => {
      const walk = [0, .06, .12, .18, .24, .3, .36, .58, .64, .7, .76, .82, .88, .94, 1];
      play(foot, walk.map((offset, i) => ({ offset, ...(offset !== .36 && offset !== .58 && offset < 1 && (i + n) % 2 ? lifted : down) })), o);
    });
  }
  s.say(90, light, up);
  /* A phone that is turned while it loads: the edge moves with the screen, or it would run through the name. */
  const turned = () => {
    D = edge();
    room.style.height = up.style.height = `${D}px`;
    floor.style.top = by.style.top = `${D}px`;
  };
  addEventListener('resize', turned);
  return {
    destroy() { removeEventListener('resize', turned); s.destroy(); },
    finish: s.finish(() => {
      if (reduced) return fade(s.root, 1, 0, 320);
      hold(up);
      fade(by, 1, 0, 140);
      const y = up.style.transform || 'translateY(0)';
      /* Six down first, as an arm pulls, then up and away. */
      play(up, [{ transform: y, easing: 'ease-out' }, { transform: `translateY(${new DOMMatrix(y).m42 + 6}px)`, offset: .14, easing: 'cubic-bezier(.55,0,.2,1)' }, { transform: `translateY(${-D - 16}px)` }], 540);
      play(floor, [{ transform: 'none' }, { transform: 'translateY(34px)' }], { duration: 420, delay: 220, easing: OUT });
      fade(spill, 1, 0, 300, 150);
      return fade(s.root, 1, 0, 390, 235, 'ease-in-out');
    }),
  };
}
