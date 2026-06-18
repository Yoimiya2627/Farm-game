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

## 2026-06-14 17:13 - v1.1.5 guidance browser playtest

- Tester: Codex
- Build target: Vite dev server at `http://127.0.0.1:5174/`
- Viewport/device:
  - desktop 1366x768
  - phone landscape class 852x393
- Save state: fresh localStorage save for the main run; same-context reload check for welcome persistence
- Scenario:
  - Fresh save first day: welcome -> start -> till two plots -> plant radish -> water -> objective CTA opens house -> sleep.
  - Day two: verify growth prompt, water both crops, sleep again.
  - Day three: verify mature-crop prompt, harvest both crops, verify sell prompt, sell crops in shop.
  - Clear urgent farm work by planting and watering remaining seeds, then verify fishing prompt.
  - Verify CTA panel routing for shop buy, shop sell, house, tasks, fishing, and inventory.
  - Verify plot, house, and pond highlights by canvas pixel change.
  - Verify objective bar placement on desktop and phone landscape.
  - Verify welcome does not reappear after reload once `welcomeSeen` is saved.
- Result: Passed. Browser console/page error log was empty.
- Bugs found: none in this pass.
- UX notes:
  - Fresh-save flow naturally reached `先整理两块田`, `播下萝卜种子`, `给萝卜浇水`, `回小木屋睡觉`, and the day-two growth prompt.
  - Objective bar stayed above the farm grid: desktop bottom 141 vs grid top 256; phone landscape bottom 106 vs grid top 131.
  - Highlight pixel checks changed as expected: plot diff 172, house diff 172, pond diff 31.
  - Saved data remained version 2 with `guidance.welcomeSeen: true` and no `currentObjectiveId`.
- Screenshots: none archived; this pass used DOM assertions and canvas pixel checks.
- Follow-up backlog items:
  - `B-014` - Start first-week demo content after user review.
  - `B-007` - Physical or interactive audio-listening confirmation remains optional polish follow-up.

## 2026-06-14 18:55 - v1.1.5 guidance click regression

- Tester: Codex
- Build target:
  - Vite dev server at `http://127.0.0.1:5174/`
  - Vite production preview at `http://127.0.0.1:4178/`
- Viewport/device:
  - desktop screenshot class 1920x869
  - phone landscape class 852x393
- Save state:
  - Dev pass forced Day3 with `guidance.welcomeSeen:false` to match the reported screenshot.
  - Production preview pass used a fresh localStorage save.
- Scenario:
  - Click the welcome modal button by screen coordinate, not only by DOM locator.
  - Verify the modal closes, objective bar appears, and `guidance.welcomeSeen:true` persists.
  - Re-run Day1 into Day2, water the first of two crops, and verify the Day2 watering objective stays active until the second crop is watered.
  - Open and close HUD panels for tasks, inventory, shop, and settings.
  - Check phone-landscape objective bar placement.
- Result: Passed in dev and production preview. Browser console/page error log was empty.
- Bugs found:
  - `modalManager.close()` was not reentrant-safe; an `onClose` handler that opened another modal could recurse.
  - Day2 guidance jumped away from watering after the first crop was watered, even if another crop still needed water.
- Fix:
  - `modalManager.close()` now clears the current modal and close handler before invoking `onClose`.
  - Day2 guidance continues returning the watering target while unwatered crops remain, but only attaches the one-time `momentId` before the moment is seen.
- UX notes:
  - Screenshot-class coordinate click hit `.welcome-start` and closed the modal.
  - Production preview persisted `welcomeSeen:true` and displayed `先整理两块田`.
  - Phone-landscape objective bar stayed clear of the farm grid: bottom 106 vs grid top 131.
- Screenshots: one post-welcome screenshot emitted in Codex browser QA output; not archived under `docs/screens/`.
- Follow-up backlog items:
  - none from this regression pass.

## 2026-06-14 20:08 - v1.1.5 migration welcome policy regression

- Tester: Codex
- Build target: Vite dev server at `http://127.0.0.1:5174/`
- Viewport/device: desktop 1366x768
- Save state:
  - Synthetic SaveV1 day-three returning save.
  - Synthetic SaveV1 untouched day-one starter save.
- Scenario:
  - Load a SaveV1 day-three save and verify migration creates in-memory SaveV2 guidance without opening the first-entry welcome.
  - Load a completely untouched SaveV1 day-one save and verify the welcome still appears.
- Result: Passed. Browser console/page error log was empty.
- Bugs found:
  - Existing-progress SaveV1 saves were previously migrated with `welcomeSeen:false`, causing first-entry onboarding to appear mid-save.
- Fix:
  - SaveV1 migration now marks `welcomeSeen:true` when the old save already has progress. Only a completely untouched day-one starter save keeps `welcomeSeen:false`.
- UX notes:
  - Day-three migrated save showed no welcome modal and displayed the current objective `去池塘钓鱼`.
  - Untouched day-one migrated save still showed the welcome modal.
