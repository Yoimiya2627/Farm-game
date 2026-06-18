import type { StringKey } from './strings';

export const guidanceCtaTypes = [
  'focusPlot',
  'openShopBuy',
  'openShopSell',
  'openHouse',
  'openTasks',
  'openFishing',
  'openInventory',
  'highlightSceneObject',
  'highlightHudButton',
] as const;

export type GuidanceCtaType = (typeof guidanceCtaTypes)[number];

export type GuidanceMomentId =
  | 'day2.wateredGrowth'
  | 'day2.unwateredNoGrowth'
  | 'firstHarvestReady'
  | 'firstSaleReady'
  | 'firstNoSeedsBuySeeds'
  | 'firstFishingSuggestion';

export type GuidanceObjectiveId =
  | 'welcome'
  | 'harvestReady'
  | 'sellReady'
  | 'day1Till'
  | 'day1Plant'
  | 'day1Water'
  | 'day1Sleep'
  | 'day2GrowthWatered'
  | 'day2GrowthUnwatered'
  | 'plantSeeds'
  | 'waterCrops'
  | 'buySeeds'
  | 'goFishing'
  | 'starterTasks'
  | 'freePlay';

export type GuidanceSceneObject = 'house' | 'pond';
export type GuidanceHudButton = 'tasks' | 'inventory' | 'shop' | 'settings';

export type GuidanceCta =
  | { type: 'focusPlot'; plotIndices: number[] }
  | { type: 'openShopBuy' }
  | { type: 'openShopSell' }
  | { type: 'openHouse' }
  | { type: 'openTasks' }
  | { type: 'openFishing' }
  | { type: 'openInventory' }
  | { type: 'highlightSceneObject'; target: GuidanceSceneObject }
  | { type: 'highlightHudButton'; target: GuidanceHudButton };

export interface GuidanceObjectiveConfig {
  id: GuidanceObjectiveId;
  titleKey: StringKey;
  descriptionKey: StringKey;
  ctaLabelKey: StringKey;
}

export const guidanceObjectives = [
  objective('welcome'),
  objective('harvestReady'),
  objective('sellReady'),
  objective('day1Till'),
  objective('day1Plant'),
  objective('day1Water'),
  objective('day1Sleep'),
  objective('day2GrowthWatered'),
  objective('day2GrowthUnwatered'),
  objective('plantSeeds'),
  objective('waterCrops'),
  objective('buySeeds'),
  objective('goFishing'),
  objective('starterTasks'),
  objective('freePlay'),
] as const satisfies readonly GuidanceObjectiveConfig[];

export const guidanceObjectiveById = Object.fromEntries(
  guidanceObjectives.map((entry) => [entry.id, entry]),
) as Record<GuidanceObjectiveId, GuidanceObjectiveConfig>;

function objective(id: GuidanceObjectiveId): GuidanceObjectiveConfig {
  return {
    id,
    titleKey: `guidance.objective.${id}.title` as StringKey,
    descriptionKey: `guidance.objective.${id}.description` as StringKey,
    ctaLabelKey: `guidance.objective.${id}.cta` as StringKey,
  };
}
