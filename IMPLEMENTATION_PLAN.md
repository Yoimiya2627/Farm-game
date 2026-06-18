# Single-Player Farm Game — Implementation Plan

- Version: 1.0 · Companion to **`GAME_DESIGN.md` v1.1** (the single source of truth for every rule, number, coordinate, color, and string).
- Audience: the implementing coding agent (Codex / GPT-5.5 class).
- Output: a working repo that passes everything in GAME_DESIGN.md §15.

---

## 0. Operating rules (read first, obey always)

1. **Read `GAME_DESIGN.md` in full before writing any code.** When this plan says "per §N", that is a section of GAME_DESIGN.md.
2. **Spec wins.** If implementation must deviate, update GAME_DESIGN.md first (add a row to its §0 table with a one-line rationale), then change code. Never let code and spec diverge silently.
3. **Milestones are strictly ordered** M0 → M12. Do not start milestone N+1 until milestone N's **Verify** block passes completely. One commit per milestone, message `M<n>: <summary>` (e.g. `M3: pure systems + unit tests`).
4. **Architecture is non-negotiable** (§10.2): no `phaser` or DOM imports under `src/systems`, `src/state`, `src/data`; no game rules in any Phaser `update()`; Phaser renders the farm, DOM/CSS renders all UI; single mutation path through `dispatch` (§10.3).
5. **No magic numbers, no inline strings.** Every tunable lives in `src/data/*`; every player-visible string comes from `src/data/strings.ts` (§7.8). If you type a price, energy cost, coordinate, or Chinese string anywhere else, stop and move it.
6. **`npm run dev` must boot at every commit.** A blank/white first screen is a P0 bug from M4 onward.
7. **Dependencies:** runtime = `phaser@^3.90` only (3.x — Phaser 4 is forbidden); dev = `vitest` (+ TypeScript/Vite from the template). Nothing else: no UI/CSS frameworks, no state libraries.
8. **Touch first:** every interactive element ≥ 44×44 css px (48 preferred for primary/HUD); no hover-only affordances (§7.7).
9. After each milestone, produce a short report: what was built, Verify results (paste test output summary), screenshots where the Verify block asks for them, and any open questions.

---

## 1. Repo layout (target)

```
farm-game/
  index.html                 # #game-root + #ui-root + viewport meta (§7.7)
  vite.config.ts             # base: './'
  tsconfig.json              # strict: true
  package.json               # scripts: dev/build/preview/test/check:layers
  scripts/check-layers.mjs   # forbids phaser/DOM imports in systems|state|data
  src/
    main.ts                  # boot: load save → store → Phaser → UI mount
    core/    rng.ts bus.ts store.ts dispatch.ts
    data/    balance.ts crops.ts fish.ts tasks.ts items.ts strings.ts
    state/   types.ts initial.ts save.ts
    systems/ farming.ts time.ts economy.ts fishing.ts tasksEngine.ts rootReducer.ts
    game/    textures.ts FarmScene.ts coords.ts
    ui/      hud.ts popover.ts modals/(shop|inventory|tasks|house|fishing|settings).ts
             toasts.ts transition.ts portrait.ts icons.ts styles/global.css
  tests/     (vitest *.test.ts for systems/state)
  README.md
```

Filenames may vary slightly; the **directory boundaries may not** (§10.2).

---

## 2. Milestones

