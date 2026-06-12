# Single-Player Farm Game — Iteration Playbook

- Version: 1.0 · Companion to **`GAME_DESIGN.md`** (source of truth) and **`IMPLEMENTATION_PLAN.md`** (how v1 was built).
- Audience: the coding agent (Codex / GPT-5.5 class) and the project owner.
- Purpose: a repeatable process for improving and extending the game after v1 ships, without breaking saves, architecture, or the "looks like a farm" bar.

---

## 1. Principles (always in force)

1. **Spec-first.** Any change to rules, numbers, UI structure, strings, or visuals is written into `GAME_DESIGN.md` *first* (edit the relevant section, add a §0 changelog row), then implemented. Code that disagrees with the spec is a bug by definition.
2. **Small batches.** One iteration = one theme (e.g. "audio", "two new crops"), ≤ ~5 backlog items, shippable on its own. Never mix a refactor with a feature in one iteration.
3. **Never break saves.** Any change to the save shape follows §6 (versioned migration). Deleting or silently reinterpreting a player's `localStorage` data is forbidden outside the explicit reset flow.
4. **Architecture is frozen** (GAME_DESIGN §10.2): pure systems, single dispatch path, Phaser-renders-world / DOM-renders-UI, data-driven config. New features extend this; they never bypass it.
5. **Acceptance never shrinks.** Every iteration ends by re-running GAME_DESIGN §15 in full (machine checks + manual checklist + farm-readability gate). New features add acceptance items; they never remove them.
6. **Keep v1 feel:** relaxing, readable, landscape-first, touch ≥ 44 px, zh-CN strings only via `strings.ts`, all art code-generated from the §9 palette.

## 2. The iteration loop (7 steps)

1. **Audit** — run the §3 checklists against the current build; play one full session on desktop + one phone-landscape viewport.
2. **Backlog** — convert findings + owner requests into `BACKLOG.md` items (§4 format), each with severity and a §-reference.
3. **Select** — pick the iteration theme: all open P0s first, then P1s that fit the theme. Write one line: "Iteration N goal: …".
4. **Spec** — edit `GAME_DESIGN.md` for every selected item (numbers into §6 tables, strings into §7.8, visuals into §9, save fields into §11 + migration per §6 here). Add §0 changelog rows.
5. **Implement** — code to the updated spec, respecting §1 principles; one commit per backlog item (`I<N>.<k>: <summary>`).
6. **Verify** — per-item checks + full GAME_DESIGN §15 regression + §8 device matrix screenshots for anything UI-visible.
7. **Record** — update `CHANGELOG.md` (player-facing notes, version bump), close backlog items with a one-line resolution, report to the owner (summary + screenshots + any spec diffs highlighted).

## 3. Audit checklists

**UX / gameplay**
- New player: with a cleared save, is the loop self-teaching in minute one (tasks + popovers only)? Any dead-end or confusing moment?
- Friction: any action needing more taps than necessary? Any nag that fires repeatedly (sleep warnings must match §6.9 exactly)?
- Anti-softlock still provable: crops never die · sleep free/always available · fishing needs only energy.

**Visual / "farm-readability"**
- The five §15.3 questions, honestly answered on first-screen screenshots.
- Plot-state glance test: every status distinguishable at 852×393 without opening menus.
- Palette discipline: no colors outside §9 (search for stray hex literals); letterbox still `--grass-deep`.

**Balance**
- Crop table: profit/day strictly increasing with seed price (recompute after any change).
- Fishing EV ≈ sell-price-weighted mean per catch; coins/energy must stay below mid-tier farming (side activity, recovery floor — §6.10 rationale).
- Early game: starting kit still completes the taught loop with margin (re-run the §6.7 simulation test after any economy change).

**Performance**
- 60 fps during idle + during harvest pop on the device matrix; no per-frame allocations in reconciliation; textures still baked once; bundle: no new runtime deps without owner sign-off.

**Code health**
- `npm run build` (0 TS errors) · `npx vitest run` green · `npm run check:layers` green.
- Grep audits: no `Math.random(`/`Date.now(` under `src/systems`; no Chinese string literals outside `src/data/strings.ts`; no numeric literals for prices/costs outside `src/data`.
- Test count only goes up; every bug fixed gets a regression test first.

## 4. Backlog format (`BACKLOG.md` at repo root)

```
## B-014 · P1 · visual
What: mature pumpkin glow ring barely visible on 1920×1080
Where: GAME_DESIGN §9 (mature glow), src/game/textures.ts
Repro/Evidence: screenshot link; compare radish vs pumpkin
Proposed fix: raise glow alpha 35%→50% for sprites > 56 px
Status: open | speced | done(I7.2) | wontfix(reason)
```

Severity: **P0** broken loop / data loss / blank screen — fix before anything else · **P1** clearly hurts play or readability · **P2** polish, minor balance · **P3** ideas. Every item cites a spec section (or proposes the spec edit that would create one).

## 5. Definition of done (every iteration)

An iteration is done only when: all selected items closed · spec updated before code for each · `build` + `vitest` + `check:layers` green · §15 manual checklist re-passed · device-matrix screenshots taken for UI-visible changes · `CHANGELOG.md` updated with a version bump (v1.x) · saves from the previous version load correctly (tested with a real old save blob).

## 6. Save migration recipe (referenced by GAME_DESIGN §11)

When any field is added/removed/changed in the save shape:

1. In `GAME_DESIGN.md` §11: bump the interface to `SaveV<n+1>`, document the new fields, keep the old interface in a collapsed "history" note.
2. In `src/state/save.ts`:
   - bump `CURRENT_VERSION` and the *write* key stays `farm_game_save_v1` (the key never changes; the `version` field inside governs).
   - add a pure function per step, chain them:

