/**
 * Resting places: one swipe, one step of the story, or on a phone in two of the stories at times two. Without them a fast
 * swipe on a phone runs over several screens of scrolling, and so through half of the day. Only on a phone or a tablet
 * (length.ts). On a computer the snapping brought faults of its own with a held arrow key and small wheel ticks, so there
 * is none; there the story is longer instead.
 *
 * It is the browser's own scroll snapping and nothing else. No wheel or touch event is held back, so the keyboard, the
 * scroll bar, screen readers, links and "back" do what they always did. "scroll-snap-stop" makes a fling end at the next
 * place it meets that has it. On a phone some places are without it (PLACES, CORRIDOR): a slow swipe or a drag rests
 * there, a fling may run over. Never two such places in a row. Between two places lie small steps without a stop, so that
 * a slow drag, a notch of the wheel or an arrow key leaves the page about where it was taken: with the places alone, the
 * browser pulls such a small move back. From `free` down (questions, form, foot) nothing stops a fling: there are only the
 * small steps, all the way to the end. (One mark as high as all of that part would be simpler, but a browser goes back to
 * the top of such a mark when the page changes its height, and so from the form to the first question.) With "reduce
 * motion", and on the page of still pictures, there are no resting places at all.
 *
 * When the screen changes its shape (a phone is turned, a window is made shorter) every place moves to another position.
 * A browser holds on to the mark it rests at and goes where that mark goes, which may be far from where the reader was.
 * So the reader's place is kept in the story's own terms, and the page is taken back to it once the story has been laid
 * out anew. That is done on a computer too. Safari on an iPhone needs it twice, with snapping off in between (TURN).
 */
import { onDevice, onPhone, touchOnly } from "./length";

/**
 * Where a fast swipe stops in each story, in its own measure. A place is one where the words stand whole and the camera
 * holds still. Between two neighbours lies about one screen of scrolling, never much more: check that after a design is
 * taken anew.
 *
 * A phone leaves out the places marked "twice": the same words stand at a neighbouring place, which shows them to the
 * same reader, and only the picture behind them has moved on in between. A swipe passes that picture on its way. A place
 * with words of its own is never left out.
 *
 * In a story that still takes many swipes, a phone's fling runs over the places marked "over": the ones whose words the
 * story can best spare. The first place, the last one, and the words on who a host is, the price, safety and friends stop
 * every fling. A place marked "moved" stands a little elsewhere on a phone (the second position), where the same words
 * are up, so that two places that stop a fling are never more than a fifth of the story apart.
 */
type Twice<T> = { twice: T };
const twice = <T>(place: T): Twice<T> => ({ twice: place });
type Over<T> = { over: T };
const over = <T>(place: T): Over<T> => ({ over: place });
type Moved<T> = { wide: T; moved: T };
const moved = <T>(wide: T, phone: T): Moved<T> => ({ wide, moved: phone });
type Place<T> = T | Twice<T> | Over<T> | Moved<T>;
type Stop = [string, number];
const PLACES = {
  /* [stop, screens after its start] (story/stops.js) */
  table: [["first", 0], over<Stop>(["letter", 0.26]), ["host", 0.3], over<Stop>(["host", 0.94]), ["ask", 0.7], ["nine", 0.2], ["nine", 0.72], ["pune", 0.4], over<Stop>(["others", 0.2]), twice<Stop>(["others", 0.7]), moved<Stop>(["floor", 0.66], ["floor", 0.45]), over<Stop>(["shirt", 0.34]), ["mini", 0.4], ["club", 0.4]] as Place<Stop>[],
  /* story time (story/keys.js) */
  things: [0, 0.92, twice(1.65), twice(2.4), 3.1, twice(3.82), 4.4, twice(5.2), 5.92, 6.75, 8, 9, 10.05, twice(10.55), 11.1],
  /* place in the story (src/story.js) */
  street: [0, 1.4, twice(1.8), twice(2.3), 2.78, 3.2, 3.7, twice(4.3), 4.8, 5.78, twice(6.2), 6.84, 7.6, 8.8, twice(9.4), 9.72],
};

/* The corridor's places are the data-k of its sections (hosts-corridor/index.html); here only what a phone does to them:
   the session, the other hosts and the Mini are run over, and the shirt stands a little earlier (its chat is complete). */
const CORRIDOR = { over: [6.9, 9.8, 11.34], moved: new Map([[10.86, 10.82]]) };

/** A story's places on this device, and those among them that a fling may run over. */
function here<T>(places: Place<T>[]): { at: T[]; past: T[] } {
  const phone = onPhone(), at: T[] = [], past: T[] = [];
  for (const p of places) {
    const mark = p as Partial<Twice<T> & Over<T> & Moved<T>>;
    if (mark.twice !== undefined) {
      if (!phone) at.push(mark.twice);
    } else if (mark.over !== undefined) {
      at.push(mark.over);
      if (phone) past.push(mark.over);
    } else if (mark.moved !== undefined) at.push(phone ? mark.moved : mark.wide!);
    else at.push(p as T);
  }
  return { at, past };
}

/** The places of this device, asked for each time the page is measured. */
export const AT = {
  get table() {
    return here<Stop>(PLACES.table).at;
  },
  get tableOver() {
    return here<Stop>(PLACES.table).past;
  },
  get things() {
    return here<number>(PLACES.things).at;
  },
  get street() {
    return here<number>(PLACES.street).at;
  },
  corridor: (stops: number[]) => stops.map((t) => (onPhone() && CORRIDOR.moved.get(t)) || t),
  get corridorOver() {
    return onPhone() ? CORRIDOR.over : [];
  },
};

