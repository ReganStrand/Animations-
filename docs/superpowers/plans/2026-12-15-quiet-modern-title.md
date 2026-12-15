# Quiet Modern Title Card + Lower Third Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render a ~7 s premium brand title card and a matching alpha lower third in the "quiet modern" style.

**Architecture:** Blender (Cycles, scripted) renders a physically lit background plate as a PNG sequence. Remotion composites typography over it, with all style decisions in one tokens/easing module. A shell script finishes the output with ffmpeg (grain, halation, ProRes 4444 for alpha).

**Tech Stack:** Blender 4.0 (Python, Cycles CPU), Remotion 4.0.550 + React 19, @remotion/google-fonts (Geist, Geist Mono), ffmpeg 6.1, Node 22 `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-15-quiet-modern-title-design.md`

## Global Constraints
- 24 fps, 1920×1080 for this pass.
- Palette: `#0A0A0B` ink, `#EDE9E3` paper, `#E0A458` amber accent. Nothing else except alpha variants.
- Fonts: Geist (display), Geist Mono (metadata). No other families.
- No opacity-only fade-up reveals, no gradients in UI elements, no glow/blur on type, no glass.
- Copy: "Regan Strand", "Productions", "Creative Director · Producer".

## Review Focus
- Plate frames missing or fewer than composition frames → composition must clamp to last frame, not crash.
- Fonts failing to load at render → render must wait on font load (`loadFont` + `waitUntilDone`).
- Lower third over light footage → needs legibility without a box (amber tick + subtle shadow-free contrast check on a white still).
- Long names in the lower third → text must not overflow its rule (rule width follows text width).
- ProRes alpha actually present → `ffprobe` must report `yuva444p12le` / `pix_fmt` with alpha.

---

### Task 1: Style tokens + easing
**Files:** Create `motion/src/style/tokens.ts`, `motion/src/style/easing.ts`; Test `motion/tests/easing.test.ts`
**Produces:** `COLORS {ink, paper, amber}`, `FPS = 24`, `easeOutExpo(t:number):number`, `easeInExpo`, `progress(frame:number, start:number, duration:number, ease:(t:number)=>number):number` (clamped 0..1).
- [ ] Test: `easeOutExpo(0)===0`, `easeOutExpo(1)===1`, `easeOutExpo(0.5)>0.9`; `progress(5,10,10,easeOutExpo)===0`, `progress(25,10,10,easeOutExpo)===1`.
- [ ] Run `node --test tests/` → FAIL; implement; → PASS; commit.

### Task 2: Blender light plate
**Files:** Create `motion/blender/plate.py`; output `motion/public/plate/####.png` (gitignored)
- [ ] Fluted dark panel (array of half-cylinders), warm area light sweeping left→right over 168 frames, camera slow push (35 mm→ ~38 mm feel), DOF f/2.0, Cycles + OIDN denoise, 1920×1080.
- [ ] Verify: render frames 1, 84, 168 → inspect stills; ribs catch light in sequence, no fireflies, black stays black.
- [ ] Full render in background; commit script.

### Task 3: TitleCard composition
**Files:** Create `motion/src/TitleCard.tsx`, `motion/src/components/MaskLine.tsx`, `motion/src/components/Hairline.tsx`; Modify `motion/src/Root.tsx`
**Consumes:** Task 1 tokens/easing; plate frames via `staticFile('plate/0001.png')`.
- [ ] Beats (frames @24): 0–18 plate only; 10 mono slate types on; 20 "Regan" line mask-reveal; 26 "Strand"; 46 hairline draws; 58 "Productions" mono caps; 70 role line; hold; 150 hard cut to black; 168 end.
- [ ] Verify: `npx remotion still TitleCard --frame=N` for 12, 40, 90, 160 → inspect.

### Task 4: LowerThird composition
**Files:** Create `motion/src/LowerThird.tsx`; Modify `motion/src/Root.tsx`
- [ ] Transparent background, name + role, amber tick, rule width tied to text; in 0–20, hold, out 96–110, 120 frames total. Props `{name, role}` with zod schema for Studio editing.
- [ ] Verify stills over black and over white.

### Task 5: Finish + deliver
**Files:** Create `motion/scripts/finish.sh`; Create `docs/previews/*`
- [ ] Render TitleCard (h264 CRF 16) → ffmpeg grain + warm halation → `out/title-card.mp4`.
- [ ] Render LowerThird as ProRes 4444 with alpha → `out/lower-third.mov`; `ffprobe` shows alpha pix_fmt.
- [ ] Commit preview stills / contact sheet; push.
