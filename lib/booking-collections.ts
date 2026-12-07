// PropertyStack tags (Settings > Tags) that filter each page's booking embed.
// Matching is case-insensitive. A tag only shows stays once the property
// manager has applied it to listings; check the embed URL returns stays
// before relying on it. A null tag keeps the page on the email/phone enquiry.
// Location keys used by app/locations/[slug] must match the location slug.
export const bookingCollections = {
  palmBeach: { tag: "Palm Beach" as string | null },
  broadbeach: { tag: "Broadbeach" as string | null },
  burleighHeads: { tag: "Burleigh" as string | null },
  bilinga: { tag: "Bilinga" as string | null },
  luxury: { tag: "Luxury Properties" as string | null },
  beachfront: { tag: null as string | null }, // "Beach Front" once properties carry the tag
  corporate: { tag: "Corporate" as string | null },
  conventionCentre: { tag: null as string | null },
};
