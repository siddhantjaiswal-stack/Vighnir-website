import { take } from '../shared/waitlist.ts';
const SLIPS = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.comm': 'gmail.com', 'gmail.om': 'gmail.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'rediffmail.con': 'rediffmail.com', 'iclod.com': 'icloud.com' };
export const state = { joined: false, focus: false };
export function check(v) {
  const s = v.trim(); if (!s) return { say: 'Type your email first.' }; const at = s.lastIndexOf('@'); if (at < 0) return { say: 'There’s no @ in that address.' };
  const name = s.slice(0, at), dom = s.slice(at + 1).toLowerCase(); if (!dom || !dom.includes('.') || dom.endsWith('.') || dom.startsWith('.')) return { say: 'Something is missing after the @, for example gmail.com.' };
  if (SLIPS[dom]) return { fix: `${name}@${SLIPS[dom]}` }; if (!/^[^\s@,;:<>()"\\]+$/.test(name) || name.startsWith('.') || name.endsWith('.') || name.includes('..') || !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(dom)) return { say: 'That address doesn’t look right. Check it once more.' };
  return { ok: `${name}@${dom}` };
}
export function form() {
  const $ = (i) => document.getElementById(i), f = $('form'), input = $('email'), err = $('err'), thanks = $('thanks');
  const say = (r) => { err.textContent = ''; if (r.fix) { err.append('Did you mean '); const b = document.createElement('button'); b.type = 'button'; b.textContent = r.fix; b.onclick = () => { input.value = r.fix; clear(); input.focus(); }; err.append(b, '?'); } else err.textContent = r.say; input.setAttribute('aria-invalid', 'true'); }; const clear = () => { err.textContent = ''; input.removeAttribute('aria-invalid'); };
  input.addEventListener('input', () => { if (input.getAttribute('aria-invalid')) clear(); }); input.addEventListener('focus', () => (state.focus = true)); input.addEventListener('blur', () => (state.focus = false));
  f.addEventListener('submit', async (e) => { e.preventDefault(); const r = check(input.value); if (!r.ok) { say(r); input.focus(); return; } clear(); if (!(await take(f, r.ok))) return; $('who').textContent = r.ok; f.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true }); state.joined = true; const y = thanks.getBoundingClientRect().top; if (y < 100) scrollBy({ top: y - 112, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  $('again').addEventListener('click', () => { thanks.hidden = true; f.hidden = false; state.joined = false; input.focus(); input.select(); });
}
