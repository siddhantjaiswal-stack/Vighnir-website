/**
 * Where a link to the end of the story puts the focus: into the address field, or, when no field stands there (the
 * waitlist is not open, or the person is already on it), on the heading of the end. Without this the picture moves and
 * the keyboard stays where it was. scripts/story-edits.mjs names the line of a story that asks for it.
 *
 * The page stays where the story has just put it. day-street scrolls on by itself when something in a scene that is not
 * drawn yet gets the focus; on a phone that takes the heading, the label and half of the field under the bar.
 */
export function arrive(field: HTMLElement): void {
  const seen = (el: HTMLElement) => el.getClientRects().length > 0;
  const go = (el: HTMLElement) => {
    const y = scrollY;
    el.focus({ preventScroll: true });
    scrollTo(0, y);
  };
  if (seen(field)) return go(field);
  const heading = [...(field.closest("section")?.querySelectorAll<HTMLElement>("h2") ?? [])].find(seen);
  if (!heading) return;
  heading.tabIndex = -1;
  go(heading);
}
