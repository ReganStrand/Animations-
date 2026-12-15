import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { PLATE_FRAMES } from "../style/tokens";

/**
 * A background plate as a numbered PNG sequence (0001.png...). Defaults to the Blender light plate;
 * point `dir` at any other sequence in public/ (e.g. exported RED footage) to reuse the template.
 * Clamps to the last frame.
 */
export const Plate: React.FC<{ dir?: string; offset?: number }> = ({ dir = "plate", offset = 0 }) => {
  const frame = useCurrentFrame();
  const n = Math.min(PLATE_FRAMES, Math.max(1, frame + 1 + offset));
  return (
    <Img
      src={staticFile(`${dir}/${String(n).padStart(4, "0")}.png`)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
};
