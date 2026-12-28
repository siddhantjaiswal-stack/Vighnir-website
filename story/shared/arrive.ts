/**
 * Where a link to the end of the story puts the focus: into the address field, or, when no field stands there (the
 * waitlist is not open, or the person is already on it), on the heading of the end. Without this the picture moves and
 * the keyboard stays where it was. scripts/story-edits.mjs names the line of a story that asks for it.
 */
export function arrive(field: HTMLElement): void {
  const seen = (el: HTMLElement) => el.getClientRects().length > 0;
  if (seen(field)) {
    field.focus({ preventScroll: true });
    return;
  }
  const heading = [...(field.closest("section")?.querySelectorAll<HTMLElement>("h2") ?? [])].find(seen);
  if (!heading) return;
  heading.tabIndex = -1;
  /* A story may scroll on when something in its last scene gets the focus; on a phone that takes the heading off the screen. */
  const y = scrollY;
  heading.focus({ preventScroll: true });
  scrollTo(0, y);
}
