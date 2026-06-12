# Single-Player Farm Game Design

## Summary

Build a single-player, polished casual farm game inspired by light farm-life games and QQ Farm-style grid interaction. The first version focuses on a playable local loop: click farm plots, plant crops, water them, advance days, harvest, sell goods, buy seeds, fish for extra income, and persist progress locally.

The game does not require networking, accounts, a remote database, or real friend interactions. Future versions may add NPC neighbor events, house construction, decorations, and richer life-sim systems without replacing the first-version architecture.

## Player Experience

The player sees a refined farm scene with a house, pond, crop plots, grass, paths, fence details, and a coordinated HUD. Interaction is grid-based: the player clicks a plot and chooses the relevant action. There is no controllable walking character in the first version.

The intended feel is modern, polished, and relaxing. The farm background should clearly read as a farm rather than a generic dashboard. UI panels should use soft light surfaces, subtle borders, restrained shadows, icon-first controls, and a coordinated palette of fresh greens, warm whites, pale wood tones, and limited accent colors.

## First-Version Scope

Included:

- A main farm scene with background, house, pond, and crop grid.
- Clickable plot actions: till, plant, water, grow, mature, harvest.
- A day system with date display, daily energy or action budget, and sleep-to-next-day flow.
- At least four crop types with different seed prices, growth days, and sale values.
- A shop for buying seeds and selling crops or fish.
- An inventory for seeds, harvested crops, fish, and coins.
- A lightweight fishing activity entered from the pond.
- Three to five starter tasks guiding the player through planting, harvesting, selling, and fishing.
- Local save/load so a page refresh preserves progress.
- A reset-save option for development and testing.

First-session requirements:

- The first playable minute should teach the primary loop without requiring the player to read a long help panel.
- The initial save should include enough coins, seeds, energy, and available plots to plant, water, sleep, harvest, and sell at least one crop.
- At least one starter crop should mature quickly enough to demonstrate the full loop in the first short playtest.
- The player must not be able to soft-lock the first day by spending all coins or energy before planting any crop.

Excluded from version one:

- Online play, accounts, remote databases, and real friend visits.
- Free character movement.
- Full NPC dialogue systems.
- Full building placement.
- Interior house decoration.
- Livestock and animal care.
- Multiplayer or real-time social mechanics.

## Core Loop

1. The player starts a day with coins, energy, inventory, and a visible farm grid.
2. The player buys seeds, prepares plots, plants crops, and waters them.
3. The player may spend remaining energy fishing at the pond.
4. The player sleeps in the house to advance to the next day.
5. Overnight, watered crops grow, the date advances, energy resets, and tasks update.
6. Mature crops can be harvested and sold for coins.
7. Coins fund more seeds and future expansion.

This loop should be playable without waiting on real-world time. Growth is driven by in-game days. Future versions may add capped offline progress, but version one should keep the rules deterministic and easy to test.

Sleeping should ask for confirmation when important daily actions remain, such as planted crops that have not been watered or unused starter tasks that would be easy to complete. This avoids accidental day loss without making the loop feel punishing.

## Farm Grid Rules

Each plot has one source-of-truth state:

- Empty
- Tilled
- Planted
- Watered
- Mature

Plot state records the crop id, current growth day, watered flag, and harvest readiness. Watered crops gain one growth day when sleeping. Unwatered crops do not grow that night. Harvesting clears the crop and leaves the plot tilled but unwatered, so the player can replant without tilling again.

Crop and economy configuration should be tuned so version one has a positive early loop: the player can afford more seeds after successful harvesting and selling, while still having meaningful choices about what to plant next.

## House

The house is required in version one as a visual anchor and functional entry point.

Version one behavior:

- The house appears in the farm scene.
- Clicking the house opens a house panel.
- The house panel lets the player sleep to advance to the next day.
- The house panel shows the current house level and locked future upgrade slots.
- Save data includes `houseLevel`.

Future expansion:

- House upgrades.
- Storage expansion.
- Cosmetic exterior improvements.
- Workbench or crafting access.
- Interior rooms.

## Fishing

Fishing is a secondary relaxation loop, not the main progression system.

Version one should use a simple interaction such as:

- Click the pond to open the fishing panel.
- Start fishing.
- Wait for a bite indicator.
- Click within a short timing window to catch a fish.
- Award a fish item, coins, or an occasional low-value material.

The implementation may start with a deterministic or probability-based version if timing UI needs to be simplified, but the final user-facing experience should feel like a light fishing minigame rather than a plain button reward.

## UI Layout

Primary screen:

- Center-left or center: farm grid, sized for a landscape play area.
- Background layer: farm scene with house, pond, paths, fence, grass, trees, and sky or distant land.
- Top HUD: date, optional weather icon, coins, energy.
- Bottom or right-side toolbar: current tool, seed shortcut, inventory, shop, tasks, settings.
- Context menu: appears when clicking a plot, showing only valid actions.
- Modal panels: shop, inventory, tasks, house, fishing, settings.

The UI should avoid heavy nested cards. Panels can be framed tools or modals, but the main farm should remain visually dominant. Text must fit in Chinese and English-friendly layouts without overlapping buttons or the playfield.

The game is landscape-first. Farm games benefit from horizontal space because the player needs to see plots, house, pond, and tool controls together. On phones, landscape should be the primary supported experience. Portrait mode should remain safe and understandable, but it may show a compact layout or a rotate-device prompt instead of trying to provide the full playfield.

