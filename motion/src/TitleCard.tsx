import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Plate } from "./components/Plate";
import { MaskLine } from "./components/MaskLine";
import { Wipe } from "./components/Wipe";
import { Hairline } from "./components/Hairline";
import { TypeOn } from "./components/TypeOn";
import { COLORS, FONTS, FPS, HEIGHT, SAFE, TITLE_FRAMES, WIDTH } from "./style/tokens";
import { easeInExpo, easeOutExpo, progress } from "./style/easing";

// Beat sheet (frames @ 24 fps). Deliberately uneven: nothing lands on a grid.
const BEAT = {
  barsOpen: 2,
  slate: 16,
  regan: 26,
  strand: 33,
  rule: 52,
  productions: 57,
  role: 71,
  exitType: 144,
  barsClose: 155,
} as const;

const APERTURE = 2.39;
const BAR = (HEIGHT - WIDTH / APERTURE) / 2; // ~138 px each at 1920x1080

const timecode = (frame: number) => {
  const ff = frame % FPS;
  const totalS = Math.floor(frame / FPS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `01:00:${pad(totalS)}:${pad(ff)}`;
};

const Letterbox: React.FC = () => {
  const frame = useCurrentFrame();
  const open = progress(frame, BEAT.barsOpen, 26, easeOutExpo);
  const close = progress(frame, BEAT.barsClose, 9, easeInExpo);
  const h = HEIGHT / 2 - (HEIGHT / 2 - BAR) * open + (HEIGHT / 2 - BAR) * close;
  // Pure black: a matte, not a UI panel. Any lift here reads as a seam against the plate's blacks.
  const bar: React.CSSProperties = { position: "absolute", left: 0, right: 0, height: h, background: "#000" };
  return (
    <>
      <div style={{ ...bar, top: 0 }} />
      <div style={{ ...bar, bottom: 0 }} />
    </>
  );
};

const meta: React.CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: 15,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  color: COLORS.paperDim,
};

const Slate: React.FC = () => {
  const frame = useCurrentFrame();
  const gone = frame >= BEAT.barsClose; // hard off, like a monitor overlay toggled
  if (gone) return null;
  const row = (top: number): React.CSSProperties => ({
    position: "absolute",
    top,
    left: SAFE.x,
    right: SAFE.x,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: BAR,
  });
  return (
    <>
      <div style={row(0)}>
        <TypeOn text="RSP — Title 01" start={BEAT.slate} style={meta} />
        <span style={{ ...meta, visibility: frame >= BEAT.slate + 6 ? "visible" : "hidden" }}>
          <span style={{ color: COLORS.amber }}>● </span>
          {timecode(frame)}
        </span>
      </div>
      <div style={row(HEIGHT - BAR)}>
        <TypeOn text="Commercial · Brand · Film" start={BEAT.slate + 5} style={meta} />
        <TypeOn text="2.39:1 — 24p" start={BEAT.slate + 9} style={meta} />
      </div>
    </>
  );
};

/** Negative fill: a soft flag on the left of frame, like a solid off-camera, so type sits in shadow. */
const NegativeFill: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 70% 95% at 12% 62%, rgba(10,10,11,0.86) 0%, rgba(10,10,11,0.5) 45%, rgba(10,10,11,0) 75%)",
    }}
  />
);

const TypeBlock: React.FC = () => {
  const frame = useCurrentFrame();
  // A living hold: the block drifts like a slow push, so nothing is ever fully static.
  const drift = Math.min(1, Math.max(0, (frame - BEAT.regan) / (BEAT.exitType - BEAT.regan)));
  const display: React.CSSProperties = {
    fontFamily: FONTS.display,
    fontWeight: 300,
    fontSize: 212,
    lineHeight: 0.9,
    color: COLORS.paper,
  };
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        bottom: BAR + 92,
        transform: `translateX(${-12 * drift}px) scale(${1 + 0.014 * drift})`,
        transformOrigin: "left bottom",
      }}
    >
      <MaskLine start={BEAT.regan} exitAt={BEAT.exitType} trackFrom={0.01} trackTo={-0.045} style={display}>
        Regan
      </MaskLine>
      <MaskLine start={BEAT.strand} exitAt={BEAT.exitType + 3} trackFrom={0.01} trackTo={-0.045} style={display}>
        Strand
      </MaskLine>
      <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 34, marginLeft: 8 }}>
        <Hairline start={BEAT.rule} exitAt={BEAT.exitType + 5} color={COLORS.amber} width={84} />
        <Wipe start={BEAT.productions} exitAt={BEAT.exitType + 4}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 22, letterSpacing: "0.42em", color: COLORS.paper }}>
            PRODUCTIONS
          </span>
        </Wipe>
      </div>
      <div style={{ marginTop: 22, marginLeft: 8 }}>
        <MaskLine start={BEAT.role} duration={18} exitAt={BEAT.exitType + 6} exitDuration={8}>
          <span style={{ fontFamily: FONTS.display, fontWeight: 300, fontSize: 30, color: COLORS.paperDim }}>
            Creative Director&nbsp;&nbsp;·&nbsp;&nbsp;Producer
          </span>
        </MaskLine>
      </div>
    </div>
  );
};

export const TitleCard: React.FC<{ plateDir?: string }> = ({ plateDir }) => {
  return (
    <AbsoluteFill style={{ background: COLORS.ink }}>
      <Plate dir={plateDir} />
      <NegativeFill />
      <CameraMotionBlur shutterAngle={180} samples={8}>
        <AbsoluteFill>
          <TypeBlock />
        </AbsoluteFill>
      </CameraMotionBlur>
      <Letterbox />
      <Slate />
    </AbsoluteFill>
  );
};

export const TITLE = { id: "TitleCard", durationInFrames: TITLE_FRAMES, fps: FPS, width: WIDTH, height: HEIGHT };
