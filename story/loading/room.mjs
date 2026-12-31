// Room for One More: a round table seen from above. One place is always free and the others move up.
// When the page is ready the last chair comes in. It is yours.
import { GO, OUT, mk, night, play, fade, hold, angle, scene } from './stage.mjs';
import { word } from './letters.mjs';

const BEAT = 440, MOVE = 500, BEATS = 30, ROUND = BEAT * BEATS;
/* Five chairs, each with its own colour and darker edge. */
const HUE = [['#8B7DFF', '#5B4CD7'], ['#D9825C', '#9E5638'], ['#F2C98A', '#B98B4C'], ['#5FA79B', '#3C756C'], ['#C98E52', '#8A5A2C']];
const chair = (seat, edge, more = '') => `<svg width="56" height="60" viewBox="0 0 56 60"><rect x="7" y="18" width="42" height="40" rx="13" fill="#000" opacity=".28"/><rect x="7" y="13" width="42" height="40" rx="13" fill="${edge}"/><rect x="9.5" y="14" width="37" height="35" rx="11" fill="${seat}"/>${more}<path d="M7 19Q28-3 49 19" fill="none" stroke="${edge}" stroke-width="10" stroke-linecap="round"/><path d="M8 17.5Q28-4 48 17.5" fill="none" stroke="${seat}" stroke-width="4.5" stroke-linecap="round"/></svg>`;
const CANE = '<path d="M16 24l24 20M26 20l18 15M12 32l20 17M40 24L16 44M30 20L12 35M44 32L24 49" stroke="#C8933F" stroke-width="1.3" fill="none"/>';

