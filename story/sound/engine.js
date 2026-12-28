// The sound of a story page. Plain Web Audio, no library. The page is silent, and nothing here is created, decoded
// or asked for, until on() is called from a tap or a key.
//
//   const sound = createSound({ map, files });      map: what is heard where (map-*.js) · files: the sounds (packs/*.js)
//   sound.set(position, velocity)                   every picture: the smoothed place in the story; screens per second (may be left out)
//   sound.on() · off() · cue('sent') · setMap(map) · dispose()
//   bar.append(makeSoundButton({ sound }))
//
// Four things a map may hold (all levels in dB against "heard at" in levels.js, null = silent):
//   beds   loops whose level is a line over the place; with `hand` they are heard only while the reader moves the picture, with `shy` they stop in a pause
//   marks  one short sound when the place passes; `back` says what the way back sounds like ('same', another name, or nothing)
//   runs   start at a mark and then follow the clock (a kettle, a telephone, a radio warming up)
//   pauses and cuts: where the rooms hold their breath (a second, never gone), and where the power goes
//   life   what goes on in a place by itself: every 9 to 15 seconds one small sound of its list, also for somebody who stands still and reads
//   music: true   belongs to the quiet thread; it gives way to a call, a pause and the app's own sounds
// A mark or a run may also say: till (whoever rushed past it and then stops before this place hears it after all),
// with (sounds that belong to it and start in the same instant: a phone that buzzes while it rings), alone (seconds in
// which nothing else starts and the rooms sink a little: the app's own sounds, app-*, are played as they are), after (not before
// that run has ended). A run may say least: seconds it is heard even if the reader is already past its end (one full ring).

const FAST = 2.2, FAST_BIG = 3; // screens a second: faster than this nobody hears single things (the big ones: the app, switches, the shutter, the call)
const LEAP = 0.6;      // screens in one step: a link or the End key, not a hand
const AWAY = 0.04;     // screens one has to leave a mark before it can sound again
const GAP = 0.06, MOST = 6, CROWD = 5; // seconds between two starts; short sounds at once; small ones within one second
const REST = { 'msg-tick': 0.18, 'power-cut': 4, 'radio-warm': 4, call: 4, app: 4, scooter: 4, thread: 3, 'house-steps': 3, 'house-tap': 3, 'lane-roll': 4, 'metro-doors': 4, guitar: 3, 'kettle-pour': 2 }, REST_ELSE = 0.7;
const RANK = ['thread', 'msg-tick', 'touch', 'scooter', 'bird', 'lane', 'house', 'works', 'creak', 'cloth', 'paper', 'guitar', 'ballpoint', 'spoon', 'set', 'phone-buzz', 'flame', 'steel', 'kettle', 'metro', 'wood-floor', 'window-on', 'radio', 'tube-light', 'call', 'shutter', 'switch', 'app', 'power-cut'], BIG = 21;
const EXACT = /^(app|radio|call|power-cut|thread|guitar)/; // never bent in pitch or level
const CALM = /^(app|switch|power-cut|radio|tube-light-start)/; // all that is left of the short sounds when somebody asked for less movement
const EDGE = 0.5;      // every loop file holds half a second of its own circle before and after
const DARK = 1.2;      // seconds after the power cut in which nothing else starts
const PAUSE = 1;       // no pause is longer
const CATCH = 0.15;    // seconds between two that waited (the shutter and the windows after the app has spoken): one after the other, not a rattle
const DUCK_DB = -5;    // and so far when the phone speaks

const amp = (d) => (d === null || d === undefined || d <= -90 ? 0 : 10 ** (d / 20));
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const begins = (table, name, other) => { for (const k in table) if (name.startsWith(k)) return table[k]; return other; };
const first = (n) => (Array.isArray(n) ? n[0] : n); // a small sound of a place: its name, or [name, dB, low-pass or null]
const rank = (name) => RANK.findLastIndex((k) => name.startsWith(k));

/** Where p lies in a line [[place, value], …]: the two neighbours and how far between them. Two points at one place are a step. */
function seek(line, p) {
  if (p < line[0][0]) return [line[0], line[0], 0];
  let i = 0; while (i + 1 < line.length && line[i + 1][0] <= p) i++;
  const a = line[i], b = line[i + 1]; return b ? [a, b, (p - a[0]) / (b[0] - a[0])] : [a, a, 0];
}
/** Loudness on a line in dB, as a factor. Between two levels it runs straight in dB, from and to silence straight in the factor. */
export function level(line, p) { const [a, b, k] = seek(line, p); return a[1] === null || b[1] === null ? amp(a[1]) * (1 - k) + amp(b[1]) * k : amp(a[1] + (b[1] - a[1]) * k); }
/** A number, or a line of numbers over the place (pan, screens). */
export function along(v, p, other = 0) { if (v === undefined || v === null) return other; if (typeof v === 'number') return v; const [a, b, k] = seek(v, p); return a[1] + (b[1] - a[1]) * k; }
const hertz = (v, p, open) => { if (v === undefined || v === null) return open; if (typeof v === 'number') return Math.min(v, open); const [a, b, k] = seek(v, p), x = Math.min(a[1] ?? open, open), y = Math.min(b[1] ?? open, open); return x * (y / x) ** k; };

export const canSound = () => typeof (globalThis.AudioContext ?? globalThis.webkitAudioContext) === 'function';

