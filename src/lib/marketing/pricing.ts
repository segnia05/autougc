export const memberships = {
  lifetime: {
    id: "lifetime" as const,
    name: "Lifetime",
    price: "$149.99",
    cadence: "one-time",
    summary: "Pay once. The launch library stays open for marketing your SaaS, website, or app.",
    points: [
      "Launch library, as each clip is published",
      "Studio to put your offer on the clip",
      "50 videos a week to export or post",
      "Download the MP4 and post it",
      "Schedule TikTok or Instagram when connected",
      "Optional $30 packs for later releases",
      "A pack does not add weekly posts",
    ],
  },
  monthly: {
    id: "monthly" as const,
    name: "Monthly",
    price: "$50",
    cadence: "per month",
    summary: "A subscription. The subscriber library and new releases stay open while it is active.",
    points: [
      "Subscriber library while the subscription is active",
      "New releases published during the subscription",
      "Studio to put your offer on the clip",
      "100 videos a week to export or post",
      "Download the MP4 and post it",
      "Schedule TikTok or Instagram when connected",
      "New clips close when the paid period ends",
      "Release packs are not sold on Monthly",
    ],
  },
  pack: {
    id: "pack" as const,
    name: "Release pack",
    price: "$30",
    cadence: "per pack",
    summary: "One named release, for Lifetime customers.",
    points: [
      "Unlocks the videos in that release only",
      "No renewal",
      "Skipped packs stay locked",
      "Does not increase the weekly allowance",
    ],
  },
};

export const allowanceRules = [
  "Browsing, previewing, editing, and saving do not use the allowance.",
  "Exporting a finished video uses one. Publishing that same file does not use a second.",
  "A failed render or publish returns the use.",
  "The week resets Monday at 00:00 UTC.",
];
