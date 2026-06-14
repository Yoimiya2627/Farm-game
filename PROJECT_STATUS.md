# Project Status

- Project: Single-Player Farm Game
- Working directory: `E:\e-qq-game-studio-plugin-game\.worktrees\implement-farm-game`
- Branch/worktree: `implement-farm-game`
- Last updated: 2026-06-14 15:52 +08:00
- Status owner: Codex-maintained project dashboard

## Current Position

The project has a playable version-one vertical slice of a single-player browser farm game.

It is closer to a polished QQ Farm-style grid game with light farm-life elements than to a full Story of Seasons / Harvest Moon-style life sim. The current strength is the deterministic local farming loop. The next design challenge is adding longer-term goals, stronger feedback, and more life-sim progression without breaking the existing architecture.

## Current Stack

- Vite
- TypeScript
- Phaser 2D
- DOM/CSS overlay UI
- Vitest
- Local browser storage through `localStorage`

Runtime dependency:

- `phaser@^3.90.0`

No networking, accounts, remote database, multiplayer, or server persistence are used.

## Source Of Truth Files

- `GAME_DESIGN.md` - binding game design specification.
- `IMPLEMENTATION_PLAN.md` - original v1 milestone implementation plan.
- `ITERATION_PLAYBOOK.md` - required process for future iterations.
- `ROADMAP.md` - version roadmap from v1.1 through v2.0.
- `CHANGELOG.md` - verified completed work and release notes.
- `PLAYTEST_LOG.md` - durable manual QA session log.
- `README.md` - run commands, save notes, and architecture summary.
- `docs/screens/` - screenshot evidence from visual QA passes.
- `tests/` - automated coverage for state, systems, persistence, UI models, and recent bug regressions.

## Implemented Gameplay

- Farm scene with house, pond, crop grid, paths, fences, grass, and decorative farm objects.
- Point-and-click / touch-first plot interaction.
- Plot states: locked, empty, tilled, planted, mature.
- Plot actions: till, plant, water, harvest, unlock.
- Four crops:
  - radish
  - wheat
  - tomato
  - pumpkin
- Day system with sleep-to-next-day flow.
- House panel with sleep action and future upgrade slots.
- Shop panel for buying seeds and selling crops or fish.
- Inventory panel for seeds, crops, and fish.
- Fishing panel with cast, wait, bite, reel, success, and failure states.
- Five starter tasks.
- Local save/load.
- Reset-save flow.
- Landscape-first responsive layout with portrait fallback behavior.

## Recent Fixes In Current Worktree

These fixes were committed and pushed in `e5a4144`:

- Production black-screen mitigation by forcing Phaser canvas rendering.
- Farm plot pointer hit testing moved to native canvas coordinate checks.
- Popover event handling adjusted so the first tap is not swallowed during repeated planting.
- Fishing reaction window made more forgiving for touch devices.
- No-seed tilled plot action now opens the shop through `去商店买种子`.
- Shop buy/sell transactions now show amount feedback:
  - `购买成功 -¥{total}`
  - `出售成功 +¥{total}`
- Regression tests added around hit testing, scene creation, popover behavior, fishing UI, and economy toasts.

Current v1.1 work in progress:

- `CHANGELOG.md` and `PLAYTEST_LOG.md` added.
- `GAME_DESIGN.md` updated to make v1.1 audio and feedback part of the source-of-truth spec.
- `SET_SOUND` action added for the existing `settings.sound` save field.
- Settings panel now exposes an audio toggle.
- `src/ui/audio.ts` added for lightweight WebAudio event feedback.
- Browser smoke verified the settings audio toggle persists to `localStorage`.
- Device-matrix screenshots captured under `docs/screens/v11/`.
- Short-landscape fishing modal clipping was found and fixed.

## Current Git Working Tree

As of 2026-06-14 15:52 +08:00, the worktree has uncommitted v1.1 changes.

Modified files:

- `BACKLOG.md`
- `CHANGELOG.md`
- `GAME_DESIGN.md`
- `PLAYTEST_LOG.md`
- `PROJECT_STATUS.md`
- `docs/screens/v11/`
- `src/core/dispatch.ts`
- `src/data/strings.ts`
- `src/main.ts`
- `src/systems/rootReducer.ts`
- `src/ui/modals/settings.ts`
- `src/ui/styles/global.css`
- `tests/persistence.test.ts`
- `tests/responsive.test.ts`
- `tests/systems.test.ts`

Untracked files:

- `src/systems/settings.ts`
- `src/ui/audio.ts`
- `tests/audio.test.ts`

Do not revert these changes unless the project owner explicitly asks for it.

## Latest Verification

Verified after moving the project to `E:\e-qq-game-studio-plugin-game` on 2026-06-14 14:52 +08:00:

- `npm test` passed.
  - Test files: 14 passed.
  - Tests: 56 passed.
- `npm run build` passed.
  - Vite emitted a large chunk warning for the Phaser bundle. This is non-fatal and currently accepted.
- `npm run check:layers` passed.

Latest v1.1 partial verification on 2026-06-14 15:05 +08:00:

- `npm test` passed.
  - Test files: 15 passed.
  - Tests: 60 passed.
- `npm run build` passed after removing an unused audio constant.
- `npm run check:layers` passed.
- Browser smoke at `http://127.0.0.1:4175/` verified the settings audio toggle and save persistence.

Latest v1.1 visual QA on 2026-06-14 15:50 +08:00:

- Captured screenshots for 6 target viewports under `docs/screens/v11/`.
- Browser automation observed no console errors.
- Found and fixed fishing modal clipping on Mate60-class short landscape viewport.
- Re-captured the Mate60 fishing screenshot and verified the primary button is fully visible.

Latest v1.1 full machine verification on 2026-06-14 15:52 +08:00:

- `npm test` passed.
  - Test files: 15 passed.
  - Tests: 61 passed.
- `npm run build` passed.
  - Vite emitted a large chunk warning for the Phaser bundle. This is non-fatal and currently accepted.
- `npm run check:layers` passed.
- `docs/screens/v11/` contains 36 PNG screenshots.

## Known Gaps

- The v1.1 changes are not committed yet.
- Actual audible speaker output still needs a physical or interactive browser check; headless automation verified wiring and settings persistence only.
- The project has not yet been elevated into a full farm-life simulation with NPCs, orders, decorations, seasons, festivals, character progression, or deeper house upgrades.
- Current v1 content is enough for a short loop, not a long-session retention loop.

## Recommended Immediate Next Step

Continue v1.1 polish and feedback:

1. Commit and push the v1.1 foundation.
2. Continue broader v1.1 feedback polish or perform a physical audio-listening check.

Do not start v1.2 content expansion until v1.1 polish, QA, and release hygiene are complete.

## Suggested Next Gameplay Direction

Recommended active gameplay iteration: v1.1 polish and feedback pass.

Primary goal:

- Make the current vertical slice feel clearer, juicier, and more game-like before adding large new systems.

Candidate themes:

- Better action feedback for planting, watering, harvesting, selling, and fishing.
- Lightweight sound effects.
- Stronger first-session guidance.
- More reliable mobile landscape UX.
- Additional playtest pass on desktop, iPhone 14 Pro landscape, Huawei Mate60-class landscape, and portrait fallback.

After v1.1 is stable, the project can move into v1.2 content expansion.