### M0 — Scaffold & tooling
**Deliverables:** bootable Vite + TS project with Phaser installed, layer-check script, palette CSS.
**Steps**
1. `npm create vite@latest farm-game -- --template vanilla-ts` · `npm i phaser@^3.90` · `npm i -D vitest`.
2. `vite.config.ts`: `base: './'`. `tsconfig.json`: `"strict": true`.
3. `index.html`: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">`; body contains `<div id="game-root"></div><div id="ui-root"></div>`; title from `app.title` later (hardcode placeholder for now is NOT allowed — wire strings in M1 or set via JS in M5; leave `<title>` empty-ish, e.g. `farm`).
4. `src/ui/styles/global.css`: all §9 palette tokens as CSS variables; `html,body{margin:0;height:100%;overflow:hidden}`; `#game-root{position:fixed;inset:0}`; `#ui-root{position:fixed;inset:0;pointer-events:none}` (children re-enable `pointer-events:auto`); `touch-action: manipulation; overscroll-behavior: none;` font stack per §9.
5. `scripts/check-layers.mjs`: walk `src/systems`, `src/state`, `src/data`; fail (exit 1, list offenders) on `from 'phaser'`, `require('phaser')`, or use of `document.`/`window.`/`localStorage` in `systems`/`data` (`state/save.ts` may reference a `StorageLike` interface but must receive the storage object injected — direct `localStorage` literal only in `main.ts`). Add scripts: `"test": "vitest run"`, `"check:layers": "node scripts/check-layers.mjs"`.
6. Temporary `main.ts`: paint `#game-root` background `var(--grass)` and log boot.
**Verify:** `npm install` clean · `npm run dev` serves a green page · `npm run build` zero TS errors · `npm run check:layers` passes · `npx vitest run` runs (0 tests ok).

### M1 — Data layer (`src/data`)
**Deliverables:** every constant from the spec, typed, in config files. No logic.
**Steps**
1. `crops.ts`: the §6.4 table (id, nameKey, seedPrice, growthDays, sellPrice). `fish.ts`: §6.10 table (id, nameKey, weight, sellPrice; weights sum to 100). `tasks.ts`: §6.11 (id, nameKey, event, targetCount, reward as `{coins?:number; items?:Partial<Record<ItemId,number>>}`).
2. `balance.ts`: energyMax 100; energy costs `{till:3, plant:1, water:1, harvest:1, fishCast:8}`; initial state numbers (§6.6: coins 80, seed_radish×4); plot count 12, grid 4×3, locked indices `[8,9,10,11]`, unlock prices `{8:150, 9:300, 10:600, 11:1000}`; fishing timings `{biteDelayMs:[1500,4000], reactionWindowMs:1000}`; autosave `{debounceMs:300}`; day transition `{fadeInMs:300, splashMs:800, fadeOutMs:300}`; toast `{durationMs:2000, max:3}`.
3. `items.ts`: `ItemId` union built from crop/fish ids (`seed_<cropId> | crop_<cropId> | fish_<fishId>`), helpers `seedOf(cropId)`, `cropItemOf(cropId)`, `fishItemOf(fishId)`, `sellPriceOf(itemId)` (crops & fish only; seeds return `undefined` = unsellable, §6.4), display-name key resolver.
4. `strings.ts`: full §7.8 table as `const strings = {...}` plus a tiny `t(key, params?)` interpolator (`{n}`, `{name}`, `{price}`, `{reward}`). Every later milestone pulls copy from here.
**Verify:** `npm run build` + `check:layers` pass · a `tests/data.test.ts` asserts: 4 crops with strictly increasing profit/day; fish weights sum to 100; unlock prices match; every `nameKey`/string key referenced exists.

### M2 — State, store, save, core plumbing
**Deliverables:** typed `GameState`, subscribable store, versioned save/load, RNG, event bus. Still headless.
**Steps**
1. `state/types.ts`: `GameState` mirroring `SaveV1` (§11) plus `TaskId/CropId/FishId/ItemId` re-exports; `Plot` exactly as §11. `state/initial.ts`: `newGameState(now)` per §6.6.
2. `core/rng.ts`: `mulberry32(seed)` returning `() => number` in [0,1).
3. `core/bus.ts`: typed pub/sub for the §10.3 event union.
4. `core/store.ts`: `getState/commit/subscribe` (immutable replace, notify).
5. `state/save.ts`: `interface StorageLike {getItem;setItem;removeItem}`; `save(state, storage)` writes key `farm_game_save_v1`; `load(storage, now)` → `{state, recovered:'fresh'|'loaded'|'corrupt-reset'}` implementing §11 exactly (missing key → fresh; parse/shape/version failure → copy raw to `farm_game_save_backup`, fresh, flag corrupt); `reset(storage)`. All storage calls wrapped in try/catch → on throw return `{ok:false}` so the caller can keep the in-memory session and toast `save.fail` once (§11).
**Verify:** unit tests: save→load round-trip deep-equals; corrupt JSON → fresh + backup written; version 2 blob → same path; storage that throws → `{ok:false}` and no exception. `check:layers` still green.

