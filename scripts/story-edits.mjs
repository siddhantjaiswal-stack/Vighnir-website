/*
 * What a story needs to become the home page, as exact replacements. A design is made and repaired elsewhere, as a page
 * that sends nothing; scripts/story-take.mjs copies it into this repository and applies this list. If a sentence or a
 * line that is looked for here has changed there, taking it stops and says which one: correct it below, never by hand in
 * the copy, or the next taking loses it.
 */

/** Two texts for one place: with the waitlist (its site key is set), and without. scripts/story-build.mjs reads it. */
export const either = (withList, without) => `<!--IF WAITLIST-->${withList}<!--ELSE-->${without}<!--END-->`;

/* <!--SENTENCE--> is the consent text: scripts/story-build.mjs puts the words of story/shared/sentence.mjs there. */
export const NOTE = '<!--SENTENCE--> For people 18+. <a href="/privacy#waitlist">Privacy</a>';

/** Links every page's foot carries (components/SiteFooter.tsx). Those a story's own foot does not have are added to it. */
export const FOOT = [
  ['/features', 'Features'], ['/how-it-works', 'How sessions work'], ['/hosts', 'For hosts'], ['/safety', 'Safety'],
  ['/technology', 'Technology'], ['/business-model', 'Business model'], ['/faq', 'FAQ'], ['/about', 'About'],
  ['/contact', 'Contact'], ['/support', 'Support'], ['/privacy', 'Privacy'], ['/terms', 'Terms'],
  ['/grievance', 'Grievance'], ['/community-rules', 'Community rules'], ['/child-safety', 'Child safety'],
  ['/refund-policy', 'Refunds'], ['/how-ranking-works', 'How ranking works'], ['/account-deletion', 'Delete your account'],
];

const OPENS = 'The Club isn’t open yet. It opens soon, on iPhone and Android.';

/**
 * form: the story's own form code. The two replacements make it ask the real waitlist before it says thank you.
 * skip: the line that moves the focus into the address field when somebody follows a link to the end. There may be no field
 *   (story/shared/arrive.ts). The two hosts stories leave these links to the browser, which does it right by itself.
 * scroll: [file, [what stands there, what we put], …]: how the story goes with the scroll. It tells the page where its
 *   scenes lie, so that the reader's place can be kept (story/shared/place.ts); it makes its scenes longer on a computer
 *   (story/shared/length.ts); and on a phone it follows more softly and never stands quite still (story/shared/follow.ts).
 *   Applied after "changes".
 * without: sentences that ask for an address, and what stands there while there is no form. A third text, if there is one,
 *   stands there with the form, instead of the design's own.
 * phone: styles for a phone alone (story/shared/length.ts): empty stretches that make its way long.
 * button: the small animation that the "Join the waitlist" button shows while it waits (story/loading/button).
 * scenes: a short name for every <section> of <main>, in order; the last two are always "answers" and "end". They become
 *   data-scene, which is what lib/measure counts. With another number of sections the taking stops: name them anew.
 * plain: styles for a browser without JavaScript, or when the story's code does not arrive. The story's sections are as high
 *   as their pictures need; there are none then, and their empty frame would only tint the first screen.
 * early: styles for the time until the story's code runs. Nothing may be wider than the screen then: a phone would make
 *   the whole page wider, with the loading screen and the cookie question on it.
 * changes: [file, [what stands there, what we put], …]. In all four, "too late": when the loading screen has given up after
 *   30 seconds (scripts/story-build.mjs), the reader has a page, and that page stays. If the story's code is there by then,
 *   clubFlat() shows the story's own page of still pictures, and its world is not built any more. If the code comes only
 *   later (clubLate), it does nothing but the form: "await new Promise(() => {})" ends it there.
 * light: only hosts-corridor, whose baked light is 3 MB: the sets one sees first. The world appears when their light is there;
 *   the others get theirs while one reads. On a fast line all are there before it appears.
 * opening: [file, [what stands there, what we put], …], applied last. The start of the page (story/veil): the first view is
 *   there before the story's code, and the 3D world is built only after the loading screen has gone (window.clubOpen), so
 *   that the screen's animation and the reader's first moment do not stand still.
 */
