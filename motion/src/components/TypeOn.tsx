import React from "react";
import { useCurrentFrame } from "remotion";

type Props = { text: string; start: number; framesPerChar?: number; style?: React.CSSProperties };

/** Mono metadata typed on one character at a time, like a slate or camera overlay. */
export const TypeOn: React.FC<Props> = ({ text, start, framesPerChar = 0.75, style }) => {
  const frame = useCurrentFrame();
  const count = Math.max(0, Math.floor((frame - start) / framesPerChar));
  const shown = text.slice(0, count);
  // Keep layout stable: reserve the full width with invisible remaining chars.
  return (
    <span style={{ whiteSpace: "pre", ...style }}>
      {shown}
      <span style={{ visibility: "hidden" }}>{text.slice(count)}</span>
    </span>
  );
};