### M3 — Pure systems + dispatch (the whole rulebook, tested)
**Deliverables:** every game rule as pure functions; the dispatch pipeline; the full §15.1 unit-test suite. **No rendering yet — this milestone is the heart of the project.**
**Steps**
1. `systems/farming.ts`: TILL / PLANT / WATER / HARVEST / UNLOCK_PLOT per §6.2–§6.5, §6.12. Signature pattern (§10.2): `(state, payload, rng) → {state, events[]} | {error}`. Validate status transitions exactly per §6.3; return `ERR_BAD_STATE/ERR_NO_ENERGY/ERR_NO_SEED/ERR_NO_COINS/ERR_LOCKED` as specified.
2. `systems/time.ts`: SLEEP → overnight resolution in the exact §6.1 order (grow watered, reset wateredToday, refill energy, day+1, `DAY_STARTED`); also computes sleep warnings `{unwatered:N, mature:M}` as a pure query for the UI (§6.9).
3. `systems/economy.ts`: BUY_SEED / SELL_ITEM (qty clamped 1–99; affordability; seeds unsellable → `ERR_NO_ITEMS`/filtered; events `BOUGHT/SOLD`; update `stats.totalEarned`).
4. `systems/fishing.ts`: FISH_CAST (energy ≥ 8 → −8, `totalCasts+1`) and FISH_RESOLVE per §6.10: `'early'|'late'` → `FISH_FAILED` (energy already spent); `'hit'` → weighted roll via injected rng → add fish item, `stats.fishCaught[id]+1`, `FISH_CAUGHT{fishId}`. Bite-delay number generation lives here too (`rollBiteDelay(rng)` → 1500–4000) so the UI never invents randomness.
5. `systems/tasksEngine.ts`: consume events, advance §6.11 counters, complete-once, grant rewards (coins/items), emit `TASK_COMPLETED` and `TASKS_ALL_DONE` exactly once each.
6. `systems/rootReducer.ts`: action → system router (full §10.3 action set incl. `RESET_SAVE` → fresh state + `GAME_RESET`).
7. `core/dispatch.ts`: the §10.3 pipeline verbatim: rootReducer → on error publish `ACTION_FAILED{code}` → tasksReducer → commit → `scheduleAutosave()` (stub until M10 wires real debounce; structure now) → publish events.
8. Write the tests — **all named tests of §15.1 must exist and pass**, including the anti-softlock simulation script (§6.7: fresh → till 4, plant 4, water 4, sleep, water 4, sleep, harvest 4, sell all → coins ≥ 160) with seeded rng.
**Verify:** `npx vitest run` fully green with the §15.1 list covered · `check:layers` green · `npm run build` green.