export const STORIES = {
  'day-street': {
    /* A screen of nothing stood above the questions and under them: the way to the form is that much shorter. */
    phone: '.scene-answers{padding:20vh 20px 14vh}',
    button: 'shutter',
    opening: [
      ["main.js",
        ["  let pic; try { pic = new Picture(canvas, { phone: small });", "  const real = loadReal(); await window.clubOpen; /* the world is built once the page is open */\n  let pic; try { pic = new Picture(canvas, { phone: small });"],
        ["lap('paint'); const real = loadReal(); await wait();", "lap('paint'); await wait();"]],
    ],
    scenes: ['hello', 'nagpur', 'moment', 'back-bench', 'kettle', 'friend', 'power-cut', 'devika', 'answer', 'radio', 'answers', 'end'],
    plain: '#stage{display:none}main{padding-top:96px}.scene{min-height:0;padding-bottom:9vh}.scene-answers{padding-top:4vh}.scene-end{padding-bottom:0}.end-words{min-height:0;padding:4vh 0 12vh}',
    form: ['src/form.js',
      ["f?.addEventListener('submit', (e) => {", "f?.addEventListener('submit', async (e) => {"],
      ['if (bad) { say(bad); el.focus(); return; } say(null);', 'if (bad) { say(bad); el.focus(); return; } say(null); if (!(await take(f, v))) return;']],
    skip: ['src/show.js', ["document.querySelector('#mail').focus({ preventScroll: true });", "arrive(document.querySelector('#mail'));"]],
    changes: [['main.js',
      ['const doc = document.documentElement;', 'if (window.clubLate) { form(); await new Promise(() => {}); }\nconst doc = document.documentElement;'],
      ['async function start() {', "window.clubFlat = () => { if (!world3d) { doc.classList.add('flat'); snd.flat(); words.measure(); hold(); } return true; };\nasync function start() {"],
      ['await real; const sh', 'await real; if (window.clubLate) return; const sh'],
      ["lap('shaders'); await wait();", "lap('shaders'); await wait(); if (window.clubLate) return;"],
      ["lap('pictures');", "lap('pictures'); if (window.clubLate) return;"],
      ['world3d = true; words.hold(reduced);', 'if (window.clubLate) return; world3d = true; words.hold(reduced);']],
      ['style.css',
        ['.scene { position: relative; min-height: calc(var(--h, 100) * 1vh); }', '.scene { position: relative; min-height: calc(var(--h, 100) * var(--long, 1) * 1vh); } .scene-answers, .scene-end, .flat .scene, .nogl .scene { --long: 1; }'],
        ['.scene { min-height: calc(var(--t, 100) * 1vh); }', '.scene { min-height: calc(var(--t, 100) * var(--long, 1) * 1vh); }']]],
    scroll: [
      ['main.js',
        ['async function start() {', "keepPlace(() => [...document.querySelectorAll('.scene')].slice(1, 11).map((e) => e.offsetTop));\nconst far = leaps(), sway = sways([0.8, 1.85, 2.98, 3.48, 4, 4.41, 4.98, 5.98, 6.97, 7.98, 8.98, 9.87], 10.56);\nasync function start() {"],
        ['const far = Math.abs(goal - p) > 1.1 && !cut && !reduced; if (far) cut = now;', 'if (far(Math.abs(goal - p) > 1.1) && !cut && !reduced) cut = now;'],
        ['(1 - Math.exp(-dt * 9))', 'follow(1 - Math.exp(-dt * 9), dt * 1000)'],
        ['(isTall ? high : wide)(p, cam); pic.camera.position', '(isTall ? high : wide)(p, cam); swing(cam.pos, cam.at, sway(p)); pic.camera.position'],
        ["window.clubFlat = () => { if (!world3d) {", "const long = () => document.querySelector('main').style.setProperty('--long', stretch()); long(); onDevice(() => { long(); words.measure(); });\nwindow.clubFlat = () => { if (!world3d) {"],
        /* The sound goes by the story, not by the pixels. */
        ["high: [...document.querySelectorAll('.scene')].map((e) => e.offsetHeight / innerHeight)", "high: [...document.querySelectorAll('.scene')].map((e, i) => e.offsetHeight / innerHeight / (i < 10 ? stretch() : 1))"]],
      ['src/show.js',
        /* "Back" after the button to the form goes to where one was, as in the other designs. */
        ["scrollTo(0, tops[11] ?? 1e9);", "if (location.hash !== '#join') history.pushState(null, '', '#join'); scrollTo(0, tops[11] ?? 1e9);"],
        /* The words rise a little through their scene. Where they stand is measured in their place. */
        ['measure() { tops', "measure() { blocks.forEach((b, i) => { if (b && ups[i]) { b.style.translate = ''; ups[i] = 0; } }); tops"],
        ['let boxes = [], heads = [],', 'const ups = blocks.map(() => 0); let boxes = [], heads = [],'],
        ['if (v !== shown[i]) { shown[i] = v;', "const up = v && i < 11 && !reduced ? rise(p, t, c) : ups[i]; if (up !== ups[i]) { ups[i] = up; b.style.translate = up ? `0 ${up}px` : ''; } if (v !== shown[i]) { shown[i] = v;"],
        /* A stop anywhere finds words all there or not there: a change is a short fade of its own. */
        ["came = v; answers.style.opacity = v;", "came = v; showWords(answers, v);"],
        ["shown[i] = v; b.style.opacity = v;", "shown[i] = v; showWords(b, v);"],
        ["b.style.setProperty('--rest', w);", "b.style.setProperty('--rest', goesAlong() ? Math.round(w) : w);"],
        ["l.v = v; l.el.style.opacity = v;", "l.v = v; showWords(l.el, v);"],
        /* On a phone the last words wait until the last answer has left their place. */
        ["const v = reduced ? ((i === 11 && !flat)", "const v = i === 11 && goesAlong() && answers.querySelector('dl').getBoundingClientRect().bottom > b.querySelector('h2').getBoundingClientRect().top ? 0 : reduced ? ((i === 11 && !flat)"]],
      ['style.css',
        /* The lines under a heading come by a variable; their fade is a style. */
        [".js .words > :not(h1):not(h2):not([data-on]) { opacity: var(--rest, 1); }", ".js .words > :not(h1):not(h2):not([data-on]) { opacity: var(--rest, 1); }\n@media (pointer: coarse) and (hover: none) and (prefers-reduced-motion: no-preference) { .js .words > :not(h1):not(h2):not([data-on]) { transition: opacity .16s linear; } }"]],
    ],
    without: [
      ['There’s no date yet: leave your email and we’ll write when it opens.', 'There’s no date yet.'],
      ['The Club isn’t open yet. Leave your email and we’ll write to you when it is.', OPENS],
    ],
  },
  'hosts-table': {
    phone: '.stage .answers .inner{padding:84px 22px 3vh}.stage .answers dl{margin-top:20px}.stage .answers dl>div{padding-bottom:18px}',
    button: 'room',
    opening: [
      ["story/run.js",
        ["document.fonts.load('600 30px \"Fraunces Variable\"', 'N')]);\n", "document.fonts.load('600 30px \"Fraunces Variable\"', 'N')]);\n  await window.clubOpen; /* the world is built once the page is open */\n"],
        ["root.classList.add('ready'); stage.box.style.background = '';", "root.classList.add('ready'); setTimeout(() => { stage.box.style.background = ''; }, 800); /* the world fades in over the photograph */"]],
    ],
    scenes: ['hello', 'letter', 'host', 'ask', 'session', 'pune', 'others', 'floor', 'shirt', 'mini', 'club', 'answers', 'end'],
    plain: 'main{padding-top:112px}[data-s]:not(.answers,.end){padding:0 var(--gut) 9vh}.words{max-width:42rem}.words+.words{margin-top:1.6em}.w-first p{max-width:none}.talk .say{font-size:24px;line-height:1.25}.answers{background:#D2C9CE}.answers .inner{padding:9vh var(--gut)}.end{min-height:0;padding:9vh 0}',
    form: ['story/form.js',
      ["f.addEventListener('submit', (e) => {", "f.addEventListener('submit', async (e) => {"],
      ['if (r) return i.focus();', 'if (r) return i.focus(); if (!(await take(f, i.value))) return;']],
    changes: [
      ['main.js', ['form(); start();', 'form(); if (window.clubLate) await new Promise(() => {}); start();']],
      /* On a phone the cream card and the bright table pass under the words here: one text goes before, the next comes after. */
      ['index.html',
        ['data-in="-0.005" data-out="0.515"', 'data-in="-0.005" data-out="0.515" data-tall="-0.005 0.465"'],
        ['data-in="0.545" data-out="0.965"', 'data-in="0.545" data-out="0.965" data-tall="0.575 0.965"']],
      /* The answers and the form are hidden by the stage; without it they have to be seen again. */
      ['story/run.js', ['dead = true; snd.flat(); flat(); };', "dead = true; snd.flat(); flat(); for (const e of [stage.answers, stage.form]) e.style.opacity = ''; }; window.clubFlat = () => { if (!root.classList.contains('ready')) give(); return true; };"]],
    ],
    scroll: [
      ['story/run.js',
        ["document.querySelector('.foot').style.visibility = 'hidden';", "document.querySelector('.foot').style.visibility = 'hidden';\n  if (!stills && !look) keepPlace(() => [stage.secs.answers.offsetTop]);\n  const far = leaps(), sway = sways([S.letter - 0.08, S.host, S.host + 0.56, S.ask, S.nine + 0.37, S.pune + 0.05, S.others, S.floor, S.shirt, S.mini, S.club, S.answers - 0.15], S.answers);"],
        ["if (Math.abs(target - P) > 2.2)", "if (far(Math.abs(target - P) > 2.2))"],
        ["(1 - Math.pow(0.81, dt / 16.7))", "follow(1 - Math.pow(0.81, dt / 16.7), dt)"],
        ["play.cam = play.at(P, stage.w / stage.h); grade(", "play.cam = play.at(P, stage.w / stage.h); round(play.cam, sway(P)); grade("],
        ["export function start() {", "/** the camera goes round what it looks at, at most three metres away (story/shared/follow.ts) */\nfunction round(c, sway) { if (!sway) return; const f = Math.min(3, c.focus), a = ROUND * sway; c.pos.add(new THREE.Vector3(Math.sin(a) * f, 0, (Math.cos(a) - 1) * f).applyQuaternion(c.quat)); c.quat.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(Math.sin(a) * f, c.focus + (Math.cos(a) - 1) * f))); }\n\nexport function start() {"],
        ["if (v === o.v) continue; o.v = v;", "const up = v ? rise(P, o.a, o.b) : o.up; if (up !== o.up) { o.up = up; o.e.style.translate = up ? `0 ${up}px` : ''; } if (v === o.v) continue; o.v = v;"],
        /* A stop anywhere finds words all there or not there: a change is a short fade of its own. */
        ["o.v = v; o.e.style.opacity = v;", "o.v = v; showWords(o.e, v);"],
        ["this.up = up; this.answers.style.opacity = up;", "this.up = up; showWords(this.answers, up);"],
        ["this.last = last; this.form.style.opacity = last;", "this.last = last; showWords(this.form, last);"],
        ["scrollTo(0, Math.max(0, ((Math.max(0, o.a) + o.b) / 2) * this.u))", "scrollTo(0, this.y(Math.max(0, (Math.max(0, o.a) + o.b) / 2)))"],
        ["this.u = innerHeight;", "this.u = windowHeight(); this.long = stretch();"],
        ["style.height = `${LEN[k] * this.u}px`", "style.height = `${LEN[k] * this.u * this.long}px`"],
        ["this.end = (this.secs.end.getBoundingClientRect().top + scrollY) / this.u;", "this.end = this.at(this.secs.end.getBoundingClientRect().top + scrollY);"],
        ["  /** cuts the words in and out, like titles */", "  /** where the scroll is, in screens of the play; and back. A screen of the scenes is \"long\" screens of scrolling, one of the questions and the form is one */\n  at(y) { const far = S.answers * this.u * this.long; return y <= far ? y / (this.u * this.long) : S.answers + (y - far) / this.u; }\n  y(P) { return P <= S.answers ? P * this.u * this.long : (S.answers * this.long + P - S.answers) * this.u; }\n  /** cuts the words in and out, like titles */"],
        ["P = scrollY / stage.u;", "P = stage.at(scrollY);"],
        ["let target = scrollY / stage.u;", "let target = stage.at(scrollY);"],
        ["Math.abs(d) * stage.u < 0.6", "Math.abs(d) * stage.u * stage.long < 0.6"],
        ["  requestAnimationFrame(tick);\n  build(gl,", "  onDevice(() => { if (dead) return; stage.measure(); if (show) { show.play.end = stage.end; show.dirty = true; } });\n  requestAnimationFrame(tick);\n  build(gl,"]],
    ],
    without: [
      ['There’s no launch date yet. Leave your email and we’ll write when it opens.', 'There’s no launch date yet.'],
      ['The Club isn’t open yet. Leave your email and we’ll write to you when it is.', OPENS],
    ],
  },
  'day-things': {
    button: 'two-voices',
    opening: [
      ["main.js",
        ["location.hash === '#flat') { root.classList.add('flat');", "location.hash === '#flat') { root.classList.remove('live'); root.classList.add('flat');"],
        ["const world = await makeWorld(", "await window.clubOpen; /* the world is built once the page is open */ const world = await makeWorld("]],
    ],
    scenes: ['hello', 'one-day', 'moment', 'back-bench', 'kettle', 'friend', 'power-cut', 'devika', 'answer', 'radio', 'answers', 'end'],
    early: 'html:not(.live,.flat) .join .words::before{display:none}', // the light behind the form: 20 px over the edge until the form has its margins
    plain: '#world,.still{display:none}main{padding-top:112px}.scene,.answers,.join{padding:0 var(--edge) 9vh}.scene .words{max-width:42rem}.join .words::before{display:none}[data-ink]{--ink:var(--light);color:var(--light)}',
    form: ['form.js',
      ["f.addEventListener('submit', (e) => {", "f.addEventListener('submit', async (e) => {"],
      ['if (!r.ok) { say(r); input.focus(); return; } clear();', 'if (!r.ok) { say(r); input.focus(); return; } clear(); if (!(await take(f, r.ok))) return;']],
    skip: ['story/story.js', ["document.getElementById('email').focus({ preventScroll: true });", "arrive(document.getElementById('email'));"]],
    changes: [
      ['main.js',
        ['form(); const snd', 'form(); if (window.clubLate) await new Promise(() => {}); const snd'],
        ["  root.classList.add('live');\n", "  root.classList.add('live');\n  window.clubFlat = () => { if (root.classList.contains('on')) return true; root.classList.remove('live'); root.classList.add('flat'); document.getElementById('track').style.height = ''; snd.flat(); import('./story/flat.js').then(({ flat }) => flat()); return true; };\n"],
        ['await story(world,', 'if (window.clubLate) return; await story(world,']],
      ['story/story.js', ["await world.ready(); lap('pictures loaded');", "await world.ready(); lap('pictures loaded'); if (window.clubLate) return;"]],
    ],
    scroll: [
      ['story/story.js',
        ["await world.ready(); lap('pictures loaded');", "if (!still) keepPlace(() => [m.end, m.ansIn]);\n  const far = leaps(), sway = sways([.52, 1.97, 2.66, 3.43, 4.12, 4.69, 6.17, 7.51, 8.5, 9.39, 10.28], 11.26);\n  await world.ready(); lap('pictures loaded');"],
        ["let vh = innerHeight, vw = innerWidth, ratio = 1, m = {};", "let vh = innerHeight, vw = innerWidth, ratio = 1, m = {}, u = vh; /* u: the pixels of scrolling for one screen of the scenes */"],
        ["Math.abs(innerHeight - vh) > 120", "Math.abs(windowHeight() - vh) > 120"],
        ["vh = innerHeight; vw = innerWidth; track.style.height = `${Math.round((LONG + 1) * vh)}px`;", "vh = windowHeight(); vw = innerWidth; u = vh * stretch(); track.style.height = `${Math.round(LONG * u + vh)}px`;"],
        ["m = { end: LONG * vh,", "m = { end: LONG * u,"],
        ["return toTime(y / vh);", "return toTime(y / u);"],
        ["addEventListener('load', measure); setTimeout(measure, 300);", "addEventListener('load', measure); setTimeout(measure, 300); onDevice(() => { if (root.classList.contains('live')) measure(); });"],
        ["Math.abs(goal - t) > 3 ?", "far(Math.abs(goal - t) > 3) ?"],
        ["(1 - Math.exp(-dt * 11))", "follow(1 - Math.exp(-dt * 11), dt * 1000)"],
        ["world.draw(t, now);", "world.st.sway = sway(t); world.draw(t, now);"],
        ["lift = m.end - y; // the last words leave upwards, with the page", "lift = m.end - y; /* the last words leave upwards, with the page */ if (show) lift += rise(t, slide ? lerp(a, b, IN) : a, slideOut ? lerp(c, d, OUT) : c);"],
        /* The heading's offsetTop counts from the top of the page: the link went to the very end. */
        ["scrollTo(0, m.ansIn + ans.querySelector('h2').offsetTop - 112);", "scrollTo(0, scrollY + ans.querySelector('h2').getBoundingClientRect().top - 112);"],
        ["bar.classList.toggle('first', scrollY < vh * .35);", "bar.classList.toggle('first', scrollY < u * .35);"],
        ["if (scrollY > vh * .4) scrollTo(0, 0);", "if (scrollY > u * .4) scrollTo(0, 0);"],
        /* "Back" after the button to the form goes to where one was, as in the other designs. */
        ["scrollTo(0, m.joinTop + 2); history.replaceState(null, '', '#join');", "if (location.hash !== '#join') history.pushState(null, '', '#join'); scrollTo(0, m.joinTop + 2);"]],
      ['world.js', ["    aim(cam, pos, at, fov, sx, sy);", "    if (st.sway) { const p = swing({ x: pos[0], z: pos[2] }, { x: at[0], z: at[2] }, st.sway); pos = [p.x, pos[1], p.z]; }\n    aim(cam, pos, at, fov, sx, sy);"]],
    ],
    without: [
      ['Not open yet: join the waitlist.', 'Not open yet.'],
      ['There’s no launch date yet. Leave your email and we’ll write when it opens.', 'There’s no launch date yet.'],
      ['The Club isn’t open yet, and we won’t guess a date. Leave your email and you’ll get one message from us, when it opens.', OPENS,
        'The Club isn’t open yet, and we won’t guess a date. Leave your email and we’ll write to you when it opens.'],
    ],
  },
  'hosts-corridor': {
    button: 'dark-u',
    opening: [
      ["main.js",
        ["const st = new Stage(r, { small, pics });", "await window.clubOpen; /* the world is built once the page is open */ const st = new Stage(r, { small, pics });"],
        ["measure(); words(timeAt(scrollY)); if (!calm) keepPlace(", "measure(); words(timeAt(scrollY)); root.classList.add('words-up'); const early = () => words(timeAt(scrollY)); addEventListener('scroll', early, { passive: true }); /* the words follow the reader before the world stands */ if (!calm) keepPlace("],
        ["words(t); draw(performance.now());", "removeEventListener('scroll', early); words(t); draw(performance.now());"]],
    ],
    scenes: ['hello', 'room-9', 'host', 'ask', 'session', 'online', 'others', 'shirt', 'mini', 'club', 'floor', 'answers', 'end'],
    plain: '#world,#names{display:none}main{padding-top:112px}#track{height:auto}#stage{position:static;height:auto;overflow:visible}#stage .s{position:static;translate:none;width:auto;max-width:42rem;padding:0 var(--edge) 9vh;opacity:1;visibility:visible}.s [data-in],#answers{opacity:1}#answers{margin-top:0;min-height:0;padding:0 var(--edge) 4vh}#waitlist,footer{min-height:0}#waitlist{padding-bottom:9vh}',
    form: ['form.js',
      ["form.addEventListener('submit', (e) => {", "form.addEventListener('submit', async (e) => {"],
      ['if (r.ok) { clear();', 'if (r.ok) { clear(); if (!(await take(form, r.ok))) return;']],
    light: ['hostel', 'you', 'perch'],
    changes: [
      /* The switches for taking pictures (one of them fills in the form and sends it) are not for the address of a public page. */
      ['main.js',
        ['ask = new URLSearchParams(location.search)', 'ask = new URLSearchParams()'],
        ['const APP = {', "if (window.clubLate) { waitlist(document.querySelector('#waitlist')); await new Promise(() => {}); }\nconst APP = {"],
        ["import { PLACE, FL, bayX }", "import { firstLight, giveUp, otherLight } from './world/index.js'; import { PLACE, FL, bayX }"],
        ['[n, picture(src).then(', "[n, (n === 'messages' || list0 || calm ? picture(src) : firstLight.then(() => picture(src))).then("],
        ['const st = new Stage(r, { small, pics }); await st.build(); await st.warm();', 'Promise.all(Object.values(shown)).then(otherLight); if (window.clubLate) return; const st = new Stage(r, { small, pics }); await st.build(); if (window.clubLate) return; await st.warm(); if (window.clubLate) return;'],
        ["root.classList.add('live'); describe(root);", "root.classList.add('live'); describe(root); st.relight().then((ok) => { fresh ||= ok; });"],
        ['function flat() {', "window.clubFlat = () => { if (!root.matches('.live,.flat')) { giveUp(); flat(); } return true; };\nfunction flat() {"],
        ['start().catch((e) => {', 'start().catch((e) => { if (window.clubLate) return;']],
      ['world/index.js',
        ['const inflate = ', "const FIRST = /*FIRST*/[]; let lit; /** the light of what one sees first is there */ export const firstLight = new Promise((ok) => { lit = ok; }); const stop = new AbortController(); export const giveUp = () => stop.abort(); let next; const asked = new Promise((ok) => { next = ok; }); /** the app's pictures are there: now the light of the other sets */ export const otherLight = () => next();\nconst inflate = "],
        ['const lights = {}; await Promise.all(Object.entries(this.light).map(async', 'const lights = {}, later = [], bring = (now) => Promise.all(Object.entries(this.light).filter(([n]) => FIRST.includes(n) === now).map(async'],
        ['lights[n] = o; }));', 'lights[n] = o; })), paper = new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = crease; }); await Promise.all([bring(true), paper]); lit(); const rest = asked.then(() => bring(false)).then(() => true, () => false);'],
        ['const im = await new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = crease; }), t =', 'const im = await paper, t ='],
        ["if (L && !MATS[name].noBake) { for (let v = 0; v < n; v++) for (let c = 0; c < 4; c++) { a0[v * 4 + c] = L[(off + v) * 8 + c]; a1[v * 4 + c] = L[(off + v) * 8 + 4 + c]; } off += n; } else { a0.fill(80); a1.fill(80); }\n        if (name === 'shirt') healSeams(geo, [a0, a1]);",
         "const at = off, lay = (L) => { for (let v = 0; v < n; v++) for (let c = 0; c < 4; c++) { a0[v * 4 + c] = L[(at + v) * 8 + c]; a1[v * 4 + c] = L[(at + v) * 8 + 4 + c]; } if (name === 'shirt') healSeams(geo, [a0, a1]); };\n        if (!B || MATS[name].noBake) { a0.fill(80); a1.fill(80); } else { off += n; if (L) lay(L); else { a0.fill(80); a1.fill(80); later.push(() => { lay(lights[S.name]); geo.attributes.aG0.needsUpdate = geo.attributes.aG1.needsUpdate = true; }); } }"],
        ['    this.extras();\n  }', '    /** The light that was not there when the page opened. True when something has changed. */\n    this.relight = async () => { if (!later.length || !(await rest)) return false; for (const put of later) { put(); await yieldNow(); } return true; };\n    this.extras();\n  }']],
      ['scene.js',
        ["const O = ['hostel', 'town', 'trees'];", "this.env = env; const O = ['hostel', 'town', 'trees'];"],
        ['  // lights and visible things for one view at time t\n', "  // the rest of the light has come: the two reflections that show rooms without it are taken again\n  async relight() { const w = this.w; if (!(await w.relight())) return false; const { A, still, tall, eHer, eLane } = this; this.A = {}; this.still = true; this.tall = false; this.eHer = this.env('hers', 6.2, her(0.2, 1.3, -2.0), ['her']); this.eLane = this.env('lane', 9.7, [LANE[0] - 2.2, 1.4, -1.2], ['kitchen']); for (const n in w.sets) { const e = w.sets[n].env; if (e === eHer) w.setEnv(n, this.eHer); else if (e === eLane) w.setEnv(n, this.eLane); } Object.assign(this, { A, still, tall }); return true; }\n  // lights and visible things for one view at time t\n"]],
      /* On a small phone "One window is still dark." stopped under the fade of the bar. */
      ['style.css', ['#waitlist { padding-top: 66px; }', '#waitlist { padding-top: 88px; }']],
    ],
    scroll: [
      ['main.js',
        ['measure(); words(timeAt(scrollY)); ', "measure(); words(timeAt(scrollY)); if (!calm) keepPlace(() => [track.offsetHeight - $('#stage').offsetHeight, $('#answers').getBoundingClientRect().top + scrollY]); "],
        ["const end = waitlist(", "const far = leaps(), sway = sways([0.84, 2.5, 4.22, 5.72, 7.1, 8.2, 10.2, 11.9, 13.2, 14.6], END);\nconst end = waitlist("],
        ["Math.abs(w - t) > 2.4 ? w", "far(Math.abs(w - t) > 2.4) ? w"],
        ["(1 - Math.exp(-dt / 85))", "follow(1 - Math.exp(-dt / 85), dt)"],
        /* The head moves with the mouse already: a centimetre at 1. Without a mouse the scroll moves it, about four. */
        ["* (1 - Math.exp(-dt / 260)); words(t);", "* (1 - Math.exp(-dt / 260)); if (goesAlong()) st.d.sway[0] = 4.5 * sway(t); words(t);"],
        ["if (b.on !== on) {", "const up = on && b.e.matches('.s:not(.four)') ? rise(t, ...b.i) : b.up; if (up !== b.up) { b.up = up; b.e.style.transform = up ? `translateY(${up}px)` : ''; } if (b.on !== on) {"],
        /* The session stands between the names of its two rooms. On a phone it keeps its place there, and the names come once
         * the rooms stand still: sliding in, or with the words risen, a name lay across them. */
        ['t > 5.84 && t < 6.99 && st.seen', 't > (goesAlong() && st.tall ? 5.95 : 5.84) && t < 6.99 && st.seen'],
        ["track.style.height = `calc(${(LONG * UNIT * 100).toFixed(1)}vh + 100vh)`;", "const size = () => { track.style.height = `calc(${(LONG * UNIT * stretch() * 100).toFixed(1)}vh + 100vh)`; }; size(); onDevice(() => { size(); measure(); });"]],
    ],
    without: [
      [' The waitlist is for the opening, not for the test: we’ll write to you when The Club opens.', ''],
      ['It’s waiting for you. The Club isn’t open yet: leave your email and we’ll write when it is.', `It’s waiting for you. ${OPENS}`],
    ],
  },
};

