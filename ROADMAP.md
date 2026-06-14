# Roadmap

- Project: Single-Player Farm Game
- Last updated: 2026-06-14 14:48 +08:00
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
| v1.2 | Content Expansion | The game supports a longer 20-30 minute session with more goals. |
| v1.3 | Farm Progression | House upgrades and farm expansion create medium-term progression. |
| v2.0 | Farm-Life Layer | Orders, collection, decorations, and light NPC-adjacent systems move the game closer to farm-life games. |

## v1.1 - Polish & Feedback

### Goal

Turn the current playable loop into a more polished, trustworthy, and satisfying release candidate.

v1.1 should not focus on adding more crops, NPCs, seasons, or major progression. It should make every existing action easier to understand and more pleasant to perform.

### Why This Comes First

The current v1 loop works, but several parts still feel like a functional prototype:

- Feedback is uneven across actions.
- Manual playtest findings are not yet preserved in a durable `PLAYTEST_LOG.md`.
- Completed fixes are not yet captured in a `CHANGELOG.md`.
- Recent interaction fixes need a fresh device-matrix QA pass.
- The game needs a stronger sense of response before content is multiplied.

Adding more systems before this pass would make future bugs harder to isolate.

### Scope

Included:

- Create `CHANGELOG.md`.
- Create `PLAYTEST_LOG.md`.
- Strengthen feedback for core actions:
  - till
  - plant
  - water
  - harvest
  - buy
  - sell
  - sleep
  - fish bite
  - fish caught
  - fish failed
  - task completed
- Add lightweight audio using WebAudio-generated sounds.
- Respect the existing `settings.sound` flag.
- Re-run desktop and mobile landscape QA.
- Capture fresh screenshots for UI-visible changes.
- Preserve or commit the current verified bug fixes after review.

Excluded:

- New crops.
- New fish.
- New task chapters.
- House upgrades.
- NPCs.
- Seasons.
- Weather.
- Decoration placement.
- Any remote save or account system.

### Backlog Items

Primary v1.1 items:

- `B-004` - Add `CHANGELOG.md`.
- `B-005` - Add `PLAYTEST_LOG.md`.
- `B-006` - Core feedback pass.
- `B-007` - Lightweight audio.
- `B-008` - Device QA pass.
- `B-012` - Preserve current verified fixes.

### Proposed Implementation Order

1. Documentation setup
   - Add `CHANGELOG.md`.
   - Add `PLAYTEST_LOG.md`.
   - Update `PROJECT_STATUS.md` with v1.1 as the active target.

2. Spec update
   - Update `GAME_DESIGN.md` before changing behavior.
   - Add or refine v1.1 feedback rules in the UI, visual, audio, and acceptance sections.
   - Confirm no save migration is needed. `settings.sound` already exists in the save shape.

3. Core feedback pass
   - Audit existing action events.
   - Ensure each major event has either a clear visual effect, toast, sound, or panel state update.
   - Avoid duplicate or noisy toasts.
   - Keep feedback short and consistent.

4. Audio pass
   - Add a small audio module, likely under `src/ui` or `src/core`, depending on whether it reacts only to events or also stores runtime audio state.
   - Use generated WebAudio tones, not audio files.
   - Do not autoplay before first user gesture.
   - Keep audio disabled when `settings.sound` is false.

5. QA and verification
   - Run automated checks.
   - Play the full core loop.
   - Play fishing success and failure.
   - Refresh to verify persistence.
   - Reset save.
   - Capture device-matrix screenshots.
   - Record findings in `PLAYTEST_LOG.md`.
   - Close or create backlog items from the findings.

### v1.1 Acceptance Criteria

Machine checks:

- `npm test` passes.
- `npm run build` passes.
- `npm run check:layers` passes.

Manual loop:

- Buy seed -> till -> plant -> water -> sleep -> mature -> harvest -> sell.
- No-seed plot action opens the shop.
- Buy and sell show clear amount feedback.
- Fishing has clear early, success, and late/fail feedback.
- Task completion is noticeable but not disruptive.
- Refresh preserves progress.
- Reset save starts a clean game.

Responsive QA:

- Desktop 1366x768.
- Desktop 1920x1080.
- iPhone 14 Pro landscape-class viewport, around 852x393.
- Huawei Mate60 landscape-class viewport, around 906x420.
- Portrait fallback 390x844 and 430x932.

Visual checks:

- HUD does not cover the farm grid.
- Popovers are clamped inside the viewport.
- Touch targets remain at least 44 CSS px.
- Text does not overflow buttons or panels.
- The first screen still reads clearly as a farm.

