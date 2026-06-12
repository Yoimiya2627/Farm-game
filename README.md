# Single-Player Farm Game

单机浏览器农场经营游戏，使用 Vite + TypeScript + Phaser 2D + DOM/CSS UI。玩法是点格子操作：翻土、播种、浇水、睡觉推进日期、收获、出售，也包含房屋、商店、背包、新手任务、钓鱼和本地存档。

## Commands

```bash
npm install
npm run dev
npm run build
npm run check:layers
npx vitest run
npm run preview
```

开发服务器默认使用 Vite 地址，例如 `http://127.0.0.1:5173`。生产验证可先 `npm run build`，再 `npm run preview`。

## Save Data

- 存档位置：当前浏览器和当前设备的 `localStorage`。
- 主存档 key：`farm_game_save_v1`。
- 损坏存档备份 key：`farm_game_save_backup`。
- 缺失存档会创建新农场；损坏或不兼容存档会备份旧值并重新开始。
- 设置面板里有 `重置存档`，需要二次确认，会创建一个全新的本地存档。

浏览器清理站点数据、换浏览器或换设备都会导致读取不到原本的本地存档。

## Architecture

```text
src/data     -> crops, fish, item, task, balance, strings config
src/state    -> versioned save shape, new-game state, load/save validation
src/systems  -> pure gameplay rules: farming, time, economy, fishing, tasks
src/core     -> store, event bus, dispatcher, autosave controller
src/game     -> Phaser farm scene, generated textures, scene hit targets
src/ui       -> DOM HUD, popovers, modals, toasts, responsive fallback
```

Flow:

```text
player input
  -> Phaser scene or DOM UI
  -> dispatcher
  -> pure systems/rootReducer
  -> tasks reducer
  -> store commit + autosave
  -> EventBus
  -> Phaser visual effects + DOM toasts/effects
```

Rules stay outside Phaser scene code. Phaser renders the farm scene and emits scene taps. DOM/CSS owns HUD, modals, menus, settings, portrait fallback, and lightweight UI effects.

## QA Notes

Required acceptance checks are documented in `GAME_DESIGN.md` and the staged work plan in `IMPLEMENTATION_PLAN.md`. Captured verification screenshots live in `docs/screens/`.
