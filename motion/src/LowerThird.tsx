import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { MaskLine } from "./components/MaskLine";
import { Wipe } from "./components/Wipe";
import { Hairline } from "./components/Hairline";
import { COLORS, FONTS, FPS, HEIGHT, SAFE, WIDTH } from "./style/tokens";
import { easeInExpo, easeOutExpo, progress } from "./style/easing";

export const lowerThirdSchema = z.object({
  name: z.string(),
  role: z.string(),
  accent: zColor(),
  /** "light" type for dark/mid footage, "dark" type for bright footage (skies, white walls). */
  tone: z.enum(["light", "dark"]),
});

type Props = z.infer<typeof lowerThirdSchema>;

const IN = 4;
const OUT = 98;
export const LOWER_THIRD_FRAMES = 120;

/** Vertical amber tick that grows down, then retracts up. */
const Tick: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const grow = progress(frame, IN, 16, easeOutExpo);
  const shrink = progress(frame, OUT + 6, 9, easeInExpo);
  return (
    <div
      style={{
        width: 3,
        alignSelf: "stretch",
        background: color,
        transform: `scaleY(${grow * (1 - shrink)})`,
        transformOrigin: shrink > 0 ? "bottom" : "top",
      }}
    />
  );
};

export const LowerThird: React.FC<Props> = ({ name, role, accent, tone }) => {
  // Soft contact shadow (not a glow) so paper-colored type survives bright footage.
  const dark = tone === "dark";
  const shadow = dark ? "none" : "0 1px 2px rgba(0,0,0,0.35), 0 2px 18px rgba(0,0,0,0.28)";
  const ink = dark ? COLORS.ink : COLORS.paper;
  const rule = dark ? "rgba(10,10,11,0.35)" : "rgba(237,233,227,0.45)";
  return (
    <AbsoluteFill>
      <CameraMotionBlur shutterAngle={180} samples={8}>
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: SAFE.x,
              bottom: SAFE.y + 40,
              display: "flex",
              gap: 26,
            }}
          >
            <Tick color={accent} />
            {/* inline-flex column: the rule's 100% width follows the longest line of text */}
            <div style={{ display: "inline-flex", flexDirection: "column", paddingTop: 2 }}>
              <MaskLine start={IN + 3} duration={20} exitAt={OUT} trackFrom={0.02} trackTo={-0.02}>
                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontWeight: 500,
                    fontSize: 52,
                    lineHeight: 1.05,
                    color: ink,
                    textShadow: shadow,
                    whiteSpace: "nowrap",
                  }}
                >
                  {name}
                </span>
              </MaskLine>
              <div style={{ margin: "16px 0 14px" }}>
                <Hairline start={IN + 9} duration={22} exitAt={OUT + 3} color={rule} thickness={1.5} />
              </div>
              <Wipe start={IN + 14} duration={18} exitAt={OUT + 2}>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 17,
                    letterSpacing: "0.26em",
                    textTransform: "uppercase",
                    color: ink,
                    opacity: dark ? 0.72 : 0.78,
                    textShadow: shadow,
                    whiteSpace: "nowrap",
                  }}
                >
                  {role}
                </span>
              </Wipe>
            </div>
          </div>
        </AbsoluteFill>
      </CameraMotionBlur>
    </AbsoluteFill>
  );
};

export const LOWER = { id: "LowerThird", durationInFrames: LOWER_THIRD_FRAMES, fps: FPS, width: WIDTH, height: HEIGHT };
