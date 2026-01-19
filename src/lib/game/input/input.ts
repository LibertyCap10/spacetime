import type { InputFrame } from './types';
import { ZERO_INPUT, add2, clamp, len2 } from './types';
import type { KeyboardMouse } from './keyboardMouse';
import type { GamepadInput } from './gamepad';
import { get } from 'svelte/store';
import { touchState } from './touchStore';

export function composeInput(src: { kb: KeyboardMouse; gp: GamepadInput }): InputFrame {
  const out: InputFrame = structuredClone(ZERO_INPUT);
  const a = src.kb.consumeFrame();
  const b = src.gp.consumeFrame();
  const t = get(touchState);

  const moveCandidates = [
    { v: a.move, w: len2(a.move) },
    { v: b.move, w: len2(b.move) },
    { v: t.move, w: Math.hypot(t.move.x, t.move.y) }
  ].sort((x, y) => y.w - x.w);

  out.move = moveCandidates[0].v;
  out.look = add2(add2(a.look, b.look), t.look);
  out.look.x = clamp(out.look.x, -6, 6);
  out.look.y = clamp(out.look.y, -6, 6);

  out.fireHeld = a.fireHeld || b.fireHeld || t.fireHeld;
  out.firePressed = a.firePressed || b.firePressed || t.firePressed;
  out.pickupPressed = a.pickupPressed || b.pickupPressed || t.pickupPressed;
  out.usePressed = a.usePressed || b.usePressed || t.usePressed;
  out.pausePressed = a.pausePressed || b.pausePressed || t.pausePressed;
  out.resetPressed = a.resetPressed || b.resetPressed;

  out.anyActed =
    Math.abs(out.move.x) + Math.abs(out.move.y) + Math.abs(out.look.x) + Math.abs(out.look.y) > 0 ||
    out.firePressed ||
    out.pickupPressed ||
    out.usePressed;

  // consume one-shots from touch
  if (t.firePressed || t.pickupPressed || t.usePressed || t.pausePressed) {
    touchState.update((s) => ({ ...s, firePressed: false, pickupPressed: false, usePressed: false, pausePressed: false }));
  }

  return out;
}
