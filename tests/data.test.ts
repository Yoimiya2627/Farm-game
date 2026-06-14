import { describe, expect, it } from 'vitest';
import { energyCosts, initialResources, plotUnlockPrices } from '../src/data/balance';
import { crops } from '../src/data/crops';
import { fish } from '../src/data/fish';
import { guidanceCtaTypes, guidanceObjectives } from '../src/data/guidance';
import { cropItemOf, fishItemOf, seedOf, sellPriceOf } from '../src/data/items';
import { strings, t } from '../src/data/strings';
import { tasks } from '../src/data/tasks';

describe('data configuration', () => {
  it('defines four crops with strictly increasing profit per day', () => {
    expect(crops).toHaveLength(4);

    const profitPerDay = crops.map((crop) => (crop.sellPrice - crop.seedPrice) / crop.growthDays);
    for (let index = 1; index < profitPerDay.length; index += 1) {
      expect(profitPerDay[index]).toBeGreaterThan(profitPerDay[index - 1]);
    }
  });

  it('defines fish weights that sum to 100', () => {
    expect(fish.reduce((total, entry) => total + entry.weight, 0)).toBe(100);
  });

  it('keeps initial resources and unlock prices aligned with the spec', () => {
    expect(initialResources.coins).toBe(80);
    expect(initialResources.energy).toBe(100);
    expect(initialResources.inventory.seed_radish).toBe(4);
    expect(energyCosts).toEqual({
      till: 3,
      plant: 1,
      water: 1,
      harvest: 1,
      fishCast: 8,
    });
    expect(plotUnlockPrices).toEqual({
      8: 150,
      9: 300,
      10: 600,
      11: 1000,
    });
  });

  it('resolves item ids and sell prices from crop and fish ids', () => {
    expect(seedOf('radish')).toBe('seed_radish');
    expect(cropItemOf('tomato')).toBe('crop_tomato');
    expect(fishItemOf('koi')).toBe('fish_koi');
    expect(sellPriceOf('seed_radish')).toBeUndefined();
    expect(sellPriceOf('crop_radish')).toBe(22);
    expect(sellPriceOf('fish_koi')).toBe(150);
  });

  it('has strings for every referenced display key and interpolates values', () => {
    const referencedKeys = [
      ...crops.map((crop) => crop.nameKey),
      ...fish.map((entry) => entry.nameKey),
      ...tasks.map((task) => task.nameKey),
      ...guidanceObjectives.flatMap((objective) => [
        objective.titleKey,
        objective.descriptionKey,
        objective.ctaLabelKey,
      ]),
      'guidance.welcome.title',
      'guidance.welcome.body',
      'guidance.welcome.start',
      'guidance.objective.label',
      'app.title',
      'hud.day',
      'action.sleep',
      'task.done',
    ];

    for (const key of referencedKeys) {
      expect(strings).toHaveProperty(key);
    }

    expect(t('hud.day', { n: 3 })).toBe('第 3 天');
    expect(t('plot.unlock', { price: 150 })).toBe('解锁 ¥150');
  });
  it('defines only the guidance CTA types allowed by the spec', () => {
    expect(guidanceCtaTypes).toEqual([
      'focusPlot',
      'openShopBuy',
      'openShopSell',
      'openHouse',
      'openTasks',
      'openFishing',
      'openInventory',
      'highlightSceneObject',
      'highlightHudButton',
    ]);
  });
});
