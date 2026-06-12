export const fish = [
  {
    id: 'crucian',
    nameKey: 'fish.crucian',
    weight: 50,
    sellPrice: 15,
  },
  {
    id: 'carp',
    nameKey: 'fish.carp',
    weight: 30,
    sellPrice: 30,
  },
  {
    id: 'grass_carp',
    nameKey: 'fish.grass_carp',
    weight: 15,
    sellPrice: 55,
  },
  {
    id: 'koi',
    nameKey: 'fish.koi',
    weight: 5,
    sellPrice: 150,
  },
] as const;

export type Fish = (typeof fish)[number];
export type FishId = Fish['id'];

export const fishById: Record<FishId, Fish> = Object.fromEntries(
  fish.map((entry) => [entry.id, entry]),
) as Record<FishId, Fish>;
