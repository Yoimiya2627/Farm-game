export const strings = {
  'app.title': '阳光小农场',
  'hud.day': '第 {n} 天',

  'action.till': '翻土',
  'action.plant': '播种',
  'action.water': '浇水',
  'action.harvest': '收获',
  'action.sleep': '睡觉，进入下一天',
  'action.close': '关闭',

  'nav.tasks': '任务',
  'nav.inventory': '背包',
  'nav.shop': '商店',
  'nav.settings': '设置',

  'settings.title': '设置',
  'settings.reset': '重置存档',
  'settings.resetConfirm': '将删除全部进度，无法恢复',
  'settings.confirmReset': '确认重置',
  'settings.cancelReset': '取消',
  'settings.storageNote': '进度保存在当前浏览器和设备上',
  'settings.version': 'v1.1',
  'settings.sound': '音效',
  'settings.soundOn': '开',
  'settings.soundOff': '关',

  'portrait.title': '横屏游玩体验最佳',
  'portrait.continue': '仍要继续',

  'shop.title': '商店',
  'shop.buy': '购买',
  'shop.sell': '出售',
  'shop.seedLine': '种子 ¥{price}',
  'shop.cropLine': '成熟 {days} 天 · 卖 ¥{price}',
  'shop.unitPrice': '单价 ¥{price}',
  'shop.total': '合计 ¥{total}',
  'shop.sellAll': '全部出售',
  'shop.emptySell': '背包里还没有可以出售的东西',
  'shop.boughtToast': '购买成功 -¥{total}',
  'shop.soldToast': '出售成功 +¥{total}',

  'inventory.title': '背包',
  'inventory.empty': '背包空空如也，去商店买点种子吧',
  'inventory.seedDesc': '可以播种在已翻好的土地上',
  'inventory.cropDesc': '成熟收获的作物，可以在商店出售',
  'inventory.fishDesc': '钓上来的鱼，可以在商店出售',

  'tasks.title': '新手任务',

  'house.title': '小木屋 · Lv.{level}',
  'house.slot2': 'Lv.2 ：未来版本开放',
  'house.slot3': 'Lv.3 ：未来版本开放',

  'plot.watered': '今天已浇水，睡觉后生长',
  'plot.unlock': '解锁 ¥{price}',
  'plot.buySeeds': '去商店买种子',

  'err.noEnergy': '体力不足，先去睡一觉吧',
  'err.noCoins': '金币不够',
  'err.noSeed': '没有这种种子了，去商店看看吧',
  'err.noItems': '背包里没有足够的物品',
  'err.badState': '现在不能这样做',
  'err.locked': '这块土地还没有解锁',

  'sleep.warn.unwatered': '还有 {n} 块田没浇水，今晚不会生长',
  'sleep.warn.mature': '还有 {n} 块田成熟了没收获（不会枯萎）',
  'sleep.title': '睡觉前确认',
  'sleep.confirm': '仍要睡觉',
  'sleep.cancel': '取消',

  'fish.start': '开始垂钓（-8 体力）',
  'fish.idle': '准备好鱼竿，点击开始垂钓',
  'fish.waiting': '等待鱼儿上钩…',
  'fish.reel': '收杆！',
  'fish.early': '太心急了，鱼跑了…',
  'fish.late': '没抓住时机，鱼跑了…',
  'fish.caught': '钓到了{name}！已放入背包',
  'fish.title': '池塘钓鱼',
  'fish.needEnergy': '体力不足（需要 8 体力）',
  'fish.again': '再钓一次',
  'fish.leave': '离开',

  'task.done': '任务完成：{name}（{reward}）',
  'task.allDone': '新手任务全部完成！干得漂亮！',

  'save.fail': '保存失败：浏览器存储不可用，本次进度仅保留在内存中',
  'save.corrupt': '存档已损坏，已为你重新开始（旧数据已备份）',
  'reset.done': '已重新开始新的农场',

  'crop.radish': '萝卜',
  'crop.wheat': '小麦',
  'crop.tomato': '番茄',
  'crop.pumpkin': '南瓜',

  'seed.radish': '萝卜种子',
  'seed.wheat': '小麦种子',
  'seed.tomato': '番茄种子',
  'seed.pumpkin': '南瓜种子',

  'fish.crucian': '小鲫鱼',
  'fish.carp': '鲤鱼',
  'fish.grass_carp': '草鱼',
  'fish.koi': '锦鲤',

  'task.t_plant': '播下希望',
  'task.t_water': '用心浇灌',
  'task.t_harvest': '丰收时刻',
  'task.t_sell': '第一桶金',
  'task.t_fish': '小小渔夫',
} as const;

export type StringKey = keyof typeof strings;

export function t(key: StringKey, params: Record<string, string | number> = {}): string {
  return strings[key].replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}
