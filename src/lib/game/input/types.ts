export type Vec2 = { x: number; y: number };

export type InputFrame = {
  move: Vec2;
  look: Vec2;
  firePressed: boolean;
  fireHeld: boolean;
  pickupPressed: boolean;
  usePressed: boolean;
  pausePressed: boolean;
  resetPressed: boolean;
  anyActed: boolean;
};

export const ZERO_INPUT: InputFrame = {
  move: { x: 0, y: 0 },
  look: { x: 0, y: 0 },
  firePressed: false,
  fireHeld: false,
  pickupPressed: false,
  usePressed: false,
  pausePressed: false,
  resetPressed: false,
  anyActed: false
};

export function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

export function add2(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function len2(v: Vec2) {
  return Math.hypot(v.x, v.y);
}
