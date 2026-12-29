# Redesign v4: SvelteKit + Threlte

## The direction

A small island at golden hour that you land on, with the content laid out as physical cards around
it. Warm near-black, one yellow accent (the old site's), a pixel display face for headings. The
surface is quiet: each section gets one interaction that explains it, nothing more.

| Section | What it is | Its signature |
| --- | --- | --- |
| Hero | Low-poly island in Threlte: cabin, bridge, dock, crag, stream, one spot per hobby. The portrait is a trading card standing on it | Camera follows the pointer, trees wobble when clicked, the card tilts and flips |
| Skills | A backpack window with three bags, AI & strengths first. The 3D icons sit on slots coloured by rarity, which stands for how well I know the skill (`skills/bag.ts` lists it). AI alone is legendary, on bigger slots | The item spins, a pixel cursor glides from slot to slot, the sheet shows where the skill was used |
| Projects | A console: a screen on top, 16 cartridges below | Picking a cartridge powers the screen on |
| Timeline | Latest first, dates in their own column, under a map of the years | The trail fills with the scroll, the map lights up the stop being read |
| GitHub | One bar a week, piled up in blocks, next to the seven days of the week being read | Scrub the year; the column glides and its neighbours light up |
| Reviews | RPG dialogue boxes, each spoken by its 3D character | Every character reacts its own way when pointed at |
| Contact | The last dialogue of the game: LinkedIn, resume, GitHub, or play again | Jordan answers the choice you point at |

## Interactions

Nothing loops, and each row has a reduced-motion path (instant change, no travel).

| Action | What answers | Motion |
| --- | --- | --- |
| Press a main button | The button | Pixel burst (`utils/strike.ts`) |
| Point at a skill, or arrow keys | Icon, cursor, sheet | Icon spins, cursor glides, sheet content swaps |
| Leave the slots | Cursor, sheet | Back to the selected skill |
| Pick a project, or arrow keys | Cartridge, screen | Cartridge lifts, picture opens from its middle line |
| Pick a thumbnail | Screen | New picture slides in |
| Scroll the timeline | Trail, stop, map | Trail fills, node grows, playhead moves to the stop's end date |
| Point at a job on the map | Its row | Row lights up; a click scrolls to it |
| Scrub the chart, or arrow keys | Column, day bars | Column glides, seven bars stretch |
| Point at "Days since last incident" | The number | Shuffles to 0 |
| GitHub doesn't answer | The chart | Skeleton stays, with "Try again" and a link to the profile |
| Point at a contact choice | Cursor, Jordan's line | Cursor glides, the new line is said word by word |
| Point at or press a reviewer | The character | One reaction, never restarted midway (`reviews/reactions.ts`) |

## Decisions I made alone, easy to undo

- **Display font**: Pixelify Sans, from Google Fonts like Nunito Sans (no package). One token:
  `--font-display` in `src/styles/index.css`.
- **Svelte Bits**: its components weren't copied in. Each needed `gsap` or `motion`, so the same
  effects are written with Svelte's own `Spring` and CSS. That's zero extra dependencies, and each
  one has a reduced-motion path.
- **Island placement**: the hero measures where the card is and passes that point to the scene, so
  the island stays under the card on every screen size.
- **Hero CTA**: "Press start" now leads to Skills (it starts the visit). The main contact
  action is "Say hi on LinkedIn", in the dialogue at the end.
- **Island colours**: halfway between AgX (greyed) and Neutral (vivid) tone mapping, one constant in
  `hero/scene/toneMapping.ts`.
- **Level on the card** = current year minus 1989, so only the birth year ships. It ticks over on
  January 1st, not on the birthday.
- **Skill icons**: brand logos are vendored as SVG paths from simple-icons 16.31.0 (CC0), generic
  skills use Lucide's icon data (`src/features/skills/icons.ts`, generated). No package added. Dark
  brand colours (Three.js, Django) are lifted so they show on the page. Cut-out letters (CSS, JS,
  HTML5) are filled in near-black or off-white, whichever reads on the logo's colour.
- **CSP**: SvelteKit boots the page from an inline script. `scripts/cspHash.ts` adds its hash to
  `_headers` on every build, so no `unsafe-inline`. Tested with the real policy enforced: zero
  errors.

## Dependencies

Installed with your go: `svelte`, `@sveltejs/kit`, `@sveltejs/adapter-static`,
`@sveltejs/vite-plugin-svelte`, `svelte-check`, `three`, `@types/three`, `@threlte/core`,
`@threlte/extras`, `@lucide/svelte`. Removed: `solid-js`, `@solidjs/meta`, `lucide-solid`,
`vite-plugin-solid`, `solid-devtools`, `daisyui`, `@tailwindcss/typography`.

Your `bunfig.toml` refuses packages published less than 7 days ago, so `svelte` came in as 5.57.0
(latest 5.57.1), `@sveltejs/vite-plugin-svelte` as 7.3.0 and `@lucide/svelte` as 1.46.0.

Added after review: `typescript` back to 6.0.3 (`svelte-check` doesn't run on 7) and
`@types/bun` 1.4.0, both matching pushovers' `web/`.

## Verified

- `bun quality` and `bun run build` pass.
- In a browser, with the production CSP enforced: 1440×900, 1920×1080, 390×844, a mobile to
  desktop resize, `prefers-reduced-motion`, and the page with JS blocked (all content readable).
- Interactions: card flip, screenshot modal
  (arrows, Escape), cartridges, chart scrubbing, backpack keys.
- Weight: Three.js is about 190 KB gzipped, in its own chunk, loaded after the page appears and only
  if WebGL is available. The HTML is 35 KB gzipped.

## Not done, or not checked

- Real mobile touch (only emulated in Playwright), Safari, and an actual 60 fps pass on a modest
  machine.
- `public/og-image.jpg` and `public/screenshots/personal-website*.webp` still show the old site.
- Phase 2 as discussed: the live multiplayer island (Colyseus, like pushovers) and, if the island
  earns a physics toy, Rapier.
