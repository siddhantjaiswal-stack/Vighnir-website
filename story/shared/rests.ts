/**
 * Resting places: one swipe, one step of the story. Without them a fast swipe on a phone, or a flick on a trackpad, runs
 * over several screens of scrolling, and so through half of the day.
 *
 * It is the browser's own scroll snapping and nothing else. No wheel or touch event is caught, so the keyboard, the
 * scroll bar, screen readers, links and "back" do what they always did. "scroll-snap-stop" makes a fling end at the next
 * place it meets. Between two places lie small steps without a stop, so that a slow drag, a notch of the wheel or an arrow
 * key leaves the page about where it was taken: with the places alone, the browser pulls such a small move back. From
 * `free` down (questions, form, foot) the page scrolls freely. With "reduce motion", and on the page of still pictures,
 * there are no resting places at all.
 */

/**
 * Where a fast swipe stops in each story, in its own measure. A place is one where the words stand whole and the camera
 * holds still. Between two neighbours lies about one screen of scrolling, never much more: check that after a design is
 * taken anew.
 */
export const AT = {
  /* [stop, screens after its start] (story/stops.js) */
  table: [["first", 0], ["letter", 0.26], ["host", 0.3], ["host", 0.94], ["ask", 0.7], ["nine", 0.2], ["nine", 0.72], ["pune", 0.4], ["others", 0.2], ["others", 0.7], ["floor", 0.66], ["shirt", 0.34], ["mini", 0.4], ["club", 0.4]],
  /* story time (story/keys.js) */
  things: [0, 0.92, 1.65, 2.4, 3.1, 3.82, 4.4, 5.2, 5.92, 6.75, 8, 9, 10.05, 10.55, 11.1],
  /* place in the story (src/story.js) */
  street: [0, 1.4, 1.8, 2.3, 2.78, 3.2, 3.7, 4.3, 4.8, 5.78, 6.2, 6.84, 7.6, 8.8, 9.4, 9.72],
};

/**
 * The longest step between two small places, in pixels. A scroll that is let go moves by half a step at most to settle,
 * here 12 pixels. Keep it small: it is how far the page moves on its own after the finger has left it.
 */
const STEP = 24;

/** The value at x on a line through the points [x, value], x rising. */
export function along(points: number[][], x: number): number {
  let i = 1;
  while (i < points.length - 1 && x > points[i][0]) i++;
  const [a, A] = points[i - 1];
  const [b, B] = points[i];
  return A + (B - A) * Math.min(1, Math.max(0, (x - a) / (b - a)));
}

/**
 * measure: the places and the start of the free part, both as positions of the scroll in pixels, as the page is now.
 * It is asked again whenever the page changes its height.
 */
export function rests(measure: () => { at: number[]; free: number }): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  const style = document.createElement("style");
  style.textContent = "html.rests{scroll-snap-type:y mandatory}.rest{position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;scroll-snap-stop:always}.rest.soft{scroll-snap-stop:normal}";
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = "position:absolute;top:0;left:0;width:0;height:0";
  document.head.append(style);
  document.body.append(box);
  const still = () => root.matches(".flat,.nogl");
  let was = false;
  const put = () => {
    was = still();
    root.classList.toggle("rests", !was);
    box.hidden = was;
    if (was) return;
    const { at, free } = measure();
    const places: { y: number; soft: boolean }[] = [];
    let from = 0;
    for (const y of [...at.filter((y) => y < free - 1), free]) {
      const steps = Math.ceil((y - from) / STEP);
      /* The top of the page is a place too, should the first one of a story lie lower. */
      for (let i = from ? 1 : 0; i < steps; i++) places.push({ y: from + ((y - from) * i) / steps, soft: true });
      places.push({ y, soft: false });
      from = y;
    }
    while (box.children.length < places.length) box.append(Object.assign(document.createElement("i"), { className: "rest" }));
    while (box.children.length > places.length) box.lastElementChild!.remove();
    const marks = [...box.children] as HTMLElement[];
    marks.forEach((mark, i) => {
      mark.className = places[i].soft ? "rest soft" : "rest";
      mark.style.top = `${Math.round(places[i].y)}px`;
      mark.style.height = "1px";
    });
    /* One place as high as all that is left: inside something higher than the screen, the browser leaves the reader be. */
    marks[marks.length - 1].style.height = `${Math.max(1, root.scrollHeight - Math.round(free))}px`;
  };
  put();
  new ResizeObserver(put).observe(document.body);
  addEventListener("resize", put);
  /* The story may give up and become the page of still pictures. */
  new MutationObserver(() => still() !== was && put()).observe(root, { attributeFilter: ["class"] });
}
