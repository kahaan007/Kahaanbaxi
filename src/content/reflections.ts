import type { Reflection } from "@/lib/content/types";

/**
 * The home page headline cycles through these, one every 10 seconds, in this
 * order. Each comes from Kahaan's own write-ups (see `source`).
 *
 * - Add: append an entry with a new, unique id.
 * - Edit: change `text`. Keep it short; around ten words reads best.
 * - Remove: delete the entry.
 * - Reorder: move the entry.
 * - Disable for now: set `enabled: false`.
 */

export const reflections: Reflection[] = [
  {
    id: "arrive",
    text: "Arrive in the dark.",
    source: "The original coming-soon headline",
  },
  {
    id: "every-tap",
    text: "Every tap should work, even on screens nobody has designed yet.",
    source: "Hike Messenger: testing prototypes with real users",
  },
  {
    id: "unplanned-question",
    text: "The insight is usually behind the question you didn't plan to ask.",
    source: "Hike Messenger: in-depth interviews",
  },
  {
    id: "phone-call",
    text: "Sometimes the fastest research method is a phone call.",
    source: "Hike Messenger: the calling exercise",
  },
  {
    id: "airport",
    text: "Every airport is a service blueprint, if you watch long enough.",
    source: "About: interest in what happens behind the scenes",
  },
  {
    id: "culture",
    text: "When a product speaks its users' culture, they make it theirs.",
    source: "Alinma Bank: Qattah and culture-based features",
  },
  {
    id: "assumptions-travel",
    text: "In Riyadh the weekend starts on Friday. Assumptions don't travel.",
    source: "Alinma Bank: working across cultures",
  },
  {
    id: "front-desk",
    text: "Stop being feature-first. Start at the front desk.",
    source: "Reliablii: designing for front-desk staff",
  },
  {
    id: "co-creation",
    text: "Design is co-creation, not guarding the idea in your head.",
    source: "Reliablii: learnings",
  },
  {
    id: "team-product",
    text: "A team is a product too. Onboard it.",
    source: "About: team as a product",
  },
  {
    id: "persuade",
    text: "Persuade, never manipulate.",
    source: "Master's thesis: persuasion without manipulation",
  },
  {
    id: "fewer-options",
    text: "Fewer options, more meaning.",
    source: "Master's thesis: test 3, less is more",
  },
];