## Responsive Targets

The first version must support:

- Desktop browser play, including common laptop and desktop widths.
- Huawei Mate60-series phones in landscape orientation.
- iPhone 14 Pro in landscape orientation.
- Narrow portrait phone orientation as a fallback state, not the primary experience.

Landscape mobile behavior:

- The farm grid remains visible without being covered by persistent UI.
- HUD elements stay compact at the top edge.
- Tool, inventory, shop, task, house, and fishing controls fit along the bottom or right edge.
- Large panels use modal or drawer layouts that can be dismissed quickly.
- Primary touch targets are at least 44 CSS pixels on their shortest side, with 48 CSS pixels preferred where space allows.
- Safe-area insets are respected for notches, rounded corners, and gesture areas.
- Plot context menus are clamped inside the viewport and never require hover.
- Persistent HUD and toolbar chrome should stay below roughly 20% of the viewport during normal play.

Portrait fallback behavior:

- Prefer a clear rotate-device prompt for the best experience.
- If interactive portrait play is retained, use a compact farm view and bottom-sheet panels.
- Never allow panels or text to overlap the crop grid in a broken state.
- Do not hard-lock the web page to one orientation. Landscape is the designed experience, while portrait remains a safe fallback.

Responsive test matrix:

- Desktop: 1366x768 and 1920x1080.
- iPhone 14 Pro landscape-class viewport: short-height mobile landscape around 852x393 CSS pixels.
- Huawei Mate60-series landscape-class viewport: wide mobile landscape around 880-930x400-430 CSS pixels.
- Portrait fallback: 390x844 and 430x932.

## Visual Direction

The visual style is "refined modern casual farm":

- Smooth, bright, readable shapes.
- Clear plot states.
- Coordinated farm background and UI palette.
- Soft panel surfaces and subtle depth.
- Crop and item icons that are simple but polished.
- No abstract gradient-only background.
- No dashboard-like first screen.

The first screen must immediately communicate that this is a farm game through the farm scene itself.

## Technical Direction

Use a browser-game stack:

- Vite
- TypeScript
- Phaser 2D
- DOM/CSS overlay UI

Responsibilities:

- Phaser renders the farm scene, plot grid, house, pond, crop sprites, and visual feedback.
- DOM/CSS renders HUD, menus, modal panels, shop, inventory, tasks, and settings.
- Gameplay rules live outside Phaser scene code in systems modules.
- Phaser scenes adapt state into visuals and emit player actions back to systems.
- The Phaser canvas should use a fixed logical landscape play area with responsive scaling through the parent container. UI layout should adapt around that play area rather than changing gameplay rules per device.
- Pointer, touch, and mouse input should map to the same game actions. There should be no hover-only controls.

Suggested source layout:

- `src/game/`: Phaser scenes, camera, render adapters.
- `src/systems/`: farming, time, fishing, economy, tasks.
- `src/data/`: crop, fish, seed, task configuration.
- `src/state/`: save state, inventory, date, player progression.
- `src/ui/`: HUD and menu components.
- `src/assets/`: farm art, crop icons, UI assets, effects, audio.

## Data And Save Model

Use local browser storage in version one. `localStorage` is sufficient for the first version because the save data is small. The state shape should be versioned to allow migration later.

Save data includes:

- Save version.
- Player coins.
- Current date.
- Energy or action budget.
- Inventory items.
- Plot states.
- House level.
- Task progress.
- Fishing collection data.
- Unlock flags.

Crop, fish, seed, and task definitions belong in static configuration files rather than in the save itself.

If save data is missing, start a new game. If save data is invalid or from an incompatible version, show a clear recovery/reset path.

Autosave should run after completed gameplay actions that change durable state, including purchases, planting, watering, harvesting, selling, fishing rewards, task reward claims, and day transitions. The settings panel should make clear that saves are local to the current browser and device.

## Error Handling

- Invalid plot actions should be disabled in the UI rather than allowed and then rejected.
- If the player lacks seeds or coins, show a brief message and keep state unchanged.
- Save failures should show a visible warning and keep the current in-memory session playable.
- A reset-save control should be available in development/testing builds or settings.
- Day-end confirmations should prevent accidental sleep when it would obviously waste progress.
- Timed fishing should include generous timing in version one so mobile touch latency does not make the activity frustrating.

## Testing And Playtest

Verification should include:

- Boot the local game and confirm the farm scene renders.
- Buy seeds, till a plot, plant, water, sleep, mature, harvest, and sell.
- Enter fishing, catch or fail a fish, and verify inventory updates.
- Complete starter task progress through normal play.
- Verify the first-session flow cannot soft-lock through normal early mistakes.
- Refresh the browser and verify save data persists.
- Reset save and verify a clean start.
- Check desktop, Huawei Mate60-series landscape, iPhone 14 Pro landscape, and narrow portrait fallback layouts for UI overlap, touch target size, safe-area spacing, and playfield visibility.
- Capture screenshots of the initial farm, active plot menu, shop, house panel, and fishing panel.

The game should not be considered complete until it has been opened in a browser and played through the core loop.

## Implementation Notes

The first build should prioritize a polished, coherent vertical slice over a broad feature list. House construction, NPC neighbors, decoration placement, and offline growth should be implemented later only after the farm, time, economy, fishing, tasks, and save loop are stable.