Documentation checks:

- `PROJECT_STATUS.md` updated.
- `BACKLOG.md` updated.
- `CHANGELOG.md` updated.
- `PLAYTEST_LOG.md` updated.
- `ROADMAP.md` updated if v1.1 scope changes.

### v1.1 Non-Goals

Do not use v1.1 to solve long-term content depth. That belongs to v1.2.

Do not add house upgrades in v1.1. That belongs to v1.3.

Do not add NPCs, seasons, or decoration placement in v1.1. Those belong to v2.0 or later.

## v1.2 - Content Expansion

### Goal

Extend the playable session from a short tutorial loop into a richer 20-30 minute session.

### Candidate Scope

- Add two crops between existing tiers.
- Add two fish.
- Add a second task chapter unlocked after the five starter tasks.
- Improve inventory and shop readability for larger item lists.
- Add a simple progress panel or goal summary if task count grows.

### Design Notes

v1.2 should still avoid major save-shape changes if possible. New crops and fish can usually live in static config. New task progress may use existing task state if the current task engine supports it cleanly.

If tasks become staged chapters instead of all-visible tasks, update `GAME_DESIGN.md` first and add tests.

### Risks

- More content can dilute the economy if crop profit/day is not rebalanced.
- More tasks can make the HUD badge and task panel feel crowded.
- Shop and inventory UI must stay readable on mobile landscape.

### Acceptance Direction

- 20-30 minutes of meaningful goals without needing NPCs.
- Crop profit/day remains intentional.
- Fishing remains a side activity, not the dominant money source.
- Existing saves still load.

## v1.3 - Farm Progression

### Goal

Add medium-term progression through house upgrades and farm expansion.

### Candidate Scope

- House Lv.2 upgrade.
- House Lv.3 upgrade.
- Upgrade costs.
- Upgrade benefits, such as:
  - higher energy max
  - storage-related perk
  - partial automation candidate, such as limited sprinkler support
- Stronger house panel.
- Possible visual change to the house exterior.

### Save Impact

Likely requires save migration if `houseLevel` changes from fixed `1` to `1 | 2 | 3`, or if upgrade unlocks/perks require new fields.

Follow `ITERATION_PLAYBOOK.md` save migration rules.

### Risks

- House upgrades can become a large system quickly.
- Automation can trivialize watering if introduced too early.
- Visual house changes must still fit the in-code asset pipeline.

### Acceptance Direction

- Player has a clear medium-term coin goal.
- Upgrade benefits are useful but do not erase the core farming loop.
- Save migration is tested with an old save blob.
- The house feels more important without becoming a separate interior-decoration game.

## v2.0 - Farm-Life Layer

### Goal

Move from a farm-grid game toward a light farm-life game while keeping the point-and-click foundation.

### Candidate Scope

- Order board or mailbox requests.
- Light NPC-adjacent flavor without full dialogue trees.
- Fish collection or item collection book using existing stats.
- Decoration or exterior cosmetic system.
- Seasonal or weather concepts only after simpler long-term systems are stable.

### Recommended First v2.0 Feature

Start with an order board or mailbox system.

Reason:

- It creates daily purpose.
- It uses existing crops and fish.
- It does not require character movement.
- It is easier to test than NPC dialogue.
- It moves the game toward farm-life structure without replacing the current architecture.

### Risks

- Full NPCs, seasons, festivals, and decoration placement are each large systems.
- Combining them in one iteration would make the project difficult for AI collaborators to maintain.
- Save shape will likely need migrations.

### Acceptance Direction

- The farm has recurring goals beyond planting and selling.
- The player can understand what to do each day.
- New systems are data-driven.
- Existing farming, fishing, shop, tasks, and save loops remain intact.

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

Current target version: v1.1 - Polish & Feedback.

Do not add new crops, NPCs, seasons, house upgrades, or decoration placement in v1.1.

Your job:
1. Preserve the current verified fixes.
2. Update GAME_DESIGN.md before behavior changes.
3. Implement v1.1 backlog items in small steps.
4. Keep Phaser as farm rendering and DOM/CSS as UI.
5. Keep gameplay rules outside Phaser scenes.
6. Keep user-facing Chinese strings in src/data/strings.ts.
7. Run npm test, npm run build, and npm run check:layers.
8. Record manual playtest results in PLAYTEST_LOG.md.
9. Update PROJECT_STATUS.md, BACKLOG.md, and CHANGELOG.md before handoff.
```
