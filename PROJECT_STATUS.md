# Project Status

- Project: Single-Player Farm Game
- Working directory: `E:\e-qq-game-studio-plugin-game\.worktrees\implement-farm-game`
- Branch/worktree: `implement-farm-game`
- Last updated: 2026-06-19 00:05 +08:00
- Status owner: Codex-maintained project dashboard

## Current Position

The project has a playable version-one vertical slice of a single-player browser farm game with v1.1.5 new-player guidance implemented.

It is closer to a polished QQ Farm-style grid game with light farm-life elements than to a full Story of Seasons / Harvest Moon-style life sim. The current strength is the deterministic local farming loop. The next design challenge is adding longer-term goals, stronger feedback, and more life-sim progression without breaking the existing architecture.

Current target sequence: review v1.1.5 guidance in the browser, finish any remaining v1.1 physical audio check if needed, then start v1.2 first-week demo content after user confirmation.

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
- First-entry welcome panel persisted through `guidance.welcomeSeen`.
- Current objective bar with one active goal, progress text, and CTA navigation.
- CTA routing to shop buy/sell, house, tasks, fishing, inventory, plot focus, HUD button highlight, and scene-object highlight support.
- Phaser render-only guidance highlights for plots, house, and pond.
- SaveV2 guidance migration through the existing `farm_game_save_v1` storage key.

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

These v1.1 foundation changes were committed and pushed in `1fc6769`:

- `CHANGELOG.md` and `PLAYTEST_LOG.md` added.
- `GAME_DESIGN.md` updated to make v1.1 audio and feedback part of the source-of-truth spec.
- `SET_SOUND` action added for the existing `settings.sound` save field.
- Settings panel now exposes an audio toggle.
- `src/ui/audio.ts` added for lightweight WebAudio event feedback.
- Browser smoke verified the settings audio toggle persists to `localStorage`.
- Device-matrix screenshots captured under `docs/screens/v11/`.
- Short-landscape fishing modal clipping was found and fixed.

Current v1.1.5 implementation pass:

- Added SaveV2 guidance state and pure v1-to-v2 migration.
- Added `src/data/guidance.ts` and `src/systems/guidance.ts`.
- Added welcome modal, current objective bar, CTA navigation, and responsive guidance styling.
- Added render-only Phaser guidance highlights for plots, house, and pond.
- Added tests for migration, guidance defaults, objective priority, day-one flow, day-two growth prompts, harvest/sell/buy/fish guidance, CSS placement, and scene highlight wiring.
- Browser playtest verified the fresh-save day-one flow, day-two growth prompt, mature harvest prompt, sell prompt, fishing prompt, CTA panel routing, scene highlights, save persistence, and desktop/mobile-landscape objective bar placement.
- Follow-up regression fixed modal close reentrancy and day-two watering guidance continuation.
- Follow-up migration regression changed existing-progress SaveV1 saves so they do not show first-entry welcome onboarding after migration.
- Added a settings save-management area with save version, autosave status, immediate save, runtime-only autosave pause/resume, and reset access.
- Follow-up settings regression fixed reset-to-new-farm welcome behavior and modal body scrolling in short landscape viewports.

## Current Git Working Tree

As of 2026-06-19 00:05 +08:00, this branch contains the v1.1.5 guidance implementation, follow-up guidance/migration/settings fixes, save-management UI, final guidance priority/input fixes, documentation updates, and v1.1.5 screenshot evidence.

The branch should be committed and pushed after this final regression pass.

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

Latest v1.1 full machine verification on 2026-06-14 15:57 +08:00:

- `npm test` passed.
  - Test files: 15 passed.
  - Tests: 61 passed.
- `npm run build` passed.
  - Vite emitted a large chunk warning for the Phaser bundle. This is non-fatal and currently accepted.
- `npm run check:layers` passed.
- `docs/screens/v11/` contains 36 PNG screenshots.

Latest v1.1.5 guidance verification on 2026-06-14 17:13 +08:00:

- `npm test` passed.
  - Test files: 16 passed.
  - Tests: 76 passed.
- `npm run build` passed.
  - Vite emitted a large chunk warning for the Phaser bundle. This is non-fatal and currently accepted.
- `npm run check:layers` passed.
- Browser playtest at `http://127.0.0.1:5174/` passed:
  - fresh save: welcome -> till two plots -> plant radish -> water -> sleep;
  - day two growth prompt displayed and continued into watering;
  - mature crops prompted harvest;
  - harvested crops prompted shop selling;
  - after selling and clearing urgent farm work, fishing prompt opened fishing;
  - CTA opened shop buy, shop sell, house, tasks, fishing, and inventory;
  - plot, house, and pond highlights changed canvas pixels as expected;
  - objective bar stayed above the farm grid on 1366x768 and 852x393 landscape;
  - welcome did not reappear after reload once `welcomeSeen` was saved.

