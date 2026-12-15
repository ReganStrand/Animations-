# Quiet Modern — title card + lower third (design)

## Intent
First pieces of a reusable motion library for Regan Strand Productions. First real use is
premium commercial work, with YouTube as a secondary use. The goal is motion that doesn't read as
"typical AI": nothing generic, no default fades, no gradients, no glassmorphism.

## Goals
- A ~7 s brand title card ("Regan Strand" / "Productions" / role line) that feels like the open of
  a high-end commercial.
- A matching lower third with alpha (ProRes 4444) that drops straight onto a Resolve timeline.
- Written style rules in code (tokens + easing) so every future piece stays consistent.

## Non-goals / anti-goals
- Not the Bold Creative Field Notes look.
- No fade-up reveals, no symmetrical ease-in-out everywhere, no gradients, no glow, no glass.
- No AI-generated video or imagery.

## Look (approved direction: "quiet modern")
- Type: one sans family (Geist) with a mono companion (Geist Mono) for small, slate-like
  production metadata. Big scale contrast, tight tracking. Open-licensed (OFL).
- Palette: near-black `#0A0A0B`, warm off-white `#EDE9E3`, one accent: tungsten amber `#E0A458`.
- Motion: mask/line reveals, hairline draws, fast-out/long-settle easing, deliberate holds,
  staggered non-uniform timing, a hard-cut ending. 24 fps.
- Texture: a physically rendered light plate (Blender, Cycles) under the type, plus film grain
  and warm halation in post (ffmpeg).

## Approaches considered
1. **Blender plate + Remotion type + ffmpeg finish** (picked). Real light does what code
   gradients fake; Remotion gives frame-exact type; ffmpeg adds film texture.
2. Remotion only, with CSS/SVG light effects. Faster, but the light reads as synthetic, which is
   exactly the AI look we're avoiding.
3. All-Blender (type in 3D). Most "real", but type iteration is slow and templating is painful.

## Builder's calls
- Plate concept: a dark fluted (ribbed) panel, a warm strip light sweeping across it so the ribs
  catch light in sequence; slow camera push, shallow depth of field.
- Delivery for this first pass: 1920×1080 (the container has 4 CPU cores; 4K is a re-render once
  the look is approved). Lower third exported both as ProRes 4444 with alpha and as an MP4 preview.
- Output lives in `motion/out/` (gitignored); stills for review are committed under `docs/previews/`.
