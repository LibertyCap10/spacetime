import { writable } from 'svelte/store';

export type Settings = {
  showTouchControls: boolean;
  mouseSensitivity: number;
  invertY: boolean;
  qualityScale: number; // 0.5..1
};

const DEFAULTS: Settings = {
  showTouchControls: true,
  mouseSensitivity: 0.9,
  invertY: false,
  qualityScale: 1
};

function load(): Settings {
  try {
    const raw = localStorage.getItem('spacetime_settings');
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

export const settings = writable<Settings>(DEFAULTS);

if (typeof window !== 'undefined') {
  settings.set(load());
  settings.subscribe((v) => {
    try {
      localStorage.setItem('spacetime_settings', JSON.stringify(v));
    } catch {
      // ignore
    }
  });
}
