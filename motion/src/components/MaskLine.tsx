import React from "react";
import { useCurrentFrame } from "remotion";
import { easeInExpo, easeOutExpo, progress } from "../style/easing";

type Props = {
  children: React.ReactNode;
  /** Frame the line starts rising into its mask. */
  start: number;
  duration?: number;
  /** Optional frame the line starts dropping out of its mask. */
  exitAt?: number;
  exitDuration?: number;
  /** Letter-spacing (em) at the start and end of the reveal: type "tightens" as it lands. */
  trackFrom?: number;
  trackTo?: number;
  style?: React.CSSProperties;
};

/** A line of type that rises out of a hard mask. No opacity fade: it's either behind the mask or not. */
export const MaskLine: React.FC<Props> = ({
  children,
  start,
  duration = 22,
  exitAt,
  exitDuration = 10,
  trackFrom,
  trackTo,
  style,
}) => {
  const frame = useCurrentFrame();
  const enter = progress(frame, start, duration, easeOutExpo);
  const exit = exitAt === undefined ? 0 : progress(frame, exitAt, exitDuration, easeInExpo);
  // Exit travels further than entry so descenders clear the mask padding too.
  const y = (1 - enter) * 105 - exit * 140;
  const tracking =
    trackFrom !== undefined && trackTo !== undefined ? trackFrom + (trackTo - trackFrom) * enter : undefined;
  return (
    // Padding gives descenders (g, y, p) room inside the mask; the negative margin keeps layout unchanged.
    <div style={{ overflow: "hidden", paddingBottom: "0.24em", marginBottom: "-0.24em" }}>
      <div
        style={{
          transform: `translateY(${y}%)`,
          letterSpacing: tracking === undefined ? undefined : `${tracking}em`,
          willChange: "transform",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};
