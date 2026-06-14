# Changelog

All notable verified changes are recorded here.

This file records completed work only. Planned work belongs in `ROADMAP.md` and open work belongs in `BACKLOG.md`.

## Unreleased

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