```ts
function migrateV1toV2(old: SaveV1): SaveV2 {
  return { ...old, version: 2, houseLevel: old.houseLevel ?? 1 /* new fields with safe defaults */ };
}
const MIGRATIONS = [migrateV1toV2 /*, migrateV2toV3 */];
// load(): parse → while (data.version < CURRENT_VERSION) data = MIGRATIONS[data.version-1](data)
```

3. Rules: migrations are pure, total (never throw on valid older data), and additive-defaulting (unknown → sensible default, never delete player progress). Unparseable/unknown-version data still follows the §11 corrupt path (backup + fresh + toast).
4. Tests required: each `migrateVxToVy` unit-tested with a real captured old blob; a chained v1→latest test; round-trip at latest version.

## 7. Content-addition recipes (exact touch points)

**New crop** — spec: add a row to §6.4 keeping profit/day strictly increasing by seed price; sprite recipe line in §9; any new strings in §7.8. Code: `src/data/crops.ts` row → `items.ts` unions extend automatically → growing/mature texture recipe in `game/textures.ts` → shop card appears automatically (data-driven) → update the data test's expected crop count/monotonicity. No system changes needed.

**New fish** — spec: §6.10 table row, re-normalize weights to 100, recompute & note EV (must stay below mid-tier farming). Code: `src/data/fish.ts` → result-card icon recipe → data test weights/EV.

**New task** — spec: §6.11 row (event, target, reward); decide badge denominator (`done/5` → `done/N`). Code: `src/data/tasks.ts`; `tasksEngine` is generic — verify with a completes-once test. If tasks become sequential "chapters", that is a *system* change: spec a `chapter` field + unlock rule first.

**New plot/grid change, new building, new scene object** — these touch §5 coordinates: edit the §5 table first, then `game/coords.ts`, keeping the grid uncovered and HUD < 20%.

## 8. Suggested roadmap (owner re-prioritizes freely)

- **v1.1 — Sound & juice:** implement GAME_DESIGN §14 (WebAudio-synthesized blips: plant, water, harvest+coin, bite, sleep chime; settings toggle wired to `settings.sound`; no files, no autoplay before first gesture). Plus any P1 polish from the v1 ship audit.
- **v1.2 — Content:** +2 crops, e.g. `strawberry` 草莓 (seed 40, 3 nights, sell 95 → 18.3/day) and `corn` 玉米 (seed 90, 5 nights, sell 260 → 34.0/day) — slot between existing tiers keeping monotonic profit/day (6.0 · 11.7 · 18.3 · 22.5 · 34.0 · 45.0); +2 fish (one common low-value, one rare high-value; re-balance weights/EV); starter-task "chapter 2" (5 more goals, gated on `TASKS_ALL_DONE`).
- **v1.3 — House upgrades:** Lv.2 (800 coins → energy max 120) and Lv.3 (2500 coins → candidate: a sprinkler that auto-waters 4 chosen plots nightly). Requires: §6.8/§6.2 spec deltas, `houseLevel: 1|2|3`, **save migration per §6**, new strings, upgrade UI in the house panel replacing the locked slots.
- **v1.4 — NPC order board:** a mailbox/notice-board UI offering rotating "deliver X crops/fish for a bonus" orders — first taste of NPCs without dialogue systems. Spec a new §6 subsection + events + save fields first.
- **v2.0 — Neighbors & decoration:** visiting NPC sprites, decoration placement (uses the §5 coordinate discipline), fish 图鉴 built from `stats.fishCaught`. Each is its own spec chapter before any code.

Explicitly *not* planned: networking, accounts, real-time/offline growth (would break the deterministic day model), gacha-style monetization mechanics.

## 9. Per-iteration prompt template (paste to the coding agent, fill the blanks)

```
You are continuing work on the single-player farm game repo.

Read first, in order:
1. GAME_DESIGN.md  — source of truth (note §0 changelog for what changed recently)
2. ITERATION_PLAYBOOK.md §1–§6 — process rules you must follow
3. BACKLOG.md — current open items

Iteration N goal: <one sentence>
Selected items: <B-### list, or paste items inline>

Rules for this iteration:
- Spec-first: edit GAME_DESIGN.md for every rule/number/string/visual change BEFORE coding; add §0 changelog rows.
- Respect frozen architecture (GAME_DESIGN §10.2) and the layer checker.
- Save compatibility: if the save shape changes, follow PLAYBOOK §6 (migration + tests). My existing save must still load.
- One commit per item: "I<N>.<k>: <summary>".

Definition of done (all required):
- npm run build · npx vitest run · npm run check:layers — all green
- GAME_DESIGN §15 manual checklist re-passed; §8 device-matrix screenshots for any UI-visible change
- CHANGELOG.md updated (v1.<x>), BACKLOG items closed with one-line resolutions

Deliver: summary of changes · highlighted spec diffs (which sections you edited and why) · test output ·
screenshots · anything you could not finish, returned as new BACKLOG items.
```

## 10. Release checklist (per shipped version)

1. Full §15 pass on a clean clone (`npm ci && npm run build && npm run preview`).
2. Old-save load test (previous version's blob) + fresh-start test + reset test.
3. Device-matrix screenshot set archived under `docs/screens/v1.x/`.
4. `CHANGELOG.md` entry written for the owner in plain language (zh-CN ok here).
5. Tag the commit `v1.x`. Build output (`dist/`) opens correctly from a plain static server **and** `file://` (vite `base:'./'` guarantee — re-verify).
