# Playtest Log

Use this file for manual QA and feel notes. Automated test results belong in `PROJECT_STATUS.md`; version summaries belong in `CHANGELOG.md`.

## Template

### YYYY-MM-DD HH:mm - Version / branch

- Tester:
- Build target:
- Viewport/device:
- Save state:
- Scenario:
- Result:
- Bugs found:
- UX notes:
- Screenshots:
- Follow-up backlog items:

## 2026-06-14 14:52 - v1 baseline after E drive move

- Tester: Codex
- Build target: local worktree, production build check
- Viewport/device: command-line verification only
- Save state: not applicable
- Scenario: Verify the project still works after moving from C drive to E drive.
- Result: Machine checks passed.
- Bugs found: none from command-line checks.
- UX notes: Manual browser QA was not rerun in this entry.
- Screenshots: none.
- Follow-up backlog items:
  - `B-008` - Run a fresh device-matrix screenshot pass after recent interaction fixes.

## 2026-06-14 15:05 - v1.1 audio settings smoke

- Tester: Codex
- Build target: `npm run build` output served by `vite preview`
- Viewport/device: desktop browser automation, 1366x768
- Save state: localStorage save created by the app during the test
- Scenario: Open the game, open settings, toggle the new audio setting.
- Result: Settings modal opened, audio toggle displayed `开`, clicking it changed the button to `关`, `aria-pressed` changed from `true` to `false`, and `localStorage.settings.sound` persisted as `false`.
- Bugs found: none in this smoke pass.
- UX notes: The settings row stayed readable and touch-sized at desktop viewport. Actual speaker output was not evaluated in headless automation.
- Screenshots: emitted in Codex browser QA output, not archived under `docs/screens/` yet.
- Follow-up backlog items:
  - `B-008` - Run full device-matrix screenshot pass.
  - `B-006` - Continue broader feedback polish beyond the audio foundation.

## 2026-06-14 15:50 - v1.1 device matrix screenshot pass

- Tester: Codex
- Build target: `npm run build` output served by `vite preview` at `http://127.0.0.1:4176/`
- Viewport/device:
  - desktop 1366x768
  - desktop 1920x1080
  - iPhone 14 Pro landscape class 852x393
  - Huawei Mate60 landscape class 906x420
  - portrait fallback 390x844
  - portrait fallback 430x932
- Save state: fresh localStorage save per viewport
- Scenario: Capture initial farm, settings, plot menu, shop, house, and fishing panel for each viewport.
- Result: Screenshots captured under `docs/screens/v11/`. No browser console errors were observed.
- Bugs found:
  - Fishing modal was too tall on 906x420 landscape; the primary fishing button was partially clipped at the bottom edge.
- Fix:
  - Added a short-landscape CSS rule to compact fishing modal spacing and pond height while preserving a 48px primary action.
  - Added a responsive regression test for the short-landscape fishing layout rule.
  - Re-captured `docs/screens/v11/mate60-landscape-906x420-fishing.png`; the primary button is now fully visible.
- UX notes:
  - Portrait fallback appears on both portrait targets and remains understandable.
  - iPhone/Mate landscape settings and plot popovers keep the farm visible behind the modal/popover.
  - Headless automation cannot confirm actual speaker output, so physical audio listening remains a follow-up for `B-007`.
- Screenshots:
  - `docs/screens/v11/`
- Follow-up backlog items:
  - `B-006` - Continue broader feedback polish.
  - `B-007` - Confirm actual audible output on a physical or interactive browser session.
