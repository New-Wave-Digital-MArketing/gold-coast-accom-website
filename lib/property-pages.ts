// Individual property pages. Every value here is copied from the property's
// PropertyStack listing (hosted page and booking API). Do not add ratings,
// reviews or features PropertyStack does not show. Rates and availability are
// never stored here: the booking widget shows them live.
const IMG = "https://property-stack-test.s3.ap-southeast-2.amazonaws.com/property-images/uploads";

export type PropertyPageData = {
  slug: string;
  propertyStackId: string;
  name: string;
  suburb: string;
  suburbHref?: string;
  type: string;
  headline: string;
  bedrooms: number;
  bathrooms: number;
  sleeps: number;
  description: string;
  photos: { src: string; alt: string }[];
  photoCount: number;
  highlights: string[];
  amenityGroups: { title: string; items: string[] }[];
  amenityCount: number;
  rules: { checkIn: string; checkOut: string; minimumStay: string };
  hostedUrl: string;
};

export const propertyPages: PropertyPageData[] = [
  {
    slug: "ocean-s-edge",
    propertyStackId: "1795180701889x634038110558155017",
    name: "Ocean's Edge",
    suburb: "Palm Beach",
    suburbHref: "/locations/palm-beach",
    type: "Apartment",
    headline: "Beachfront living, right on the sand.",
    bedrooms: 3,
    bathrooms: 2,
    sleeps: 6,
    description:
      "Welcome to Ocean's Edge, a luxurious 3-bedroom, 2-bathroom beachfront apartment with stunning ocean views. Enjoy spacious open-plan living and dining, a fully equipped kitchen and 2 beautiful balconies perfect for soaking up the coastal atmosphere. Relax by the complex swimming pool or step straight out to the beach.",
    photos: [
      { src: `${IMG}/8fe44ea5-9fe7-4641-b51f-3fef5166fa5a.jpg`, alt: "Ocean's Edge, Palm Beach" },
      { src: `${IMG}/5ceb86d9-4f94-4b18-b916-4562d6e4b82d.jpg`, alt: "Ocean's Edge interior" },
      { src: `${IMG}/07199d3f-acf7-4847-9358-abceae20acf1.jpg`, alt: "Ocean's Edge interior" },
      { src: `${IMG}/aab0dd85-58d2-4329-9050-744171e41389.jpg`, alt: "Ocean's Edge interior" },
      { src: `${IMG}/04fbdf9f-15ca-4906-a19e-d86346f2970f.jpg`, alt: "Ocean's Edge interior" },
    ],
    photoCount: 36,
    highlights: ["Beachfront", "Ocean views", "2 balconies", "Complex pool", "Undercover parking", "Child friendly"],
    amenityGroups: [
      { title: "Living", items: ["Air conditioning", "Heating and fans", "Wi-Fi", "TV, cable and Netflix", "Lift access", "No stairs on entry"] },
      { title: "Kitchen and dining", items: ["Fully equipped kitchen", "Oven and stove", "Dishwasher", "Microwave", "Coffee maker and kettle", "Dining table"] },
      { title: "Outdoors", items: ["Beachfront", "Balcony", "Outdoor pool", "BBQ grill", "Ocean and water views"] },
      { title: "Stay essentials", items: ["Linen and towels provided", "Washing machine and dryer", "Iron and ironing board", "Hair dryer", "Bathtub and shower", "Smoke alarms"] },
      { title: "Parking", items: ["1 undercover car park", "Free parking", "Street parking"] },
    ],
    amenityCount: 51,
    rules: { checkIn: "2:00 pm", checkOut: "10:00 am", minimumStay: "3 nights" },
    hostedUrl: "https://book.psdirectbooking.com/sites/gold-coast-accommodations/properties/ocean-s-edge",
  },
];

export const findPropertyPage = (slug: string) => propertyPages.find(page => page.slug === slug);