export function mount(host, { reduced = false } = {}) {
  const s = scene(host, 'lro', '#432830', `
.lro{background:${night('radial-gradient(80vmax 56vmax at 50% 48%,rgba(150,82,56,.34),rgba(150,82,56,0) 70%)')}}
.lro .boards{inset:0;background:repeating-linear-gradient(90deg,rgba(255,214,170,.12) 0 1px,rgba(255,214,170,0) 1px 47px,rgba(10,4,12,.3) 47px 48px,rgba(255,214,170,0) 48px 64px);-webkit-mask-image:radial-gradient(95% 62% at 50% 56%,#000 20%,transparent 78%);mask-image:radial-gradient(95% 62% at 50% 56%,#000 20%,transparent 78%)}
.lro .warm{left:-120px;top:170px;width:600px;height:420px;background:radial-gradient(closest-side,rgba(242,166,90,.28),rgba(242,166,90,.1) 55%,rgba(242,166,90,0))}
.lro .o{left:50px;top:5px;width:260px;height:260px}
.lro .c{left:102px;top:4px;width:56px;height:60px}
.lro .pool{left:-60px;top:-105px;width:480px;height:480px;background:radial-gradient(closest-side,rgba(242,166,90,.34),rgba(242,166,90,.1) 55%,rgba(242,166,90,0))}
.lro .tab{left:104px;top:59px;width:152px;height:152px;border-radius:50%;background:radial-gradient(circle at 46% 40%,rgba(255,226,170,.55),rgba(255,226,170,0) 46%),repeating-radial-gradient(circle at 58% 66%,rgba(74,36,14,0) 0 11px,rgba(74,36,14,.13) 12px 13px),linear-gradient(150deg,#C07C45,#8A5230 60%,#6B3E24);box-shadow:0 0 0 3px #5A321C,0 14px 30px rgba(0,0,0,.55)}
.lro .p{width:22px;height:22px;border-radius:50%;background:#F3E6CF;box-shadow:inset 0 0 0 3px #F3E6CF,inset 0 0 0 4px #CDB99A,0 2px 3px rgba(40,16,4,.4)}
.lro .tea{left:163px;top:118px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle,#FFF3D6 0 4px,#FFC987 6px,#B86B2E 13px,#7A431F 16px,rgba(122,67,31,0) 17px)}
.lro .sh{left:120px;top:75px;width:120px;height:120px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,220,160,.42),rgba(255,200,120,0))}
.lro .spot{left:90px;top:145px;width:180px;height:170px;opacity:0;background:radial-gradient(closest-side,rgba(255,200,120,.6),rgba(255,180,90,.22) 52%,rgba(255,180,90,0))}`, 360, 320, .44);
  /* The floor of the room, seen from above as the table is. */
  s.root.insertBefore(mk(s.root, 'boards'), s.box);
  const all = mk(s.box, '', 'inset:0;transform-origin:180px 135px');
  mk(all, 'warm');
  mk(all, 'pool');
  const spot = mk(all, 'spot');
  const seat = (deg, colours, more) => {
    const o = mk(all, 'o', `transform:rotate(${deg}deg)`), i = mk(o, 'c', '', chair(...colours, more));
    return { o, i };
  };
  const chairs = HUE.map((c, n) => seat([0, 60, 120, 240, 300][n], c));
  const mine = seat(180, ['#FFD48F', '#E0A04E'], CANE);
  mine.o.style.opacity = reduced ? 1 : 0;
  mk(all, 'tab');
  for (let n = 0; n < 6; n++) {
    const a = n * Math.PI / 3;
    mk(all, 'p', `left:${180 + 52 * Math.sin(a) - 11}px;top:${135 - 52 * Math.cos(a) - 11}px`);
  }
  const shine = mk(all, 'sh');
  mk(all, 'tea');
  mk(s.box, '', 'inset:0', word(176, '#FFEFD6', 'left:92px;top:280px'));
  if (reduced) {
    spot.style.opacity = 1;
  } else {
    play(shine, [{ opacity: .6 }, { opacity: 1 }, { opacity: .6 }], { duration: 2600, iterations: Infinity, easing: 'ease-in-out' });
    /* Beat by beat, the chair next to the free place gets up and moves into it. After thirty beats all is as it began. */
    const at = [0, 1, 2, 4, 5], turns = at.map((p) => [{ offset: 0, transform: `rotate(${p * 60}deg)` }]), steps = at.map(() => [{ offset: 0, transform: 'none' }]), deg = at.map((p) => p * 60);
    for (let n = 0, free = 3; n < BEATS; n++) {
      const from = (free + 1) % 6, i = at.indexOf(from), t0 = n * BEAT / ROUND, t1 = Math.min(1, (n * BEAT + MOVE) / ROUND), m = t1 - t0;
      turns[i].push({ offset: t0, transform: `rotate(${deg[i]}deg)`, easing: 'cubic-bezier(.5,0,.2,1)' });
      deg[i] -= 60;
      turns[i].push({ offset: t1, transform: `rotate(${deg[i]}deg)` });
      steps[i].push({ offset: t0, transform: 'none', easing: 'ease-out' }, { offset: t0 + m * .35, transform: 'translateY(-14px) rotate(-8deg)', easing: 'ease-in-out' }, { offset: t0 + m * .7, transform: 'translateY(-12px) rotate(5deg)', easing: 'ease-in' }, { offset: t1, transform: 'none' });
      at[i] = free;
      free = from;
    }
    chairs.forEach((c, i) => {
      const o = { duration: ROUND, delay: 120, iterations: Infinity };
      play(c.o, [...turns[i], { offset: 1, transform: `rotate(${deg[i]}deg)` }], o);
      play(c.i, [...steps[i], { offset: 1, transform: 'none' }], o);
    });
  }
  s.say(330);
  return {
    destroy: s.destroy,
    finish: s.finish(() => {
      if (reduced) return fade(s.root, 1, 0, 320);
      const now = chairs.map((c) => (angle(c.o) + 360) % 360);
      chairs.forEach((c) => { hold(c.o); hold(c.i); });
      /* The free place goes to the front: everybody takes the shortest way round, and nobody passes anybody. */
      const order = [0, 1, 2, 3, 4].sort((a, b) => now[a] - now[b]), places = [0, 60, 120, 240, 300];
      const short = (from, to) => ((to - from) % 360 + 540) % 360 - 180;
      let best = null;
      for (let k = 0; k < 5; k++) {
        const ways = order.map((c, n) => short(now[c], places[(n + k) % 5])), far = ways.reduce((sum, d) => sum + Math.abs(d), 0);
        if (!best || far < best.far) best = { far, ways };
      }
      order.forEach((c, n) => {
        play(chairs[c].o, [{ transform: `rotate(${now[c]}deg)` }, { transform: `rotate(${now[c] + best.ways[n]}deg)` }], { duration: 240, easing: OUT });
        play(chairs[c].i, [{ transform: chairs[c].i.style.transform || 'none' }, { transform: 'none' }], 200);
      });
      fade(mine.o, 0, 1, 120, 60);
      play(mine.i, [{ transform: 'translateY(-44px) rotate(10deg) scale(1.16)' }, { transform: 'translateY(3px) rotate(-2deg) scale(1.08)', offset: .72 }, { transform: 'translateY(0) rotate(0deg) scale(1.08)' }], { duration: 300, delay: 60, easing: OUT });
      fade(spot, 0, 1, 180, 180);
      play(all, [{ transform: 'none' }, { transform: 'scale(2.4) rotate(14deg)' }], { duration: 380, delay: 300, easing: GO });
      return fade(s.root, 1, 0, 290, 340, 'ease-in-out');
    }),
  };
}