- Screenshots: none.
- Follow-up backlog items:
  - none from this regression pass.

## 2026-06-14 20:43 - v1.1.5 settings save-management smoke

- Tester: Codex
- Build target: Vite dev server at `http://127.0.0.1:5174/`
- Viewport/device:
  - desktop/default browser viewport
  - phone landscape class 852x393
- Save state:
  - Fresh local save after clearing browser storage through the test page.
  - Reset-to-new-farm flow from the settings modal.
- Scenario:
  - Close the fresh-save welcome panel and open settings.
  - Verify the `存档管理` section shows `存档版本 v2`, `自动存档：开`, `立即存档`, `暂停自动存档`, and `重置存档`.
  - Toggle `暂停自动存档`, confirm status changes to `自动存档：已暂停`, then click `立即存档` and verify the `已保存` feedback.
  - Toggle `恢复自动存档` and confirm status returns to `自动存档：开`.
  - Use the reset two-step confirmation from the save-management section.
  - Reload after pausing autosave and verify the setting returns to `自动存档：开` because the pause is runtime-only.
  - Check the settings modal at 852x393 landscape after compacting the layout.
- Result: Passed. Browser console/page error log was empty.
- Bugs found:
  - Resetting from the settings modal could leave the new farm without the welcome panel until reload because guidance tried to open while the reset modal was still active.
  - Short landscape modals could let the body content extend past the panel instead of scrolling inside the panel.
- Fix:
  - Guidance now retries the welcome render once the blocking modal has closed.
  - Modal panels use `grid-template-rows: auto minmax(0, 1fr)`, and short-landscape settings spacing is compacted.
- UX notes:
  - `立即存档` remains available while autosave is paused.
  - `暂停自动存档` only affects the current page session; reload restores autosave to on.
  - At 852x393, the modal body stays inside the panel and scrolls internally (`clientHeight` 297, `scrollHeight` 406).
- Screenshots: none.
- Follow-up backlog items:
  - none from this smoke pass.

## 2026-06-19 00:03 - v1.1.5 pre-push regression

- Tester: Codex
- Build target: Vite dev server at `http://127.0.0.1:5173/`
- Viewport/device:
  - desktop 1366x768
  - iPhone 14 Pro landscape class 852x393
- Save state:
  - fresh localStorage save for the full playthrough
  - synthetic SaveV2 day-three saves for plant/water guidance priority checks
  - synthetic SaveV1 day-three returning save for migration policy
- Scenario:
  - Fresh save welcome -> Day1 objective.
  - Open settings and verify save-management text has `存档版本 v2` and `自动存档：开` without placeholder leakage.
  - Click real canvas plots to till two plots, plant two radishes, water them, sleep, verify Day2 growth guidance, and confirm the day-two moment persists to save.
  - Water on Day2, sleep to Day3, harvest two mature radishes, open sell guidance, sell all, and verify the sell toast includes the coin amount.
  - Reset from settings and verify the welcome panel returns.
  - Load synthetic Day3 tilled/save-with-seed state and verify guidance prompts planting.
  - Load synthetic Day3 planted/unwatered state and verify guidance prompts watering.
  - Load synthetic SaveV1 progress save and verify runtime migration to SaveV2 with `welcomeSeen:true` and no welcome modal.
  - Check iPhone 14 Pro landscape-class CTA size is at least 44 CSS px.
- Result: Passed with no browser console or page errors.
- Bugs found:
  - Post-Day1 guidance could fall through to tasks/free play while there was still obvious farm work.
  - Day2 one-time growth guidance moment was not reliably autosaved when shown.
  - One-time harvest, sale, buy-seed, and fishing guidance moments could keep returning their `momentId` after being seen.
  - Settings save-management text still had dead `innerHTML` template code behind the final DOM text rendering.
  - Short landscape guidance CTA had a smaller CSS minimum than the project touch target.
  - Canvas input lacked a click fallback for click-only automation/browser surfaces.
- Fix:
  - Added `plantSeeds` and `waterCrops` guidance objectives after the Day2 moment and before task/free-play fallthrough.
  - Marked guidance moments from the UI when shown and deferred the dispatch to avoid autosave races.
  - Gated all one-time guidance moment ids so they are omitted after `guidance.seenMoments` records them.
  - Removed the stale `innerHTML` settings meta path and kept the safe `textContent` rendering.
  - Raised guidance CTA min-height to 44px in short landscape.
  - Added canvas `click` fallback with pointerdown de-duping.
- UX notes:
  - The real canvas-click regression completed the loop through planting, watering, sleeping, harvesting, selling, and reset.
  - Playwright automation needed to wait until the day-transition overlay was detached before clicking Day2 crops; this matches the intended input lock.
  - Sell feedback showed `出售成功 +¥44`.
- Screenshots:
  - `docs/screens/v115/`
- Follow-up backlog items:
  - `B-014` - Start v1.2 first-week demo after v1.1.5 user review.
