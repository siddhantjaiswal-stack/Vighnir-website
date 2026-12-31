/**
 * What the home page tells PostHog: every event, every property, in one place. Nothing else leaves the page: a property
 * that is not listed here, or in KEPT in lib/measure/index.ts, is taken out before sending.
 *
 * Never in any of them: an email address, anything typed, anything from the form, a full address with what stands behind
 * its "?". The privacy page (§16) describes this list; change both together.
 */

/** What stands with every event of the home page, and with its page view. */
export type Common = {
  /** Which of the designs was shown: a name from story/which.mjs. */
  design: string;
  /** phone, tablet or laptop (everything with a mouse). */
  screen: "phone" | "tablet" | "laptop";
  /** true only for our own visits with "?design=": leave these out of every count. Not there otherwise. */
  test?: true;
  /** Only after a yes to the cookie question: how many times this browser has opened the home page, this one included. */
  visit?: number;
  /** Only after a yes: the designs this browser was shown before this visit. */
  seen_before?: string[];
};

export type Events = {
  /** The page is there. Sent once, before anything is ready or pressed. */
  home_opened: Record<string, never>;

  /** The loading screen has opened. */
  home_entered: {
    /** Always false: the page opens silent. The sound button is counted by home_sound. */
    sound: boolean;
    /** Always true: the loading screen opens by itself. */
    auto: boolean;
    /** Seconds from the opening of the page. A design that takes longer loses more people here. */
    seconds: number;
  };

  /** A scene has stood on the screen for a moment (flying past does not count). Each scene once. */
  home_scene: {
    /** 1, 2, 3 … in the order of the page. The answers and the form are the last two numbers and have their own events. */
    number: number;
    /** Its short name (scripts/story-edits.mjs, "scenes"). */
    name: string;
  };

  /** The practical questions and answers are on the screen. Once. */
  home_answers: { number: number };

  /** The address field is on the screen. Once. Never sent while the waitlist is closed: there is no field then. */
  home_form_seen: Record<string, never>;

  /** The first letter in the address field. Once; never which letter. */
  home_form_started: Record<string, never>;

  /**
   * THE CONVERSION: the server has said yes. Once in a visit. The server gives the same answer for an address that was on
   * the list already, on purpose (or anyone could find out who is on it), so this counts those too and nobody can tell
   * them apart here. The number of new addresses is in the database only.
   */
  home_joined: Record<string, never>;

  /** The form was sent and did not work. Only what kind of thing it was. Each time. */
  home_form_error: {
    /**
     * address: it does not look like one. check: Cloudflare's check for a person failed. limited: too many tries.
     * unreachable: the server cannot be reached or said no. unsure: no clear answer.
     */
    kind: "address" | "check" | "limited" | "unreachable" | "unsure";
  };

  /** A link of ours was pressed. Each time. */
  home_link: {
    /** The page ("/hosts"), or a place on this one ("waitlist", "answers", "top"), or "mail". */
    to: string;
    /** Where the link stands: the bar at the top, the page, its foot, or the cookie question. */
    place: "bar" | "page" | "foot" | "question";
  };

  /** The sound was switched with its button in the bar, after entering. Each time. */
  home_sound: { on: boolean };

  /**
   * The person has left, or has put the page away for the first time (another tab, another app): on a phone that is
   * often the last thing a page is told. Once, with a beacon.
   */
  home_left: {
    /** Whole seconds since the page was opened. */
    seconds: number;
    /** The furthest scene: its number, 0 when the loading screen never opened; and how many there are. */
    deepest: number;
    of: number;
  };
};

type AllProperties = keyof Common | { [N in keyof Events]: Events[N] extends Record<string, never> ? never : keyof Events[N] }[keyof Events];

/** All names of the properties above. TypeScript complains when one is missing here. */
export const OWN: Record<AllProperties, true> = {
  design: true, screen: true, test: true, visit: true, seen_before: true,
  sound: true, auto: true, seconds: true, number: true, name: true, kind: true, to: true, place: true, on: true,
  deepest: true, of: true,
};
