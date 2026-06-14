# Changelog

All notable verified changes are recorded here.

This file records completed work only. Planned work belongs in `ROADMAP.md` and open work belongs in `BACKLOG.md`.

## Unreleased

### v1.1.5 - New Player Guidance

Status: implemented and verified.

Added:

- Added SaveV2 guidance state with `welcomeSeen` and `seenMoments`, migrated from SaveV1 through the existing `farm_game_save_v1` key.
- Added a first-entry welcome modal that persists after closing.
- Added a current objective bar with progress and CTA navigation.
- Added pure guidance objective selection for welcome, day-one flow, day-two growth prompts, harvest, selling, seed buying, fishing, starter tasks, and free play.
- Added CTA routing for shop buy/sell, house, tasks, fishing, inventory, plot focus, HUD button highlight, and scene-object highlight support.
- Added Phaser render-only highlights for plots, house, and pond.
- Added a settings save-management area with save version, autosave status, manual save, runtime-only autosave pause/resume, and reset access.
- Added automated tests for guidance defaults, migration, objective priority, day-one/day-two guidance, harvest/sell/buy/fish prompts, responsive placement, and scene highlight wiring.

Fixed:

- Fixed modal close reentrancy so `onClose` handlers can safely open another modal without recursive close calls or lost handlers.
- Fixed day-two guidance so watering one crop after the growth prompt does not prematurely jump away while another crop still needs water.
- Fixed SaveV1 migration so returning saves with existing progress, such as day-three saves, do not show the first-entry welcome panel.
- Fixed reset-to-new-farm guidance so the welcome panel can appear after the settings reset modal closes.
- Fixed modal body sizing so short landscape viewports scroll modal content inside the panel instead of letting it overflow.

Verified:

- `npm test`
- `npm run build`
- `npm run check:layers`
- Browser playtest for fresh-save onboarding, day-one flow, day-two growth prompt, harvest/sell/fishing prompts, CTA routing, highlight rendering, save persistence, and desktop/mobile-landscape target-bar placement.
- Browser smoke for settings save management: pause/resume autosave, immediate save feedback, reset confirmation, reset welcome behavior, and phone-landscape modal sizing.

### Documentation

- Added planning/spec entries for v1.1.5 guidance roadmap.

### v1.1 - Polish & Feedback

Status: in progress.

Added in this pass:

- Add durable playtest logging.
- Add a settings audio toggle backed by `settings.sound`.
- Add lightweight WebAudio feedback for gameplay events.
- Add v1.1 audio and feedback rules to `GAME_DESIGN.md`.
- Add tests for sound settings, audio event mapping, and settings-row responsive layout.
- Capture v1.1 device-matrix screenshots under `docs/screens/v11/`.
- Compact the fishing modal for short landscape phone viewports.

Remaining focus:

- Record full core-loop playtest results.
- Continue core action feedback polish if QA finds weak moments.

## 2026-06-14 - v1 baseline stabilization

### Added

- Added `PROJECT_STATUS.md` as the current project dashboard.
- Added `BACKLOG.md` as the durable issue and feature queue.
- Added `ROADMAP.md` with v1.1, v1.2, v1.3, and v2.0 direction.
- Added regression tests for farm hit testing, scene creation, popover behavior, fishing UI, and shop transaction toasts.

### Changed

- Moved the project to `E:\e-qq-game-studio-plugin-game`.
- Updated project status documentation to use the E drive path.
- Made the fishing reaction window more forgiving for mobile touch.
- Forced Phaser canvas rendering to avoid production black-screen issues.
- Moved farm target detection to native canvas hit testing.

### Fixed

- Fixed repeated planting so the first tap is not swallowed by popover event handling.
- Fixed no-seed plot action so `去商店买种子` opens the shop.
- Fixed shop transaction feedback so buy/sell actions show coin amount changes.

### Verified

- `npm test`
- `npm run build`
- `npm run check:layers`
