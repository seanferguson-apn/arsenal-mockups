# arsenal-mockups

Front page for **ARSENAL**, the Army enterprise rapid-engineering and AI sandbox for Appian.
React + TypeScript + Vite + Tailwind, built into a self-contained static bundle (`dist/`) for an
Appian UI SDK component plug-in: relative paths, no external fonts, no CDN scripts, no inline scripts.

## Run

```sh
npm install
npm run dev        # local preview with fallback values
npm run build      # type-check, then dist/
npm run preview    # serve dist/ on localhost
npm run sloplint   # Hallmark's mechanical design gates
```

## Sections

1. **Hero**: headline, `Launch Sandbox` and `Explore Architecture`, a telemetry module that rotates every
   3.5s across sandbox processes, AI actions and interfaces (hover or focus pauses it; pills choose one), and
   the Hairline engine schematic, a rack of six module sleds that answers the pointer.
2. **Trust bar** at the bottom of the opening viewport (`src/data/customers.ts`, `CustomerLogosBar`).
3. **IDE visualizer**: pick an IDE, watch the prompt route through genai.mil (prompt, guardrails, code
   generation) into the sandbox card showing the SAIL interface, process model and AI action.

## Appian bridge (`src/bridge/appian.ts`)

- `subscribe()` wraps `Appian.Component.onNewValue` and reads `sandboxProcessesRan`, `aiActionsRan`,
  `interfacesCreated` and `customerLogos` (`[{ name, logoUrl? }]` or a list of names).
- `triggerSailAction(action, payload?)` calls `Appian.Component.saveValue("selectedAction", { action, payload, at })`.
  Used by `LAUNCH_SANDBOX` (hero) and `CONNECT_IDE` (visualizer, with `{ ide, name }`).
- Outside Appian, the page uses preview values (labelled "Preview values") and actions show a toast instead.

To package: copy `dist/` into the plug-in's `v1/` folder beside `appian-component-plugin.xml`, declaring the
four parameters above and a `selectedAction` save-into parameter.

## Swapping in official logos

The trust-bar emblems are neutral placeholders, not insignia. Put a cleared monochrome SVG in
`src/assets/logos/`, import it in `src/data/customers.ts` and set `logo` on that entry. Confirm every name
with the program office before the page is shown outside the team.

## Skills used (`.claude/skills/`)

- `hallmark` (nutlope/hallmark): Floor rules, tokens, reduced motion, and `sloplint` (clean).
- `hairline-create` / `hairline-adopt` (@lucasmarkes/hairline 0.5.1): the hero figure,
  `src/hairline/arsenal-rack.js`, passes the skill's validator and look check. The kernel is vendored
  unchanged in `src/vendor/hairline/kernel.js`, with one appended `export` line.
- `21st-*` (21st.dev skills 1.0.1): they need the 21st CLI and an account, so the number ticker and beams are
  self-contained code instead.
