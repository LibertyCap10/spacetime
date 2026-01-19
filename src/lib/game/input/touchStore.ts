import { writable } from 'svelte/store';
import type { Vec2 } from './types';

export type TouchState = {
  move: Vec2;
  look: Vec2;
  fireHeld: boolean;
  firePressed: boolean;
  pickupPressed: boolean;
  usePressed: boolean;
  pausePressed: boolean;
};

export const touchState = writable<TouchState>({
  move: { x: 0, y: 0 },
  look: { x: 0, y: 0 },
  fireHeld: false,
  firePressed: false,
  pickupPressed: false,
  usePressed: false,
  pausePressed: false
});
