import React from "react";
import { useCurrentFrame } from "remotion";
import { easeInExpo, easeOutExpo, progress } from "../style/easing";

type Props = {
  start: number;
  duration?: number;
  exitAt?: number;
  exitDuration?: number;
  color: string;
  thickness?: number;
  /** Width as any CSS length; "100%" follows the parent (e.g. the text above it). */
  width?: number | string;
};

/** A rule that draws from the left and retracts to the right. */
export const Hairline: React.FC<Props> = ({
  start,
  duration = 20,
  exitAt,
  exitDuration = 10,
  color,
  thickness = 2,
  width = "100%",
}) => {
  const frame = useCurrentFrame();
  const enter = progress(frame, start, duration, easeOutExpo);
  const exit = exitAt === undefined ? 0 : progress(frame, exitAt, exitDuration, easeInExpo);
  const drawn = enter * (1 - exit);
  return (
    <div
      style={{
        width,
        height: thickness,
        background: color,
        transform: `scaleX(${drawn})`,
        transformOrigin: exit > 0 ? "right center" : "left center",
      }}
    />
  );
};
