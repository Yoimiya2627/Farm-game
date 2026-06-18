# Single-Player Farm Game — Design Specification

- Version: **1.1.5** (v1.1 implementation baseline plus v1.1.5 guidance design target)
- Status: **Source of truth.** If this document and the code disagree, this document wins. Any rule change must be written here *before* it is implemented.
- Audience: the project owner and an autonomous coding agent (Codex / GPT‑5.5 class).
- Game UI language: **Simplified Chinese.** All user-facing strings live in `src/data/strings.ts` (see §7.8). Code, comments, and docs stay in English.

---

## 0. Review result & changelog (v1.0 draft → v1.1)

The v1.0 draft had the right intent and architecture but was **not implementable without inventing rules**. Every item below was an omission, ambiguity, or risk in v1.0; v1.1 resolves all of them with binding decisions:

| # | Problem in v1.0 draft | Resolution in v1.1 |
|---|---|---|
| 1 | No concrete numbers anywhere: crop prices/days/values ("at least four crop types"), fish table, energy values, initial resources, plot count, task list. "Tuned so version one has a positive early loop" stated intent without data. | Full balance tables: §6.4 crops, §6.10 fish, §6.2 energy, §6.6 initial resources, §6.3 grid, §6.11 tasks. Anti-softlock is now provable (§6.7). |
| 2 | "Daily energy **or** action budget" — undecided. | Energy system, fully specified (§6.2). |
| 3 | Fishing undecided: "deterministic or probability-based"; reward "a fish item, coins, or an occasional low-value material". | Timing minigame with exact windows + weighted fish table (§6.10). Rewards are **fish items only** in v1 (no junk/material items — cuts inventory complexity). |
| 4 | Two conflicting interaction models: a persistent "current tool / seed shortcut" toolbar **and** a per-plot context menu. | **Context menu only.** No tool selection, no persistent bottom toolbar (§7.2). Protects the playfield (HUD < 20% of viewport, per draft). |
| 5 | HUD listed an "optional weather icon" but no weather system exists anywhere. | Removed. No weather in v1 (§16). |
| 6 | Save listed "Unlock flags" and "Fishing collection data" but no unlock mechanic or collection feature was defined. | Locked-plot purchase defined (§6.12); collection replaced by simple per-fish catch counters in `stats` (§11), enough to build a 图鉴 later. |
| 7 | Biggest implementation risk: "refined modern casual farm" visuals with **no art source**. A coding agent cannot draw freehand; this is how the result becomes a "generic dashboard". | §9: all art is generated in code from a fixed 18-color palette, with a per-sprite drawing recipe and a full scene coordinate map (§5). **No external/downloaded assets.** |
| 8 | UI language hedged ("Chinese and English-friendly layouts"). | UI text is Simplified Chinese; layout must still tolerate ±30% string length (§7.8). |
| 9 | Stack named but unpinned ("Phaser 2D"). | Vite (latest stable via `create-vite`), TypeScript 5.x strict, **Phaser 3.x only** (`phaser@^3.90`, do NOT use Phaser 4 beta), Vitest for the logic layer (§10.1). |
| 10 | "Rules deterministic and easy to test" claimed, but no test setup. | Logic layer is pure TS with Vitest unit tests; RNG is injectable (§10.5, §15.1). |
| 11 | Sleep confirmation listed "unused starter tasks" as a warning trigger — would nag every night of the tutorial. | Warnings = unwatered planted plots + mature unharvested plots only (§6.9). Tasks surface via a HUD badge instead. |
| 12 | Save model lacked key name, schema, corruption behavior, autosave timing details. | §11 defines all of it, including a versioned schema and migration policy. |
| 13 | House panel said "locked future upgrade slots" without count/wording. | Exactly two locked slots with fixed copy (§6.8). |
| 14 | No scene composition guidance ("house, pond, paths, fence, grass, trees, sky or distant land") → layout would be improvised. | Deterministic 1280×720 coordinate map (§5). "Sky or distant land" resolved as a treeline band, not a sky horizon. |
| 15 | v1 shipped as a playable loop but feedback and release hygiene were still thin. Audio was listed as stretch, and `settings.sound` existed without a UI control. | v1.1 is a polish and feedback pass: audio is in scope (§14), settings includes a sound toggle (§7.6), event feedback rules are explicit (§7.5, §9), and maintenance docs are part of acceptance (§15.4). |
| 16 | The core loop works but new players can lose direction after day two. The first-session teaching was too implicit and did not provide a current objective, CTA, or short first-week path. | v1.1.5 adds a hybrid guidance spec: a short first-entry welcome panel, a single current-goal bar, CTA navigation, Phaser scene highlights, first-day flow, day-two growth hints, and SaveV2 guidance fields. |

Everything from the v1.0 draft that was already decided is **kept**, notably: harvest returns a plot to *tilled* (replant without re-tilling); unwatered crops simply don't grow that night; landscape-first with the draft's device matrix; Phaser renders the world, DOM/CSS renders all UI; rules live outside Phaser scenes; localStorage saves; invalid actions are hidden/disabled rather than rejected.

---

## 1. Summary

Build a single-player, polished casual farm game inspired by light farm-life games and QQ-Farm-style grid interaction. Version one delivers a complete playable local loop: click farm plots, till, plant, water, sleep to advance the day, harvest, sell goods, buy seeds, fish for extra income, complete five starter tasks, and persist progress in the browser.

No networking, accounts, remote database, or real friend interactions. Future versions may add NPC neighbors, house upgrades, decorations, and richer life-sim systems **without replacing the version-one architecture**.

## 2. Player experience

The player sees a refined farm scene with a house, pond, crop grid, grass, paths, fences, and trees, plus a coordinated HUD. Interaction is grid-based: tap a plot, choose an action from a small context menu. There is no walking character in version one.

Intended feel: modern, polished, relaxing — a cozy **miniature diorama**, like a hand-built model farm. The first screen must immediately communicate "farm game" through the scene itself, never a dashboard. Mouse, touch, and pen all map to the same actions; nothing requires hover.

## 3. First-version scope