/** What a file of "scroll" takes from story/shared/: [file, the names of it the code uses]. */
export const scrollImports = (code) => [['place.ts', ['keepPlace']], ['follow.ts', ['follow', 'leaps', 'sways', 'swing', 'rise', 'showWords', 'ROUND', 'goesAlong']], ['length.ts', ['stretch', 'onDevice', 'windowHeight']]]
  .map(([file, names]) => [file, names.filter((n) => new RegExp(`(?<![.\\w])${n}(?:\\(|\\b \\*)`).test(code)).join(', ')])
  .filter(([, names]) => names);

/** Replaces what is there exactly `times` times (or at least once), or stops. */
export function swap(text, find, put, where, times = 1) {
  const n = typeof find === 'string' ? text.split(find).length - 1 : (text.match(find) ?? []).length;
  if (times === 'all' ? n < 1 : n !== times) throw new Error(`${where}: found ${n} times instead of ${times}: ${find}\n  The design has changed there. Correct scripts/story-edits.mjs.`);
  return text.replaceAll(find, put);
}

/** The words of the page: the same in all stories, then the sentences of this one. */
export function editPage(html, id) {
  const at = `${id}/index.html`;
  const form = /<form\b[\s\S]*?<\/form>/;
  let page = html;
  for (const [a, b, withList = a] of STORIES[id].without) page = swap(page, a, () => either(withList, b), at);
  page = swap(page, />(?:Go|Skip) to the waitlist</g, (t) => `>${either(t.slice(1, -1), 'Skip to the end')}<`, at);
  page = swap(page, />Join the waitlist</g, `>${either('Join the waitlist', 'Opens soon')}<`, at, 'all');
  if (page.includes('>Waitlist<')) page = swap(page, '>Waitlist<', `>${either('Waitlist', 'Soon')}<`, at);
  const names = [...STORIES[id].scenes];
  page = swap(page, /<section\b/g, () => `<section data-scene="${names.shift()}"`, at, names.length);
  /* The first address has been sent by then; a second one does not take it back. */
  page = swap(page, 'Change it.', 'Add the right one.', at);
  return swap(page, new RegExp(form, 'g'), (f) => {
    let t = swap(f, /<form\b/g, '<form class="waitlist ph-no-capture" method="post" data-waitlist', at);
    t = swap(t, '<button class="btn" type="submit"', '<button class="btn" type="submit" disabled', at);
    t = swap(t, 'type="email"', 'type="email" maxlength="254" required', at);
    t = swap(t, /<p ([^>]*id="(?:mail-note|note|small)"[^>]*)>[\s\S]*?<\/p>/g, (_, a) => `<div class="waitlist-check"></div>\n<p ${a}>${NOTE}</p>\n<noscript><p>Joining the waitlist needs JavaScript.</p></noscript>`, at);
    return t;
  }, at);
}

/**
 * The foot: every link of FOOT that is not there yet goes to the end of its first list, then "Cookie choice" (instrumentation-client.ts
 * opens the question again; without its code the link leads to the words about it); the mail address stands after the CIN.
 */
export function editFoot(html, id) {
  return swap(html, /<footer\b[\s\S]*?<\/footer>/g, (foot) => {
    const more = FOOT.filter(([href]) => !foot.includes(`href="${href}"`)).map(([href, name]) => `<a href="${href}">${name}</a>`).join('');
    const mail = foot.includes('mailto:') ? foot : swap(foot, /CIN [A-Z0-9]{21}\./g, (c) => `${c} <a href="mailto:hello@vighnir.com">hello@vighnir.com</a>`, `${id}/index.html`);
    return mail.replace('</nav>', () => `${more}<a href="/privacy#website" data-cookie-choice>Cookie choice</a></nav>`);
  }, `${id}/index.html`);
}
