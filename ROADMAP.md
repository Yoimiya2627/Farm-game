# Roadmap

- Project: Single-Player Farm Game
- Last updated: 2026-06-19 00:03 +08:00
- Process reference: `ITERATION_PLAYBOOK.md`
- Design source of truth: `GAME_DESIGN.md`
- Current project dashboard: `PROJECT_STATUS.md`
- Work queue: `BACKLOG.md`

## Purpose

This roadmap turns the current playable v1 vertical slice into a stronger farm-life game over several controlled iterations.

The project should grow in this order:

1. Make the existing loop feel good.
2. Add enough content for longer sessions.
3. Add progression systems that make the farm feel like it belongs to the player.
4. Add life-sim layers only after the farming, economy, save, UI, and QA foundations are stable.

The roadmap is not a substitute for `GAME_DESIGN.md`. Any shipped change to rules, numbers, save shape, UI structure, strings, or visual behavior must be written into `GAME_DESIGN.md` first.

## Current Baseline

The game currently supports:

- Single-player browser play.
- Local save/load through `localStorage`.
- Phaser-rendered farm scene.
- DOM/CSS HUD, popovers, modals, and responsive UI.
- Plot loop: till, plant, water, sleep, grow, mature, harvest.
- Four crops.
- Shop buy/sell flow.
- Inventory.
- House sleep panel.
- Fishing minigame.
- Five starter tasks.
- Reset save.
- Landscape-first responsive layout.

The current project is a playable short-session vertical slice. It is not yet a full farm-life game.

## Roadmap Principles

- Keep the game single-player and offline.
- Keep point-and-click / tap-grid interaction as the primary control model.
- Keep Phaser responsible for the farm world.
- Keep DOM/CSS responsible for HUD, panels, menus, and overlays.
- Keep gameplay rules in `src/systems`.
- Keep static definitions in `src/data`.
- Keep user-facing strings in `src/data/strings.ts`.
- Keep save changes versioned and migrated.
- Do not add large systems until the current loop is verified and documented.
- Every version must end with tests, build, layer check, manual playtest, and updated maintenance docs.

## Version Overview

| Version | Theme | Main Outcome |
|---|---|---|
| v1.1 | Polish & Feedback | The current loop feels clear, responsive, and game-like. |
| v1.1.5 | 新手引导与目标导航 | The player always has one clear next objective and CTA. |
| v1.2 | 第一周可玩 demo | 5-7 game days provide 20-30 minutes of directed play without feeling empty. |
| v1.3 | 农场扩建与成长 | More land, house upgrades, and medium-term money goals create farm progression. |
| v1.4 | 地点导航 | Clickable places such as town, lake, forest, and order board expand the world without free walking. |
| v2.0 | 轻量牧场生活层 | Orders, collection, decoration, and light neighbor flavor move the game toward farm-life structure. |

## v1.1 - Polish & Feedback

### Goal

Finish the current polish and feedback pass before starting guidance or content expansion.

v1.1 focuses on making existing actions feel clear and responsive: core action feedback, WebAudio feedback, settings persistence, device-matrix QA, and release documentation. It does not add new crops, new fish, order systems, farm expansion, or location travel.

### Remaining Focus

- Verify the current v1.1 work with the full machine-check set.
- Complete any remaining physical or interactive audio confirmation.
- Preserve `CHANGELOG.md`, `PLAYTEST_LOG.md`, screenshots, and status updates for the v1.1 pass.

### Backlog Items

- `B-006` - Core feedback polish.
- `B-007` - Lightweight audio confirmation.

## v1.1.5 - 新手引导与目标导航

### Goal

Make the player always know what to do next.

This version adds a hybrid guidance layer: a short first-entry welcome panel for atmosphere, then a single QQ-Farm-style current-goal bar with CTA navigation. It should help the player through day one, explain day-two growth, and route them toward harvest, selling, buying seeds, fishing, tasks, or free play.

### Scope

- First-entry welcome panel saved through `guidance.welcomeSeen`.
- SaveV2 migration with `guidance.seenMoments`.
- Pure guidance selector in `src/systems`.
- DOM/CSS welcome panel and current-goal bar.
- CTA navigation for shop, house, tasks, fishing, inventory, HUD buttons, plots, and scene objects.
- Phaser scene highlighting only; no rule decisions in Phaser.
- Mobile landscape compact layout for the current-goal bar.

### Non-Goals

- No new crops or fish.
- No order board or mailbox.
- No farm expansion.
- No location switching.
- No NPCs, free walking, networking, accounts, servers, or databases.

### Backlog Items

- `B-013` - v1.1.5 guidance.

## v1.2 - 第一周可玩 demo

### Goal

Turn the game from a short loop into a 5-7 game day demo that can hold 20-30 minutes of play without empty stretches.

