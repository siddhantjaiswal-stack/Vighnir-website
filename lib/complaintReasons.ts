/**
 * The reasons the complaint form offers. `value` is what the server stores and routes by: a key of
 * The Club's report taxonomy (backend/shared/reportTaxonomy.ts in the app repository), written
 * `category` or `category/detail`. The server refuses any other key, so change both together.
 * The first-person labels ("shows me", "pretends to be me") are the app's wording and pick the
 * 2-hour deadline: do not reword them.
 */
export type ComplaintReasonGroup = Readonly<{
  label: string;
  options: ReadonlyArray<Readonly<{ value: string; label: string }>>;
}>;

export const COMPLAINT_REASONS: ReadonlyArray<ComplaintReasonGroup> = [
  {
    label: "Nudity or sexual activity",
    options: [
      { value: "nudity_sexual/shows_me", label: "It shows me, and I did not agree to it" },
      { value: "nudity_sexual/pretends_me", label: "It pretends to be me, or is edited to look like me" },
      { value: "nudity_sexual/on_behalf", label: "It shows someone I’m reporting for" },
      { value: "nudity_sexual/minor", label: "It involves a minor" },
      { value: "nudity_sexual/adult", label: "Adult nudity or sexual activity" },
    ],
  },
  {
    label: "Impersonation, scam or fraud",
    options: [
      { value: "scam/pretends_me", label: "It pretends to be me" },
      { value: "scam/impersonation", label: "Impersonation" },
      { value: "scam/ai_fake_person", label: "AI fake of a real person" },
      { value: "scam/fake_or_ai", label: "Fake or AI-generated" },
      { value: "scam/financial", label: "Financial scam or fraud" },
    ],
  },
  {
    label: "Bullying or harassment",
    options: [
      { value: "bullying/me", label: "I am being bullied or harassed" },
      { value: "bullying/someone_else", label: "Someone else is being bullied or harassed" },
      { value: "bullying/students", label: "This account posts about me or other students" },
    ],
  },
  {
    label: "Violence",
    options: [
      { value: "violence/threats", label: "Threats" },
      { value: "violence/graphic", label: "Violent or graphic" },
      { value: "violence/dangerous_org", label: "Dangerous organisation" },
    ],
  },
  {
    label: "Safety and age",
    options: [
      { value: "self_harm", label: "Suicide, self-injury or eating disorders" },
      { value: "someone_at_risk", label: "Someone may be at risk" },
      { value: "underage_account", label: "This person looks under 18" },
    ],
  },
  {
    label: "Hate speech or symbols",
    options: [
      { value: "hate/protected_characteristic", label: "Hate about a protected characteristic" },
      { value: "hate/symbol_or_slur", label: "Hate symbol or slur" },
    ],
  },
  {
    label: "Copyright or music",
    options: [
      { value: "copyright/music", label: "Music or sound I own" },
      { value: "copyright/video_or_image", label: "Video or images I own" },
      { value: "copyright/on_behalf", label: "I represent the owner" },
    ],
  },
  {
    label: "Other",
    options: [
      { value: "false_information", label: "False information" },
      { value: "spam", label: "Spam" },
      { value: "other", label: "Something else" },
    ],
  },
];
