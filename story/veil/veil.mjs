// The start of all four pages, built into each page by scripts/story-build.mjs: an empty screen over everything (#veil), in which the start script
// (boot.js) lets one loading animation run, and under it the design's first view: its own still picture and its first words, from plain HTML and CSS,
// so that the page is worth looking at before its code has arrived or its 3D world is built. Nothing here waits for a press, and nothing makes a sound.
//
// Per design:
//   say       the line of words under the loading animation
//   still     the picture of the first view: [wide, upright], the same files the design itself shows while its world is built
//   tall      from which window shape on the design takes its upright picture (as the design itself decides)
//   ready     "the world, or the page of still pictures, is there"
//   classes   the classes the design's code sets on <html> when it starts, set at once so that nothing moves when it does
//   calm      the same for somebody who asked for less movement
//   css       the first view; $long is how much longer the story's scenes are on this device (story/shared/length.ts)
import { GROUND } from '../loading/stage.mjs';

export const VEIL = {
  'hosts-table': {
    say: 'Laying the table for two',
    still: ['story/hosts-table/stills/w-first.webp', 'story/hosts-table/stills/t-first.webp'],
    tall: '(max-aspect-ratio: 85/100)',
    ready: 'html.stage.ready,html.flat',
    classes: ['stage'], calm: ['flat'],
    /* Words with no style yet have not been taken over by the story. The sections get the height the story will give them: a reader who
       scrolls early is where the story then looks. The wall with the answers is not scrolled past before its time, and the picture comes in softly. */
    css: ({ wide, tall, heights }) => `html.first.stage:not(.ready) .world{background:#0B0614 url(${wide}) center/cover no-repeat}
@media (max-aspect-ratio:85/100){html.first.stage:not(.ready) .world{background-image:url(${tall})}}
html.first.stage [data-s=first] .words:not([style]){opacity:1;pointer-events:auto}
html.first.flat [data-s=first]{background:url(${wide}) center/cover}
@media (max-aspect-ratio:85/100){html.first.flat [data-s=first]{background-image:url(${tall})}}
${heights.map(([name, screens]) => `html.first.stage [data-s=${name}]{height:calc(${screens} * var(--club-long) * 100vh)}`).join('')}
@media (min-aspect-ratio:85/100){html.first.stage:not(.ready) .bar .btn.small:not(:focus){opacity:0;visibility:hidden}}
html.stage .world canvas{transition:opacity .6s}`,
  },
  'day-things': {
    say: 'Warming up the radio',
    still: ['story/day-things/stills/wide-hero.webp', 'story/day-things/stills/tall-hero.webp'],
    tall: '(max-aspect-ratio: 4/5)',
    ready: 'html.on,html.flat',
    classes: ['live'], calm: ['flat'],
    /* The scenes lie over each other until the code shows one at a time: until the world stands, only the first is there, and it stays
       on the screen for a reader who scrolls early (to the end of the story's track, so it never lies over the answers). Behind it the
       still picture, which fades after the world has faded in over it. On a wide screen the last section stands on that dark picture, so
       its words are light until then. */
    css: ({ wide, tall, long }) => `html.first body::before{content:"";position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;background:url(${wide}) center/cover no-repeat;z-index:0;pointer-events:none}
@media (max-aspect-ratio:4/5){html.first body::before{background-image:url(${tall})}}
html.first.on body::before{opacity:0;visibility:hidden;transition:opacity .2s .55s,visibility 0s .75s}
html.first.flat body:has(#hero .still img)::before{display:none}
html.first.live:not(.on,.flat) #track{height:calc(${long} * var(--club-long) * 100vh + 100vh)}
html.first.live:not(.on,.flat) #hero{position:sticky;inset:0 0 auto;height:100vh;height:100svh;opacity:1;visibility:visible;transition:none}
html.first.live:not(.on,.flat) #hero .words{pointer-events:auto}
@media (min-aspect-ratio:4/5){html.first.live:not(.on,.flat) #join{--ink:#fbf8f4}}
@media (max-aspect-ratio:4/5){html.first.live:not(.on,.flat) .bar>.btn:not(:focus){visibility:hidden}}`,
  },
  'day-street': {
    say: 'Waking up the street',
    still: ['story/day-street/stills/w-o0_78.webp', 'story/day-street/stills/t-o0_78.webp'],
    tall: '(max-aspect-ratio: 9/10)',
    ready: 'html.ready,html.nogl,html.flat',
    classes: ['js'], calm: ['js', 'flat', 'still'],
    /* The design's own held pictures lie in .plates; this one is there before they are. They go only after the world has faded in. */
    css: ({ wide, tall }) => `html.first .plates{background:url(${wide}) center/cover no-repeat}
@media (max-aspect-ratio:9/10){html.first .plates{background-image:url(${tall})}}
html.first main{--long:var(--club-long)}
html.first.ready .plates{display:block;opacity:0;visibility:hidden;transition:opacity .25s .7s,visibility 0s .95s}`,
  },
  'hosts-corridor': {
    say: 'Switching on the first light',
    still: ['story/hosts-corridor/assets/s-wide-0.webp', 'story/hosts-corridor/assets/s-tall-0.webp'],
    tall: '(max-aspect-ratio: 21/20)',
    ready: 'html.live,html.flat',
    classes: [], calm: [],
    /* "bare-words": the code has not put the words up yet. The still picture is the same as the design's own poster. */
    css: ({ wide, tall, long }) => `html.first body::before{content:"";position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;background:url(${wide}) center/cover no-repeat;z-index:0;pointer-events:none}
@media (max-aspect-ratio:21/20){html.first body::before{background-image:url(${tall})}}
html.first:not(.flat) #track{height:calc(${long} * var(--club-long) * 100vh + 100vh)}
html.first:not(.words-up,.flat) .s.hero{opacity:1;visibility:visible;transition:none}
html.first.live #poster{display:block;opacity:0;visibility:hidden;transition:opacity .2s .5s,visibility 0s .7s}
html.first.live body::before,html.first.flat body::before{opacity:0;visibility:hidden;transition:opacity .2s .5s,visibility 0s .7s}`,
  },
};

