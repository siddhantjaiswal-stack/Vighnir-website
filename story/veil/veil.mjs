// The loading screen of all four pages. It lies over everything from the first painted picture on, shows our mark with a light running round it, and opens like an iris
// when the page says it is ready. Everything is inside the page itself, so it is there before anything else has arrived.
import { readdirSync } from 'node:fs';
export const VEIL = {
  'hosts-table': { first: ['night-room','day-air','leaves'], ready: 'html.stage.ready,html.flat', say: 'Laying the table for two', glow: '#F2A65A' },
  'day-things': { first: ['street-dawn','leaves','fan-sock'], ready: 'html.on,html.flat', say: 'Warming up the radio', glow: '#F0A050' },
  'day-street': { first: ['street-dawn','leaves','day-air','fan-sock'], ready: 'html.ready,html.nogl,html.flat', say: 'Waking up the street', glow: '#E98F7A' },
  'hosts-corridor': { first: ['day-air','leaves','tank-fill'], ready: 'html.live,html.flat', say: 'Switching on the first light', glow: '#F5D58A' },
};
// Everything that moves here moves by transform and opacity only: the browser does that on a thread of its own, so it goes on evenly while the page builds its world.
const css = (g) => `#veil{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;overflow:hidden;color:#F3EFFB;font:500 16px/1.4 "Inter Variable",Inter,system-ui,sans-serif;text-align:center;touch-action:none;overscroll-behavior:contain;contain:strict}
#veil .bg{position:absolute;inset:0;background:radial-gradient(60vmax 44vmax at 50% 46%,color-mix(in srgb,${g} 13%,#0B0614),#0B0614 70%);will-change:opacity}
#veil .hole{position:absolute;left:50%;top:46%;width:60vmax;height:60vmax;margin:-30vmax 0 0 -30vmax;background:radial-gradient(circle,transparent 0 7%,#0B0614 24%);transform:scale(3.4);opacity:0;will-change:transform,opacity}
#veil .in{position:relative;display:grid;justify-items:center;will-change:transform,opacity}
#veil .m{position:relative;width:132px;height:132px}
#veil .ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 34%,rgba(139,125,255,.10) 46%,#8B7DFF 82%,#E3DCFF 99%,transparent 100%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 1.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 1.5px));animation:vr 1.5s linear infinite;will-change:transform}
#veil .m svg{position:absolute;left:33px;top:27px;width:66px;height:79px;overflow:visible}
#veil .m .q{opacity:.22;animation:vq 1.8s ease-in-out infinite;will-change:opacity}
#veil .m .q2{animation-delay:.16s}#veil .m .q3{animation-delay:.32s}#veil .m .q4{animation-delay:.48s}
@keyframes vr{to{transform:rotate(1turn)}}@keyframes vq{0%,100%{opacity:.22}38%,62%{opacity:1}}
#veil b{margin-top:22px;font:600 32px/1 "Fraunces Variable",Fraunces,Georgia,serif;letter-spacing:-.01em}
#veil p{margin:14px 0 0;color:#C9BFE0;height:24px}
#veil .go{display:grid;justify-items:center;gap:6px;height:112px;margin-top:20px;opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .4s,transform .4s cubic-bezier(.2,.7,.2,1)}#veil.ask .go{opacity:1;transform:none;pointer-events:auto}
#veil.ask p{opacity:0;transition:opacity .25s}#veil.ask .ring{animation-play-state:paused;opacity:.0;transition:opacity .4s}#veil.ask .m .q{animation:none;opacity:1}
#veil button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}#veil .yes{display:inline-flex;align-items:center;gap:10px;height:56px;padding:0 26px 0 22px;border-radius:16px;background:#F6F3FC;color:#120A20;font-weight:650;font-size:18px;letter-spacing:-.01em;box-shadow:0 10px 34px -8px rgba(125,110,255,.55)}#veil .yes svg{position:static;width:22px;height:22px}#veil .yes:hover{background:#fff}#veil .yes:active{transform:scale(.98)}#veil .no{min-height:44px;padding:0 14px;display:inline-flex;align-items:center;color:#C9BFE0;font-size:15px}#veil .no:hover{color:#fff}#veil button:focus-visible{outline:3px solid #B7ABFF;outline-offset:3px}
#veil.nudge .yes{animation:vn .5s cubic-bezier(.3,0,.3,1)}@keyframes vn{35%{transform:scale(1.06)}}
#veil.open{pointer-events:none}
#veil.open .in{animation:vi .3s ease-in forwards}#veil.open .bg{animation:vb .22s linear .12s forwards}#veil.open .hole{opacity:1;animation:vh .95s cubic-bezier(.6,0,.35,1) .12s both}
@keyframes vi{to{opacity:0;transform:scale(1.08)}}@keyframes vb{to{opacity:0}}@keyframes vh{from{transform:scale(3.4)}to{transform:scale(26)}}
@media (prefers-reduced-motion:reduce){#veil .ring{animation:none;opacity:.5}#veil .m .q{animation:none;opacity:1}#veil.open .hole{display:none}#veil.open .in{animation:vb .3s forwards}#veil.open .bg{animation:vb .3s forwards}}
html.veil-early:not(.stage,.flat,.live,.ready) main{padding:88px 6vw;max-width:46rem}`.replace(/\n/g, '');
const svg = (q, d) => `<svg class="q ${q}" viewBox="2 1 20 24" fill="none" stroke="#A99BFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const mark = `<div class="m"><div class="ring"></div>${svg('q1', '<path d="M12 3L16.500 8.500H7.500L12 3ZM12 8.600V15.900"/>')}${svg('q2', '<circle cx="6" cy="17" r="2.500"/>')}${svg('q3', '<circle cx="12" cy="21" r="2.500"/>')}${svg('q4', '<circle cx="18" cy="17" r="2.500"/>')}</div>`;
// The two buttons are inert and have no handler until they show (class "ask"): pressed while invisible, by keyboard or by code, nothing happens.
const js = (ready, first) => `(()=>{const v=document.getElementById('veil'),h=document.documentElement,t0=performance.now(),q=(x)=>v.querySelector(x);let done=false,asked=false;
const nudge=(e)=>{e.preventDefault();if(asked&&!v.classList.contains('nudge')){v.classList.add('nudge');setTimeout(()=>v.classList.remove('nudge'),520)}};for(const w of['wheel','touchmove'])v.addEventListener(w,nudge,{passive:false});
const open=()=>{if(done)return;done=true;clearInterval(iv);mo.disconnect();v.classList.add('open');setTimeout(()=>v.remove(),1120)};
const ask=()=>{if(asked||done)return;asked=true;clearInterval(iv);const b=document.querySelector('.club-sound:not([hidden])');if(!b){q('.yes span').textContent='Enter';q('.no').hidden=true;q('.yes svg').remove()}const rest=Math.max(200,900-(performance.now()-t0));setTimeout(()=>{q('.go').inert=false;v.classList.add('ask');q('.yes').focus({preventScroll:true,focusVisible:false});
q('.yes').onclick=()=>{const s=document.querySelector('.club-sound:not([hidden])');if(s&&s.getAttribute('aria-pressed')!=='true')s.click();open()};q('.no').onclick=open},rest);for(const u of ${JSON.stringify(first)})fetch(u).catch(()=>{})};
const look=()=>{if(h.matches(${JSON.stringify(ready)}))requestAnimationFrame(()=>requestAnimationFrame(ask))},mo=new MutationObserver(look);mo.observe(h,{attributes:true,attributeFilter:['class']});
const iv=setInterval(()=>{const s=performance.now()-t0;if(s>9000)q('p').textContent='Slow connection. Almost there.';if(s>30000){h.classList.add('veil-early');open()}},1000);look()})()`.replace(/\n/g, '');
const SPEAKER = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.700v4.600h2.800L10 15.800V4.200L5.800 7.700Z" fill="currentColor"/><path d="M12.900 7.600a3.400 3.400 0 0 1 0 4.800M15.200 5.200a6.800 6.800 0 0 1 0 9.600"/></svg>';
/** folder: where the finished files lie (its a/ holds the first sounds) */
export const veil = (id, folder = 'site') => { const o = VEIL[id], all = readdirSync(`${folder}/a`), first = ['switch-on-1', 'switch-on-2', 'switch-on-3', ...o.first].flatMap((n) => { const f = all.filter((x) => x.startsWith(n + '-') && /^-[A-Z0-9]{8}\.m4a$/.test(x.slice(n.length))); return f.length === 1 ? ['/a/' + f[0]] : []; });
  return { css: css(o.glow), html: `<div id="veil" role="dialog" aria-label="The Club"><div class="bg"></div><div class="hole"></div><div class="in">${mark}<b>The Club</b><p role="status">${o.say}</p><div class="go" inert><button type="button" class="yes">${SPEAKER}<span>Enter with sound</span></button><button type="button" class="no">Enter without sound</button></div></div></div><noscript><style>#veil{display:none}</style></noscript><script>${js(o.ready, first)}</script>` }; };