### Scope

- Second task chapter after the starter tasks.
- Daily suggestions layered on top of the v1.1.5 current-goal system.
- Simple order board or mailbox requests using crops and fish.
- A small number of new crops and new fish.
- A clearer first-week arc with enough goals to keep the player moving.

### Day1-Day7 Rhythm

| Day | Intended rhythm | Primary player feeling |
|---|---|---|
| Day 1 | Welcome, till two plots, plant radish, water, sleep. | I know how to start. |
| Day 2 | Growth explanation, water crops, optional fishing if energy remains. | Crops are progressing; fishing is useful. |
| Day 3 | First mature harvest, sell goods, buy more seeds. | The loop pays off. |
| Day 4 | Introduce simple order board/mailbox request. | There is a reason to grow specific goods. |
| Day 5 | Unlock second chapter tasks and show one new crop or fish goal. | The farm has more to do. |
| Day 6 | Mix farming, fishing, selling, and one order completion. | Choices start to matter. |
| Day 7 | Finish first-week goal chain and point toward expansion. | I completed the demo arc and have next ambitions. |

### Design Notes

The order board/mailbox should be simple and data-driven. It may show requester names or light flavor, but it should not require complex NPC dialogue or schedules. New content must keep the shop, inventory, task panel, and current-goal bar readable on mobile landscape.

### Backlog Items

- `B-014` - first-week demo.

## v1.3 - 农场扩建与成长

### Goal

Add medium-term progression so the farm feels like it can grow beyond the starter grid.

### Scope

- More usable plots.
- A small荒地区/wild area that can be cleaned or unlocked.
- Orchard area for future fruit-tree style growth.
- Building zone for later functional structures.
- House upgrades with clear costs and benefits.
- Medium-term coin goals that make saving money meaningful.

### Save Impact

Farm expansion and house upgrades are likely save-shape changes. Any change to plot layout, unlocked areas, house level, upgrade flags, building slots, or orchard state must ship with versioned migration and old-save tests.

### Backlog Items

- `B-015` - farm expansion.

## v1.4 - 地点导航

### Goal

Make the farm feel connected to nearby places without introducing free movement.

### Scope

- Locations such as town, lake, forest, and order board.
- Clicking a location either switches to a lightweight scene/place view or opens a focused function panel.
- Lake can route to fishing; town can route to shop/order functions; forest can support later gather/fish/content hooks.

### Non-Goals

- No free walking.
- No pathfinding.
- No complex NPC schedules.
- No large map exploration.

### Backlog Items

- `B-016` - location navigation.

## v2.0 - 轻量牧场生活层

### Goal

Add light farm-life texture after the farming, first-week, expansion, and location foundations are stable.

### Candidate Scope

- Order requesters with names and small avatars.
- Collection book for crops, fish, and discovered items.
- Exterior decorations or simple cosmetic placement.
- Message board, mailbox notes, or lightweight neighbor flavor.
- Better long-term goals that build on orders, locations, and expansion.

### Non-Goals

Do not jump early into large seasons, weather, festivals, full NPC schedules, relationship simulation, free walking, networking, accounts, or databases. Those would change the project into a much larger game and should wait until the lighter systems prove themselves.

## Not Currently Planned

- Multiplayer.
- Online friend visits.
- Accounts.
- Remote database.
- Real-time social mechanics.
- Gacha or monetization systems.
- Free character movement before the farm-life layer is mature.

## Suggested Prompt For Future AI Work

Use this prompt when asking another AI to continue the project:

```text
You are continuing a single-player browser farm game.

Read these files first:
1. PROJECT_STATUS.md
2. BACKLOG.md
3. ROADMAP.md
4. GAME_DESIGN.md
5. ITERATION_PLAYBOOK.md
6. README.md

Current target sequence: review and preserve v1.1.5 - 新手引导与目标导航, then plan v1.2 - 第一周可玩 demo after user confirmation.

Do not add new crops, NPCs, seasons, house upgrades, decoration placement, location switching, networking, accounts, servers, or databases until v1.2 is explicitly started and speced. v1.1.5 remains a guidance and navigation layer only.

Your job:
1. Preserve the current verified fixes.
2. Update GAME_DESIGN.md before behavior changes.
3. Do not start v1.2 content until v1.1.5 guidance has been regression-tested and accepted.
4. Keep Phaser as farm rendering and DOM/CSS as UI.
5. Keep gameplay rules outside Phaser scenes.
6. Keep user-facing Chinese strings in src/data/strings.ts.
7. Run npm test, npm run build, and npm run check:layers.
8. Record manual playtest results in PLAYTEST_LOG.md.
9. Update PROJECT_STATUS.md, BACKLOG.md, and CHANGELOG.md before handoff.
```