export function createSound({ map, files = {}, phone, still = false, remember = true, page = globalThis.document, clock, context, manual = false, random = Math.random } = {}) {
  const now = clock ?? (() => performance.now() / 1000);
  const hand = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false; phone ??= hand && Math.min(globalThis.innerWidth ?? 999, globalThis.innerHeight ?? 999) < 700;
  const apple = /iP(hone|ad|od)/.test(globalThis.navigator?.userAgent ?? '') || (globalThis.navigator?.platform === 'MacIntel' && globalThis.navigator?.maxTouchPoints > 1);
  let state = canSound() || context ? 'off' : 'broken', want = false, turn = 0;   // turn: every press makes the earlier ones void
  let ctx = null, G = null, timer = 0, sleep = 0, hush = false, gesture = null;
  let pos = null, speed = 0, setAt = -9, leap = true, quietTill = 0, cutAt = -99, cue = null;
  let beds = [], marks = [], runs = [], shots = [], pending = [], lastStart = -9, lastRank = -1, lastPick = {}, M = null;
  let aloneTill = -9, dueAt = -9, pauseAt = -9, inPause = null, appTill = -9, lifeAt = 0, lifeLast = '', heavy = [], musicOn = 1; const bank = new Map(), watchers = new Set(); let pumping = false;
  /** iPhone: whoever presses "Sound on" wants to hear it, also with the ring switch on silent. */
  const session = (type) => { try { if (globalThis.navigator?.audioSession) globalThis.navigator.audioSession.type = type; } catch { /* older Safari */ } };
  const test = globalThis.__clubSoundTest; // try.mjs listens in here, and may close the very last gain before anything is created
  const stats = { started: [], dropped: 0 };

  // ---------------------------------------------------------------- the map
  const variants = {}; const kin = (name) => (variants[name] ??= files[name] ? [name] : Object.keys(files).filter((f) => f.startsWith(name + '-') && /^\d+$/.test(f.slice(name.length + 1))));
  const scr = (p) => along(M.screens, p) + Math.max(0, p - M.screens.at(-1)[0]) + Math.min(0, p - M.screens[0][0]);
  function setMap(next) {
    const old = beds; M = next; still &&= true;
    // a sounding loop keeps sounding when the page was only measured anew
    beds = M.beds.map((b, i) => { const o = old.find((q) => q.i === i && q.name === b.name); return { ...b, i, node: o?.node ?? null, now: o?.now ?? 0, off: o?.off ?? 0, freq: o?.freq, side: o?.side, pace: o?.pace }; });
    for (const o of old) if (o.node && !beds.some((b) => b.node === o.node)) drop(o);
    const keep = (list, other) => list.map((m, i) => ({ ...m, i, armed: other[i]?.name === m.name ? other[i].armed : true, t: other[i]?.t ?? -99, live: other[i]?.name === m.name ? other[i].live ?? null : null }));
    marks = keep(M.marks ?? [], marks); runs = keep(M.runs ?? [], runs); inPause = null;
  }

  // ---------------------------------------------------------------- the desk
  function build() {
    if (context) ctx = context(); else { const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext; try { ctx = apple ? new AC({ latencyHint: 'playback' }) : new AC({ sampleRate: 32000, latencyHint: 'interactive' }); } catch { ctx = new AC(); } } // 32 kHz: a third less memory. Not on the iPhone, where changing the rate has made crackle before
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
    const top = 0.67, knee = 0.5, n = 4097, curve = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a <= knee ? a : knee + (top - knee) * Math.tanh((a - knee) / (top - knee))); }
    const ceiling = ctx.createWaveShaper(); ceiling.curve = curve; const last = gain(test?.mute ? 0 : 1, ctx.destination); ceiling.connect(last); // straight up to -6 dB, never above -3.5
    if (test) Object.assign(test, { ctx, ceiling, last });
    const limit = ctx.createDynamicsCompressor(), T = -7, R = 20; for (const [k, v] of [['threshold', T], ['knee', 0], ['ratio', R], ['attack', 0.003], ['release', 0.12]]) limit[k].value = v;
    limit.connect(gain(ctx.makeup ? 1 : amp(0.6 * (T - T / R)), ceiling)); // the browser's compressor makes everything louder by itself; this takes it back
    const master = gain(0, limit), fade = gain(0, master);
    G = { master, fade, rooms: gain(1, fade), line: gain(1, fade), steady: gain(1, fade), shots: gain(1, master), music: gain(1, fade), out: last, open: Math.min(20000, ctx.sampleRate * 0.45), echo: null, was: {} };
    if (!manual) ctx.onstatechange = () => { if (want && !page?.hidden && ctx && ctx.state !== 'running' && ctx.state !== 'closed') wake(); };
  }
  const full = () => amp((phone ? 0.5 : 0) + (M.trim ?? 0));
  const glide = (param, v, tc) => param.setTargetAtTime(v, ctx.currentTime, tc);
  const ease = (key, param, v, tc) => { if (G.was[key] === v) return; G.was[key] = v; glide(param, v, tc); };
  /** Echo of a stairwell, 0.8 s, made here out of falling noise. */
  function echo() { if (G.echo) return G.echo; const n = Math.round(ctx.sampleRate * 0.8), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let low = 0; for (let i = Math.round(ctx.sampleRate * 0.011); i < n; i++) { const k = i / n; low += ((random() * 2 - 1) - low) * (0.55 - 0.35 * k); d[i] = low * Math.exp(-6.9 * k); } } const v = ctx.createConvolver(); v.buffer = b; const g = ctx.createGain(); g.gain.value = amp(-9); v.connect(g); g.connect(G.shots); return (G.echo = v); }

  /** source -> [low-pass] -> place -> level -> bus */
  function chain(buffer, bus, { lp, pan, rate = 1 }) {
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buffer; src.playbackRate.value = rate; g.gain.value = 0; let at = src, f = null, p = null;
    if (lp !== undefined) { f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = lp; at.connect(f); at = f; }
    if (ctx.createStereoPanner) { p = ctx.createStereoPanner(); p.pan.value = pan; at.connect(p); at = p; } at.connect(g); g.connect(bus); return { src, g, f, p };
  }
  const side = (v) => clamp(v, -1, 1) * (phone ? 0.5 : 1);
  const free = (c) => { for (const n of [c.src, c.f, c.p, c.g]) try { n?.disconnect(); } catch { /* already */ } };

  // ---------------------------------------------------------------- the bank: one file at a time, the nearest first
  const spot = () => pos ?? M.screens[0][0];
  const far = (line, s) => { let d = Infinity; for (let i = 0; i < line.length; i++) { if (line[i][1] === null) continue; const a = i ? line[i - 1][0] : -1e9, b = i + 1 < line.length ? line[i + 1][0] : line[i][1] === null ? line[i][0] : 1e9, x = a < -1e8 ? -1e9 : scr(a), y = b > 1e8 ? 1e9 : scr(b); d = Math.min(d, s < x ? x - s : s > y ? s - y : 0); } return d; };
  function wishes() {
    const s = scr(spot()), out = new Map(), reach = phone ? 0.6 : 1, wish = (name, d) => { for (const f of kin(name)) out.set(f, Math.min(out.get(f) ?? Infinity, d)); };
    wish('switch-on', -2); wish('switch-off', 3);
    for (const b of beds) { let d = far(b.line, s); if (b.gate && d < 0.5) d = 0; if (d <= reach) wish(b.name, d - 1); if (cue?.lines?.[b.id ?? b.name]) wish(b.name, 0); }
    for (const c of Object.values(M.cues ?? {})) if (s > scr(M.screens.at(-1)[0]) - 1.5) for (const [k] of Object.entries(c.lines ?? {})) { const b = beds.find((q) => (q.id ?? q.name) === k); if (b) wish(b.name, 1); }
    for (const m of [...marks, ...runs]) for (const n of [m.name, m.back === 'same' ? null : m.back, m.then, ...(m.with ?? []).map((w) => w.name)]) if (n && (!still || CALM.test(n))) wish(n, Math.abs(scr(m.at) - s));
    for (const [a, b, list] of M.life ?? []) { const d = Math.max(0, scr(a) - s, s - scr(Math.min(b, M.screens.at(-1)[0]))); if (d < 1) for (const n of list) wish(first(n), d + 0.5); }
    for (const c of M.cuts ?? []) for (const n of [c.name, c.back]) if (n) wish(n, Math.abs(scr(c.at) - s)); for (const c of Object.values(M.cues ?? {})) for (const p of c.play ?? []) for (const n of [p.name, ...(p.with ?? []).map((w) => w.name)]) wish(n, 6);
    return [...out].filter(([f]) => !bank.has(f)).sort((a, b) => a[1] - b[1]).map(([f]) => f);
  }
  async function bytes(f) {
    if (typeof f === 'function') f = await f(); if (f.bytes) return f.bytes.slice(0); if (f.url?.startsWith('data:')) f = { data: f.url.slice(f.url.indexOf(',') + 1) }; if (f.url) { const r = await fetch(f.url); if (!r.ok) throw new Error(`${r.status} ${f.url}`); return r.arrayBuffer(); }
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(f.data).buffer; const t = atob(f.data), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer;
  }
  const breath = () => new Promise((r) => (manual ? setTimeout(r, 0) : globalThis.requestIdleCallback ? requestIdleCallback(r, { timeout: 120 }) : setTimeout(r, 30)));
  async function fetchOne(name) {
    const f = files[name], e = { state: 'busy', loop: f.kind === 'loop' || f.kind === 'hand' || !!f.L, L: f.L ?? 0, gain: f.gain ?? 0, buffer: null, from: 0, used: now() }; bank.set(name, e); const mine = ctx;
    try {
      const raw = await bytes(f); if (ctx !== mine) return; const b = await new Promise((ok, no) => { const q = mine.decodeAudioData(raw, ok, no); q?.then?.(ok, no); }); if (ctx !== mine) return; e.buffer = b; e.state = 'ready';
      if (!e.loop) { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * 0.2); let i = 0; while (i < n && Math.abs(d[i]) < 0.003) i++; e.from = i < n ? Math.max(0, i / b.sampleRate - 0.004) : 0; if (b.numberOfChannels === 1) e.gain += 3; } // one channel laid in the middle loses 3 dB
    } catch { e.state = 'bad'; }
  }
  async function pump() {
    if (pumping || !ctx) return; pumping = true; const mine = ctx;
    try { while (want && ctx === mine && !page?.hidden) { const next = wishes()[0]; if (!next) break; await fetchOne(next); if (ctx !== mine) return; tidy(); mix(); await breath(); } } finally { pumping = false; }
  }
  /** The map's pause in which the place stands now, for one second from the moment it was entered. */
  function pauseNow() { const p = spot(), z = (M.pauses ?? []).find(([a, b]) => p >= a && p < b) ?? null; if (z !== inPause) { inPause = z; pauseAt = now(); } return z && now() - pauseAt < PAUSE ? z : null; }
  /** Loops are big once decoded: keep few of them, throw away the furthest. */
  function tidy() { const cap = phone ? 6 : 12, s = scr(spot()), full = [...bank].filter(([, e]) => e.loop && e.buffer); if (full.length <= cap) return; const d = (n) => Math.min(...beds.filter((b) => b.name === n).map((b) => (b.node ? -1 : far(b.line, s))), Infinity); const [name, e] = full.sort((a, b) => d(b[0]) - d(a[0]))[0]; if (d(name) > (phone ? 0.7 : 1.2)) { e.buffer = null; bank.delete(name); } }
  const ready = (name) => { const e = bank.get(name); return e?.state === 'ready' ? e : null; };

  // ---------------------------------------------------------------- loops
  function drop(b) { const n = b.node; if (!n) return; b.node = null; b.now = 0; b.freq = b.side = b.pace = undefined; try { n.src.stop(); } catch { /* never started */ } free(n); }
  /** Brings every loop to where it belongs now. `hard`: the power has gone, or come back. */
  function mix(hard = 0) {
    if (!ctx || !want || pos === null && state === 'off') return; const t = now(), p = spot(), pause = pauseNow();
    if (t - setAt > 0.12) speed = 0; if (cue && t - cue.t > cue.long) cue = null;
    const tc = hard || (t < quietTill ? 0.2 : 0.35);
    for (const b of beds) {
      let v = level(b.line, p), way = tc; const own = cue?.lines?.[b.id ?? b.name];
      if (own) { v = level(own, t - cue.t); way = 0.1; }
      else if (v > 0) {
        if (b.db) v *= amp(b.db);
        if (b.gate) { const r = runs.find((q) => q.name === b.gate.after)?.live; if (r) v *= clamp((t - r.t - b.gate.at) / b.gate.rise); }
        if (b.cut) v *= clamp((t - cutAt - b.cut[0]) / b.cut[1]);
        if (b.shy && pause) { v = 0; way = 0.05; }
        if (b.hand) { const k = still || pause ? 0 : clamp((speed * (b.shape ? along(b.shape, p) : 1)) / 0.3); v *= k < 0.02 ? 0 : k; way = v < b.now ? (b.out ?? 0.14) / 3 : 0.013; }
      }
      const e = v > 0 || b.node ? ready(b.name) : null;
      if (v > 0 && !b.node && e) { b.node = chain(e.buffer, G[b.bus ?? 'rooms'], { lp: b.lp === undefined ? undefined : hertz(b.lp, p, G.open), pan: side(along(b.pan, p)) }); const s = b.node.src; s.loop = true; s.loopStart = EDGE; s.loopEnd = EDGE + e.L; s.start(ctx.currentTime, EDGE + (b.twin ? 0.3 : random()) * e.L); b.now = 0; }
      if (!b.node) continue; e && (e.used = t); const to = v * amp(e?.gain ?? 0), n = b.node;
      if (to === 0 ? b.now !== 0 : Math.abs(to - b.now) > b.now * 0.012) { glide(n.g.gain, to, way); b.now = to; }
      if (n.f) { const f = hertz(b.lp, p, G.open); if (!(Math.abs(f - b.freq) < f * 0.02)) { glide(n.f.frequency, f, tc); b.freq = f; } }
      if (n.p && b.pan !== undefined) { const x = side(along(b.pan, p)); if (!(Math.abs(x - b.side) < 0.01)) { glide(n.p.pan, x, 0.1); b.side = x; } }
      if (b.hand || b.rate) { const r = b.rate ? along(b.rate, p, 1) : 0.92 + 0.16 * clamp(speed / 1.6); if (!(Math.abs(r - b.pace) < 0.004)) { glide(n.src.playbackRate, r, 0.12); b.pace = r; } }
      if (to > 0) b.off = 0; else { b.off ||= t; if (t - b.off > 4) { drop(b); b.off = 0; } }
    }
    const duck = t < aloneTill; ease('rooms', G.rooms.gain, pause ? amp(-pause[2]) : duck ? amp(DUCK_DB) : 1, pause || duck ? 0.09 : 0.27);
    const call = beds.some((b) => b.bus === 'line' && level(b.line, p) > 0) || runs.some((r) => r.live && r.name.startsWith('app')); if (call) appTill = Math.max(appTill, t); musicOn = pause || t < appTill + 1.5 ? 0 : 1; ease('music', G.music.gain, musicOn, 0.27);
  }

  // ---------------------------------------------------------------- short sounds
  function shot(name, o = {}) {
    const t = now(), r = o.rank ?? rank(name), list = kin(name).filter((f) => ready(f)); if (!list.length || (!running() && !o.first) || (hush && !o.first) || (t < aloneTill && !o.free && !o.first && r < rank('app'))) { stats.dropped++; return null; }
    shots = shots.filter((s) => s.end > t); const big = r >= BIG || o.free || o.first; heavy = heavy.filter((x) => t - x < 1); if (!big && heavy.length >= CROWD) { stats.dropped++; return null; } const close = !o.free && t - lastStart < GAP; if (close && r <= lastRank) { stats.dropped++; return null; }
    const out = (s) => { glide(s.c.g.gain, 0, 0.01); try { s.c.src.stop(ctx.currentTime + 0.06); } catch { /* over */ } s.end = 0; };
    if (close && shots.length) out(shots.at(-1)); // two things at once: the more important one is heard
    shots = shots.filter((s) => s.end > t); if (shots.length >= MOST && !o.free) { const low = shots.reduce((a, b) => (b.rank < a.rank ? b : a)); if (low.rank >= r) { stats.dropped++; return null; } out(low); shots = shots.filter((s) => s.end > t); }
    const picks = list.length > 1 ? list.filter((f) => f !== lastPick[name]) : list, f = picks[Math.floor(random() * picks.length) % picks.length], e = ready(f), exact = EXACT.test(name); lastPick[name] = f;
    const rate = exact ? 1 : 1 + (random() * 2 - 1) * 0.02, wob = exact ? 0 : (random() * 2 - 1) * 1.5, p = spot(), c = chain(e.buffer, G[o.music || name.startsWith('thread') ? 'music' : 'shots'], { lp: o.lp === undefined ? undefined : Math.min(o.lp, G.open), pan: side(along(o.pan, p)), rate });
    if (o.echo) c.g.connect(echo()); const v = amp((o.db ?? 0) + e.gain + wob), at = ctx.currentTime; c.g.gain.setValueAtTime(0, at); c.g.gain.linearRampToValueAtTime(v, at + 0.005); c.src.start(at, e.from); c.src.onended = () => free(c);
    const s = { name, c, t, rank: r, end: t + (e.buffer.duration - e.from) / rate }; shots.push(s); if (!o.free) { lastStart = t; lastRank = r; } if (!big) heavy.push(t); if (name.startsWith('app')) appTill = Math.max(appTill, s.end); if (o.alone) aloneTill = t + o.alone; stats.started.push([t, name]); if (stats.started.length > 400) stats.started.shift();
    for (const w of o.with ?? []) shot(w.name, { ...w, rank: r, free: true }); return s;
  }
  function begin(r) { // a sound with its own clock
    const t = now(); r.live = { t: t + (r.delay ?? 0), n: 0, c: null, end: Infinity, now: -1 }; ring(r);
  }
  function ring(r) {
    const L = r.live, any = kin(r.name).filter(ready), f = (L.file ??= any[Math.floor(random() * any.length) % any.length]), e = f && ready(f); L.n++; if (!e || !running()) { if (!r.every) r.live = null; return; } const wait = Math.max(0, L.t + (L.n - 1) * (r.every ?? 0) - now()), at = ctx.currentTime + wait;
    if (L.c) free(L.c); L.c = chain(e.buffer, G[r.bus ?? (r.music ? 'music' : 'shots')], { lp: r.lp, pan: side(along(r.pan, spot())) }); L.now = level(r.line ?? [[0, 0]], spot()) * amp((r.db ?? 0) + e.gain); L.c.g.gain.setValueAtTime(0, ctx.currentTime); L.c.g.gain.setValueAtTime(0, at); L.c.g.gain.linearRampToValueAtTime(L.now, at + (r.from ? 0.25 : 0.006));
    if (r.name.startsWith('app')) appTill = Math.max(appTill, now() + wait + 1); L.c.src.start(at, e.from + (r.from ?? 0)); L.gain = e.gain; for (const w of r.with ?? []) shot(w.name, { ...w, rank: 9, free: true }); L.end = now() + wait + e.buffer.duration - e.from - (r.from ?? 0); stats.started.push([now(), r.name]);
  }
  function halt(r, out = r.out ?? (r.music ? 0.8 : 0.3)) { const L = r.live; r.live = null; if (!L?.c) return; glide(L.c.g.gain, 0, out / 3); try { L.c.src.stop(ctx.currentTime + out + 0.1); } catch { /* over */ } const c = L.c; c.src.onended = () => free(c); }
  function tend() { // what runs by the clock
    const t = now(), p = spot();
    for (const r of runs) { const L = r.live; if (!L) continue;
      if (p < r.span[0] || (p > r.span[1] && !(r.least && p <= r.till && t < L.t + r.least))) { const on = t > L.t && t < L.end; halt(r); if (r.leave && r.then && on && p > r.span[1]) shot(r.then, { db: r.thenDb, pan: r.pan, rank: 9 }); continue; }
      if (t >= L.end) { if (r.every && L.n < (r.times ?? 1)) { if (t >= L.t + L.n * r.every - 0.05) ring(r); } else { if (L.c) free(L.c); r.live = null; if (r.then) shot(r.then, { db: r.thenDb, pan: r.pan, rank: 9 }); } continue; }
      if (r.line && L.c) { const v = level(r.line, p) * amp((r.db ?? 0) + L.gain); if (t > L.t + 0.3 && Math.abs(v - L.now) > 0.01 * L.now) { glide(L.c.g.gain, v, 0.1); L.now = v; } } }
    if (t >= quietTill && speed < 0.8 && t - dueAt >= CATCH) late: for (const list of [marks, runs]) for (const m of list) if (m.due) { if (p < m.at || p > (m.span ? Math.min(m.till, m.span[1]) : m.till)) m.due = false; else if (t - cutAt >= DARK && !pauseNow()) { fire({ m, name: m.name, on: true, run: list === runs }); if (!m.due) { dueAt = t; break late; } } }
    if (M.life) { // what goes on here by itself
      if (!lifeAt) lifeAt = t + 5 + random() * 4; const busy = t - lastStart < 4 || pauseNow() || t < aloneTill || t - cutAt < 4 || runs.some((r) => r.live && /^(app|call|thread|guitar)/.test(r.name));
      if (t >= lifeAt) { if (busy) lifeAt = t + 1.5; else { const z = M.life.find(([a, b]) => p >= a && p < b), l = z?.[2].filter((n) => first(n) !== lifeLast && kin(first(n)).some((f) => ready(f))) ?? []; lifeAt = t + (9 + random() * 6) * (still ? 2 : 1); if (l.length) { const n = l[Math.floor(random() * l.length) % l.length]; lifeLast = first(n); shot(lifeLast, { db: Array.isArray(n) ? n[1] : -4, pan: random() - 0.5, lp: Array.isArray(n) && n.length > 2 ? n[2] ?? undefined : z[3] }); } } } }
    if (pending.length) { const due = pending.filter((q) => q.t <= t); pending = pending.filter((q) => q.t > t); for (const q of due) shot(q.name, { ...q, rank: 20 }); }
  }

  // ---------------------------------------------------------------- the place
  function fire({ m, name, on, run }) {
    if (on && m.after && runs.some((r) => r.name === m.after && r.live)) { m.due = true; return; } // the telephone is still ringing, the learner is still playing
    if (m.music && !musicOn) { m.due = on && !!m.till; return; }
    if (run) { if (!on || m.live) return; if (!kin(m.name).some((f) => ready(f))) { m.due = !!m.till; return; } m.due = false; m.armed = false; m.t = now(); begin(m); return; }
    if (shot(name, { db: on ? m.db : m.backDb ?? (m.db ?? 0) - (m.back === 'same' ? 5 : 0), pan: m.pan, lp: m.lp, echo: m.echo, music: m.music, alone: on ? m.alone : 0, with: on ? m.with : undefined })) { m.due = false; m.armed = false; m.t = now(); } else if (on && m.till) m.due = true;
  }
  function set(p, v) {
    if (!Number.isFinite(p)) return; const t = now(), was = pos, dt = t - setAt; pos = p; setAt = t; if (was === null) return;
    const d = Math.abs(scr(p) - scr(was));
    speed = v !== undefined ? Math.abs(v) : dt > 0.12 || dt <= 0 ? (dt > 0 ? d / dt : speed) : speed + (d / dt - speed) * (1 - Math.exp(-dt / 0.05));
    if (!ctx || !want || state === 'off' || p === was) { if (p === was && ctx && want) return; return; }
    if (leap || (d > (still ? 3 : LEAP))) { leap = false; speed = 0; quietTill = t + 0.7; cutAt = -99; for (const m of [...marks, ...runs]) m.due = false; for (const r of runs) if (r.live && (p < r.span[0] || p > r.span[1])) halt(r); mix(); return; } // a jump: the rooms change, nothing else
    for (const c of M.cuts ?? []) { const on = was < c.at && p >= c.at, back = was >= c.at && p < c.at; if (!on && !back) continue; cutAt = on ? t : -99; mix(on ? 0.006 : 0.014); if (on) for (const q of shots) if (/^(tube-light|house-tap)/.test(q.name) && q.end > t) { glide(q.c.g.gain, 0, 0.007); q.end = 0; } if (t - (c.t ?? -99) >= 1 && t >= quietTill) { c.t = t; if (on) shot(c.name, { db: c.db, rank: 30 }); else if (c.back) shot(c.back, { db: c.backDb, rank: 30 }); } }
    const s = scr(was), deaf = t < quietTill || !!pauseNow(), dark = t - cutAt < DARK, hits = [];
    for (const list of [marks, runs]) for (const m of list) {
      if (still && !CALM.test(m.name)) continue; if (!m.armed && t - m.t >= (m.rest ?? begins(REST, m.name, REST_ELSE)) && Math.abs(scr(m.at) - s) >= AWAY) m.armed = true;
      const on = was < m.at && p >= m.at, back = was >= m.at && p < m.at; if (!on && !back) continue; const name = on ? m.name : m.back === 'same' ? m.name : m.back; if (!name) continue;
      if (!on) m.due = false; if (!m.armed || deaf || dark || (speed > (rank(name) >= BIG ? FAST_BIG : FAST) && !still)) { if (on && m.till && m.armed) m.due = true; stats.dropped++; continue; }
      if (on && m.till && rank(name) < rank('app') && marks.some((q) => q.due && q !== m)) { m.due = true; continue; } // others wait already: behind them, in the order of the story
      hits.push({ m, name, on, run: list === runs });
    }
    hits.sort((a, b) => rank(b.name) - rank(a.name)); for (const h of hits) fire(h);
    if (!timer) step();
  }
  function step() { if (!ctx || !want) return; mix(); tend(); if (!pumping && wishes().length) pump(); }

  // ---------------------------------------------------------------- on, off, away and back
  const running = () => manual || ctx?.state === 'running';
  const tell = (s) => { if (state === s) return; state = s; for (const f of watchers) f(s); };
  const note = (v) => { if (remember) try { v ? sessionStorage.setItem('the-club-sound', 'on') : sessionStorage.removeItem('the-club-sound'); } catch { /* private window */ } };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function wake() { if (!ctx) return; ctx.resume?.()?.catch?.(() => {}); if (!manual) setTimeout(() => { if (want && ctx && !page?.hidden && ctx.state !== 'running') onGesture(() => ctx?.resume?.()?.catch?.(() => {})); }, 400); } // after a phone call Safari may want a new tap
  function onGesture(f) { gesture?.(); if (!page?.addEventListener) return; const go = (e) => { if (e.target?.closest?.('.club-sound') || (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey || e.target?.matches?.('input, textarea')))) return; clear(); f(); }, clear = () => { page.removeEventListener('pointerup', go, true); page.removeEventListener('keydown', go, true); gesture = null; }; page.addEventListener('pointerup', go, true); page.addEventListener('keydown', go, true); gesture = clear; }

  /** The mouse button goes down on "Sound on", the click is a tenth of a second away: let the browser wake its audio in that time. */
  function prepare(may) { // a finger that only touches is not allowed to start sound yet: then the context is made and waits for the click
    if (ctx || state !== 'off') return; session('playback'); try { build(); } catch { return; } if (may) ctx.resume?.()?.catch?.(() => {}); for (const f of kin('switch-on')) fetchOne(f);
    clearTimeout(sleep); sleep = setTimeout(() => { if (!want && ctx) { session('auto'); ctx.suspend?.()?.catch?.(() => {}); } }, 1500);
  }
  async function on() {
    if (state === 'broken' || want) return state !== 'broken'; want = true; const mine = ++turn; gesture?.(); clearTimeout(sleep); session('playback');
    try { if (!ctx) build(); } catch { want = false; tell('broken'); return false; }
    // still inside the tap: this is what unlocks Safari on the iPhone
    ctx.resume?.()?.catch?.(() => {}); if (!manual) try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(G.out); s.start(0); } catch { /* not needed */ }
    leap = false; hush = true; tell('loading'); note(true); G.was = {}; glide(G.fade.gain, 0, 0.005);
    const first = kin('switch-on'), here = () => beds.filter((b) => level(b.line, spot()) > 0 && !b.hand && kin(b.name).length).map((b) => b.name), end = now() + 4; pump();
    const settled = (n) => ['ready', 'bad'].includes(bank.get(n)?.state); let clicked = false, ran = now();
    for (;;) {
      if (mine !== turn) return false; if (running()) ran = now(); else if (now() - ran > 2.5) { off(); return false; } // the browser does not let us: stay silent
      if (!clicked && (!first.length || first.some(settled))) { if (first.length && first.every((f) => bank.get(f)?.state === 'bad')) { off(); tell('broken'); return false; } clicked = true; /* laid ready at once: it sounds in the instant the browser lets the context run */ glide(G.master.gain, full(), 0.002); if (first.length) shot('switch-on', { rank: 40, first: true }); }
      if (clicked && running() && (here().every(settled) || now() > end)) break; await (manual ? new Promise((r) => setTimeout(r, 0)) : wait(4));
    }
    hush = false; glide(G.fade.gain, 1, 0.4); if (!manual) timer ||= setInterval(step, 40); tell('on'); step(); return true;
  }
  function off(fade = 0.35) {
    if (!want) return; want = false; turn++; note(false); hush = false; gesture?.(); clearInterval(timer); timer = 0; pending = []; cue = null; tell('off'); if (!ctx) return; glide(G.master.gain, 0, fade / 4);
    const rest = () => { if (want || !ctx) return; for (const b of beds) drop(b); for (const r of runs) { if (r.live?.c) { try { r.live.c.src.stop(); } catch { /* over */ } free(r.live.c); } r.live = null; } for (const s of shots) { try { s.c.src.stop(); } catch { /* over */ } } shots = []; session('auto'); ctx.suspend?.()?.catch?.(() => {}); }; clearTimeout(sleep); if (manual) rest(); else sleep = setTimeout(rest, fade * 1000 + 120);
  }
  function look() { // the page went out of sight, or came back
    if (!want || !ctx) return; clearTimeout(sleep); if (page.hidden) { hush = true; glide(G.master.gain, 0, 0.07); clearInterval(timer); timer = 0; sleep = setTimeout(() => { if (page.hidden && ctx) ctx.suspend?.()?.catch?.(() => {}); }, 300); return; }
    wake(); leap = true; lifeAt = 0; hush = false; glide(G.master.gain, full(), 0.4); if (state === 'on') timer ||= setInterval(step, 40); pump();
  }
  const away = () => { if (want && ctx) { glide(G.master.gain, 0, 0.05); } }, back = (e) => { if (e.persisted && !page.hidden) look(); };
  page?.addEventListener?.('visibilitychange', look); globalThis.addEventListener?.('pagehide', away); globalThis.addEventListener?.('pageshow', back);

  setMap(map); if (remember && state === 'off') try { if (sessionStorage.getItem('the-club-sound') === 'on') onGesture(() => on()); } catch { /* private window */ }
  const api = {
    on, off: () => off(), prepare, set, get still() { return still; },
    /** The page shows still pictures: only the rooms, the switches, the radio and the app's own sounds are left. */
    calm() { still = true; }, setMap(m) { const was = M.cues; setMap(m); for (const k in was) if (was[k].done && M.cues?.[k]) M.cues[k] = was[k]; },
    /** Something that is not a place: cue('sent') when an address was taken. */
    cue(name) { const c = M.cues?.[name]; if (!c || !want || state !== 'on' || (c.once && c.done)) return; if (c.once) M.cues[name] = { ...c, done: true }; const t = now(); for (const p of c.play ?? []) { if (still && !CALM.test(p.name)) continue; pending.push({ ...p, t: t + (p.delay ?? 0) }); } if (c.lines) cue = { t, lines: c.lines, long: Math.max(...Object.values(c.lines).map((l) => l.at(-1)[0])) }; else if (c.stop) cue = null; step(); },
    /** Calls f now and at every change with 'off', 'loading', 'on' or 'broken'. */
    watch(f) { watchers.add(f); f(state); return () => watchers.delete(f); },
    dispose() { off(0); clearTimeout(sleep); page?.removeEventListener?.('visibilitychange', look); globalThis.removeEventListener?.('pagehide', away); globalThis.removeEventListener?.('pageshow', back); gesture?.(); for (const b of beds) drop(b); const c = ctx; ctx = null; G = null; bank.clear(); watchers.clear(); if (!context) c?.close?.()?.catch?.(() => {}); state = 'broken'; },
    get state() { return state; }, step,
    /** For tests and for the page that lists the sounds. */
    look: () => ({ state, want, pos, shots: shots.filter((s) => s.end > now()).length, loops: beds.filter((b) => b.node).map((b) => [b.name, b.now]), runs: runs.filter((r) => r.live).map((r) => r.name), bank: [...bank].map(([n, e]) => [n, e.state]), started: stats.started, dropped: stats.dropped, speed, wanting: pumping || (want && ctx ? wishes().length > 0 : false), missing: [...new Set([...beds, ...marks, ...runs].flatMap((m) => [m.name, m.back === 'same' ? null : m.back, m.then, ...(m.with ?? []).map((w) => w.name)]).filter((n) => n && !kin(n).length))] }),
    play: (name, o) => shot(name, { rank: 50, ...o }),
  };
  if (test) test.sound = api; return api;
}

