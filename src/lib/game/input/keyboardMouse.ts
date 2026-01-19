import type { InputFrame, Vec2 } from './types';
import { ZERO_INPUT, clamp } from './types';

export type KeyboardMouse = {
  attach(el: HTMLElement): void;
  detach(): void;
  setPointerLockEnabled(v: boolean): void;
  getPointerLocked(): boolean;
  consumeFrame(): InputFrame;
};

export function createKeyboardMouse(opts: {
  mouseSensitivity: () => number;
  invertY: () => boolean;
}): KeyboardMouse {
  let keys = new Set<string>();
  let pointerLockEnabled = false;
  let pointerLocked = false;
  let mouseDelta: Vec2 = { x: 0, y: 0 };
  let fireHeld = false;
  let firePressed = false;
  let pickupPressed = false;
  let usePressed = false;
  let pausePressed = false;
  let resetPressed = false;

  const onKeyDown = (e: KeyboardEvent) => {
    keys.add(e.code);
    if (e.code === 'Escape') pausePressed = true;
    if (e.code === 'KeyR') resetPressed = true;
    if (e.code === 'KeyE') pickupPressed = true;
    if (e.code === 'Space') usePressed = true;
  };
  const onKeyUp = (e: KeyboardEvent) => {
    keys.delete(e.code);
  };

  const onMouseDown = (e: MouseEvent) => {
    if (e.button === 0) {
      fireHeld = true;
      firePressed = true;
    }
    if (e.button === 2) pickupPressed = true;
  };
  const onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) fireHeld = false;
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!pointerLocked) return;
    mouseDelta.x += e.movementX;
    mouseDelta.y += e.movementY;
  };

  const onContextMenu = (e: Event) => e.preventDefault();
  const onPointerLockChange = () => {
    pointerLocked = document.pointerLockElement != null;
  };

  let el: HTMLElement | null = null;

  function attach(target: HTMLElement) {
    el = target;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    target.addEventListener('click', () => {
      if (!pointerLockEnabled) return;
      target.requestPointerLock?.();
    });
  }

  function detach() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('contextmenu', onContextMenu);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    el = null;
    keys = new Set();
  }

  function consumeFrame(): InputFrame {
    const out: InputFrame = structuredClone(ZERO_INPUT);
    const forward = (keys.has('KeyW') ? 1 : 0) + (keys.has('ArrowUp') ? 1 : 0) - ((keys.has('KeyS') ? 1 : 0) + (keys.has('ArrowDown') ? 1 : 0));
    const strafe = (keys.has('KeyD') ? 1 : 0) + (keys.has('ArrowRight') ? 1 : 0) - ((keys.has('KeyA') ? 1 : 0) + (keys.has('ArrowLeft') ? 1 : 0));

    out.move.x = clamp(strafe, -1, 1);
    out.move.y = clamp(forward, -1, 1);

    const sens = opts.mouseSensitivity();
    const inv = opts.invertY() ? -1 : 1;
    out.look.x = mouseDelta.x * 0.0022 * sens;
    out.look.y = mouseDelta.y * 0.0022 * sens * inv;

    out.fireHeld = fireHeld;
    out.firePressed = firePressed;
    out.pickupPressed = pickupPressed;
    out.usePressed = usePressed;
    out.pausePressed = pausePressed;
    out.resetPressed = resetPressed;

    out.anyActed =
      Math.abs(out.move.x) + Math.abs(out.move.y) + Math.abs(out.look.x) + Math.abs(out.look.y) > 0 ||
      out.firePressed ||
      out.pickupPressed ||
      out.usePressed;

    mouseDelta = { x: 0, y: 0 };
    firePressed = false;
    pickupPressed = false;
    usePressed = false;
    pausePressed = false;
    resetPressed = false;

    return out;
  }

  return {
    attach,
    detach,
    setPointerLockEnabled(v) {
      pointerLockEnabled = v;
    },
    getPointerLocked() {
      return pointerLocked;
    },
    consumeFrame
  };
}
