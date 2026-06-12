export const crops = [
  {
    id: 'radish',
    nameKey: 'crop.radish',
    seedPrice: 10,
    growthDays: 2,
    sellPrice: 22,
  },
  {
    id: 'wheat',
    nameKey: 'crop.wheat',
    seedPrice: 25,
    growthDays: 3,
    sellPrice: 60,
  },
  {
    id: 'tomato',
    nameKey: 'crop.tomato',
    seedPrice: 60,
    growthDays: 4,
    sellPrice: 150,
  },
  {
    id: 'pumpkin',
    nameKey: 'crop.pumpkin',
    seedPrice: 150,
    growthDays: 6,
    sellPrice: 420,
  },
] as const;

export type Crop = (typeof crops)[number];
export type CropId = Crop['id'];

export const cropById: Record<CropId, Crop> = Object.fromEntries(
  crops.map((crop) => [crop.id, crop]),
) as Record<CropId, Crop>;
