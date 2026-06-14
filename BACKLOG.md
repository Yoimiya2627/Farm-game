# Backlog

- Project: Single-Player Farm Game
- Last updated: 2026-06-14 14:42 +08:00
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

### B-004 - P1 - release hygiene

What: Add a changelog for verified completed work.

Where: future `CHANGELOG.md`

Evidence: The project has completed and verified fixes, but no player-facing or owner-facing changelog file.

Proposed fix: Add `CHANGELOG.md` before the next release-style handoff. Include only completed and verified changes.

Status: open

### B-005 - P1 - playtest process

What: Add a playtest log for manual QA sessions.

Where: future `PLAYTEST_LOG.md`

Evidence: Playtest findings have been discussed in chat, but not yet preserved in a durable file.

Proposed fix: Add `PLAYTEST_LOG.md` with session date, device, build target, tested flow, bugs found, screenshots, and final verdict.

Status: open

### B-006 - P1 - v1.1 polish

What: Improve feedback for core economic actions.

Where: `GAME_DESIGN.md` sections 7.5, 9, 13; `src/ui/toasts.ts`; `src/ui/effects.ts`; shop UI.

Evidence: Buy/sell amount toasts have been added, but the broader feedback layer is still minimal.

Proposed fix: Define a small v1.1 feedback pass: planting, watering, harvesting, selling, task completion, and fishing should each have clear visual or toast feedback. Add tests for deterministic UI message helpers where practical.

Status: open

### B-007 - P2 - v1.1 audio

What: Add lightweight sound effects.

Where: `GAME_DESIGN.md` section 14; future audio module.

Evidence: Audio is currently listed as stretch direction, not implemented.

Proposed fix: Implement small WebAudio-generated blips for plant, water, harvest, sell, fish bite, catch, fail, and sleep. Respect first user gesture and `settings.sound`.

Status: open

### B-008 - P1 - mobile QA

What: Run and record a fresh device-matrix screenshot pass after the recent interaction fixes.

Where: `docs/screens/`; future `PLAYTEST_LOG.md`

Evidence: Existing screenshots cover previous milestones. Recent interaction and popover changes should be rechecked visually.

Proposed fix: Capture initial farm, plot popover, shop, house panel, and fishing panel on desktop 1366x768, desktop 1920x1080, iPhone 14 Pro landscape 852x393, Huawei Mate60-class landscape 906x420, and portrait fallback sizes.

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

### B-012 - P2 - release hygiene

What: Commit or otherwise preserve the recent verified fixes.

Where: git working tree

Evidence: Current working tree has modified and untracked files for recent gameplay and QA fixes.

Proposed fix: Review the diff, ensure no unrelated changes are included, then commit after owner approval or the chosen branch workflow is confirmed.

Status: open

## Done Items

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

### B-013 - P1 - shop navigation

What: No-seed plot action should open the shop.

Where: `src/ui/popover.ts`, `src/main.ts`

Evidence: Verified through tests and production-preview QA before this backlog was created.

Resolution: The no-seed tilled plot action now calls the shop opener.

Status: done

### B-014 - P1 - shop feedback

What: Buying and selling should show transaction amount feedback.

Where: `src/ui/toasts.ts`, `src/data/strings.ts`

Evidence: Verified through tests and production-preview QA before this backlog was created.

Resolution: Buy and sell events now show `购买成功 -¥{total}` and `出售成功 +¥{total}` toasts.

Status: done
