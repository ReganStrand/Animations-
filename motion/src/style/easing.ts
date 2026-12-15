// Motion rules for the Quiet Modern system.
// Moves are fast-out with a long settle (expo), never symmetric ease-in-out.
export type Ease = (t: number) => number;

export const easeOutExpo: Ease = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInExpo: Ease = (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10));
// Slightly softer settle for small type; still front-loaded.
export const easeOutQuart: Ease = (t) => 1 - Math.pow(1 - t, 4);

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Eased 0..1 progress of a move that starts at `start` and lasts `duration` frames. */
export const progress = (frame: number, start: number, duration: number, ease: Ease): number =>
  ease(clamp01((frame - start) / duration));
