import type { InputFrame } from './types';
import { ZERO_INPUT, clamp } from './types';

export type GamepadInput = {
  connected: boolean;
  id?: string;
  consumeFrame(): InputFrame;
};

function axis(g: Gamepad, i: number) {
  return g.axes?.[i] ?? 0;
}

function btn(g: Gamepad, i: number) {
  const b = g.buttons?.[i];
  if (!b) return { pressed: false, value: 0 };
  return { pressed: !!b.pressed, value: b.value ?? 0 };
}

export function createGamepadInput(): GamepadInput {
  let lastButtons = new Map<number, boolean>();
  let id: string | undefined;

  function getGamepad(): Gamepad | null {
    const gps = navigator.getGamepads?.();
    if (!gps) return null;
    for (const g of gps) {
      if (g && g.mapping === 'standard') return g;
    }
    for (const g of gps) {
      if (g) return g;
    }
    return null;
  }

  function consumeFrame(): InputFrame {
    const out: InputFrame = structuredClone(ZERO_INPUT);
    const g = getGamepad();
    if (!g) return out;
    id = g.id;

    const lx = axis(g, 0);
    const ly = axis(g, 1);
    const rx = axis(g, 2);
    const ry = axis(g, 3);

    const dead = 0.12;
    const dz = (v: number) => (Math.abs(v) < dead ? 0 : v);

    out.move.x = clamp(dz(lx), -1, 1);
    out.move.y = clamp(-dz(ly), -1, 1);

    out.look.x = dz(rx) * 2.2;
    out.look.y = dz(ry) * 2.2;

    const rt = btn(g, 7);
    const a = btn(g, 0);
    const x = btn(g, 2);
    const lb = btn(g, 4);
    const start = btn(g, 9);

    const fireHeld = rt.value > 0.25 || a.pressed;
    out.fireHeld = fireHeld;

    const nowFirePressed = fireHeld && !lastButtons.get(9999);
    out.firePressed = nowFirePressed;

    const pickupNow = x.pressed || lb.pressed;
    out.pickupPressed = pickupNow && !lastButtons.get(2);

    out.usePressed = a.pressed && !lastButtons.get(0);
    out.pausePressed = start.pressed && !lastButtons.get(9);

    out.anyActed =
      Math.abs(out.move.x) + Math.abs(out.move.y) + Math.abs(out.look.x) + Math.abs(out.look.y) > 0 ||
      out.firePressed ||
      out.pickupPressed ||
      out.usePressed;

    lastButtons.set(9999, fireHeld);
    lastButtons.set(0, a.pressed);
    lastButtons.set(2, x.pressed);
    lastButtons.set(9, start.pressed);

    return out;
  }

  return {
    get connected() {
      return getGamepad() != null;
    },
    get id() {
      return id;
    },
    consumeFrame
  };
}
