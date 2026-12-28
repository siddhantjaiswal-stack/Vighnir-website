# The home page is a story

`/` shows one story design: words from the server, and behind them a 3D scene that follows the scroll. The other
pages are the normal site. They have two separate root layouts (`app/(story)` and `app/(site)`), so going from one to
the other loads the page anew and no style of one reaches the other. An unknown address belongs
to neither, so `app/global-not-found.tsx` is the whole 404 page, built from the site's layout.

## Show another story

One word in one place: `story/which.mjs`. The whole swap, for example from `day-street` to `hosts-table`:

```bash
git rm -rq story/day-street                                   # the one no longer shown
node scripts/story-take.mjs hosts-table <folder of the designs>
# write "hosts-table" into story/which.mjs
npm run build && npx next start
git add -A story && git commit                                # the sounds in story/sound/out are part of it
```

To be sure that nothing is missing in git, build what is committed: `git archive HEAD | tar -x -C <empty folder>`, then
`npm ci && npm run build` there.

`story-take` copies only the files the page really reads, applies `scripts/story-edits.mjs` and removes shared files
nobody uses any more. After a design was repaired: run the same `story-take` line again and look at `git diff`. If it
stops with "found 0 times", a sentence it edits has changed in the design: correct that line in `story-edits.mjs`.
`STORY=<id> npm run build` tries another story that lies here without touching `which.mjs`.

## What is where

| | |
|---|---|
| `story/<id>/` | the design: `index.html` (all words), `style.css`, `main.js` and what they use. A copy: change the design, or `scripts/story-edits.mjs`, not this |
| `story/veil/` | the loading screen, "Enter with sound / without sound" |
| `story/sound/`, `story/fonts/`, `story/assets/` | shared parts, also copies |
| `story/shared/waitlist.ts` | the waitlist: the check by Cloudflare, the request, every honest message. Ours, edited here |
| `story/shared/arrive.ts` | where the keyboard goes after "Skip to the end": into the field, or without one to the last heading. Ours, edited here |
| `scripts/story-edits.mjs` | what is changed in a design: consent sentence, "18+", texts without the form, missing links of the foot |
| `scripts/story-build.mjs` | runs before `next build` and `next dev`; makes `public/story/a/*` and `.story/page.json` (both not in git) |
| `lib/story.ts`, `app/(story)/` | put the words, styles, title and description into the page |

The build stops when the page has not exactly one `<h1>`, when a link leads nowhere, when the foot lacks a link of
`components/SiteFooter.tsx` or the company's details, or when the page speaks of the waitlist while there is none.

If the story's code does not arrive, the page becomes what a browser without JavaScript gets: no loading screen, the
plain layout, and words where the form was (`onerror` in `scripts/story-build.mjs`).

## Why the story is built beside Next, not by it

We weighed (a) a small esbuild step before `next build` against (b) letting Next bundle the story through a client
component. (a) won: a design is made and approved with exactly this bundler and these settings, so what was approved is
what arrives, to the pixel, and a repaired design is taken again with one command. It is one program that starts once
and owns the page; React would mount it, unmount it and wait for its own start first. Next also does not know the
`.m4a` and `.bin` files, and each design would need rewriting. The price of (a): one build step, `esbuild` and `three`
as build tools, and our own cache rules in `next.config.ts`. Files have a fingerprint in the name and are kept for good;
there is one rule for each file that exists, so the answer for a missing file is not kept.

## The waitlist

Shown only when `NEXT_PUBLIC_WAITLIST_TURNSTILE_SITE_KEY` is set at build time (the words on `/privacy` follow the same
switch). Without it there is no field: the buttons say "Opens soon" and the last scene says the same.
The first sentence under the field is a consent text with a version (`WORDING` in `waitlist.ts`): the server must know a new
one before the page shows it. To try the form use one of Cloudflare's published test keys and your own
`NEXT_PUBLIC_WAITLIST_ENDPOINT`; never try it against the real address.

## Sounds

Made by us. No sound file is asked for before somebody chooses sound. `window.__clubSoundTest = { mute: true }`, set
before the page's first line, keeps a test silent.
