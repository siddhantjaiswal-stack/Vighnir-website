/*
 * node scripts/story-build.mjs     (first step of "npm run build" and "npm run dev")
 *
 * Builds every design named in story/which.mjs. Out come
 *   public/story/a/*     their code, pictures, typefaces and sounds, each with a fingerprint in its name (next.config.ts
 *                        lets browsers keep them for good); a browser asks only for those of the design it is shown
 *   .story/<id>.json     the words, styles and loading screen of each, which app/(story) puts into its page
 * Both are made anew every time and are not in git.
 */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORIES } from './story-edits.mjs';
import { SENTENCE } from '../story/shared/sentence.mjs';

export const LOADER = {
  '.webp': 'file', '.jpg': 'file', '.png': 'file', '.avif': 'file', '.woff2': 'file', '.m4a': 'file', '.bin': 'file',
  '.svg': 'text', '.glsl': 'text',
};

/*
 * What the frame adds to a design's own styles. First: the browser may not hold on to something on the page and scroll by
 * itself when that changes its place. The designs move their words with every picture, and Safari 27 threw the reader from
 * the end back to the beginning. Last: on a small phone the loading screen moves up for the cookie question.
 */
const FRAME = `
html{overflow-anchor:none}
.waitlist-check:not(:empty){margin:.6em 0}
.waitlist[data-state=waiting] .err,.waitlist[data-state=box] .err{color:inherit}
.waitlist [aria-disabled=true]{cursor:default}
.waitlist[data-state=box] [aria-disabled=true]{opacity:.62}
.waitlist :is(noscript,.noscript) p{margin-top:.6em}
.no-waitlist :is(label,.field,.row,.err,noscript,[id=mail-note],[id=note],[id=small]){display:none!important}
.bar .brand,.bar .btn-bar{white-space:nowrap}
@media (max-width:374px){.bar{padding-left:14px;padding-right:14px}.bar .brand{gap:7px;font-size:18px}.bar .btn-bar{padding:0 11px;font-size:13.5px}}
@media (max-width:700px) and (orientation:portrait){.cookie-question #veil .in{translate:0 min(0px,calc(50svh - 368px));transition:translate .3s}}`;

/*
 * A reload, or a "back" that loads the page anew, shows another design (middleware.ts), and the browser would put the old
 * place back: the middle of a story nobody has begun. So a page that is loaded begins at the top. Chrome asks how the
 * page was left, not how it is loaded, so "manual" holds for the whole visit; only while a link inside the page is
 * followed the browser remembers the place, for "back". A page the browser still has in its memory does not come by here:
 * same design, same place. What a link inside the page has put behind the address ("#join") goes too, or it would lead into
 * the other design's form; a link from elsewhere to "/#join" still works.
 */
const FROM_THE_TOP = `<script>(()=>{const keep=(v)=>{history.scrollRestoration=v},soon=()=>setTimeout(keep,300,'manual');keep('manual');if(location.hash&&performance.getEntriesByType('navigation')[0]?.type!=='navigate')history.replaceState(history.state,'',location.pathname+location.search);addEventListener('click',(e)=>{if(e.target.closest?.('a[href^="#"]')){keep('auto');soon()}},true);addEventListener('hashchange',soon)})()</script>`;
/* On the plain page the bar goes up with the words: without its picture behind it, the lines would run through it. */
const BAR = 'header.bar{position:absolute}';
const NOSCRIPT = (plain = '') => `<noscript><style>.waitlist :is(label,.field,.row,.err){display:none!important}${BAR}${plain}</style></noscript>`;

/*
 * When the story's code does not arrive, the page becomes what a browser without JavaScript gets: no loading screen, the
 * plain layout, and words where the form was. With scripts on, what stands inside <noscript> is only text, so this puts
 * it into the page. The loading screen's own timer (story/veil) would still act 30 seconds later: VEIL_GONE ends it.
 */
const FAILED = "window.clubFree?.();document.getElementById('veil')?.remove();for(const n of document.querySelectorAll('noscript'))if(!n.closest('.no-waitlist'))n.outerHTML='<div class=noscript>'+n.textContent+'</div>'";
const VEIL_TICK = 'const s=performance.now()-t0;';
const VEIL_GONE = 'if(!v.isConnected)return clearInterval(iv);';
/* Only the time counts in which the page is seen: a tab that waits in the background draws nothing, so nothing gets ready there. */
const VEIL_SEEN = 'const n=performance.now(),d=n-(v.at??t0);v.at=n;if(document.hidden)return;const s=v.seen=(v.seen??0)+Math.min(d,5000);';

/*
 * After 30 seconds the loading screen gives up. What the reader gets then stays: nothing takes over later, in the middle of
 * a sentence. If the story's code is there, clubFlat() shows its page of still pictures; if not, the page gets the plain
 * layout of a browser without JavaScript, and the code, when it comes, only does the form ("changes" in story-edits.mjs).
 */
