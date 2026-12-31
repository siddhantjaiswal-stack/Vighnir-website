// The Shutter: a closed shop, our name punched through the metal with the light behind it. It opens a little,
// somebody walks past inside, and when the page is ready the shutter goes up.
import { OUT, GROUND, mk, night, play, fade, hold, scene } from './stage.mjs';
import { name, WIDE } from './letters.mjs';

/* A leg from the knee down and its shoe, seen from the side, walking to the right: 60 wide, the sole on the lower edge. */
const leg = (h) => `<svg width="60" height="${h}" viewBox="0 0 60 ${h}" style="left:-22px;top:${-h}px"><path fill="#2B1020" d="M13 0H32L29 ${h - 17}L27 ${h - 9}H15L16 ${h - 17}Z"/><path fill="#190A16" d="M14 ${h - 13}H28Q33 ${h - 8} 45 ${h - 7}Q54 ${h - 5} 53 ${h}H14Q11 ${h - 6} 14 ${h - 13}Z"/></svg>`;

export function mount(host, { reduced = false } = {}) {
  /* Where the shutter and what is under it end. Open, it stands "gap" higher than shut, and the strip of light shows there. The floor takes the rest
     of the screen; while the cookie question lies there, the edge stands just above it, so that the light is still seen. */
  let D = 0, gap = 0;
  const edge = ({ H, V }) => {
    gap = Math.round(Math.max(58, Math.min(100, .11 * H)));
    D = Math.round(V < H ? V - 12 : H - Math.max(40, Math.min(90, .07 * H)));
  };
  /* The sign goes up with the door, so its place is the middle of the door that is left, counted from before it has moved. */
  const s = scene(host, 'lsh', '#5A2E2C', `
.lsh{background:${night('radial-gradient(60vmax 40vmax at 50% 90%,rgba(242,166,90,.16),rgba(242,166,90,0) 70%)')}}
.lsh .up{left:0;right:0;top:0;background:repeating-linear-gradient(#3A2A66 0 2px,#2B1D50 2px 11px,#160D2C 11px 13px)}
.lsh .up:after{content:"";position:absolute;inset:0;background:linear-gradient(${GROUND} 0 var(--gap),rgba(20,11,39,.55) calc(var(--gap) + 12%),rgba(20,11,39,0) calc(var(--gap) + 32%)),linear-gradient(90deg,rgba(9,4,20,.6),rgba(9,4,20,0) 22% 78%,rgba(9,4,20,.6))}
.lsh .in{left:0;right:0;top:0;overflow:hidden;background:radial-gradient(90% 320px at 50% 100%,#FFF0CB,#FFCF86 34%,#EB9A4C 70%,#8E4A26)}
.lsh .by{left:50%;width:0;height:0}
.lsh .cast{left:-34px;top:-3px;width:76px;height:96px;background:radial-gradient(50% 100% at 50% 0,rgba(12,5,14,.75),rgba(12,5,14,.38) 45%,rgba(12,5,14,0))}
.lsh .fl{left:0;right:0;bottom:0;background:linear-gradient(#C98048,#8A4A32 20px,var(--foot) 56px)}
.lsh:after{height:40px}
.lsh .fl i{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,200,140,.09) 0 1px,rgba(255,200,140,0) 1px 72px);-webkit-mask-image:linear-gradient(#000,transparent 130px);mask-image:linear-gradient(#000,transparent 130px)}
.lsh .sp{left:-10%;right:-10%;top:0;height:200px;background:radial-gradient(52% 100% at 50% 0,rgba(255,196,124,.66),rgba(242,166,90,.24) 52%,rgba(242,166,90,0))}
.lsh .rail{left:0;right:0;bottom:0;height:11px;z-index:1;background:linear-gradient(#6553A8,#3A2A66 45%,#1C1238)}
.lsh .rail i{position:absolute;left:50%;top:3px;width:52px;height:5px;margin-left:-26px;border-radius:3px;background:#A99BFF}`, 360, 92, (size) => { edge(size); return (D - gap) * .46 + gap; }, Math.min(1.8, Math.max(1, (host.clientHeight || innerHeight) / 360)));
  const { W } = s.size();
  const room = mk(s.root, 'in', `height:${D}px`);
  const floor = mk(s.root, 'fl', `top:${D}px`, '<i></i>');
  const spill = mk(floor, 'sp');
  /* Somebody inside, from the knees down, and the shadows the light throws from their feet out onto the floor. */
  const by = mk(s.root, 'by', `top:${D}px`);
  const feet = [-17, 17].map((x) => {
    const foot = mk(by, '', `left:${x}px;top:0;width:0;height:0`);
    mk(foot, 'cast');
    mk(foot, '', 'left:0;top:0;width:0;height:0', leg(gap + 16));
    return foot;
  });
  const up = mk(s.root, 'up', `height:${D}px;--gap:${gap}px`);
  mk(up, 'rail', '', '<i></i>');
  const sign = mk(up, '');
  sign.append(s.box);
  /* The name: metal with holes in it, and the light of the shop behind. */
  const dots = 'lsh' + Math.random().toString(36).slice(2, 7);
  const glow = `<g fill="none" stroke="#F2A65A" stroke-linejoin="round"><g stroke-width="150" stroke-opacity=".07">${name()}</g><g stroke-width="70" stroke-opacity=".12">${name()}</g></g>`;
  s.box.innerHTML = `<svg viewBox="0 -740 ${WIDE} 760" width="288" height="${(288 * 760 / WIDE).toFixed(1)}" style="left:36px;top:18px">
<defs><pattern id="${dots}" width="66" height="66" patternUnits="userSpaceOnUse"><circle cx="33" cy="33" r="30" fill="#FFE2AE"/></pattern></defs>${glow}
<g fill="#C9854E" fill-opacity=".62">${name()}</g><g fill="url(#${dots})">${name()}</g></svg>`;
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
    const down = { transform: 'translate(0,0) rotate(0deg)' }, lifted = { transform: 'translate(5px,-7px) rotate(-7deg)' };
    feet.forEach((foot, n) => {
      const walk = [0, .06, .12, .18, .24, .3, .36, .58, .64, .7, .76, .82, .88, .94, 1];
      play(foot, walk.map((offset, i) => ({ offset, ...(offset !== .36 && offset !== .58 && offset < 1 && (i + n) % 2 ? lifted : down) })), o);
    });
  }
  s.say(90, up);
  /* A phone that is turned while it loads: the edge moves with the screen, or it would run through the name. */
  const turned = () => {
    edge(s.size());
    up.style.setProperty('--gap', `${gap}px`);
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