**Included**
- Main farm scene: background, house, pond, 4×3 crop grid, paths, fences, trees, decor.
- Plot actions: till, plant, water, harvest (context menu, only valid actions shown).
- Day system: day counter, energy, sleep-to-next-day with confirmation warnings and a day transition.
- 4 crop types and 4 fish types with the balance tables in this document.
- Shop (buy seeds / sell crops & fish), inventory, house panel, fishing minigame, 5 starter tasks.
- Locked-plot purchase (4 locked plots) as the early money sink.
- Autosave to `localStorage`, load on boot, reset-save in settings.
- Responsive landscape-first layout with portrait fallback, per the device matrix in §8.

**First-session requirements**
- The first playable minute teaches the primary loop without a help panel (tasks + context menus carry the teaching).
- Initial resources (§6.6) are sufficient to till, plant, water, sleep, harvest, and sell at least one crop.
- The fastest crop (radish, 2 nights) demonstrates the full loop within a short playtest.
- The player **cannot** soft-lock on day one — guaranteed by construction (§6.7), not by tuning luck.

**Excluded from version one** (see §16): online play/accounts/databases, free character movement, NPC dialogue, building placement, interior decoration, livestock, multiplayer, weather, seasons, offline/real-time growth.

## 4. Core loop

1. The player starts a day with coins, energy, inventory, and the visible farm.
2. Buy seeds → till plots → plant → water.
3. Spend remaining energy fishing at the pond.
4. Sleep in the house to advance to the next day.
5. Overnight: watered crops gain one growth day, energy refills, the date advances.
6. Mature crops are harvested and sold for coins.
7. Coins fund more seeds and plot unlocks.

Growth is driven only by in-game days (sleeping). Nothing depends on real-world time. All rules are deterministic given the RNG seed.

---

## 5. Scene layout map (deterministic)

Phaser logical canvas: **1280 × 720** (16:9). All coordinates below are logical pixels, origin top-left. The agent must place objects at these positions (±8 px tolerance); this is what guarantees "looks like a farm".

| Element | Geometry (logical px) | Notes |
|---|---|---|
| Grass background | full canvas fill `--grass`, plus 10–14 irregular lighter blobs (`--grass-light`, 60–140 px) scattered avoiding the grid area | subtle texture, low contrast |
| Treeline band | strip y ∈ [0, 64], fill `--grass-deep`, with 7 tree silhouettes (see tree recipe) along it | this is the draft's "distant land"; no sky |
| Perimeter fence | posts every 64 px along x ∈ [36, 1244] at y=84 (top) and along both sides x=36 / x=1244 from y=84 to y=700; two horizontal rails between posts; **gap** (no fence) for x ∈ [560, 720] at the top is NOT needed — fence is purely decorative, full rectangle minus the bottom edge | bottom edge open toward viewer |
| House | footprint rect (90, 110) → (340, 320); wall body (110, 190, w230, h130), roof above, door centered at bottom (x≈215), 1 window, chimney | tap target = full footprint |
| Path, vertical stub | rounded rect x ∈ [190, 246], y ∈ [320, 630] | from house door down |
| Path, horizontal band | rounded rect y ∈ [628, 686], x ∈ [150, 1000], 6–10 pebbles | leads toward pond |
| Crop grid | 4 columns × 3 rows; cell **128 × 112**, gap **14**; grid origin **(420, 240)**; total span x 420–974, y 240–604 | row-major plot index 0–11; row 2 (index 8–11) starts locked |
| Pond | ellipse center **(1130, 600)**, rx **120**, ry **80**; 2 lily pads; looping ripple arcs | tap target = ellipse bounds |
| Trees (in-scene) | trunks+crowns at (620, 120) and (880, 116) | in front of treeline, behind fence visually |
| Bushes | (1080, 180), (1190, 260), (60, 560) | 3-circle clusters |
| Flowers | 5 small flowers at (380, 660), (760, 200), (1010, 230), (120, 420), (560, 700) | tiny accents |
| Mailbox (decor) | (368, 300) | non-interactive in v1 |

Letterbox bars (from Scale.FIT) must be colored `--grass-deep` so they blend with the scene instead of reading as black bars.

---

## 6. Game rules (binding numbers)

### 6.1 Time & day
- Day counter starts at **1**, displayed as `第 N 天`. No weekdays, months, or seasons.
- The only way to advance the day is sleeping (§6.9).
- Overnight resolution, in order: (a) every planted plot with `wateredToday = true` gains `growthDays + 1` and becomes mature when `growthDays ≥ crop.growthDays`; (b) all `wateredToday` reset to `false`; (c) energy refills to max; (d) `day + 1`; (e) `DAY_STARTED` event.
- Unwatered planted crops do **not** grow that night. Crops **never die or wither** (anti-softlock rule).

### 6.2 Energy
- Max energy **100**; starts full; sleep restores to max. Energy never goes negative.
- Costs: **till 3 · plant 1 · water 1 · harvest 1 · fishing cast 8**. Buying, selling, unlocking plots, opening panels, and sleeping cost **0**.
- An action with insufficient energy is blocked with error `ERR_NO_ENERGY` and the toast `体力不足，先去睡一觉吧`. Sleeping is always allowed → energy can never trap the player.

### 6.3 Plots & state machine
- 12 plots (4×3, index 0–11 row-major). Index 0–7 start **unlocked and empty**; index 8–11 start **locked** (§6.12).
- Plot status enum: `locked → empty → tilled → planted → mature`. The v1.0 draft's "Watered" is represented as `planted` + `wateredToday: true`, not a separate status.
- Transitions (the only legal ones):
  - `empty` —till→ `tilled`
  - `tilled` —plant(cropId)→ `planted` (growthDays = 0, wateredToday = false; consumes 1 seed)
  - `planted` —water→ `planted` (wateredToday = true; invalid if already watered: the menu hides it)
  - `planted` —sleep, watered→ growthDays+1 → `mature` when threshold reached
  - `mature` —harvest→ `tilled` (adds 1 crop item; **kept from draft:** replant without re-tilling)
  - `locked` —unlock(pay)→ `empty`
