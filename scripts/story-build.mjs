/*
 * node scripts/story-build.mjs     (first step of "npm run build" and "npm run dev")
 *
 * Builds the story named in story/which.mjs. Out come
 *   public/story/a/*     its code, pictures, typefaces and sounds, each with a fingerprint in its name (next.config.ts
 *                        lets browsers keep them for good)
 *   .story/page.json     its words, styles and loading screen, which app/(story) puts into the page on the server
 * Both are made anew every time and are not in git. STORY=<id> builds another story than the one in which.mjs, to try it.
 */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORIES } from './story-edits.mjs';

export const LOADER = {
  '.webp': 'file', '.jpg': 'file', '.png': 'file', '.avif': 'file', '.woff2': 'file', '.m4a': 'file', '.bin': 'file',
  '.svg': 'text', '.glsl': 'text',
};

/* What the frame adds to a story's own styles. */
const FRAME = `
.waitlist-check:not(:empty){margin:.6em 0}
.waitlist[data-state=waiting] .err,.waitlist[data-state=box] .err{color:inherit}
.waitlist [aria-disabled=true]{cursor:default;opacity:.62}
.waitlist :is(noscript,.noscript) p{margin-top:.6em}
.no-waitlist :is(label,.field,.row,.err,noscript,[id=mail-note],[id=note],[id=small]){display:none!important}
.bar .brand,.bar .btn-bar{white-space:nowrap}
@media (max-width:374px){.bar{padding-left:14px;padding-right:14px}.bar .brand{gap:7px;font-size:18px}.bar .btn-bar{padding:0 11px;font-size:13.5px}}`;
const NOSCRIPT = (plain = '') => `<noscript><style>.waitlist :is(label,.field,.row,.err){display:none!important}${plain}</style></noscript>`;

/*
 * When the story's code does not arrive, the page becomes what a browser without JavaScript gets: no loading screen, the
 * plain layout, and words where the form was. With scripts on, what stands inside <noscript> is only text, so this puts
 * it into the page. The loading screen's own timer (story/veil) would still act 30 seconds later: VEIL_GONE ends it.
 */
const FAILED = "document.getElementById('veil')?.remove();for(const n of document.querySelectorAll('noscript'))if(!n.closest('.no-waitlist'))n.outerHTML='<div class=noscript>'+n.textContent+'</div>'";
const VEIL_TICK = 'const s=performance.now()-t0;';
const VEIL_GONE = 'if(!v.isConnected)return clearInterval(iv);';

const say = (why) => { throw new Error(`story-build: ${why}`); };
const only = (text, re, what) => { const all = [...text.matchAll(re)]; if (all.length !== 1) say(`${what}: found ${all.length} times`); return all[0][1]; };

async function main() {
  const root = fileURLToPath(new URL('..', import.meta.url));
  process.chdir(root);
  const id = process.env.STORY || (await import('../story/which.mjs')).default;
  const dir = `story/${id}`;
  if (!existsSync(`${dir}/index.html`)) say(`${dir} is not here. node scripts/story-take.mjs ${id} <folder> brings it.`);
  const { veil, VEIL } = await import('../story/veil/veil.mjs');
  if (!VEIL[id]) say(`story/veil/veil.mjs does not know ${id}`);

  rmSync('public/story', { recursive: true, force: true });
  rmSync('.story', { recursive: true, force: true });
  mkdirSync('.story/a', { recursive: true });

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

  const { license } = JSON.parse(readFileSync('node_modules/three/package.json', 'utf8'));
  if (license === 'MIT') writeFileSync('public/story/a/three.LICENSE.txt', readFileSync('node_modules/three/LICENSE'));

  const source = readFileSync(`${dir}/index.html`, 'utf8');
  const curtain = veil(id, '.story'); // an empty folder on purpose: the sounds are asked for when somebody asks for sound, not before
  if (curtain.html.split(VEIL_TICK).length !== 2) say('the timer of story/veil has changed: correct VEIL_TICK here');
  const opening = curtain.html.replace(VEIL_TICK, VEIL_GONE + VEIL_TICK);
  const page = (waitlist) => {
    const text = source.replace(/<!--IF WAITLIST-->([\s\S]*?)<!--ELSE-->([\s\S]*?)<!--END-->/g, (_, a, b) => (waitlist ? a : b));
    const body = only(text, /<body>([\s\S]*?)<\/body>/g, '<body>').replace('<!--SCRIPT-->', '').replace(/<!--[\s\S]*?-->/g, '').trim();
    const html = `${opening}${NOSCRIPT(STORIES[id].plain)}\n${waitlist ? body : body.replace('class="waitlist ', 'class="no-waitlist ')}\n<script type="module" src="${url(script)}" onerror="${FAILED}"></script>`;
    check(body, waitlist);
    return {
      html,
      title: plain(only(text, /<title>([\s\S]*?)<\/title>/g, '<title>')),
      description: plain(only(text, /<meta name="description" content="([^"]*)">/g, 'description')),
    };
  };
  const all = [...made(js, ''), ...made(css, '.woff2')].filter((f) => existsSync(f));
  const out = {
    id,
    themeColor: only(source, /<meta name="theme-color" content="([^"]*)">/g, 'theme-color'),
    withWaitlist: page(true),
    without: page(false),
    css: `${curtain.css}\n${styles}\n${FRAME}`.replaceAll('</', '<\\/'),
    script: url(script),
    fonts: [...new Set([...styles.matchAll(/url\("?([^")]+\.woff2)"?\)/g)].map((m) => m[1]))].filter((f) => /latin-(?!ext)/.test(f)).slice(0, 2),
    light: made(js, '.bin').map(url),
  };
  writeFileSync('.story/page.json', JSON.stringify(out));

  const kb = (re) => Math.round(all.filter((f) => re.test(f)).reduce((s, f) => s + statSync(f).size, 0) / 1024);
  console.log(`story ${id}: words ${Math.round(out.withWaitlist.html.length / 1024)} KB, code ${kb(/\.js$/)} KB, pictures ${kb(/\.(webp|jpg|png|avif|bin)$/)} KB, typefaces ${kb(/\.woff2$/)} KB, sounds (only when asked for) ${kb(/\.m4a$/)} KB`);
}

const plain = (s) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").trim();

/** Everything a visitor, a search engine or the law must find on the page. A mistake stops the build. */
function check(body, waitlist) {
  if (body.match(/<h1\b/g)?.length !== 1) say('the page needs exactly one <h1>');
  if (!waitlist) {
    const text = body.replace(/<form\b[\s\S]*?<\/form>/, (f) => f.replace(/<(label|noscript)\b[\s\S]*?<\/\1>/g, '')).replace(/<p [^>]*id="(?:mail-note|note|small)"[\s\S]*?<\/p>/, '').replace(/<[^>]+>/g, ' ');
    const bad = text.match(/.{0,60}(?:waitlist|your email).{0,40}/i);
    if (bad) say(`without the form the page still speaks of it: "${bad[0].trim()}" (scripts/story-edits.mjs)`);
  }
  const ids = new Set([...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const pages = new Set(paths('app'));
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