### M4 — Phaser farm scene (textures, layout, input)
**Deliverables:** the farm is visibly a farm. Canvas only; no DOM UI yet.
**Steps**
1. `game/coords.ts`: export every §5 coordinate/geometry constant (grid origin 420,240; cell 128×112; gap 14; house rect; pond ellipse 1130,600 r120/80; trees/bushes/flowers/paths/fence/treeline) — data, not magic numbers in the scene.
2. `game/textures.ts`: bake all sprite textures at boot via `Phaser.GameObjects.Graphics` → `generateTexture`, following each §9 recipe (plot empty/tilled/watered-overlay/locked; sprout; per-crop growing+mature; house; pond parts; tree/bush/flower/fence/mailbox; treeline silhouette). Palette values read from one TS mirror of the CSS tokens (single `palette.ts` under `game/` is fine; it is render-side).
3. `game/FarmScene.ts`: Phaser config `{width:1280, height:720, scale:{mode:FIT, autoCenter:CENTER_BOTH}, parent:'game-root', backgroundColor:--grass-deep}` (letterbox blends, §5). Compose the scene exactly per the §5 table: grass + blobs, treeline band, fence, house, paths, 12 plots, pond + lily pads + looping ripple tween, trees, bushes, flowers, mailbox. Contact shadows per §9.
4. Render reconciliation (§10.4): subscribe to store → `dirty=true`; `update()` only reconciles plot sprite/badges from state when dirty + runs tweens. Badges: droplet on planted-unwatered, gold `!` bob on mature (§6.5).
5. Input zones: each plot cell, the house footprint, the pond ellipse → emit a DOM CustomEvent or bus message `SCENE_TAP{kind:'plot'|'house'|'pond', plotIndex?, screenX, screenY}` using `canvasToScreen` (§10.4). No game logic in the scene.
6. `main.ts`: load save (M2) → store → start Phaser. Temporary keyboard hooks are forbidden; verification uses a temporary `window.__dispatch` exposed only in dev mode (`import.meta.env.DEV`).
**Verify:** dev server shows the full farm matching the §5 map (screenshot it at 1366×768 and 852×393); manually `__dispatch` TILL/PLANT/WATER on a plot in the console and watch the plot art change through all states; ripples + mature bob animate; `check:layers` green (scene imports systems? **No** — scene only dispatches and reads state).

