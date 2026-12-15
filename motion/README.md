# Quiet Modern — motion templates

Premium title and lower-third templates for Regan Strand Productions.
Code-driven (Remotion + Blender + ffmpeg), so every piece follows the same rules.

## What's here

| Piece | What it is | Output |
|---|---|---|
| `TitleCard` | 7 s brand open: 2.39 letterbox shutter, running slate, masked name reveal, hard-cut exit | `out/title-card.mp4`, `out/title-card-master.mov` (ProRes 422 HQ) |
| `LowerThird` | Name + role, amber tick, light/dark tone | `out/lower-third.mov` (ProRes 4444 **with alpha**) |
| Light plate | Blender-rendered fluted panel with a warm light sweep | `public/plate/0001.png…` |

## Everyday use

```bash
npm i
npm run dev        # Remotion Studio: scrub, tweak, edit lower-third props live
npm run finish     # render + film finish (halation, grain) + ProRes exports into out/
```

**New lower third:** in Studio, open `LowerThird`, change `name` / `role` / `tone` in the props panel,
render. Use `tone: "dark"` over bright footage (skies, white walls).

**Put the title on your own footage:** export the shot from Resolve as a PNG sequence
(`0001.png`, `0002.png`, …) into `public/<folder>/`, then render with
`--props='{"plateDir":"<folder>"}'`. The light plate is just the default.

**Re-render the light plate** (about 1 h on 4 CPU cores, much faster with a GPU):
`npm run plate`.

## The rules (why it doesn't look like AI)

All values live in `src/style/tokens.ts` and `src/style/easing.ts`.

- **Palette:** ink `#0A0A0B`, paper `#EDE9E3`, one accent: tungsten amber `#E0A458`. No gradients in UI, no glow, no glass.
- **Type:** Geist Light for display, Geist Mono for production metadata. Big scale contrast, tight tracking.
- **Motion:** nothing fades up. Type rises out of hard masks, rules draw, metadata types on.
  Expo easing (fast out, long settle), uneven stagger, a living hold, motion blur, hard-cut exits.
- **Light is real:** the background is path-traced, not a CSS gradient.
- **Film finish:** warm halation on highlights + per-frame luma grain, applied after the type so the
  type sits *in* the image.

## Notes

- 24 fps, 1920×1080. For 4K, change `WIDTH`/`HEIGHT` in `tokens.ts` and re-render the plate at
  `--width 3840 --height 2160`.
- Fonts are bundled (`public/fonts`, SIL OFL) so renders never depend on the network.
- On machines that block Remotion's browser download, set `REMOTION_BROWSER_EXECUTABLE`.
- Remotion is free for teams up to 3; larger companies need a license.
