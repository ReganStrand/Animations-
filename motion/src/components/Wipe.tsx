import React from "react";
import { useCurrentFrame } from "remotion";
import { easeInExpo, easeOutQuart, progress } from "../style/easing";

type Props = {
  children: React.ReactNode;
  start: number;
  duration?: number;
  exitAt?: number;
  exitDuration?: number;
  style?: React.CSSProperties;
};

/** Reveals content left-to-right with a hard clip edge; exits by clipping away to the right. */
export const Wipe: React.FC<Props> = ({ children, start, duration = 16, exitAt, exitDuration = 8, style }) => {
  const frame = useCurrentFrame();
  const enter = progress(frame, start, duration, easeOutQuart);
  const exit = exitAt === undefined ? 0 : progress(frame, exitAt, exitDuration, easeInExpo);
  const right = (1 - enter) * 100;
  const left = exit * 100;
  return <div style={{ clipPath: `inset(0 ${right}% 0 ${left}%)`, ...style }}>{children}</div>;
};