const css = (o, v) => `#veil{position:fixed;inset:0;z-index:2147483000;overflow:hidden;contain:strict;touch-action:none;overscroll-behavior:contain}
#veil:empty{background:${GROUND}}
#veil.open{pointer-events:none}
html.veiled,html.veiled body{background-color:${GROUND}!important}
html.veil-early:not(.stage,.flat,.live,.ready) main{padding:88px 6vw;max-width:46rem}
html.first{--club-long:${v.longer}}@media (pointer:coarse) and (hover:none){html.first{--club-long:1}}
@media ${v.phone}{html.first{--club-long:${v.shorter}}}
${o.css(v)}`.replace(/\n/g, '');

const attribute = (value) => JSON.stringify(value).replaceAll('&', '&amp;').replaceAll("'", '&#39;').replaceAll('<', '&lt;');

/**
 * id: the design. v: wide, tall (the addresses of its still pictures), long (screens of scrolling of its scenes), heights (hosts-table:
 * each scene's), longer (how much longer on a computer), shorter and phone (how much shorter on a phone, and what a phone is: length.ts),
 * plain (styles of the plain page), script (boot.js, bundled).
 */
export const veil = (id, v) => {
  const o = VEIL[id];
  const start = { ready: o.ready, classes: o.classes, calm: o.calm, still: [v.wide, v.tall], tall: o.tall, plain: v.plain };
  return {
    css: css(o, v),
    html: `<div id="veil" aria-hidden="true" data-say="${o.say}" data-start='${attribute(start)}'></div><noscript><style>#veil{display:none}</style></noscript><script>${v.script}</script>`,
  };
};
