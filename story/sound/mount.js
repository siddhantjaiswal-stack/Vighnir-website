// What a mock needs: one sound for one page, with its button in the top bar. Used by for/<mock>.js.
import { createSound, makeSoundButton, followStops, canSound } from './engine.js';
export function mount({ map, files, stops }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; let sent = false, typing = false, key = '';
  const sound = createSound({ map: map(), files, still: reduced });
  const bar = document.querySelector('header.bar'), join = bar?.querySelector(':scope > .btn, :scope > nav > .btn'), button = makeSoundButton({ sound }); if (canSound()) join ? join.before(button) : bar?.append(button);
  return {
    sound, button,
    /** Every picture: the place in the story that the picture is drawn from. */
    at: (p) => sound.set(p),
    /** After the page was measured (anew): what the map wants to know, for example { end } or { pace }. Nothing happens if it is the same as before. */
    measure(o) { const k = JSON.stringify(o); if (k === key) return; key = k; sound.setMap(map(o)); },
    /** Has an address been taken? May be called at every picture, only a change counts. */
    sent(v) { v = !!v; if (v === sent) return; sent = v; sound.cue(v ? 'sent' : 'unsent'); },
    /** Is the cursor in the field? The place answers, once in a visit. */
    focus(v) { if (v && !typing) sound.cue('focus'); typing = !!v; },
    /** The page of still pictures: call it once, instead of at(). */
    flat(list = typeof stops === 'function' ? stops(document) : stops) {
      sound.calm(); if (list) followStops(sound, list);
      const mail = document.querySelector('input[type="email"]'), thanks = document.getElementById('thanks') ?? document.querySelector('#waitlist > .done'); mail?.addEventListener('focus', () => this.focus(true)); mail?.addEventListener('blur', () => this.focus(false)); // nobody draws a picture here, so the form is asked directly
      if (thanks) new MutationObserver(() => this.sent(!thanks.hidden)).observe(thanks, { attributes: true, attributeFilter: ['hidden'] });
    },
  };
}