const VEIL_LATE = "h.classList.add('veil-early');";
const late = (plain) => `window.clubLate=true;if(!window.clubFlat?.())document.head.insertAdjacentHTML('beforeend',${JSON.stringify(`<style>${BAR}${plain}</style>`)});`;

/*
 * While the loading screen is there, everything behind it is inert: the Tab key stays with the screen and the cookie
 * question. clubFree() ends that. The screen does not take the focus out of the question when the page is ready.
 */
const BEHIND = `<script>(()=>{const v=document.getElementById('veil'),all=[...v.parentElement.children].filter((e)=>!e.matches('#veil,#cookie-card,script,style,noscript'));window.clubFree=()=>{for(const e of all)e.inert=false};if(!v.classList.contains('open'))for(const e of all)e.inert=true})()</script>`;
const VEIL_OPEN = "v.classList.add('open');";
const VEIL_FOCUS = "q('.yes').focus({preventScroll:true,focusVisible:false})";

const say = (why) => { throw new Error(`story-build: ${why}`); };
const only = (text, re, what) => { const all = [...text.matchAll(re)]; if (all.length !== 1) say(`${what}: found ${all.length} times`); return all[0][1]; };

async function main() {
  const root = fileURLToPath(new URL('..', import.meta.url));
  process.chdir(root);
  const { default: DESIGNS } = await import('../story/which.mjs');
  rmSync('public/story', { recursive: true, force: true });
  rmSync('.story', { recursive: true, force: true });
  mkdirSync('.story/a', { recursive: true });

  /* The cookie question, as one small script that stands in the page. */
  const { outputFiles } = await build({ entryPoints: ['lib/measure/ask.ts'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', legalComments: 'none' });
  const ask = outputFiles[0].text.trim().replaceAll('</', '<\\/');

  for (const id of DESIGNS) await design(id, ask);

  const { license } = JSON.parse(readFileSync('node_modules/three/package.json', 'utf8'));
  if (license === 'MIT') writeFileSync('public/story/a/three.LICENSE.txt', readFileSync('node_modules/three/LICENSE'));
}

async function design(id, ask) {
  const dir = `story/${id}`;
  if (!existsSync(`${dir}/index.html`)) say(`${dir} is not here. node scripts/story-take.mjs ${id} <folder> brings it.`);
  const { veil, VEIL } = await import('../story/veil/veil.mjs');
  if (!VEIL[id]) say(`story/veil/veil.mjs does not know ${id}`);

  /* The same settings as the design was made with, so that what was approved is what arrives. */
  const settings = { bundle: true, minify: true, loader: LOADER, outdir: 'public/story', entryNames: 'a/[name]-[hash]', assetNames: 'a/[name]-[hash]', publicPath: '/story', legalComments: 'none', metafile: true };
  const js = await build({ ...settings, entryPoints: { [id]: `${dir}/main.js` }, format: 'esm', target: 'es2022' });
  const css = await build({ ...settings, entryPoints: { [id]: `${dir}/style.css` } });
  const made = (r, ext) => Object.keys(r.metafile.outputs).filter((f) => f.endsWith(ext));
  const url = (f) => f.replace(/^public/, '');
  const script = made(js, '.js')[0];
  const sheet = made(css, '.css')[0];
  const styles = readFileSync(sheet, 'utf8');
  rmSync(sheet); // its text is in the page

  const source = readFileSync(`${dir}/index.html`, 'utf8');
  const curtain = veil(id, '.story'); // an empty folder on purpose: the sounds are asked for when somebody asks for sound, not before
  for (const part of ['id="veil"', "classList.add('open')", "classList.add('ask')", 'class="yes"', 'class="no"']) if (!curtain.html.includes(part)) say(`story/veil has no ${part} any more: lib/measure/home.ts looks for it`);
  const opening = [
    [VEIL_TICK, VEIL_GONE + VEIL_SEEN],
    [VEIL_LATE, late(STORIES[id].plain)],
    [VEIL_OPEN, `${VEIL_OPEN}window.clubFree?.();`],
    [VEIL_FOCUS, `document.activeElement?.id==='cookie-card'||${VEIL_FOCUS}`],
  ].reduce((t, [a, b]) => (t.split(a).length === 2 ? t.replace(a, () => b) : say(`story/veil has changed, correct story-build.mjs: ${a}`)), curtain.html);
  const page = (waitlist) => {
    if (source.split('<!--SENTENCE-->').length !== 2) say(`${dir}/index.html needs <!--SENTENCE--> once, under the field`);
    const text = source.replace('<!--SENTENCE-->', () => SENTENCE.words).replace(/<!--IF WAITLIST-->([\s\S]*?)<!--ELSE-->([\s\S]*?)<!--END-->/g, (_, a, b) => (waitlist ? a : b));
    const body = only(text, /<body>([\s\S]*?)<\/body>/g, '<body>').replace('<!--SCRIPT-->', '').replace(/<!--[\s\S]*?-->/g, '').trim();
    check(body, waitlist);
    /* <!--ASK-->: lib/story.ts puts the cookie question there when there is something to measure. */
    return `${FROM_THE_TOP}${opening}<!--ASK-->${NOSCRIPT(STORIES[id].plain)}\n${waitlist ? body : body.replace('class="waitlist ', 'class="no-waitlist ')}\n${BEHIND}<script type="module" src="${url(script)}" onerror="${FAILED}"></script>`;
  };
  const all = [...made(js, ''), ...made(css, '.woff2')].filter((f) => existsSync(f));
  const out = {
    themeColor: only(source, /<meta name="theme-color" content="([^"]*)">/g, 'theme-color'),
    withWaitlist: page(true),
    without: page(false),
    ask,
    css: `${curtain.css}\n${styles}\n${FRAME}\n${STORIES[id].early ?? ''}`.replaceAll('</', '<\\/'),
    script: url(script),
    fonts: [...new Set([...styles.matchAll(/url\("?([^")]+\.woff2)"?\)/g)].map((m) => m[1]))].filter((f) => /latin-(?!ext)/.test(f)).slice(0, 2),
    /* Asked for at once: only the light the page waits for ("light" in story-edits.mjs). */
    light: made(js, '.bin').filter((f) => STORIES[id].light?.some((n) => f.includes(`/light-${n}-`))).map(url),
  };
  writeFileSync(`.story/${id}.json`, JSON.stringify(out));

  const kb = (re) => Math.round(all.filter((f) => re.test(f)).reduce((s, f) => s + statSync(f).size, 0) / 1024);
  console.log(`${id}: words ${Math.round(out.withWaitlist.length / 1024)} KB, code ${kb(/\.js$/)} KB, pictures ${kb(/\.(webp|jpg|png|avif|bin)$/)} KB, typefaces ${kb(/\.woff2$/)} KB, sounds (only when asked for) ${kb(/\.m4a$/)} KB`);
}

/** Everything a visitor, a search engine or the law must find on the page. A mistake stops the build. */
function check(body, waitlist) {
  if (body.match(/<h1\b/g)?.length !== 1) say('the page needs exactly one <h1>');
  const scenes = [...body.matchAll(/\bdata-scene="([^"]*)"/g)].map((m) => m[1]);
  if (scenes.slice(-2).join() !== 'answers,end' || new Set(scenes).size !== scenes.length) say('the scenes have no names (data-scene): scripts/story-edits.mjs, then story-take');
  if (!body.includes('data-cookie-choice')) say('the foot has no "Cookie choice"');
  if (!waitlist) {
    const text = body.replace(/<form\b[\s\S]*?<\/form>/, (f) => f.replace(/<(label|noscript)\b[\s\S]*?<\/\1>/g, '')).replace(/<p [^>]*id="(?:mail-note|note|small)"[\s\S]*?<\/p>/, '').replace(/<[^>]+>/g, ' ');
    const bad = text.match(/.{0,60}(?:waitlist|your email).{0,40}/i);
    if (bad) say(`without the form the page still speaks of it: "${bad[0].trim()}" (scripts/story-edits.mjs)`);
  }
  const ids = new Set([...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const pages = new Set(['/', ...paths('app')]);
  for (const [, href] of body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    if (/^(https:|mailto:)/.test(href)) continue;
    const [path, hash] = href.split('#');
    if (path ? !pages.has(path) : !ids.has(hash)) say(`a link leads nowhere: ${href}`);
  }
  const foot = body.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? say('no <footer>');
  const legal = readFileSync('lib/legal.ts', 'utf8');
  const cin = legal.match(/cin: "([^"]+)"/)[1], entity = legal.match(/entity: "([^"]+)"/)[1], mail = legal.match(/contactEmail: "([^"]+)"/)[1];
  for (const must of [cin, entity, mail, 'Registered office', '199-197 Civil Lines', '243001']) if (!foot.includes(must)) say(`the foot does not say "${must}"`);
  const links = [...readFileSync('components/SiteFooter.tsx', 'utf8').matchAll(/\["(\/[^"]+)", "/g)].map((m) => m[1]).filter((p) => p !== '/get'); // not in the stores yet
  for (const p of links) if (!foot.includes(`href="${p}"`)) say(`the foot does not link ${p}`);
}

/** The addresses of the site's pages: folders of app/ with a page.tsx, (groups) left out. */
function paths(dir, at = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? paths(join(dir, e.name), /^\(.*\)$/.test(e.name) ? at : `${at}/${e.name}`) : e.name === 'page.tsx' ? [at || '/'] : []));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
