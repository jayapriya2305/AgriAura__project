export interface TipStep {
  heading: string;
  body: string;
}

export interface TipGuide {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  headerText: string;
  steps: TipStep[];
}

/**
 * Exact editorial guide content mirrored from Android TipsScreen.kt.
 */
export const tipGuides: TipGuide[] = [
  {
    slug: 'getting-started',
    title: 'Getting Started',
    subtitle: 'Learn the basics of starting a terrace garden',
    image: '/assets/tips_getting_started.png',
    headerText: 'Learn how to prepare your terrace for planting.',
    steps: [
      {
        heading: 'Step 1: Clean and prepare your terrace',
        body: 'Remove dust, debris, or moss. Ensure there is proper sunlight and drainage holes. Avoid water stagnation — standing water attracts pests and damages roots.',
      },
      {
        heading: 'Step 2: Choose suitable pots and containers',
        body: 'Use terracotta or grow bags with good drainage. Small pots for herbs and medium pots for veggies. Avoid metal pots — they heat up fast in sun and can damage roots.',
      },
    ],
  },
  {
    slug: 'container-gardening',
    title: 'Container Gardening',
    subtitle: 'Tips on selecting and using containers',
    image: '/assets/tips_container_gardening.png',
    headerText: 'Container gardening makes it easy to grow fresh vegetables, herbs and flowers in limited spaces.',
    steps: [
      {
        heading: 'Step 1: Choose the right container',
        body: 'Pick containers with drainage holes to prevent waterlogging. Terracotta, plastic or fabric grow bags work best for terrace gardens. Avoid metal pots — they heat up quickly and stress the roots.',
      },
      {
        heading: 'Step 2: Select good soil mix',
        body: 'Use a light mix: 40% garden soil, 40% compost and 20% cocopeat. This keeps the roots healthy and well-aerated. Mix a handful of neem cake powder to keep soil pests away.',
      },
      {
        heading: 'Step 3: Placement and sunlight routine',
        body: 'Most vegetables need at least 5–6 hours of direct sunlight. Rotate pots weekly so plants grow straight. Water early morning or evening and add compost or liquid fertilizer every 15 days.',
      },
    ],
  },
  {
    slug: 'plant-care',
    title: 'Plant Care',
    subtitle: 'Guides on watering and fertilizing',
    image: '/assets/tips_plant_care.png',
    headerText: 'Proper plant care keeps your terrace garden healthy and thriving.',
    steps: [
      {
        heading: 'Step 1: Watering schedule',
        body: 'Water early in the morning or late evening. Avoid watering during midday heat as it evaporates quickly. Use a watering can with fine holes to avoid disturbing the soil. Do not overwater — soggy soil can cause root rot.',
      },
      {
        heading: 'Step 2: Fertilizing and composting',
        body: 'Feed plants every 15 days with organic compost or vermicompost. Liquid fertilizers are great for quick nutrient boosts. Mix compost evenly in the top soil layer. Avoid over-fertilizing, as it can burn roots and slow growth.',
      },
    ],
  },
  {
    slug: 'pest-disease',
    title: 'Pest & Disease Management',
    subtitle: 'Natural treatments and plant protection',
    image: '/assets/tips_pest_disease.png',
    headerText: 'Keep your terrace plants healthy and pest-free using gentle, natural methods.',
    steps: [
      {
        heading: 'Step 1: Identify common pests',
        body: 'Look for holes, curled leaves, sticky residue or tiny insects on the undersides of leaves. Common terrace garden pests include aphids, mealybugs, whiteflies, and mites. Inspect plants weekly, especially new leaves and buds.',
      },
      {
        heading: 'Step 2: Use organic remedies',
        body: 'For sucking pests, spray neem oil (5 ml) mixed with 1 litre of water plus a few drops of mild soap. Yellow spots or powdery patches often indicate fungal infection — improve air circulation and avoid overhead watering. Mix baking soda (1 tsp) + water (1 L) and spray once a week on affected leaves.',
      },
    ],
  },
];
