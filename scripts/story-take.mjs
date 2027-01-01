/*
 * node scripts/story-take.mjs <id> <folder>     (or the folder in STORY_FROM)
 *
 * Copies one story design from the folder where it is made into story/<id>, with the parts of story/sound, story/fonts
 * and story/assets it uses, and applies scripts/story-edits.mjs. Nothing is written into the given folder.
 * It asks the bundler which files the page really reads and copies only those: notes, tools and drafts stay behind.
 * Run it again after the design was repaired; then look at `git diff`, and run `npm run build`.
 */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { STORIES, editFoot, editPage, scrollImports, swap } from './story-edits.mjs';
import { LOADER } from './story-build.mjs';

const root = resolve(import.meta.dirname, '..');
const story = join(root, 'story');
const [id, given = process.env.STORY_FROM] = process.argv.slice(2);
if (!STORIES[id] || !given) {
  console.error(`node scripts/story-take.mjs <${Object.keys(STORIES).join(' | ')}> <folder>`);
  process.exit(1);
}
const from = resolve(given);
const design = join(from, 'mocks', id);

for (const pkg of ['three', 'esbuild']) {
  const version = (dir) => JSON.parse(readFileSync(join(dir, 'node_modules', pkg, 'package.json'), 'utf8')).version;
  if (version(from) !== version(root)) throw new Error(`${pkg}: the design uses ${version(from)}, this repository ${version(root)}`);
}

