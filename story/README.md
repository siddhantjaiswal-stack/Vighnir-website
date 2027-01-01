# The home page is a story, and one of four

`/` shows one of the designs named in `story/which.mjs`, chosen anew at every visit: words from the server, and behind
them a 3D scene that follows the scroll. The other pages are the normal site. They have two separate root layouts
(`app/(story)` and `app/(site)`), so going from one to the other loads the page anew and no style of one reaches the
other. An unknown address belongs to neither, so `app/global-not-found.tsx` is the whole 404 page, built from the site's
layout.

`/?design=day-things` shows that one, for us: its events carry `test: true`.

## Take a design, or take it again

```bash
node scripts/story-take.mjs hosts-table <folder of the designs>
npm run build && npx next start
git add -A story && git commit                                # the sounds in story/sound/out are part of it
```

A new one also gets its name in `story/which.mjs` and its lines in `scripts/story-edits.mjs`. One that is no longer
shown: take its name out of `which.mjs`, `git rm -rq story/<id>`, and take any other once more, which removes the shared
files nobody uses now.

`story-take` copies only the files the page really reads, applies `scripts/story-edits.mjs` and looks after the shared
files. Look at `git diff` afterwards. If it stops with "found 0 times", a sentence it edits has changed in the design, or
the page has another number of scenes: correct those lines in `story-edits.mjs`. Do not take while somebody is still
writing in the folder of the designs.

To be sure that nothing is missing in git, build what is committed: `git archive HEAD | tar -x -C <empty folder>`, then
`npm ci && npm run build` there.

## One of four: how it is chosen

`middleware.ts` answers `/`: it draws a design and hands out that design's page, `/home/<design>`, which was rendered at
build time. The address in the browser stays `/`, and there is no flash, because the browser never sees another page.

| | (a) middleware and four static pages, what we do | (b) one page rendered at every visit |
|---|---|---|
| what runs per visit | a few lines that draw a number (under 1 ms) and no rendering | the whole page, about 100 KB of HTML |
| where, for somebody in India | in the Vercel region nearest to them, and the page comes from the cache there | in the one region the project's functions run in; the first visit after a pause also waits for the start |
| Vercel's free plan | 1 invocation of the 1,000,000 a month, next to nothing of the 4 hours of CPU | the same invocation, much more CPU, and every page also counts as Fast Origin Transfer (10 GB a month) |
| what is cached | `/home/<design>` inside Vercel until the next deployment; the story's files in the browser for good | only the files |

(A third way, choosing in the browser, was out from the start: it means a flash, or the code of more than one design.)
Never cached is the answer for `/` (`private, no-store`): otherwise a browser, or anything in between, would show one
design again and again. `/home/<design>` itself is not for visitors: opened by hand it leads to `/?design=<design>`, says
`noindex`, and is not in the sitemap. For search engines there is one page with one title, description and canonical
(`lib/meta.ts`), and they get a random design like everybody.

A reload, or a "back" that loads the page anew, shows another design too, so such a page begins at the top
(`FROM_THE_TOP` in `scripts/story-build.mjs`): the old place would be the middle of a story nobody has begun. We weighed
showing the same design again: the server would have to be told which one it was, so something would have to be kept in
the browser, or a second page fetched. "Back" to a page the browser still has in its memory, the usual case, keeps
design and place.

## The scroll: the browser's own, a picture that goes with it, a longer story on computers

The page scrolls as any page does, with the glide and the slow end the phone or the trackpad gives it. There is no scroll
snapping, no stop, no scroll library, and no wheel or touch event is held back. (Until the end of 2026 a swipe on a phone
stopped at the next scene. It did keep a fast swipe from running far, but it cut every glide off, and the page felt like
pages being turned.) The only time the page is moved by us is when the screen has changed its shape
(`story/shared/place.ts`): then the reader is taken back to the moment of the story they were at.

**On a phone or a tablet** ("pointer: coarse" and "hover: none") the picture and the words go with the scroll
(`story/shared/follow.ts`), because a smooth scroll alone did not look smooth: the camera stood still for half a screen and
then turned within a third of one.

- `follow`: the story's time is always a little behind the scroll and eases up to it (`BEHIND`, independent of the frame
  rate). Picture, words and sound read that one value, so they stay together.
- `leaps`: only a link is a cut. Each design also cuts when the story falls far behind; a hard swipe did that too.
- `sways`: the camera goes slowly round what it looks at, all the way through a scene, so there is no dead stretch.
- `rise`: the words come up into their place, rise by a few pixels while one reads, and leave upwards.
- `showWords`: the words do not fade with the scroll, because the page can come to rest anywhere: one would stop on two
  texts over each other, or on a line half there. They are all there or not there, and a change is a short fade of its own
  time, what goes first. (day-things and hosts-corridor bring that already.) For the same reason day-street's last words
  wait until the last answer has left their place, and in hosts-corridor the words of the session do not rise: they stand
  between the names of the two rooms, which come once the rooms stand still.

**How long the story is** (`story/shared/length.ts`): on a phone the scenes are `SHORTER` times as long as on a tablet, and
where empty space lay between the questions and the form, a design's `phone` styles in `story-edits.mjs` take it out. On a
computer the scenes are longer, by `LONGER`, the one number for all four: the same flick moves less of the story. Questions,
form and foot are not stretched, and with "reduce motion", or on the page of still pictures, nothing is. The browser's bar
that folds away on a phone does not change the length (`windowHeight`).

All of this is put into a design by `scroll` in `scripts/story-edits.mjs`. After a design is taken again, look at the numbers
there: `sways` gets the moments at which the scenes change. A design must turn scroll pixels into story time through the
length, never through the window's height alone.

## What is measured

