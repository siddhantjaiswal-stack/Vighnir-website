import list from './real/list.webp'; import tab from './real/tab.webp'; import book from './real/book.webp'; import lockTime from './real/lock-time.webp'; import lockNote from './real/lock-note.webp'; import status from './real/status.webp';
import moments from './real/moments.webp'; import closed from './real/closed.webp'; import home from './real/home.webp'; import home2 from './real/home2.webp'; import mini from './real/mini.webp'; import comments from './real/comments.webp';
import chat from './real/chat.webp'; import persona from './real/persona.webp'; import floor from './real/floor.webp'; import story from './real/story.webp'; import late from './real/late.webp';
const URLS = { list, tab, book, lockTime, lockNote, status, moments, closed, home, home2, mini, comments, chat, persona, floor, story, late };
export const PIC = {}; const going = {};
/** Fetches and unpacks pictures; the first screen waits for its own, the others come while the first words are read. */
export const bring = (names = Object.keys(URLS)) => Promise.all(names.map((n) => (going[n] ??= (async () => { const i = new Image(); i.decoding = 'async'; i.src = URLS[n]; await i.decode(); PIC[n] = i; })())));