/* 1. Which files? The sound's few lines are put in if the design does not have them yet. */
const { WIRES, wire } = await import(pathToFileURL(join(from, 'sound/wire.mjs')));
const wired = (file) => {
  const text = readFileSync(file, 'utf8');
  const lines = WIRES[id]?.[relative(design, file)];
  return lines ? wire(text, lines, relative(design, file)) : text;
};
const { metafile } = await build({
  absWorkingDir: from, entryPoints: [join(design, 'main.js'), join(design, 'style.css')], outdir: join(from, 'none'),
  bundle: true, write: false, metafile: true, format: 'esm', target: 'es2022', loader: LOADER,
  plugins: [{ name: 'sound', setup: (b) => b.onLoad({ filter: /mocks\/.*\.js$/ }, ({ path }) => ({ contents: wired(path), loader: 'js' })) }],
});
/* A file read by an import that nothing uses costs a visitor nothing, but it has to be there. So: all inputs. */
const place = (file) => {
  const f = relative(from, file);
  if (f.startsWith(`mocks/${id}/`)) return f.slice(6);
  if (/^(sound|assets)\//.test(f)) return f;
  const font = f.match(/^node_modules\/(@fontsource-variable\/[^/]+)\/files\/([^/]+)$/);
  if (font) return `fonts/${font[2]}`;
  if (f.startsWith('node_modules/')) return null;
  throw new Error(`Where does this belong? ${f}`);
};
const files = Object.keys(metafile.inputs).map((f) => join(from, f));
const moved = new Map(files.map((f) => [f, place(f)]).filter(([, to]) => to));

/* 2. Their text, with the paths as they are here and without remarks that only concern the workshop. */
const INTERNAL = /\bowner(?:’s|'s)? (?:order|takes|asked|said|wants)\b|\bIn (?:this|the) mock\b/i;
/* So does a remark that names a tool or a note of the workshop: none of those files is here. */
const WORKSHOP = /\.(?:py|md|sh)\b|\bsound\/(?:tools\/|pack\.mjs)|\bmake\/|\bnode mocks\//;
const text = (file) => {
  const to = moved.get(file);
  return wired(file)
    .replace(/(['"(])((?:\.{1,2}|@fontsource-variable)\/[^'"()]+)(?=['")])/g, (all, open, path) => {
      const target = moved.get(path.startsWith('@') ? join(from, 'node_modules', path) : resolve(dirname(file), path));
      if (!target) return all;
      const rel = relative(dirname(to), target);
      return open + (rel.startsWith('.') ? rel : `./${rel}`);
    })
    /* Both kinds in one go, lines that belong together as one: a block sign inside a line of // (a path with a star) opens nothing. */
    .replace(/(?:^\/\/.*\n)+|\/\*(?:(?!\*\/)[\s\S])*\*\//gm, (c) => (INTERNAL.test(c) || WORKSHOP.test(c) ? '' : c))
    .replaceAll('mocks/', 'story/');
};
const out = new Map();
for (const [file, to] of moved) out.set(to, ['.js', '.css', '.json', '.glsl', '.svg'].includes(extname(file)) ? text(file) : readFileSync(file));

/* 3. The page, the form and the foot. */
const uses = (name, shared, [file, ...changes]) => {
  const at = `${id}/${file}`;
  const code = changes.reduce((t, [a, b]) => swap(t, a, () => b, at), out.get(at));
  out.set(at, `import { ${name} } from '${relative(dirname(at), shared)}';\n${code}`);
};
uses('take', 'shared/waitlist.ts', STORIES[id].form);
if (STORIES[id].skip) uses('arrive', 'shared/arrive.ts', STORIES[id].skip);
out.set(`${id}/index.html`, readFileSync(join(design, 'index.html'), 'utf8'));
for (const [file, ...changes] of STORIES[id].changes ?? []) {
  const at = `${id}/${file}`;
  out.set(at, changes.reduce((t, [a, b]) => swap(t, a, () => b, at), out.get(at)));
}
out.set(`${id}/index.html`, editFoot(editPage(out.get(`${id}/index.html`), id), id));
for (const [file, ...changes] of STORIES[id].scroll) {
  const at = `${id}/${file}`;
  const code = changes.reduce((t, [a, b]) => swap(t, a, () => b, at), out.get(at));
  // a file that only helps (day-street's src/show.js) takes nothing
  out.set(at, scrollImports(code).map(([from, names]) => `import { ${names} } from '${relative(dirname(at), `shared/${from}`)}';\n`).join('') + code);
}

/* The start of the page, in the files as they now are. */
for (const [file, ...changes] of STORIES[id].opening) {
  const at = `${id}/${file}`;
  out.set(at, changes.reduce((t, [a, b]) => swap(t, a, () => b, at), out.get(at)));
}

/* hosts-corridor carries its baked light as text inside the code (3 MB). Here it is files of their own. */
if (out.has(`${id}/world/baked.js`)) {
  const sets = JSON.parse(out.get(`${id}/world/baked.js`).replace(/^export default /, '').replace(/;\s*$/, ''));
  const lines = [];
  for (const [name, set] of Object.entries(sets)) {
    const data = Buffer.from(set.data, 'base64');
    const file = `light-${name}-${createHash('sha1').update(data).digest('hex').slice(0, 8)}.bin`;
    out.set(`${id}/world/${file}`, data);
    lines.push(`import ${name} from './${file}';`);
    set.data = `@${name}@`;
  }
  out.set(`${id}/world/baked.js`, `${lines.join('\n')}\nexport default ${JSON.stringify(sets).replace(/"@(\w+)@"/g, '$1')};\n`);
  const at = `${id}/world/index.js`;
  const code = swap(out.get(at), '/*FIRST*/[]', JSON.stringify(STORIES[id].light), at);
  out.set(at, swap(code, 'const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));', 'const bin = await (await fetch(b64, { signal: stop.signal })).arrayBuffer();', at));
}

/* 4. The licences of the typefaces. (The loading screen, story/veil, is ours and edited here.) */
for (const f of files) {
  const m = relative(from, f).match(/^node_modules\/@fontsource-variable\/([^/]+)\//);
  if (m) out.set(`fonts/LICENSE-${m[1]}.txt`, readFileSync(join(from, `node_modules/@fontsource-variable/${m[1]}/LICENSE`)));
}

/* 5. This repository is public. */
for (const [to, body] of out) {
  if (typeof body !== 'string') continue;
  const bad = body.match(/.{0,40}(?:\/Users\/|\/private\/|\bthe owner\b|\bworkshop\b(?!:)).{0,40}/i);
  if (bad) throw new Error(`${to} has something that should not be public: ${bad[0]}`);
}

rmSync(join(story, id), { recursive: true, force: true });
for (const [to, body] of out) {
  mkdirSync(dirname(join(story, to)), { recursive: true });
  writeFileSync(join(story, to), body);
}
console.log(`story/${id}: ${out.size} files, ${([...out.values()].reduce((n, b) => n + Buffer.byteLength(b), 0) / 1048576).toFixed(1)} MB.`);

/* 6. Shared files that none of the stories here uses (any more) go. */
const here = readdirSync(story).filter((d) => STORIES[d]);
const used = new Set();
for (const d of here) {
  const { metafile: m } = await build({ absWorkingDir: root, entryPoints: [`story/${d}/main.js`, `story/${d}/style.css`], outdir: 'none', bundle: true, write: false, metafile: true, format: 'esm', target: 'es2022', loader: LOADER });
  for (const f of Object.keys(m.inputs)) used.add(f);
}
for (const shared of ['sound', 'fonts', 'assets']) for (const f of readdirSync(join(story, shared), { recursive: true, withFileTypes: true })) {
  const file = join(f.parentPath, f.name);
  if (f.isFile() && !f.name.startsWith('LICENSE') && !used.has(relative(root, file))) rmSync(file);
}

const { default: shown } = await import('../story/which.mjs');
if (!shown.includes(id)) console.log(`Nobody sees it yet: write "${id}" into story/which.mjs.`);
const extra = here.filter((d) => !shown.includes(d) && d !== id);
if (extra.length) console.log(`No longer shown: ${extra.join(', ')}. git rm -r story/<id>, then run this again.`);