export const SOUND_BUTTON_CSS = `
.club-sound{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;min-width:calc(4.7em + 58px);padding:0 16px 0 13px;border-radius:var(--sound-radius,14px);background:rgba(11,6,20,.66);color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);font:600 15px/1 "Inter Variable",Inter,system-ui,sans-serif;letter-spacing:-.01em;white-space:pre;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:background-color .15s;margin-left:auto;margin-right:10px;flex:none;pointer-events:auto}
.club-sound[hidden]{display:none}.club-sound svg{width:20px;height:20px;flex:none}.club-sound .no,.club-sound[aria-pressed=true] .waves{display:none}.club-sound[aria-pressed=true] .no{display:inline}
.club-sound:hover{background:rgba(44,32,76,.86)}.club-sound:active{background:rgba(11,6,20,.9)}.club-sound:focus-visible{outline:3px solid var(--sound-ring,#B7ABFF);outline-offset:3px}
.club-sound.club-sound-first{background:rgba(24,16,42,.94)}.club-sound.club-sound-first[aria-pressed=false]{background:#F6F3FC;color:#120A20;box-shadow:0 6px 22px -6px rgba(8,4,16,.55)}.club-sound.club-sound-first[aria-pressed=false]:hover{background:#fff}.club-sound.club-sound-first[aria-pressed=false]:active{background:#DED6F2}
.ask + .club-sound{margin-left:0}
@media (max-width:700px){.club-sound{font-size:14px;gap:6px;padding:0 12px 0 9px;min-width:calc(4.7em + 47px);margin-right:8px}}
@media (max-width:429px){.club-sound,.club-sound.club-sound-first{position:relative;width:44px;min-width:44px;min-height:44px;padding:0;gap:0;margin:0 8px 0 0;border-radius:22px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}.club-sound > span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}nav:has(> .club-sound){gap:0}}
@media (forced-colors:active){.club-sound{border:1px solid ButtonText}}`;
const SPEAKER = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.7v4.6h2.8L10 15.800V4.200L5.800 7.700Z" fill="currentColor"/><path class="waves" d="M12.900 7.600a3.400 3.400 0 0 1 0 4.800M15.200 5.200a6.800 6.800 0 0 1 0 9.600"/><path class="no" d="M13.200 7.900l4.200 4.200M17.400 7.900l-4.200 4.200"/></svg>';

