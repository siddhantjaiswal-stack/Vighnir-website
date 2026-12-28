import { openCard } from "./card";
import { read, signal } from "./choice";

/*
 * Stands in the home page itself, right after the loading screen (scripts/story-build.mjs bundles it, lib/story.ts puts
 * it there when there is something to measure), so that the question is there together with the first picture.
 */
/* read() first: it also removes an old yes when the browser has begun to send the signal. */
if (!read() && !signal()) openCard();
