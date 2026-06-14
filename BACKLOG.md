# Backlog

- Project: Single-Player Farm Game
- Last updated: 2026-06-14 17:13 +08:00
- Process reference: `ITERATION_PLAYBOOK.md`

## How To Use This File

Each item should be small enough for one focused implementation pass.

Severity:

- P0 - broken loop, data loss, blank screen, or cannot play.
- P1 - clearly hurts playability, understanding, mobile UX, or farm readability.
- P2 - polish, balance, content depth, or maintainability.
- P3 - future idea or optional experiment.

Status:

- open
- speced
- in-progress
- done
- wontfix

Every item should cite the spec section that owns the behavior. If no section exists, the first task is to update `GAME_DESIGN.md`.

## Open Items

### B-006 - P1 - v1.1 polish

What: Improve feedback for core economic actions.

Where: `GAME_DESIGN.md` sections 7.5, 9, 13; `src/ui/toasts.ts`; `src/ui/effects.ts`; shop UI.

Evidence: Buy/sell amount toasts have been added, but the broader feedback layer is still minimal.

Proposed fix: Define a small v1.1 feedback pass: planting, watering, harvesting, selling, task completion, and fishing should each have clear visual, toast, or audio feedback. Add tests for deterministic UI message helpers where practical.

Status: in-progress

### B-007 - P2 - v1.1 audio

What: Add lightweight sound effects.

Where: `GAME_DESIGN.md` section 14; `src/ui/audio.ts`; settings panel.

Evidence: Audio was previously listed as stretch direction and `settings.sound` had no visible control.

Proposed fix: Implement small WebAudio-generated blips for plant, water, harvest, sell, fish bite, catch, fail, and sleep. Respect first user gesture and `settings.sound`.

Status: in-progress

### B-014 - P1 - first-week demo

What: Build a 5-7 day first-week demo arc that can support 20-30 minutes of directed play.

Where: `ROADMAP.md` v1.2; future `GAME_DESIGN.md` v1.2 sections for tasks, daily suggestions, orders/mailbox, crops, fish, strings, and save impacts.

Evidence: v1 currently supports a short complete loop but not a longer demo with enough daily goals.

Proposed fix: Add a second task chapter, daily suggestions, a simple order board/mailbox, a few new crops and fish, and a Day1-Day7 rhythm after v1.1.5 guidance lands.

Status: open

### B-015 - P2 - farm expansion

What: Add farm expansion and growth systems for medium-term progression.

Where: `ROADMAP.md` v1.3; future `GAME_DESIGN.md` sections for expanded land, house upgrades, orchard/building areas, and save migration.

Evidence: The current farm has a fixed starter grid and no medium-term ownership goal beyond locked plots.

Proposed fix: Design and implement more plots, a small荒地区/wild area, orchard area, building zone, house upgrades, and medium-term coin goals. Any save-shape change must include migration.

Status: open

### B-016 - P2 - location navigation

What: Add lightweight location navigation without free walking.

Where: `ROADMAP.md` v1.4; future `GAME_DESIGN.md` sections for town, lake, forest, order board, navigation UI, and panel routing.

Evidence: The farm currently feels self-contained and lacks a sense of nearby places.

Proposed fix: Add clickable locations such as town, lake, forest, and order board that switch to simple place views or open function panels. Do not add free walking, pathfinding, or complex NPC schedules.

Status: open

### B-009 - P2 - long-session content

What: Add more mid-game content after v1.1 polish is stable.

Where: `ROADMAP.md`; `GAME_DESIGN.md` sections 6, 7, 9, 11.

Evidence: Current v1 supports a short complete loop but does not yet support a 20-30 minute goal chain.

Proposed fix: For v1.2, consider additional crops, fish, second-stage tasks, and shop/inventory presentation improvements. Spec first before coding.

Status: open

### B-010 - P2 - farm-life progression

What: Design house upgrades and farm expansion as the first deeper life-sim progression layer.

Where: `ROADMAP.md`; `GAME_DESIGN.md` sections 6.8, 6.12, 11.

Evidence: House level is saved and the house panel has locked future upgrade slots, but upgrades are not implemented.

Proposed fix: For v1.3, define Lv.2 and Lv.3 upgrades, costs, benefits, save migration, UI copy, and tests.

Status: open

### B-011 - P2 - life-sim direction

What: Explore an order board or mailbox system before full NPC dialogue.

Where: `ROADMAP.md`; `GAME_DESIGN.md` future systems section.

Evidence: The project aims to move closer to farm-life games, but full NPC systems would be too large for the next step.

Proposed fix: Use a lightweight order board as a bridge system: deliver crops/fish for bonuses, unlock small goals, and create stronger daily purpose without adding character movement.

Status: open

## Done Items

### B-019 - P1 - settings save management

What: Add a settings save-management area so players can see save status, save manually, pause autosave for the current session, and still reset the game from one clear place.

Where: `src/ui/modals/settings.ts`; `src/core/autosave.ts`; `src/data/strings.ts`; `src/ui/styles/global.css`; `tests/persistence.test.ts`; `tests/responsive.test.ts`.