/** The button for the top bar. Put it in front of "Join the waitlist". The words say what a press will do.
 *  On the first screen it is a light pill one sees at once (on a phone: at the foot of the screen, by the thumb); after that the same button stands quietly in the bar. */
export function makeSoundButton({ sound, page = document, className = '' } = {}) {
  if (!page.getElementById('club-sound-css')) { const s = page.createElement('style'); s.id = 'club-sound-css'; s.textContent = SOUND_BUTTON_CSS; page.head.append(s); }
  const b = page.createElement('button'), t = page.createElement('span'), w = page.createElement('span'); b.type = 'button'; b.className = `club-sound ${className}`.trim(); w.setAttribute('aria-hidden', 'true'); t.append('Sound', w); b.innerHTML = SPEAKER; b.append(t); // read out as "Sound, switch button, pressed or not"
  let late = 0; const word = (x) => { if (w.textContent !== x) w.textContent = x; };
  sound.watch((s) => { clearTimeout(late); b.hidden = s === 'broken'; b.setAttribute('aria-pressed', String(s === 'on' || s === 'loading')); b.removeAttribute('aria-busy'); if (s === 'loading') { word(' off'); late = setTimeout(() => { word(' on…'); b.setAttribute('aria-busy', 'true'); }, 400); } else word(s === 'on' ? ' off' : ' on'); });
  const view = page.defaultView, place = () => b.classList.toggle('club-sound-first', view.scrollY < view.innerHeight * 0.35); place(); view.addEventListener('scroll', place, { passive: true }); view.addEventListener('resize', place);
  b.addEventListener('pointerdown', (e) => { if (e.button === 0) sound.prepare(e.pointerType === 'mouse'); });
  b.addEventListener('click', () => (sound.state === 'off' ? sound.on() : sound.off())); return b;
}

/** The page of still pictures (less movement asked for, or no WebGL) has no smoothed place. stops: [[element or selector, place], …] in the
 *  order of the page; the last one whose upper edge is above the middle of the window is where the reader is. */
export function followStops(sound, stops, page = document) {
  const list = stops.map(([e, p]) => [typeof e === 'string' ? page.querySelector(e) : e, p]).filter(([e]) => e), view = page.defaultView; let seen = null;
  const at = () => { let p = list[0]?.[1]; for (const [e, q] of list) if (e.getBoundingClientRect().top < view.innerHeight * 0.5) p = q; if (p !== undefined && p !== seen) { seen = p; sound.set(p); } }; at(); view.addEventListener('scroll', at, { passive: true }); view.addEventListener('resize', at);
}
