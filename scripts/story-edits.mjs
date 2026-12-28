/*
 * What a story needs to become the home page, as exact replacements. A design is made and repaired elsewhere, as a page
 * that sends nothing; scripts/story-take.mjs copies it into this repository and applies this list. If a sentence or a
 * line that is looked for here has changed there, taking it stops and says which one: correct it below, never by hand in
 * the copy, or the next taking loses it.
 */

/** Two texts for one place: with the waitlist (its site key is set), and without. scripts/story-build.mjs reads it. */
export const either = (withList, without) => `<!--IF WAITLIST-->${withList}<!--ELSE-->${without}<!--END-->`;

/* The first sentence is the consent text: a key of WAITLIST_SENTENCES in the app repository, see story/shared/waitlist.ts. */
export const NOTE = 'We use it once: to tell you The Club is open. For people 18+. <a href="/privacy#waitlist">Privacy</a>';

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
 * without: sentences that ask for an address, and what stands there while there is no form.
 * scenes: a short name for every <section> of <main>, in order; the last two are always "answers" and "end". They become
 *   data-scene, which is what lib/measure counts. With another number of sections the taking stops: name them anew.
 * plain: styles for a browser without JavaScript, or when the story's code does not arrive. The story's sections are as high
 *   as their pictures need; there are none then, and their empty frame would only tint the first screen.
 * early: styles for the time until the story's code runs. Nothing may be wider than the screen then: a phone would make
 *   the whole page wider, with the loading screen and the cookie question on it.
 */
export const STORIES = {
  'day-street': {
    scenes: ['hello', 'nagpur', 'moment', 'back-bench', 'kettle', 'friend', 'power-cut', 'devika', 'answer', 'radio', 'answers', 'end'],
    plain: '#stage{display:none}main{padding-top:96px}.scene{min-height:0;padding-bottom:9vh}.scene-answers{padding-top:4vh}.scene-end{padding-bottom:0}.end-words{min-height:0;padding:4vh 0 12vh}',
    form: ['src/form.js',
      ["f?.addEventListener('submit', (e) => {", "f?.addEventListener('submit', async (e) => {"],
      ['if (bad) { say(bad); el.focus(); return; } say(null);', 'if (bad) { say(bad); el.focus(); return; } say(null); if (!(await take(f, v))) return;']],
    skip: ['src/show.js', ["document.querySelector('#mail').focus({ preventScroll: true });", "arrive(document.querySelector('#mail'));"]],
    without: [
      ['There’s no date yet: leave your email and we’ll write when it opens.', 'There’s no date yet.'],
      ['The Club isn’t open yet. Leave your email and we’ll write to you when it is.', OPENS],
    ],
  },
  'hosts-table': {
    scenes: ['hello', 'letter', 'host', 'ask', 'session', 'pune', 'others', 'floor', 'shirt', 'mini', 'club', 'answers', 'end'],
    plain: 'main{padding-top:112px}[data-s]:not(.answers,.end){padding:0 var(--gut) 9vh}.words{max-width:42rem}.words+.words{margin-top:1.6em}.w-first p{max-width:none}.talk .say{font-size:24px;line-height:1.25}.answers{background:#D2C9CE}.answers .inner{padding:9vh var(--gut)}.end{min-height:0;padding:9vh 0}',
    form: ['story/form.js',
      ["f.addEventListener('submit', (e) => {", "f.addEventListener('submit', async (e) => {"],
      ['if (r) return i.focus();', 'if (r) return i.focus(); if (!(await take(f, i.value))) return;']],
    without: [
      ['There’s no launch date yet. Leave your email and we’ll write when it opens.', 'There’s no launch date yet.'],
      ['The Club isn’t open yet. Leave your email and we’ll write to you when it is.', OPENS],
    ],
  },
  'day-things': {
    scenes: ['hello', 'one-day', 'moment', 'back-bench', 'kettle', 'friend', 'power-cut', 'devika', 'answer', 'radio', 'answers', 'end'],
    early: 'html:not(.live,.flat) .join .words::before{display:none}', // the light behind the form: 20 px over the edge until the form has its margins
    plain: '#world,.still{display:none}main{padding-top:112px}.scene,.answers,.join{padding:0 var(--edge) 9vh}.scene .words{max-width:42rem}.join .words::before{display:none}[data-ink]{--ink:var(--light);color:var(--light)}',
    form: ['form.js',
      ["f.addEventListener('submit', (e) => {", "f.addEventListener('submit', async (e) => {"],
      ['if (!r.ok) { say(r); input.focus(); return; } clear();', 'if (!r.ok) { say(r); input.focus(); return; } clear(); if (!(await take(f, r.ok))) return;']],
    skip: ['story/story.js', ["document.getElementById('email').focus({ preventScroll: true });", "arrive(document.getElementById('email'));"]],
    without: [
      ['Not open yet: join the waitlist.', 'Not open yet.'],
      ['There’s no launch date yet. Leave your email and we’ll write when it opens.', 'There’s no launch date yet.'],
      ['The Club isn’t open yet, and we won’t guess a date. Leave your email and you’ll get one message from us, when it opens.', OPENS],
    ],
  },
  'hosts-corridor': {
    scenes: ['hello', 'room-9', 'host', 'ask', 'session', 'online', 'others', 'shirt', 'mini', 'club', 'floor', 'answers', 'end'],
    plain: '#world,#names{display:none}main{padding-top:112px}#track{height:auto}#stage{position:static;height:auto;overflow:visible}#stage .s{position:static;translate:none;width:auto;max-width:42rem;padding:0 var(--edge) 9vh;opacity:1;visibility:visible}.s [data-in],#answers{opacity:1}#answers{margin-top:0;min-height:0;padding:0 var(--edge) 4vh}#waitlist,footer{min-height:0}#waitlist{padding-bottom:9vh}',
    form: ['form.js',
      ["form.addEventListener('submit', (e) => {", "form.addEventListener('submit', async (e) => {"],
      ['if (r.ok) { clear();', 'if (r.ok) { clear(); if (!(await take(form, r.ok))) return;']],
    without: [
      [' The waitlist is for the opening, not for the test: we’ll write to you when The Club opens.', ''],
      ['It’s waiting for you. The Club isn’t open yet: leave your email and we’ll write when it is.', `It’s waiting for you. ${OPENS}`],
    ],
  },
};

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
  for (const [a, b] of STORIES[id].without) page = swap(page, a, () => either(a, b), at);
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
