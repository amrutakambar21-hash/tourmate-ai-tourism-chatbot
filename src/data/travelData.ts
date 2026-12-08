export interface SuggestedPrompt {
  id: string;
  question: string;
  category: string;
}

export interface DestinationSpotlight {
  id: string;
  name: string;
  region: string;
  theme: string;
  image: string;
  alt: string;
  prompt: string;
}

export interface CapabilityItem {
  number: string;
  title: string;
  description: string;
  detail: string;
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_coorg_landscape_1796751198752.jpg',
  alt: 'Misty green hills and coffee plantations in Coorg, Karnataka under a soft morning sky',
};

export const SUGGESTED_QUESTIONS: SuggestedPrompt[] = [
  {
    id: 'karnataka-places',
    question: 'Suggest tourist places in Karnataka.',
    category: 'Destinations',
  },
  {
    id: 'goa-places',
    question: 'Best places to visit in Goa.',
    category: 'Coastal',
  },
  {
    id: 'mysore-palace',
    question: 'Tell me about Mysore Palace.',
    category: 'Heritage',
  },
  {
    id: 'coorg-itinerary',
    question: 'Suggest a 2-day trip to Coorg.',
    category: 'Itinerary',
  },
  {
    id: 'kerala-season',
    question: 'What is the best time to visit Kerala?',
    category: 'Best Season',
  },
  {
    id: 'karnataka-food',
    question: 'Suggest famous foods in Karnataka.',
    category: 'Local Cuisine',
  },
];

export const FEATURED_DESTINATIONS: DestinationSpotlight[] = [
  {
    id: 'mysore',
    name: 'Mysore Palace',
    region: 'Karnataka',
    theme: 'Royal Heritage',
    image: '/src/assets/images/dest_mysore_palace_1796751201758.jpg',
    alt: 'Mysore Palace facade illuminated in warm golden afternoon light with manicured green lawns',
    prompt: 'Tell me about Mysore Palace.',
  },
  {
    id: 'goa',
    name: 'South Goa Coast',
    region: 'Goa',
    theme: 'Beaches & Culture',
    image: '/src/assets/images/dest_goa_coastline_1796751199410.jpg',
    alt: 'Sunlit palm-lined beach in South Goa with gentle turquoise Arabian Sea waves',
    prompt: 'Best places to visit in Goa.',
  },
  {
    id: 'kerala',
    name: 'Alleppey Backwaters',
    region: 'Kerala',
    theme: 'Nature & Houseboats',
    image: '/src/assets/images/dest_kerala_backwaters_1796751200852.jpg',
    alt: 'Traditional wooden houseboat cruising along calm palm-lined Kerala backwaters',
    prompt: 'What is the best time to visit Kerala?',
  },
];

export const PROJECT_CAPABILITIES: CapabilityItem[] = [
  {
    number: '01.',
    title: 'Destination Discovery & History',
    description:
      'Ask about hill stations, heritage monuments, beaches, or wildlife sanctuaries across India and beyond to learn what makes each place memorable.',
    detail: 'Covers landmarks, cultural context, and interest-based recommendations.',
  },
  {
    number: '02.',
    title: 'Simple Day-by-Day Trip Plans',
    description:
      'Share your destination and the number of days you have, and TourMate AI organizes a clear, practical itinerary with balanced pacing.',
    detail: 'Great for weekend getaways, student trips, and family vacations.',
  },
  {
    number: '03.',
    title: 'Local Food & Regional Cuisines',
    description:
      'Discover authentic local specialties, famous street foods, and traditional meals unique to each destination you plan to visit.',
    detail: 'Supports follow-up questions like "What about its food?" in context.',
  },
  {
    number: '04.',
    title: 'Best Seasons, Travel Tips & Approximate Budgets',
    description:
      'Check ideal visiting months, practical packing advice, safety precautions, and rough cost ranges—always clearly marked when verification is needed.',
    detail: 'Honest guidance without invented schedules or fake ticket prices.',
  },
];
