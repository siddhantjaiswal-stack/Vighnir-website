/*
 * The sentence under the waitlist field and its version, in this one place: the page shows the words
 * (scripts/story-build.mjs puts them where a design says <!--SENTENCE-->) and the form sends the version
 * (waitlist.ts). The version is a key of WAITLIST_SENTENCES on the app's server, which must know it before a page that
 * sends it goes live. Other words are a new version, never a change to an old one.
 */
export const SENTENCE = {
  version: "2026-12-31",
  words: "We write to you twice: now to confirm, and once when The Club opens.",
};
