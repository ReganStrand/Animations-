import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FPS = 24;
export const WIDTH = 1920;
export const HEIGHT = 1080;
// Keep in sync with FRAMES in blender/plate.py.
export const TITLE_FRAMES = 168;
export const PLATE_FRAMES = 168;

export const COLORS = {
  ink: "#0A0A0B",
  paper: "#EDE9E3",
  amber: "#E0A458",
  // Paper at reduced strength for secondary type. Alpha, not a new color.
  paperDim: "rgba(237, 233, 227, 0.56)",
} as const;

// Fonts are bundled in public/fonts (Geist, SIL Open Font License) so renders never depend on
// the network. loadFont() holds the render until each face is ready.
export const FONTS = { display: "Geist", mono: "Geist Mono" } as const;
loadFont({ family: FONTS.display, url: staticFile("fonts/Geist-Light.woff2"), weight: "300" });
loadFont({ family: FONTS.display, url: staticFile("fonts/Geist-Medium.woff2"), weight: "500" });
loadFont({ family: FONTS.mono, url: staticFile("fonts/GeistMono-Regular.woff2"), weight: "400" });

// Safe margins for broadcast/commercial: ~6% horizontal, ~9% vertical at 1080p.
export const SAFE = { x: 120, y: 96 } as const;