`lib/measure/`: `events.ts` is the whole list of events and properties, with a remark for each; `choice.ts` is the only
place that stores anything (after a yes: a random id); `card.ts` is the cookie question; `home.ts` watches the page;
`index.ts` talks to PostHog. The question stands in the page right after the loading screen (`ask.ts`, bundled by
`story-build`), so a new take keeps it. A design needs nothing for this: `story-take` gives every scene its name
(`data-scene`) and the foot its "Cookie choice". Without `NEXT_PUBLIC_POSTHOG_KEY` at build time nothing is asked and
nothing is sent. Whatever changes here changes `/privacy` §16 too.

To compare the designs in PostHog: a funnel from `home_opened` to `home_joined`, without `test = true`, broken down by
`design`, with **Attribution type: All steps**. PostHog's own choice there is "First touchpoint", and that credits the
wrong design: a browser that has said yes keeps its id, so somebody who is shown A, comes back, is shown B and joins there
would count as a join for A. With "All steps" they count as shown both, and as joined only for B. The same goes for every
saved funnel. (A plain count of `home_joined` and of `home_opened` by `design` is right as it is: every event carries the
design that was on the screen.) `visit` and `seen_before` are there only for browsers that have said yes.

## What is where

| | |
|---|---|
| `story/<id>/` | the design: `index.html` (all words), `style.css`, `main.js` and what they use. A copy: change the design, or `scripts/story-edits.mjs`, not this |
| `story/veil/` | the start of the page: the first view, and the script that runs a loading animation and opens by itself. Ours, edited here |
| `story/loading/` | the four loading animations, one is drawn at every visit (`?loading=<name>` shows one to us), and in `button/` small ones for the waitlist button, which the page does not load. Ours, edited here |
| `story/sound/`, `story/fonts/`, `story/assets/` | shared parts, also copies |
| `story/shared/follow.ts` | how picture and words follow the scroll on a phone or a tablet. Ours, edited here |
| `story/shared/place.ts` | keeps the reader's place when the screen changes its shape. Ours, edited here |
| `story/shared/length.ts` | phone or computer, and how long the story is on each. Ours, edited here |
| `story/shared/waitlist.ts` | the waitlist: the check by Cloudflare, the request, every honest message. Ours, edited here |
| `story/shared/sentence.mjs` | the sentence under the field and its version |
| `story/shared/busy.ts` | what the button shows while it waits, and how the thank-you comes up |
| `story/loading/button/` | one small animation per design for that button (`button` in `scripts/story-edits.mjs`); a ring stands in if it does not arrive |
| `story/shared/arrive.ts` | where the keyboard goes after "Skip to the end": into the field, or without one to the last heading. Ours, edited here |
| `scripts/story-edits.mjs` | what is changed in a design: consent sentence, "18+", the names of the scenes, texts without the form, missing links of the foot |
| `scripts/story-build.mjs` | runs before `next build` and `next dev`; makes `public/story/a/*` and `.story/<id>.json` for every design in `which.mjs` (both not in git) |
| `middleware.ts` | chooses the design |
| `lib/story.ts`, `app/(story)/home/[design]/` | put the words and styles of each design into its page |

The build stops when the page has not exactly one `<h1>`, when a link leads nowhere, when the foot lacks a link of
`components/SiteFooter.tsx`, "Cookie choice" or the company's details, or when the page speaks of the waitlist while there is none.

If the story's code does not arrive, the page becomes what a browser without JavaScript gets: no loading screen, the
plain layout, and words where the form was (`onerror` in `scripts/story-build.mjs`).

If it is only slow, the page is open all the same (below): the still picture and the words stand there, and the world comes
in over the picture when it is built. If the code has not come at all after 30 seconds, the page becomes the plain layout,
and the code, once it comes, only switches the form on (`story/veil/boot.js`, `changes` in `scripts/story-edits.mjs`).
hosts-corridor needs 3 MB of baked light; its world appears with the light of what one sees first and brings the rest
afterwards.

## The start

No tap. The loading screen is part of the HTML and shows one of the four animations of `story/loading/`, each with the
same chance at every visit, nothing remembered. `story-build.mjs` makes a file of each, and only the drawn one is
fetched; until it is there the screen has its ground colour, and if it has not come after a second the page opens without
it. The animation is seen for one to one and a half seconds, its ending uncovers the page, and the page is open, silent;
the sound button in the top bar turns sound on. Under
it stands the design's first view, made of HTML and CSS alone (`story/veil/veil.mjs`): its own still picture and first
words. The design builds its 3D world only after the screen has gone (`window.clubOpen`), so the animation does not stand
still, and the world fades in over the picture. A key press opens the page at once. The screen is hidden from screen
readers and takes no focus.

All four stand on the same night in every design (`GROUND` and `night` in `story/loading/stage.mjs`), filled down to the
lower edge; the page behind them and the browser's bars take `GROUND` while the screen is up. Where the cookie question lies
over the lower part, the picture stands in what is left above it, and the shutter's light stays in sight.

After a design is taken again, look at its first second with its code blocked: the picture and the words must stand where
the story then puts them.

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
The first sentence under the field is a consent text with a version. Words and version stand in one place,
`story/shared/sentence.mjs`: the server must know a new version before the page shows it. Cloudflare's check starts when
the form comes near the screen, and the design's button animation is asked for with it; while the press waits for an
answer, `story/shared/busy.ts` draws it in the button. To try the form use one of Cloudflare's published test keys and your own
`NEXT_PUBLIC_WAITLIST_ENDPOINT`; never try it against the real address.

## Sounds

Made by us. No sound file is asked for before somebody chooses sound. `window.__clubSoundTest = { mute: true }`, set
before the page's first line, keeps a test silent.
