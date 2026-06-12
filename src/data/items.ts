import { cropById, type CropId } from './crops';
import { fishById, type FishId } from './fish';

export type SeedItemId = `seed_${CropId}`;
export type CropItemId = `crop_${CropId}`;
export type FishItemId = `fish_${FishId}`;
export type ItemId = SeedItemId | CropItemId | FishItemId;

export function seedOf(cropId: CropId): SeedItemId {
  return `seed_${cropId}`;
}

export function cropItemOf(cropId: CropId): CropItemId {
  return `crop_${cropId}`;
}

export function fishItemOf(fishId: FishId): FishItemId {
  return `fish_${fishId}`;
}

export function cropIdFromItem(itemId: SeedItemId | CropItemId): CropId {
  return itemId.replace(/^(seed|crop)_/, '') as CropId;
}

export function fishIdFromItem(itemId: FishItemId): FishId {
  return itemId.replace(/^fish_/, '') as FishId;
}

export function sellPriceOf(itemId: ItemId): number | undefined {
  if (itemId.startsWith('seed_')) {
    return undefined;
  }

  if (itemId.startsWith('crop_')) {
    return cropById[cropIdFromItem(itemId as CropItemId)].sellPrice;
  }

  return fishById[fishIdFromItem(itemId as FishItemId)].sellPrice;
}

export function itemNameKeyOf(itemId: ItemId): string {
  if (itemId.startsWith('fish_')) {
    return fishById[fishIdFromItem(itemId as FishItemId)].nameKey;
  }

  const cropId = cropIdFromItem(itemId as SeedItemId | CropItemId);
  if (itemId.startsWith('seed_')) {
    return `seed.${cropId}`;
  }

  return cropById[cropId].nameKey;
}