Evidence: Players asked for a reset-game switch and a save switch after seeing guidance/save behavior on a returning save. The existing settings panel only exposed sound and reset, so save behavior was not discoverable.

Resolution: Implemented `存档管理` with save version, autosave status, `立即存档`, runtime-only `暂停自动存档`/`恢复自动存档`, and reset access. Verified with unit tests and browser smoke, including reset welcome behavior and phone-landscape modal sizing.

Status: done

### B-013 - P1 - v1.1.5 guidance

What: Add new-player guidance and current-goal navigation so players always know the next useful action.

Where: `GAME_DESIGN.md` section 14.5; `src/systems/guidance.ts`; `src/data/guidance.ts`; `src/data/strings.ts`; `src/state/save.ts`; DOM guidance UI; Phaser scene highlight rendering.

Evidence: The core loop worked, but the experience did not feel like a complete demo. After day two, players could lose direction because there was no welcome, current objective, CTA, or contextual guidance.

Resolution: Implemented the v1.1.5 hybrid guidance spec: welcome panel, current-goal bar, CTA navigation, scene/HUD highlights, day-one flow, day-two growth moments, SaveV2 guidance migration, and pure goal selection priority. Verified with automated tests, build, layer check, and browser playtest.

Status: done

### B-004 - P1 - release hygiene

What: Add a changelog for verified completed work.

Where: `CHANGELOG.md`

Evidence: The project had completed and verified fixes, but no player-facing or owner-facing changelog file.

Resolution: Added `CHANGELOG.md` with an Unreleased v1.1 section and a v1 baseline stabilization record.

Status: done

### B-005 - P1 - playtest process

What: Add a playtest log for manual QA sessions.

Where: `PLAYTEST_LOG.md`

Evidence: Playtest findings had been discussed in chat, but not yet preserved in a durable file.

Resolution: Added `PLAYTEST_LOG.md` with a reusable session template and an initial command-line verification entry.

Status: done

### B-001 - P1 - project maintenance

What: Create and maintain a current project dashboard so future AI collaborators can quickly understand the real project state.

Where: `PROJECT_STATUS.md`

Evidence: Before this backlog pass, the repository had `GAME_DESIGN.md`, `IMPLEMENTATION_PLAN.md`, `ITERATION_PLAYBOOK.md`, and `README.md`, but no dynamic status file.

Resolution: Added `PROJECT_STATUS.md` with current project position, implemented gameplay, verification status, current working tree, known gaps, and recommended next step.

Status: done

### B-002 - P1 - project maintenance

What: Create a structured backlog for bugs, polish, and feature candidates.

Where: `BACKLOG.md`

Evidence: Before this backlog pass, the repository had no `BACKLOG.md`.

Resolution: Added this file using the process and severity model from `ITERATION_PLAYBOOK.md`.

Status: done

### B-003 - P1 - project maintenance

What: Create a version roadmap after the project status and backlog are reviewed.

Where: `ROADMAP.md`

Evidence: The project had an iteration playbook but no dedicated roadmap document.

Resolution: Added `ROADMAP.md` covering v1.1, v1.2, v1.3, and v2.0. v1.1 is defined as a polish and feedback pass with explicit scope, non-goals, implementation order, and acceptance criteria.

Status: done

### B-017 - P1 - shop navigation

What: No-seed plot action should open the shop.

Where: `src/ui/popover.ts`, `src/main.ts`

Evidence: Verified through tests and production-preview QA before this backlog was created.

Resolution: The no-seed tilled plot action now calls the shop opener.

Status: done

### B-018 - P1 - shop feedback

What: Buying and selling should show transaction amount feedback.

Where: `src/ui/toasts.ts`, `src/data/strings.ts`

Evidence: Verified through tests and production-preview QA before this backlog was created.

Resolution: Buy and sell events now show `购买成功 -¥{total}` and `出售成功 +¥{total}` toasts.

Status: done

### B-012 - P2 - release hygiene

What: Commit or otherwise preserve the recent verified fixes.

Where: git working tree and remote branch

Evidence: The worktree previously had modified and untracked files for recent gameplay and QA fixes.

Resolution: Committed `e5a4144 Stabilize farm interactions and add roadmap docs` and pushed branch `implement-farm-game` to `origin/implement-farm-game`.

Status: done

### B-008 - P1 - mobile QA

What: Run and record a fresh device-matrix screenshot pass after the recent interaction fixes.

Where: `docs/screens/v11/`; `PLAYTEST_LOG.md`

Evidence: Existing screenshots covered previous milestones. Recent interaction, settings, and popover changes needed fresh visual QA.

Resolution: Captured initial farm, settings, plot menu, shop, house panel, and fishing panel on desktop 1366x768, desktop 1920x1080, iPhone 14 Pro landscape 852x393, Huawei Mate60-class landscape 906x420, and portrait fallback sizes. Fixed a short-landscape fishing modal clipping issue and re-captured the Mate60 fishing screenshot.

Status: done
