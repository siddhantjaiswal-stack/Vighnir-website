// The Swinging Lamp: the name hides in the dark and a swinging lamp finds it. When the page is ready the lamp
// comes to rest, the whole name is lit, and the light opens into the page.
import { GO, mk, night, play, fade, hold, angle, scene } from './stage.mjs';
import { word } from './letters.mjs';

const SWING = 17, BEAT = 1250;
/* How far from the middle the lamp's light meets the floor at the end of a swing. */
const REACH = 112;
/* Where the cone of light is, seen from the point the cord hangs from. */
const cone = (stops) => `conic-gradient(from 160deg at 180px 40px,${stops})`;
const both = (v) => `-webkit-mask-image:${v};mask-image:${v}`;

export function mount(host, { reduced = false } = {}) {
  const s = scene(host, 'lla', '#3A2236', `
.lla{background:${night('radial-gradient(70vmax 40vmax at 50% 36%,rgba(176,104,96,.24),rgba(176,104,96,0) 70%)')}}
.lla .fl{left:-700px;top:356px;width:1760px;height:900px;background:linear-gradient(rgba(150,118,214,.3) 0 1px,rgba(52,28,58,.55) 1px,rgba(30,16,44,0) 170px)}
.lla .lit{left:-30px;top:348px;width:420px;height:190px;background:radial-gradient(closest-side,rgba(255,190,112,.5),rgba(242,166,90,.2) 50%,rgba(242,166,90,0))}
.lla .t{left:0;top:0;width:360px;height:330px;transform-origin:180px 0}
.lla .beam,.lla .cut{left:0;top:0;width:360px;height:330px;opacity:0}
.lla .beam{background:${cone(`rgba(242,166,90,0) 0deg,rgba(242,166,90,.12) 4.5deg,rgba(255,180,100,.62) 8.5deg,rgba(255,200,130,.66) 20deg,rgba(255,180,100,.62) 31.5deg,rgba(242,166,90,.12) 35.5deg,rgba(242,166,90,0) 40deg`)};${both('linear-gradient(transparent 112px,#000 113px,rgba(0,0,0,.62) 190px,rgba(0,0,0,.3) 270px,transparent 326px)')}}
.lla .cut{${both(cone('transparent 3deg,#000 9deg,#000 31deg,transparent 37deg'))}}
.lla .back{left:0;top:0;width:360px;height:330px;transform-origin:180px 0}
.lla .dust{width:2.5px;height:2.5px;border-radius:50%;background:#FFE2B0;opacity:0}
.lla .pool{left:-30px;top:56px;width:420px;height:340px;opacity:0;background:radial-gradient(closest-side,rgba(242,166,90,.34),rgba(242,166,90,.13) 55%,rgba(242,166,90,0))}
.lla .sun{left:30px;top:80px;width:300px;height:300px;border-radius:50%;opacity:0;background:radial-gradient(circle,rgba(242,166,90,.9),rgba(242,166,90,.5) 34%,rgba(242,166,90,0) 70%)}`, 360, 280, .37, 1.8);
  const all = mk(s.box, '', 'inset:0');
  /* The floor under the lamp, and the light it catches: it goes from side to side as the lamp does. */
  mk(all, 'fl');
  const spot = mk(all, 'lit');
  const pool = mk(all, 'pool'), dim = mk(all, '', `inset:0;opacity:${reduced ? .7 : .14}`, word(214, '#F3EFFB', 'left:73px;top:208px'));
  mk(all, '', 'left:174px;top:-5px;width:12px;height:6px;border-radius:0 0 4px 4px;background:#3A2A60');
  const turn = mk(all, 't'), beam = mk(turn, 'beam'), cut = mk(turn, 'cut');
  /* The bright name turns the other way inside the light, by the same clock: so it stands still and only the light moves. */
  const back = mk(cut, 'back', '', word(214, '#FFEFD6', 'left:73px;top:208px'));
  mk(turn, '', 'left:179px;top:0;width:2px;height:86px;background:#6B5A94');
  mk(turn, '', 'left:152px;top:82px;width:56px;height:34px', '<svg width="56" height="34"><path d="M23 0H33L36 7Q52 12.5 56 29H0Q4 12.5 20 7Z" fill="#6C5CE7"/><path d="M23 0h5L20 8Q9 14 7 29H0Q4 12.5 20 7Z" fill="#9D90FF"/><path d="M36 7Q52 12.5 56 29H44Q43 15 32 8Z" fill="#4C3DC4"/><ellipse cx="28" cy="29.5" rx="27.5" ry="3.6" fill="#FFE9C4"/><ellipse cx="28" cy="29.8" rx="13" ry="2" fill="#fff"/></svg>');
  if (reduced) {
    beam.style.opacity = cut.style.opacity = .8;
  } else {
    for (const e of [beam, cut]) play(e, [{ opacity: 0 }, { opacity: .8, offset: .3 }, { opacity: .3, offset: .6 }, { opacity: 1 }], { duration: 170, delay: 60 });
    const o = { duration: BEAT, delay: 230, iterations: Infinity, direction: 'alternate', easing: 'cubic-bezier(.37,0,.63,1)' };
    play(turn, [{ transform: `rotate(${SWING}deg)` }, { transform: `rotate(${-SWING}deg)` }], o);
    play(back, [{ transform: `rotate(${-SWING}deg)` }, { transform: `rotate(${SWING}deg)` }], o);
    play(spot, [{ transform: `translateX(${-REACH}px)` }, { transform: `translateX(${REACH}px)` }], o);
    [[-16, 150], [9, 168], [-4, 200], [20, 226], [-26, 246]].forEach(([x, y], i) => play(mk(cut, 'dust', `left:${180 + x}px;top:${y}px`), [{ opacity: 0, transform: 'translateY(0)' }, { opacity: .7, offset: .5 }, { opacity: 0, transform: 'translateY(-24px)' }], { duration: 5000, delay: -i * 1000, iterations: Infinity }));
  }
  s.say(268);
  return {
    destroy: s.destroy,
    finish: s.finish(() => {
      if (reduced) { fade(dim, .7, 1, 160); return fade(s.root, 1, 0, 300, 180); }
      const a = angle(turn);
      hold(turn); hold(back);
      /* One small swing past the middle, and rest. */
      const rest = (sign) => [1, .4, -.16, .04, 0].map((v, i) => ({ offset: [0, .34, .68, .88, 1][i], transform: `rotate(${(sign * a * v).toFixed(2)}deg)`, easing: 'ease-in-out' }));
      play(turn, rest(1), 300); play(back, rest(-1), 300);
      hold(spot);
      play(spot, [{ transform: spot.style.transform || 'none' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      /* The dim name turns warm and bright, and stands on as the lamp leaves. */
      dim.firstChild.setAttribute('fill', '#FFE9C9');
      fade(dim, getComputedStyle(dim).opacity, 1, 220, 80);
      fade(pool, 0, 1, 260, 80);
      /* The name in the light would go up with the lamp and be read twice: it is out before the lamp moves. */
      fade(cut, getComputedStyle(cut).opacity, 0, 100, 200);
      play(turn, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-150px)', opacity: 0 }], { duration: 280, delay: 300, easing: 'ease-in', fill: 'forwards' });
      const sun = mk(all, 'sun');
      const { W, H } = s.size();
      play(sun, [{ transform: 'scale(.3)', opacity: 0 }, { opacity: .85, offset: .3 }, { transform: `scale(${Math.max(3, H / W * 3)})`, opacity: 0 }], { duration: 390, delay: 270, easing: GO });
      fade(dim, 1, 0, 220, 380); fade(pool, 1, 0, 220, 400);
      return fade(s.root, 1, 0, 330, 300);
    }),
  };
}