- Any other action on any other status returns `ERR_BAD_STATE` (and the UI never offers it).

### 6.4 Crops & economy table

| id | Name (zh) | Seed price | Growth (watered nights) | Sell price | Profit/day |
|---|---|---:|---:|---:|---:|
| `radish` | 萝卜 | 10 | 2 | 22 | 6.0 |
| `wheat` | 小麦 | 25 | 3 | 60 | 11.7 |
| `tomato` | 番茄 | 60 | 4 | 150 | 22.5 |
| `pumpkin` | 南瓜 | 150 | 6 | 420 | 45.0 |

- Each harvest yields exactly **1** crop item. Profit/day is strictly increasing with tier → buying up the ladder is always a meaningful choice (this satisfies the draft's "positive early loop with meaningful choices").
- Item ids: seeds `seed_<cropId>`, harvested crops `crop_<cropId>`, fish `fish_<fishId>`.
- Seeds cannot be sold in v1 (prevents accidental tutorial-breaking sales; revisit later).

### 6.5 Watering & growth
- Watering is per-plot, once per day, only while `planted` and not yet mature. Mature plots never need water.
- Visual: watered soil darkens (`--soil-wet`) with 2–3 glint dots; a small droplet badge marks plots that still need water today; mature plots show a bouncing gold `!` badge.

### 6.6 Initial resources (new game)
- Coins **80** · Energy **100/100** · Inventory: `seed_radish × 4` · Day 1 · plots 0–7 empty, 8–11 locked · house level 1 · all tasks at 0.

### 6.7 Anti-softlock guarantee (provable)
The first-day requirement is guaranteed by three structural rules, not tuning:
1. Crops never die → planted value is never destroyed.
2. Sleeping is free and always available → time/energy always recoverable.
3. Fishing costs only energy (no bait/rod item) → even at 0 coins, 0 seeds, and all plots empty, the player can fish, sleep, and fish again for income.
Additionally the starting kit (80 coins + 4 radish seeds) lets the player run the full taught loop with margin. A scripted simulation test must verify: fresh save → till 4, plant 4, water 4, sleep, water 4, sleep, harvest 4, sell all → coins ≥ 160 (§15.1).

### 6.8 House & sleeping panel
- The house opens a panel with: title `小木屋 · Lv.1`; primary button `睡觉，进入下一天`; an upgrade area showing exactly **two locked slots** labeled `Lv.2 ：未来版本开放` and `Lv.3 ：未来版本开放` with lock icons. `houseLevel` is stored in the save (kept from draft) but cannot change in v1.

### 6.9 Sleep flow
1. Player taps 睡觉 (house panel).
2. Collect warnings: `N` = planted-and-unwatered plots; `M` = mature unharvested plots.
3. If `N + M > 0`, show a confirm dialog listing the applicable lines — `还有 N 块田没浇水，今晚不会生长` and/or `还有 M 块田成熟了没收获（不会枯萎）` — with buttons `取消` / `仍要睡觉`. If both are 0, sleep immediately (no dialog).
4. Day transition overlay: fade to dark 300 ms → `第 X 天` splash 800 ms → fade out 300 ms. All input locked; all panels/popovers force-closed; overnight resolution (§6.1) applies at the splash moment. (Replaces the draft's "warn about unused starter tasks" — that would nag nightly; the HUD task badge covers it.)

### 6.10 Fishing
- Entry: tap the pond → fishing overlay (DOM, full-screen sheet). Requires energy ≥ 8; otherwise the cast button is disabled with `体力不足（需要 8 体力）`.
- Flow (state machine `idle → waiting → bite → result`):
  1. `开始垂钓（-8 体力）` → energy −8 immediately, bobber animates, status `等待鱼儿上钩…`, the button becomes `收杆`.
  2. Bite delay: uniform random **1500–4000 ms**. Tapping 收杆 *before* the bite → fail (`太心急了，鱼跑了…`).
  3. At bite: bobber dips, big `！` pops, panel flashes. Reaction window: **1000 ms** (generous on purpose for mobile touch latency, kept from draft). Tap within window → success; window elapses → fail (`没抓住时机，鱼跑了…`).
  4. Success rolls the fish table below. Result card: fish icon, name, `已放入背包`. Buttons: `再钓一次` / `离开`.
- Fail still consumes the 8 energy (the cast was spent). Max ~12 casts/day at full energy — fishing stays the secondary loop, as the draft intends.

| id | Name (zh) | Weight | Sell price |
|---|---|---:|---:|
| `crucian` | 小鲫鱼 | 50% | 15 |
| `carp` | 鲤鱼 | 30% | 30 |
| `grass_carp` | 草鱼 | 15% | 55 |
| `koi` | 锦鲤 | 5% | 150 |

Expected value ≈ 32 coins per successful catch (≈ 4 coins/energy at perfect play) — worse than mid-tier farming, better than nothing: correct for a side activity and a no-coins recovery path.

### 6.11 Starter tasks (exactly 5)
All five are visible and tracked in parallel from the start. Rewards are granted automatically on completion with a toast (`任务完成：…`), never granted twice. A HUD badge shows `done/5` until all are complete, then a one-time toast `新手任务全部完成！干得漂亮！`.

| id | Name (zh) | Condition (event counter) | Reward |
|---|---|---|---|
| `t_plant` | 播下希望 | PLANT × 2 | +20 coins |
| `t_water` | 用心浇灌 | WATER × 2 | seed_radish × 2 |
| `t_harvest` | 丰收时刻 | HARVEST × 2 | +30 coins |
| `t_sell` | 第一桶金 | SELL × 1 (any sale transaction) | +40 coins |
| `t_fish` | 小小渔夫 | FISH_CAUGHT × 1 | +50 coins |

(Tilling is taught implicitly: it's the only action an empty plot offers.)

### 6.12 Locked plots
- Plots 8–11 show fenced soil with a lock sign. Tap → confirm dialog `开垦这块土地需要 ¥{price}` with `解锁` / `取消`.
- Prices by plot index: **8 → 150, 9 → 300, 10 → 600, 11 → 1000.** Any order; price fixed per plot. Insufficient coins → `ERR_NO_COINS` toast. Unlock → `empty`, autosave immediately.

### 6.13 Shop
- Opened from HUD. Two tabs: `购买` and `出售`.
- 购买: one card per crop — icon, name, `种子 ¥{seedPrice}`, `成熟 {growthDays} 天 · 卖 ¥{sellPrice}`, quantity stepper (− / count / +, range 1–99, capped at affordable), confirm `购买`. Insufficient coins → toast, state unchanged, panel stays open (kept from draft).
- 出售: one row per owned sellable item (crops and fish only) — icon, name, `单价 ¥{price}`, owned count, stepper, `出售` and `全部出售` buttons; running total preview. Selling 0-owned items is impossible (rows only render for owned items; empty state: `背包里还没有可以出售的东西`).

### 6.14 Inventory (背包)
- Grid of owned stacks: seeds, crops, fish, each with icon + count. Coins and energy are HUD-only. Tapping an item shows a one-line description. Empty state: `背包空空如也，去商店买点种子吧`.

---

## 7. UI specification

### 7.1 Layers
- Layer 0: Phaser canvas (`#game-root`) — the farm only.
- Layer 1: DOM overlay (`#ui-root`) — HUD, popovers, toasts, modals, day transition, portrait prompt. DOM never renders gameplay objects; Phaser never renders UI text panels.

### 7.2 HUD (persistent, must stay under ~20% of viewport)
- Top-left pill: `第 N 天` · coin icon + amount · energy icon + `E/100` mini-bar.
- Top-right icon buttons (each **48×48** css px, 8 px gaps): 任务 (with `n/5` badge), 背包, 商店, 设置.
- Nothing else is persistent. No bottom toolbar, no tool selection (decision #4 in §0).

### 7.3 Plot context menu (popover)
- Tapping a plot opens a popover anchored next to the plot (projected from canvas coords, clamped ≥ 8 px inside the viewport). One open popover max; tapping elsewhere closes it.
- Contents by status: `empty` → [翻土 −3⚡] · `tilled` → [播种 ▸] opening an inline seed list (icon, name, owned count; if no seeds: disabled row `去商店买种子`) · `planted` unwatered → [浇水 −1⚡] · `planted` watered → status line `今天已浇水，睡觉后生长` (no button) · `mature` → [收获 −1⚡] · `locked` → [解锁 ¥price].
- Action buttons ≥ **48 px** tall, full popover width; after any action the popover closes; if state changed under it, it re-validates before dispatch.

### 7.4 Modals
- One modal at a time (shop / inventory / tasks / house / fishing / settings); opening one closes popovers. Dim backdrop (tap to dismiss, except during fishing `waiting/bite`), centered card max-width 560 px, close button 44×44. On viewports < 700 px wide, modals become full-width bottom sheets (matches the draft's portrait guidance).

### 7.5 Toasts
- Top-center, max 3 queued, 2000 ms each, never block input. Used for: errors (§12), task completions, autosave failure warnings, `已重新开始新的农场` after reset, and shop transaction amounts.
- v1.1 transaction feedback: buying shows `购买成功 -¥{total}`; selling shows `出售成功 +¥{total}`.
- Avoid noisy duplicate toasts for every routine farming action. Tilling, planting, watering, harvesting, and sleeping rely primarily on visual feedback and audio (§9, §14); toasts are reserved for errors, rewards, transactions, and save/reset status.

### 7.6 Settings
- Rows: `音效` toggle, `存档管理` section, static note `进度保存在当前浏览器和设备上`（kept from draft）, and version line `v1.1`.
- The sound toggle reads/writes `settings.sound`, autosaves the setting, and never requires a page refresh.
- `存档管理` shows the save-shape version, current autosave status, `立即存档`, a runtime-only `暂停自动存档`/`恢复自动存档` toggle, and `重置存档`.
- Pausing autosave is not persisted and only affects the current page session. Manual `立即存档` and `重置存档` still write through while autosave is paused.
- `重置存档` remains two-step: button → confirm dialog `将删除全部进度，无法恢复` with `确认重置`/`取消`.

### 7.7 Touch & input rules
- Every interactive DOM element ≥ **44×44** css px; primary actions and HUD icons **48×48**. Plot tap targets are the full cell. No hover-only affordances anywhere; hover may only *add* polish (e.g., cursor pointer, slight brighten).
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">`; CSS `touch-action: manipulation` and `overscroll-behavior: none` on the page; no text selection on UI chrome.

### 7.8 Strings (starter table — extend in `src/data/strings.ts`, never inline)
Copy rules: sentence-style, active voice, an action keeps the same name through its whole flow (button 收获 → toast 收获了…), errors say what happened and what to do, no filler. Layout must tolerate strings ±30% longer without overflow.

| key | zh-CN |
|---|---|
| app.title | 阳光小农场 |
| hud.day | 第 {n} 天 |
| action.till / plant / water / harvest | 翻土 / 播种 / 浇水 / 收获 |
| action.sleep | 睡觉，进入下一天 |
| settings.sound | 音效 |
| settings.soundOn / soundOff | 开 / 关 |
| settings.saveManagement | 存档管理 |
| settings.saveNow / saveNowDone | 立即存档 / 已保存 |
| settings.autosave | 自动存档 |
| settings.pauseAutosave / resumeAutosave | 暂停自动存档 / 恢复自动存档 |
| plot.watered | 今天已浇水，睡觉后生长 |
| plot.unlock | 解锁 ¥{price} |
| plot.buySeeds | 去商店买种子 |
| shop.boughtToast / soldToast | 购买成功 -¥{total} / 出售成功 +¥{total} |
| err.noEnergy | 体力不足，先去睡一觉吧 |
| err.noCoins | 金币不够 |
| err.noSeed | 没有这种种子了，去商店看看吧 |
| sleep.warn.unwatered | 还有 {n} 块田没浇水，今晚不会生长 |
| sleep.warn.mature | 还有 {n} 块田成熟了没收获（不会枯萎） |
| sleep.confirm / cancel | 仍要睡觉 / 取消 |
| fish.start | 开始垂钓（-8 体力） |
| fish.waiting | 等待鱼儿上钩… |
| fish.reel | 收杆！ |
| fish.early | 太心急了，鱼跑了… |
| fish.late | 没抓住时机，鱼跑了… |
| fish.caught | 钓到了{name}！已放入背包 |
| task.done | 任务完成：{name}（{reward}） |
| task.allDone | 新手任务全部完成！干得漂亮！ |
| save.fail | 保存失败：浏览器存储不可用，本次进度仅保留在内存中 |
| save.corrupt | 存档已损坏，已为你重新开始（旧数据已备份） |
| reset.done | 已重新开始新的农场 |

---

## 8. Responsive & input targets

- Phaser config: logical **1280×720**, `Scale.FIT` + `CENTER_BOTH`, parent `#game-root` filling the viewport. UI adapts *around* the play area; gameplay rules never change per device (kept from draft).
- Safe areas: HUD containers use `padding: max(10px, env(safe-area-inset-*))`; fishing/bottom sheets respect bottom inset. Required for iPhone 14 Pro landscape (notch left/right) and gesture bars.
- Landscape mobile behavior (kept from draft): grid never covered by persistent UI; HUD compact at top; modals quickly dismissible; popovers clamped on-screen; persistent chrome < 20% of viewport.
- Portrait fallback: orientation watcher shows a full-screen prompt `横屏游玩体验最佳` with a `仍要继续` button (once per session). After dismissal the game remains fully playable: FIT letterboxes top/bottom, modals are full-width bottom sheets, nothing overlaps the grid, nothing breaks. The page is never orientation-hard-locked (kept from draft).

**Device test matrix (binding — also see §15.2):**

| Target | Viewport (css px) | Notes |
|---|---|---|
| Desktop A | 1366×768 | from draft |
| Desktop B | 1920×1080 | from draft |
| iPhone 14 Pro landscape | 852×393 (DPR 3) | safe-area insets active |
| Huawei Mate60-class landscape | 906×420 (DPR 3) | within draft's 880–930 × 400–430 band |
| Portrait fallback A | 390×844 | prompt + playable |
| Portrait fallback B | 430×932 | prompt + playable |

---

## 9. Visual direction & in-code asset production

**Thesis: a cozy miniature diorama.** Everything reads as a hand-built model: rounded silhouettes, soft two-tone fills, a small contact shadow under every object, one warm accent color used sparingly. The signature element is the **living plot**: at any zoom, every plot's state is readable in one glance (dry soil rows / moist dark soil with glints / green sprout / swaying crop / glowing gold-ringed mature crop with a bouncing `!`). Spend polish there first.

Hard constraints:
- **No external or downloaded assets, no emoji as art.** All canvas textures are baked at boot with `Phaser.Graphics` → `generateTexture()`; all DOM icons are inline SVG drawn with the same palette and 2 px rounded strokes. (Offline-safe, license-safe, deterministic.)
- No abstract gradient-only background; no dashboard-like first screen (kept from draft).
- Fonts: system stack `system-ui, "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif`. Body ≥ 14 px on phones; HUD numbers 15–16 px semibold; panel titles 17–18 px bold.

**Palette (CSS variables; the only colors allowed):**

| token | hex | use |
|---|---|---|
| --grass / --grass-light / --grass-deep | #8CCB6E / #A4DA85 / #5E9B4E | field, blobs, treeline+letterbox |
| --soil / --soil-tilled / --soil-furrow / --soil-wet | #C8A06B / #A9774C / #8A5A36 / #6E4A2E | plot states |
| --path | #E8CD96 | paths, pebbles #D9B97F |
| --water / --water-deep | #7CC7E8 / #4FA3C7 | pond |
| --wood / --wood-dark | #C89B6B / #9A714A | fence, mailbox, trunks |
| --roof / --wall | #E2705A / #FFF6E3 | house |
| --leaf / --leaf-deep | #5DA84E / #3F7E3A | crops, trees, bushes |
| --panel / --panel-border | #FFFDF7 (96% opacity) / #E8DCC8 | UI surfaces |
| --ink / --ink-soft | #3F3A33 / #8B8378 | text |
| --primary / --accent / --danger | #58B368 / #FFB23E | #E2574C | buttons / gold-coin-highlights / destructive |

UI surface recipe: radius 16, 1 px `--panel-border`, shadow `0 4px 16px rgba(63,58,51,.16)`; pressed buttons scale to 0.96.

**Sprite recipes (each = simple primitives, ≤ ~12 shapes):**
- Plot empty 128×112: rounded rect r14 `--soil` + 4–6 grass tufts (3-line fans `--leaf`) on edges.
- Plot tilled: `--soil-tilled` base + 3 horizontal furrow bands `--soil-furrow` (inset 14 px).
- Watered overlay: recolor base to `--soil-wet` + 3 small white glints at 35% alpha.
- Locked plot: tilled-dark base + wood sign (post + plate `--wood`) + padlock glyph.
- Sprout (shared) 64×64: two `--leaf` teardrop leaves from a soil mound.
- Growing/mature per crop 64×64 — radish: leaf fan, mature adds white root bulb peeking; wheat: 3 stalks `--accent`-tinted gold at mature; tomato: bush + 3 red (#E2574C) circles at mature; pumpkin: vine + ribbed orange (#F09142, allowed as accent-derived) sphere at mature. Mature sprites get a soft `#FFE9A8` glow ring (35% alpha) + gentle 1.5 s bob tween.
- House: `--wall` body, `--roof` trapezoid roof with ridge, `--wood-dark` door (round top), 1 four-pane window, chimney; 8 px contact shadow.
- Pond: `--water-deep` ellipse under `--water` ellipse (offset −6 y), 3 animated ripple arcs (alpha tween), 2 lily pads (`--leaf` circles with a notch).
- Tree: `--wood-dark` trunk + 3 overlapping `--leaf`/`--leaf-deep` crown circles. Bush: 3 circles two greens. Flower: 5 petal circles `#FFB23E` or `#F2789F` + `--leaf` stem. Fence: rounded post + 2 rails. Treeline silhouette trees: single-tone `--leaf-deep`.
- DOM SVG icon set (24 px grid): coin, energy bolt, clipboard-check, backpack, storefront, gear, ×, moon, droplet, hoe, hand/sickle, fish, padlock, `!`.

Micro-motion budget (the *only* animations in v1): mature bob + glow pulse, water glints fade-in, harvest pop (sprite scales up & fades, `+¥n` floats toward HUD coin), bobber idle/dip, ripple loop, button press scale, toast slide, day transition. Respect `prefers-reduced-motion`: disable bob/pulse/float, keep state changes instant.

---

## 10. Technical architecture

### 10.1 Stack (pinned)
- **Vite** (latest stable from `npm create vite@latest`, template `vanilla-ts`), `base: './'` so the build runs from any static host or `file://`.
- **TypeScript** 5.x, `strict: true`, no `any` in `systems/state/data`.
- **Phaser `^3.90`** (3.x only; Phaser 4 is not allowed in v1).
- **Vitest** for unit tests of the logic layer. No other runtime dependencies.

### 10.2 Layering (hard rule, mechanically checked)
- `src/data/` — static config: crops, fish, tasks, balance, strings. No imports from elsewhere.
- `src/state/` — `GameState` types, store, save/load. Imports `data` only.
- `src/systems/` — pure rules: farming, time, economy, fishing, tasks. Imports `data` + `state` types only. **Pure functions: `(state, payload, rng) → { state', events[] } | { error }`. No mutation of input, no Phaser, no DOM, no Date.now, no Math.random direct use.**
- `src/game/` — Phaser: texture baking, FarmScene, render reconciliation, input zones → dispatch.
- `src/ui/` — DOM components: hud, popover, modals, toasts, transition, portrait prompt. Subscribe to store + bus; dispatch actions.
- `src/core/` — store wiring, typed event bus, RNG, dispatch pipeline.
- **Forbidden:** importing `phaser` anywhere under `src/systems|state|data` (CI-checked by `scripts/check-layers.mjs`). Gameplay rules in a Phaser scene `update()` are forbidden; `update()` may only run animation/render reconciliation off a dirty flag.

### 10.3 Dispatch pipeline (single mutation path)

```
dispatch(action):
  r = rootReducer(getState(), action, rng)        // systems
  if r.error: publish(ACTION_FAILED{code}); return r
  t = tasksReducer(r.state, r.events)             // consumes events, may grant rewards
  commit(t.state)                                  // store set + notify subscribers
  scheduleAutosave()                               // §11
  publish(r.events + t.events)                     // bus → toasts, scene effects
```

Actions (complete v1.1 set): `TILL{plot}`, `PLANT{plot,cropId}`, `WATER{plot}`, `HARVEST{plot}`, `UNLOCK_PLOT{plot}`, `BUY_SEED{cropId,qty}`, `SELL_ITEM{itemId,qty}`, `SLEEP`, `FISH_CAST`, `FISH_RESOLVE{outcome:'early'|'hit'|'late'}`, `SET_SOUND{enabled}`, `RESET_SAVE`.
Error codes: `ERR_NO_ENERGY, ERR_NO_COINS, ERR_NO_SEED, ERR_NO_ITEMS, ERR_BAD_STATE, ERR_LOCKED`. UI maps codes → strings; systems never contain display text.
Events: `TILLED, PLANTED, WATERED, HARVESTED, SOLD, BOUGHT, PLOT_UNLOCKED, DAY_STARTED, FISH_CAUGHT, FISH_FAILED, TASK_COMPLETED, TASKS_ALL_DONE, ACTION_FAILED, SAVE_FAILED, GAME_RESET`.

### 10.4 Render reconciliation
- FarmScene subscribes to the store → sets `dirty = true`; `update()` reconciles sprite textures/badges from state when dirty, then runs tweens. Popover anchoring uses `canvasToScreen(x, y)` derived from `game.canvas.getBoundingClientRect()` and the FIT scale factor; recompute on resize.

### 10.5 RNG
- `mulberry32(seed)` in `src/core/rng.ts`. Runtime seeds from `Date.now()` at boot (not saved); systems receive `rng: () => number` as a parameter so tests inject fixed seeds. Fishing bite delay and fish roll are the only consumers in v1.

---

## 11. Data & save model

- Storage: `localStorage`, key **`farm_game_save_v1`**, JSON of:

```ts
interface SaveV1 {
  version: 1;
  day: number; coins: number; energy: number;
  plots: Array<{ status: 'locked'|'empty'|'tilled'|'planted'|'mature';
                 cropId?: CropId; growthDays?: number; wateredToday?: boolean }>; // length 12
  inventory: Partial<Record<ItemId, number>>;
  tasks: Record<TaskId, { progress: number; done: boolean }>;
  houseLevel: 1;
  stats: { totalHarvests: number; totalEarned: number; totalCasts: number;
           fishCaught: Partial<Record<FishId, number>> };   // replaces draft's vague "fishing collection data"
  settings: { sound: boolean };
  createdAt: number; updatedAt: number;
}
```

v1.1.5 introduces this planned save-shape change. The storage key remains **`farm_game_save_v1`**; the `version` field inside the JSON governs migration.

```ts
type GuidanceMomentId =
  | 'day2.wateredGrowth'
  | 'day2.unwateredNoGrowth'
  | 'firstHarvestReady'
  | 'firstSaleReady'
  | 'firstFishingSuggestion'
  | 'firstNoSeedsBuySeeds';

interface SaveV2 extends Omit<SaveV1, 'version'> {
  version: 2;
  guidance: {
    welcomeSeen: boolean;
    seenMoments: Partial<Record<GuidanceMomentId, boolean>>;
  };
}
```

- `guidance.welcomeSeen` is saved so the first-entry welcome panel appears once per save.
- `guidance.seenMoments` is saved so contextual guidance moments do not repeat noisily.
- The current objective id is **not saved**. It is computed from `GameState` by a pure guidance selector.
- Migration from `SaveV1` to `SaveV2`: add `guidance.seenMoments: {}` and set `guidance.welcomeSeen` from progress. A completely untouched day-one save migrates with `welcomeSeen:false`; saves with existing progress, such as day > 1, changed plots, changed inventory, task progress, stats, coins, or energy, migrate with `welcomeSeen:true` so returning players are not interrupted by first-entry onboarding.
- Unknown future versions, invalid shapes, and unparseable JSON still follow the corrupt-save backup path.

- Crop/fish/seed/task **definitions** live only in `src/data/` config, never in the save (kept from draft).
- Autosave: debounced **300 ms** after any committed action; **immediate** (no debounce) on SLEEP, UNLOCK_PLOT, BUY/SELL, SET_SOUND, RESET, and on `visibilitychange → hidden`.
- Load on boot: missing key → new game. Valid older versions migrate forward through pure migration functions. Parse/validate failure, unknown future versions, or migration failure → copy raw value to `farm_game_save_backup`, start a new game, toast `save.corrupt` (kept from draft: clear recovery path, never a dead end).
- `localStorage` throwing (quota/private mode): keep playing in memory, toast `save.fail` **once**, retry silently on later saves (kept from draft: save failures never break the session).
- Migration policy: any future schema change bumps `version` and adds a pure `migrateVnToVn+1` function; never silently reinterpret old data (see ITERATION_PLAYBOOK §6).

---

## 12. Error handling & edge cases

- Invalid actions are hidden/disabled in the UI rather than offered-and-rejected; systems still validate everything and return error codes (defense in depth; both kept from draft).
- Buying/selling with insufficient coins/items: toast, state unchanged, panel stays open.
- Re-entrancy: dispatch is synchronous; buttons are disabled during the same tick; popovers re-validate plot status before dispatching.
- Exclusivity: one modal at a time; opening a modal closes popovers; the day transition force-closes everything and locks input.
- Resize / orientation change mid-modal: canvas re-fits; popovers close; modals reflow (bottom-sheet under 700 px width).
- Tab hidden: Phaser auto-pauses; an autosave fires; fishing in `waiting/bite` when hidden resolves as `late` fail on return (prevents background-timer cheese, keeps state consistent).

## 13. Performance targets
- 60 fps target on the device matrix; all textures baked once at boot; no per-frame allocations in reconciliation; ≤ 30 concurrent particles/glints; first load < 3 s on a mid-range phone over fast Wi-Fi (Phaser's ~1 MB+ bundle is accepted; no other large deps).

## 14. Audio (v1.1)

Audio is part of the v1.1 polish pass. It must stay lightweight and deterministic from the player's point of view:

- Use WebAudio-generated tones only. No audio files.
- No autoplay before the first user gesture. The audio module may mount on boot, but it must unlock lazily after user input.
- Respect `settings.sound`. When false, gameplay events produce no sound.
- The setting defaults to true in new saves and can be toggled from the settings panel.
- Sound must never block gameplay, dispatch, saving, or UI rendering. AudioContext creation failures are ignored silently.

Event-to-sound mapping:

| Event | Sound |
|---|---|
| `TILLED` | short dry soil tick |
| `PLANTED` | soft seed pop |
| `WATERED` | light water droplet |
| `HARVESTED` | small harvest lift |
| `BOUGHT` | soft spend click |
| `SOLD` | coin chime |
| `DAY_STARTED` | sleep/day chime |
| `FISH_CAUGHT` | bright catch chime |
| `FISH_FAILED` | low miss blip |
| `TASK_COMPLETED` | short reward flourish |
| `TASKS_ALL_DONE` | longer reward flourish |
| `GAME_RESET` | neutral reset tap |

---

## 14.5 Guidance & goal navigation (v1.1.5)

v1.1.5 goal: **the player should always know the next useful thing to do**. The guidance layer is a hybrid: day one gets a small Harvest-Moon-style welcome and farm atmosphere; after that, QQ-Farm-style objective navigation keeps the player moving. It does not add long story, complex NPCs, free character movement, networking, accounts, servers, or databases.

### 14.5.1 First-entry welcome

- New saves show one welcome panel on first entry.
- Copy is short, warm, and farm-focused. It introduces the player as the new farmer and points them toward planting the first crop.
- Primary button: `开始经营农场`.
- Closing the panel sets `guidance.welcomeSeen = true` and autosaves. The panel must not repeat for that save.
- All welcome copy lives in `src/data/strings.ts`; no inline Chinese strings in UI code.
- Existing saves migrating to SaveV2 only show the welcome if they are still a completely untouched day-one starter save. Saves with existing progress migrate to `welcomeSeen:true` so the welcome panel stays limited to actual new-start onboarding.

### 14.5.2 Current goal bar

- DOM/CSS renders a persistent current-goal bar. Phaser does not render this UI.
- The bar shows:
  - label `当前目标`
  - title
  - short description
  - progress text, such as `0/2`
  - one CTA button
- Only one goal is shown at a time.
- The bar must not cover the crop grid. On mobile landscape it becomes compact: single-line label/title when possible, shorter description, and a 44-48 px CTA target.
- The goal itself and the CTA button both perform the CTA. The CTA **only navigates or highlights**; it never performs farming, buying, selling, fishing, sleeping, harvesting, or task completion for the player.

### 14.5.3 CTA types

The guidance selector returns a CTA from this exact set:

| Type | Behavior |
|---|---|
| `focusPlot` | Highlight one or more relevant plots, such as empty plots to till, tilled plots to plant, planted plots to water, or mature plots to harvest. |
| `openShopBuy` | Open the shop on the buy tab. Used when the player needs seeds. |
| `openShopSell` | Open the shop on the sell tab. Used when the player has sellable crops or fish. |
| `openHouse` | Open the house panel so the player can choose to sleep. |
| `openTasks` | Open the starter/newbie task panel. |
| `openFishing` | Open the fishing panel from the pond. |
| `openInventory` | Open the inventory panel. |
| `highlightSceneObject` | Highlight a farm scene object such as the house or pond. |
| `highlightHudButton` | Highlight a DOM HUD button such as shop, tasks, inventory, or settings. |

### 14.5.4 Scene and HUD highlighting

- Phaser may render scene highlights only. It never decides goal priority, completion, or rules.
- DOM may render HUD-button highlights only. It never mutates goal state directly.
- The guidance system owns the selected CTA and target ids as pure data.
- Only one highlight may exist at a time. Starting a new highlight clears the previous one.
- Clear scene or HUD highlights when:
  - the target goal is completed
  - the player taps/clicks the highlighted object
  - the related panel closes
  - the current goal changes
  - the welcome panel closes and the first real goal is selected
- Respect `prefers-reduced-motion`: use a static outline or glow instead of pulsing/bobbing animation.

### 14.5.5 First-day flow

The day-one target chain is:

1. Welcome panel.
2. Till two plots.
3. Plant radish seeds.
4. Water the planted plots.
5. Go to the small house and sleep.

This is guidance, not a forced tutorial. Other valid actions remain available. The UI should suggest the next step without locking the player into it.

### 14.5.6 Day-two growth moments

- If the player watered crops before sleeping, the day-two guidance explains that crops have grown but are not mature yet.
- If the player did not water crops before sleeping, the day-two guidance explains that crops do not wither, but they also do not grow without water.
- These are contextual moments, not permanent objectives. Save `seenMoments` so each moment is shown at most once per save.

### 14.5.7 Ongoing objective rules

- Mature crops take priority and guide the player to harvest.
- If the player has sellable crops or fish, guide them to the shop sell tab.
- If planted crops still need water after day one, guide the player to water them before sleeping.
- If there are tilled plots and available seeds after day one, guide the player to plant them.
- If the player has tilled plots but no seeds, guide them to buy seeds.
- If there is no urgent farm work and the player has enough energy, guide them to fishing as an optional income activity.
- Starter tasks remain visible and useful, but the current-goal bar should avoid showing task-panel navigation when a more concrete farm action is available.

### 14.5.8 Goal selection priority

The current goal is computed by a pure selector from `GameState`; the current goal id is not stored in the save. Priority order:

1. welcome not seen
2. mature crops
3. sellable items
4. day-one tilling
5. day-one planting
6. day-one watering
7. day-one sleeping
8. day-two growth moment
9. water planted crops
10. buy seeds
11. plant available seeds
12. fishing
13. starter tasks
14. free play

Only `guidance.welcomeSeen` and `guidance.seenMoments` persist in SaveV2 (§11). All other current-goal state derives from the saveable gameplay state. One-time moment ids, such as first harvest, first sale, first no-seed prompt, first fishing suggestion, and day-two growth moments, should only be attached while that moment has not yet been seen.

### 14.5.9 v1.1.5 non-goals

v1.1.5 does **not** add new crops, new fish, an order board, mailbox, expansion, location switching, NPCs, free walking, networking, accounts, servers, or databases. Orders/mailbox belongs to v1.2, expansion belongs to v1.3, and location navigation belongs to v1.4.

---

## 15. Acceptance criteria

### 15.1 Machine-checked (must all pass)
1. `npm install && npm run build` succeeds with zero TypeScript errors; `npm run preview` serves a working game.
2. `npx vitest run` green, including at minimum these named tests:
   anti-softlock simulation (§6.7) · unwatered crop doesn't grow · watered crop grows exactly 1 · harvest → tilled & adds item · plant requires tilled+seed & decrements seed · insufficient energy blocks & leaves state unchanged · sleep resets energy/watered & day+1 · buy/sell math incl. insufficient cases · fishing early/hit/late outcomes with seeded RNG & energy spent on all paths · unlock plot pay/insufficient · each task completes once, reward granted exactly once · sound setting updates and autosaves · audio event mapping respects `settings.sound` · save round-trip deep-equals · corrupt save → fresh state + backup written.
3. `node scripts/check-layers.mjs` passes (no `phaser` import under systems/state/data).

### 15.2 Manual checklist (owner's list, binding)
- Opens in a browser to a visible farm (never a blank or dashboard-like page).
- Full loop playable: 买种子 → 翻土 → 播种 → 浇水 → 睡觉 → 成熟 → 收获 → 出售.
- Fishing reachable from the pond; produces a fish or a clear failure; inventory updates.
- Settings panel can toggle audio on/off; the value persists after refresh.
- Task progress updates through normal play; all 5 completable in one session.
- Refresh the page → progress persists. Reset save → clean start works.
- Screenshot review on **all six** §8 matrix viewports: no UI covering the grid, no text overflow, no touch target under 44 px, popovers clamped on-screen, safe areas respected, the farm unmistakably reads as a farm. Required screenshots: initial farm, open plot menu, shop, house panel, fishing panel (kept from draft).
- If any of the above fails — UI遮挡、文字溢出、按钮太小、农场不像农场 — fix and re-verify until it passes. The game is not complete until it has been opened in a browser and played through the core loop (kept from draft).

### 15.3 Farm-readability gate (5 yes/no questions, all must be yes)
1. Would a stranger seeing only the first screen say "farm game" within 2 seconds?
2. Can you tell every plot's state (empty/tilled/needs-water/watered/mature/locked) without opening any menu?
3. Is the HUD under ~20% of the viewport with the grid fully visible?
4. Do the UI panels and the scene share one palette (no "admin panel on top of a game" feeling)?
5. Is there any visible motion that makes the farm feel alive (ripples, mature bob) without being noisy?

### 15.4 Maintenance docs (v1.1 and later)
- `PROJECT_STATUS.md` is updated after every meaningful development or QA pass.
- `BACKLOG.md` reflects open and completed items.
- `ROADMAP.md` reflects the active version target.
- `CHANGELOG.md` records completed verified work only.
- `PLAYTEST_LOG.md` records manual QA sessions and links screenshots when screenshots are captured.

---

## 16. Future versions (non-binding direction)
House upgrades & storage/energy perks · sprinklers/tools · more crops & fish, fish 图鉴 from `stats.fishCaught` · NPC orders board, then neighbors/events · decorations & exterior cosmetics · capped offline progress · weather/seasons. Sequencing and the change process live in `ITERATION_PLAYBOOK.md`. None of these may replace the v1 architecture; all require a spec change here first.