### M5 — HUD, plot popover, toasts (DOM)
**Deliverables:** playable farming via real UI.
**Steps**
1. `ui/icons.ts`: inline-SVG icon set per §9 (24 px grid).
2. `ui/hud.ts`: top-left pill (day · coins · energy mini-bar), top-right 48×48 buttons 任务/背包/商店/设置 with task badge `n/5`; safe-area padding per §8; subscribes to store. Set `document.title` from `app.title`.
3. `ui/popover.ts`: §7.3 exactly — anchored to the tapped plot via `SCENE_TAP` screen coords, clamped ≥8 px in-viewport, one at a time, contents by plot status (incl. inline seed list with owned counts and the disabled `去商店买种子` row; watered status line; locked `解锁 ¥price` row opening the §6.12 confirm), buttons ≥48 px tall, re-validate before dispatch, close after action.
4. `ui/toasts.ts`: §7.5 (top-center, queue max 3, 2000 ms). Subscribe to bus: `ACTION_FAILED` → error string by code; `TASK_COMPLETED/TASKS_ALL_DONE`; later save events.
5. Harvest juice (§9): on `HARVESTED`, scene plays pop + `+¥?` — no, coins float happens on SELL? **Per §9 the float is `+¥n` toward the HUD coin on harvest pop** — implement the sprite pop in scene; the floating `+¥n` only on `SOLD` would mislead (harvest grants items, not coins). Resolution per spec wording: harvest pop = sprite scale/fade only; float `+¥n` plays on `SOLD`. (This interpretation note is allowed; it doesn't change any rule.)
**Verify:** with mouse and with touch emulation: full farm interaction loop (till→plant→water) through popovers only; invalid options never shown; toasts on forced errors (drain energy via fishing later — for now temporarily set energy low through dev dispatch); screenshots: open popover near a screen edge (must clamp), HUD on 852×393 with safe-area emulation.

### M6 — House, sleep, day transition
**Steps:** `ui/modals/house.ts` per §6.8 (title, sleep button, exactly two locked slots with §6.8 copy); sleep flow per §6.9 (pure warning query from `systems/time.ts`; confirm dialog only when N+M>0 listing only applicable lines; `仍要睡觉/取消`); `ui/transition.ts` per §6.9 step 4 (300/800/300 ms, input fully locked — a transparent capture layer over `#ui-root` + ignore scene taps, all modals/popovers force-closed, SLEEP dispatched at splash).
**Verify:** sleep with 0 warnings = no dialog; with 1 unwatered = exactly one warning line; watered crop grows next day, unwatered doesn't (visually confirm vs M3 logic); energy refills; day pill increments; nothing clickable mid-transition.

### M7 — Shop & inventory
**Steps:** `ui/modals/shop.ts` per §6.13 (购买/出售 tabs; buy cards with stepper 1–99 capped at affordable; sell rows only for owned crop/fish items with 出售 + 全部出售 + running total; empty-state string; failure keeps panel open + toast). `ui/modals/inventory.ts` per §6.14 (stacks with counts, one-line description on tap, empty-state string). One-modal-at-a-time manager (§7.4) — implement it now as a small `ui/modalManager.ts` used by house too; bottom-sheet mode < 700 px width.
**Verify:** buy radish seeds → coins drop, inventory shows; sell harvested crops → coins rise, `t_sell` completes (+40 toast); stepper cannot exceed affordable/owned; bottom-sheet layout at 430×932.

### M8 — Fishing overlay
**Steps:** `ui/modals/fishing.ts` full-screen sheet per §6.10: state machine idle→waiting→bite→result driven by `FISH_CAST`, `rollBiteDelay(rng)` timer, reaction window 1000 ms, then `FISH_RESOLVE{'early'|'hit'|'late'}`; backdrop not dismissible during waiting/bite (§7.4); cast button disabled with reason under 8 energy; bobber + `！` flash visuals (DOM/CSS or tiny canvas inside the sheet — DOM preferred); result card per spec with 再钓一次/离开; on `visibilitychange→hidden` during waiting/bite resolve as `late` on return (§12).
**Verify:** all three outcomes reachable (early tap, hit, timeout); energy −8 on every cast incl. fails; fish lands in inventory and sells in shop; `t_fish` completes; hide the tab mid-wait → returns as a fail, state consistent.

### M9 — Tasks panel & badge polish
**Steps:** `ui/modals/tasks.ts`: list of 5 §6.11 tasks with progress `x/y`, done checkmarks, reward labels; HUD badge live-updates to `done/5`; verify reward items (e.g. `t_water` → +2 radish seeds) appear in inventory; `TASKS_ALL_DONE` one-time toast.
**Verify:** complete all 5 in one fresh session following the natural loop; each reward exactly once (also covered by M3 tests); badge correct after reload.

### M10 — Persistence wiring & settings
**Steps:** real `scheduleAutosave` in `core/dispatch.ts`: debounce 300 ms; immediate on SLEEP/UNLOCK_PLOT/BUY_SEED/SELL_ITEM/RESET_SAVE and on `visibilitychange→hidden` (§11); boot path surfaces `save.corrupt` toast when `load` reported corrupt-reset and `save.fail` once on storage throw; `ui/modals/settings.ts` per §7.6 (two-step reset → `RESET_SAVE` + immediate save + `reset.done` toast; storage note; `v1.1` version line).
**Verify:** play → refresh → state persists; corrupt the key in devtools (`localStorage.setItem('farm_game_save_v1','{oops')`) → reload → fresh game + toast + `farm_game_save_backup` exists; reset flow needs two taps and works; in devtools "Private/blocked storage" simulation (override setItem to throw) the game keeps playing with one warning toast.

### M11 — Responsive & input QA pass
**Steps:** `ui/portrait.ts`: orientation watcher → full-screen `横屏游玩体验最佳` prompt with `仍要继续` (once per session via in-memory flag, never orientation-locking, §8); audit every interactive element ≥44 px (fix any miss); safe-area paddings verified on notch emulation; popover clamping re-checked after resize; canvas re-fit + popover close + modal reflow on resize/orientation change (§12).
**Verify (binding device matrix, §8):** screenshot **all six** viewports — 1366×768, 1920×1080, 852×393 (DPR3, safe areas), 906×420, 390×844, 430×932 — each showing: initial farm, an open plot menu, the shop. Check: no UI over the grid, no text overflow at ±30% string length spot-checks (§7.8), targets ≥44 px, farm reads as a farm. Fix and re-shoot until clean.

### M12 — Polish, acceptance, ship
**Steps:** complete the §9 micro-motion budget (mature bob+glow, water glints, harvest pop, `+¥n` float on sell, button press scale, toast slide) honoring `prefers-reduced-motion`; performance pass per §13 (textures baked once, no per-frame allocs, ≤30 particles); README.md (run/build/test commands, save key, reset instructions, architecture diagram of §10.2); final sweep.
**Verify — run the entire GAME_DESIGN.md §15:** 15.1 all machine checks (`npm run build`, `npx vitest run` with every named test, `npm run check:layers`), 15.2 full manual checklist incl. the five required screenshots per viewport set, 15.3 all five farm-readability questions = yes. Deliver the milestone report with the screenshot set and `npm run preview` confirmation.

---

## 3. Verification tooling notes

- Tests: plain Vitest, no DOM needed (systems/state are pure). Do not add jsdom unless a UI unit test truly requires it; prefer manual + screenshot verification for UI.
- Screenshots: use browser devtools device emulation at the exact §8 css-px sizes. If available, `npx playwright screenshot` against `npm run preview` is a nice-to-have for repeatability — optional, not a dependency of the repo.
- Console check: zero errors/warnings at boot and during the core loop is part of every milestone's Verify.

## 4. v1.1.5 implementation plan - New player guidance and goal navigation

This plan implements the v1.1.5 spec in `GAME_DESIGN.md` §14.5. It must start only after v1.1 polish verification is complete. The feature is guidance and navigation only: CTAs may open panels or highlight targets, but they must never perform farming, buying, selling, fishing, sleeping, harvesting, or task completion for the player.

### v1.1.5 M1 - Documentation and data specification

**Goal:** Lock the guidance contract before code changes.

**Files likely touched:**

- `GAME_DESIGN.md`
- `src/data/strings.ts`
- `src/data/guidance.ts` or equivalent static config file
- `tests/data.test.ts`

**Work:**

1. Confirm `GAME_DESIGN.md` contains the v1.1.5 welcome, current-goal bar, CTA list, highlighting rules, priority list, SaveV2 design, and non-goals.
2. Define `GuidanceGoalId`, `GuidanceMomentId`, and the exact CTA type union:
   `focusPlot`, `openShopBuy`, `openShopSell`, `openHouse`, `openTasks`, `openFishing`, `openInventory`, `highlightSceneObject`, `highlightHudButton`.
3. Add all welcome, goal, CTA, and guidance moment copy to `src/data/strings.ts`.
4. Add data tests that every guidance config string key exists and every CTA type is recognized.

**Verify:** `npm test`, `npm run build`, `npm run check:layers`.

### v1.1.5 M2 - Save migration

**Goal:** Add the guidance persistence fields without breaking existing localStorage saves.

**Files likely touched:**

- `src/state/types.ts`
- `src/state/save.ts`
- `src/state/initial.ts`
- `tests/save.test.ts`

**Work:**

1. Add SaveV2 with `guidance: { welcomeSeen: boolean; seenMoments: Partial<Record<GuidanceMomentId, boolean>> }`.
2. Keep the storage key `farm_game_save_v1`.
3. Add `CURRENT_VERSION = 2` and `migrateV1ToV2(old)` with `seenMoments: {}`. Set `welcomeSeen: false` only for a completely untouched day-one starter save; saves with existing progress migrate with `welcomeSeen: true` so returning players are not interrupted by first-entry onboarding.
4. Ensure unknown future versions still use the corrupt-save backup path.
5. Add migration tests using a real SaveV1-shaped blob, plus latest round-trip tests.

**Verify:** `npm test`, `npm run build`, `npm run check:layers`.

### v1.1.5 M3 - Pure guidance system

**Goal:** Compute one current goal from `GameState` without UI, Phaser, DOM, Date, or random dependencies.

**Files likely touched:**

- `src/systems/guidance.ts`
- `src/systems/rootReducer.ts` or action router if marking moments needs an action
- `src/state/types.ts`
- `tests/guidance.test.ts`

**Work:**

1. Implement a pure selector that returns one goal using the §14.5.8 priority list.
2. Do not save the current goal id.
3. Add an action or reducer path for marking `welcomeSeen` and `seenMoments` only.
4. Test the priority order: welcome, mature crops, sellable items, day-one till, day-one plant, day-one water, day-one sleep, day-two growth moment, buy seeds, fishing, tasks, free play.
5. Test that guidance CTAs return navigation/highlight targets only and never dispatch gameplay-completing actions.

**Verify:** `npm test`, `npm run build`, `npm run check:layers`.

### v1.1.5 M4 - DOM welcome panel and current-goal bar

**Goal:** Render the guidance UI with touch-friendly DOM/CSS.

**Files likely touched:**

- `src/ui/guidance.ts`
- `src/ui/styles/global.css`
- `src/ui/modalManager.ts`
- `src/ui/modals/shop.ts`
- `src/ui/modals/house.ts`
- `src/ui/modals/tasks.ts`
- `src/ui/modals/inventory.ts`
- `src/ui/modals/fishing.ts`
- `tests/ui-models.test.ts` or equivalent if the project already has UI model tests

**Work:**

1. Show the welcome panel once for new saves and mark `welcomeSeen` when closed.
2. Render a compact current-goal bar with label, title, description, progress, and CTA.
3. Wire CTA navigation to open the correct existing panel or request a highlight.
4. Keep the bar off the crop grid, especially on phone landscape.
5. Ensure clicking the goal body and CTA button uses the same navigation behavior.

**Verify:** `npm test`, `npm run build`, `npm run check:layers`, plus browser check before marking the milestone complete.

### v1.1.5 M5 - Phaser and HUD highlighting

**Goal:** Add render-only highlighting for scene objects, plots, and HUD buttons.

**Files likely touched:**

- `src/game/FarmScene.ts`
- `src/game/coords.ts`
- `src/ui/hud.ts`
- `src/ui/guidance.ts`
- `src/ui/styles/global.css`
- `tests/scene-highlight.test.ts` or equivalent if scene helpers are already tested

**Work:**

1. Add a single active highlight target channel.
2. Phaser renders plot, house, pond, or scene-object highlights but does not choose goals or inspect rule priority.
3. DOM renders HUD-button highlights.
4. Clear highlights when the goal completes, the player clicks the highlighted target, the related panel closes, or the current goal changes.
5. Use a static outline/glow when `prefers-reduced-motion` is active.

**Verify:** `npm test`, `npm run build`, `npm run check:layers`, plus browser highlight smoke on desktop and mobile landscape.

### v1.1.5 M6 - Integration and QA

**Goal:** Prove the guidance loop works without regressing the existing farm loop.

**Work:**

1. Run a clean-save browser playthrough: welcome -> till two plots -> plant radish -> water -> sleep.
2. Verify day-two watered and unwatered growth messages in separate saves.
3. Verify mature-crop, sellable-item, buy-seeds, fishing, tasks, and free-play goal selection.
4. Verify existing saves migrate and keep all previous progress.
5. Capture screenshots for UI-visible changes on the device matrix if the owner requests or if layout changes are substantial.
6. Update `PROJECT_STATUS.md`, `BACKLOG.md`, `CHANGELOG.md`, and `PLAYTEST_LOG.md` only after actual implementation and browser QA.

**Verify:** `npm test`, `npm run build`, `npm run check:layers`, and a recorded browser playtest.

## 5. After v1 ships

Switch to `ITERATION_PLAYBOOK.md` for all subsequent changes (audits → backlog → spec-first edits → implement → §15 regression). Do not add features outside that process.