/**
 * The longest step between two small places, in pixels. A scroll that is let go moves by half a step at most to settle,
 * here 12 pixels. Keep it small: it is how far the page moves on its own after the finger has left it.
 */
const STEP = 24;

/** How long the page has to hold still after a change of its size before the places are measured again, in ms. */
const CALM = 250;

/**
 * Safari finishes turning a phone some hundred ms after the page has its new size, and then puts its own position back.
 * So the reader's place is set a second time this much later, and snapping comes on only after that; in ms.
 */
const TURN = 600;
const AFTER = 300;

/** The value at x on a line through the points [x, value], x rising. */
export function along(points: number[][], x: number): number {
  let i = 1;
  while (i < points.length - 1 && x > points[i][0]) i++;
  const [a, A] = points[i - 1];
  const [b, B] = points[i];
  return A + (B - A) * Math.min(1, Math.max(0, (x - a) / (b - a)));
}

/**
 * measure: the places and the start of the free part, both as positions of the scroll in pixels, as the page is now; and
 * "over", those of the places that a fling may run over. It is asked again whenever the page changes its height.
 */
export function rests(measure: () => { at: number[]; free: number; over?: number[] }): void {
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
  /* The page as it was when the marks were last put: the positions of the places between top and free part, its size. */
  let keys = [0, 0];
  let width = 0, height = 0, full = 0;
  /* The reader: [the key passed, the part of the way to the next one], or [the last key, pixels past it]. */
  let place = [0, 0];
  /* Where we ourselves last took the page. So near to it the reader has not moved, and "place" stays exact. */
  let taken = -Infinity;
  /* Set while a turned phone settles: no snapping, and a scroll is the browser's doing. */
  let turning = 0;
  const read = () => {
    const y = Math.max(0, scrollY);
    const i = keys.findLastIndex((k) => k <= y);
    return [i, i === keys.length - 1 ? y - keys[i] : (y - keys[i]) / (keys[i + 1] - keys[i])];
  };
  const spot = ([i, part]: number[]) => keys[i] + part * (i === keys.length - 1 ? 1 : keys[i + 1] - keys[i]);
  const put = () => {
    was = still();
    const stops = !was && touchOnly();
    root.classList.toggle("rests", stops && !turning);
    box.hidden = !stops;
    if (was) return;
    const { at, free, over } = measure();
    const next = [0, ...at.map((y) => Math.min(y, free)), free];
    const moved = width > 0 && (innerWidth !== width || next.some((y, i) => Math.abs(y - keys[i]) > 1));
    /* No snapping while the marks move, or the browser goes with the one it holds. */
    if (moved) root.classList.remove("rests");
    keys = next;
    const places: { y: number; soft: boolean }[] = [];
    let from = 0;
    for (const y of stops ? [...at.filter((y) => y < free - 1), free] : []) {
      const steps = Math.ceil((y - from) / STEP);
      /* The top of the page is a place too, should the first one of a story lie lower. */
      for (let i = from ? 1 : 0; i < steps; i++) places.push({ y: from + ((y - from) * i) / steps, soft: true });
      places.push({ y, soft: !!over?.includes(y) });
      from = y;
    }
    /* The height of the page's own content: the marks do not count, or they could never get fewer. */
    const end = root.offsetHeight - 1;
    if (stops) for (let y = free + STEP; y < end + STEP; y += STEP) places.push({ y: Math.min(y, end), soft: true });
    while (box.children.length < places.length) box.append(Object.assign(document.createElement("i"), { className: "rest" }));
    while (box.children.length > places.length) box.lastElementChild!.remove();
    const marks = [...box.children] as HTMLElement[];
    marks.forEach((mark, i) => {
      mark.className = places[i].soft ? "rest soft" : "rest";
      mark.style.top = `${Math.round(places[i].y)}px`;
    });
    if (moved) {
      scrollTo({ top: spot(place), behavior: "instant" });
      taken = scrollY;
      if (stops) settle();
    } else if (!turning) place = read();
    width = innerWidth;
    height = innerHeight;
    full = root.scrollHeight;
  };
  const settle = () => {
    clearTimeout(turning);
    root.classList.remove("rests");
    turning = window.setTimeout(() => {
      scrollTo({ top: spot(place), behavior: "instant" });
      taken = scrollY;
      turning = window.setTimeout(settled, AFTER);
    }, TURN);
  };
  const settled = () => {
    clearTimeout(turning);
    turning = 0;
    root.classList.toggle("rests", !still() && touchOnly());
  };
  put();
  /* The story lays itself out after the same events we hear, so wait until it is done. */
  let soon = 0;
  const later = () => {
    clearTimeout(soon);
    soon = window.setTimeout(put, CALM);
  };
  new ResizeObserver(later).observe(document.body);
  addEventListener("resize", later);
  onDevice(later);
  for (const touched of ["touchstart", "pointerdown", "keydown", "wheel"]) addEventListener(touched, () => turning && settled(), { passive: true });
  addEventListener("scroll", () => {
    /* On a page whose size has just changed, a scroll is the browser's doing, not the reader's. */
    if (innerWidth !== width || innerHeight !== height || root.scrollHeight !== full) return;
    if (turning || Math.abs(scrollY - taken) <= STEP) return;
    taken = -Infinity;
    place = read();
  }, { passive: true });
  /* The story may give up and become the page of still pictures. */
  new MutationObserver(() => still() !== was && put()).observe(root, { attributeFilter: ["class"] });
}