Latest v1.1.5 click regression verification on 2026-06-14 18:55 +08:00:

- Dev browser regression at `http://127.0.0.1:5174/` matched the reported Day3 welcome screenshot state and verified coordinate-clicking `开始经营农场` closes the modal and persists `welcomeSeen:true`.
- Production preview regression at `http://127.0.0.1:4178/` verified fresh-save welcome click, objective bar display, and save persistence.
- Day2 regression verified the growth/watering objective remains active after watering the first crop while another crop still needs water.
- HUD panel smoke opened and closed tasks, inventory, shop, and settings with no console errors.

Latest v1.1.5 migration welcome-policy verification on 2026-06-14 20:08 +08:00:

- Dev browser regression at `http://127.0.0.1:5174/` loaded a synthetic SaveV1 day-three save and verified no first-entry welcome modal appears after migration.
- The same pass loaded a completely untouched SaveV1 day-one starter save and verified the welcome modal still appears.
- Browser console/page error log was empty.

Latest v1.1.5 save-management verification on 2026-06-14 20:43 +08:00:

- `npm test` passed.
  - Test files: 17 passed.
  - Tests: 83 passed.
- `npm run build` passed.
  - Vite emitted the existing large chunk warning for the Phaser bundle. This is non-fatal and currently accepted.
- `npm run check:layers` passed.
- Browser smoke at `http://127.0.0.1:5174/` verified the settings save-management section, immediate save feedback, autosave pause/resume, runtime-only pause reset after reload, reset confirmation, reset welcome behavior, and phone-landscape modal sizing.

Latest v1.1.5 pre-push machine verification on 2026-06-18 23:05 +08:00:

- `npm test` passed.
  - Test files: 17 passed.
  - Tests: 83 passed.
- `npm run build` passed.
  - Vite emitted the existing large chunk warning for the Phaser bundle. This is non-fatal and currently accepted.
- `npm run check:layers` passed.
- Dev server smoke at `http://127.0.0.1:5173/` returned HTTP 200.

Latest v1.1.5 final regression verification on 2026-06-19 00:13 +08:00:

- `npm test` passed.
  - Test files: 18 passed.
  - Tests: 91 passed.
- `npm run build` passed.
  - Vite emitted the existing large chunk warning for the Phaser bundle. This is non-fatal and currently accepted.
- `npm run check:layers` passed.
- Standard Playwright browser regression at `http://127.0.0.1:5173/` passed:
  - fresh welcome and Day1 objective displayed;
  - settings save-management showed `存档版本 v2` and `自动存档：开` with no placeholder leakage;
  - real canvas clicks completed till -> plant -> water -> sleep -> Day2 growth -> water -> sleep -> harvest -> sell;
  - Day2 growth guidance moment persisted when shown;
  - sell feedback displayed `出售成功 +¥44`;
  - already-seen one-time guidance moments no longer dispatch repeated moment acknowledgements;
  - settings reset returned to the welcome panel;
  - synthetic Day3 tilled plot with seeds selected planting guidance;
  - synthetic Day3 unwatered crop selected watering guidance;
  - synthetic SaveV1 progress save migrated in runtime to SaveV2 with `welcomeSeen:true` and no welcome modal;
  - iPhone 14 Pro landscape-class viewport kept the CTA at 100x44 CSS px.
- Screenshot evidence is stored under `docs/screens/v115/`.

## Known Gaps

- Actual audible speaker output still needs a physical or interactive browser check; headless automation verified wiring and settings persistence only.
- The project has not yet been elevated into a full farm-life simulation with NPCs, orders, decorations, seasons, festivals, character progression, or deeper house upgrades.
- Current v1 content is enough for a short loop, not a long-session retention loop.

Largest current experience gaps:

- No first-week goal chain beyond starter guidance and starter tasks.
- No second chapter of tasks, daily suggestions, or simple order board/mailbox.
- No farm expansion feeling beyond the existing locked plots.
- No location navigation to town, lake, forest, or order board views.

## Recommended Immediate Next Step

1. Commit and push the final v1.1.5 regression fixes and screenshot evidence.
2. Let the user review v1.1.5 guidance in the browser.
3. If accepted, start v1.2 first-week playable demo planning and implementation.
4. Keep the physical/interactive audio-listening check as a small v1.1 polish follow-up if needed.

Do not start v1.2 content until the user confirms the v1.1.5 guidance behavior.

## Suggested Next Gameplay Direction

Recommended active gameplay iteration after v1.1.5 review: v1.2 first-week demo.

Primary goal:

- Make the current vertical slice sustain 5-7 in-game days and 20-30 minutes of directed play without feeling empty.

Candidate themes:

- Second chapter tasks.
- Daily suggestions.
- Simple order board/mailbox.
- A few new crops and fish.
- Tighter Day1-Day7 rhythm.

After v1.2 is stable, the project can move into v1.3 farm expansion and medium-term growth.
