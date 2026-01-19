<script lang="ts">
  import { touchState } from '$lib/game/input/touchStore';
  import { onDestroy } from 'svelte';

  // Simple dual-stick (left move, right look) + buttons
  let left: HTMLDivElement;
  let right: HTMLDivElement;

  type Stick = {
    active: boolean;
    id: number | null;
    cx: number;
    cy: number;
    vx: number;
    vy: number;
  };

  let L: Stick = { active: false, id: null, cx: 0, cy: 0, vx: 0, vy: 0 };
  let R: Stick = { active: false, id: null, cx: 0, cy: 0, vx: 0, vy: 0 };

  const MAX = 44;

  function clamp(n: number, a: number, b: number) {
    return Math.max(a, Math.min(b, n));
  }

  function setMoveLook() {
    touchState.update((s) => ({
      ...s,
      move: { x: L.vx, y: L.vy },
      look: { x: R.vx * 2.6, y: R.vy * 2.6 }
    }));
  }

  function startStick(e: TouchEvent, which: 'L' | 'R') {
    const t = e.changedTouches[0];
    const el = which === 'L' ? left : right;
    const r = el.getBoundingClientRect();
    const cx = t.clientX;
    const cy = t.clientY;

    if (which === 'L') {
      L = { active: true, id: t.identifier, cx, cy, vx: 0, vy: 0 };
    } else {
      R = { active: true, id: t.identifier, cx, cy, vx: 0, vy: 0 };
    }

    setMoveLook();
  }

  function moveStick(e: TouchEvent) {
    for (const t of Array.from(e.changedTouches)) {
      if (L.active && L.id === t.identifier) {
        const dx = t.clientX - L.cx;
        const dy = t.clientY - L.cy;
        L.vx = clamp(dx / MAX, -1, 1);
        L.vy = clamp(-dy / MAX, -1, 1);
      }
      if (R.active && R.id === t.identifier) {
        const dx = t.clientX - R.cx;
        const dy = t.clientY - R.cy;
        R.vx = clamp(dx / MAX, -1, 1);
        R.vy = clamp(dy / MAX, -1, 1);
      }
    }
    setMoveLook();
  }

  function endStick(e: TouchEvent) {
    for (const t of Array.from(e.changedTouches)) {
      if (L.active && L.id === t.identifier) L = { active: false, id: null, cx: 0, cy: 0, vx: 0, vy: 0 };
      if (R.active && R.id === t.identifier) R = { active: false, id: null, cx: 0, cy: 0, vx: 0, vy: 0 };
    }
    setMoveLook();
  }

  function press(key: 'firePressed' | 'pickupPressed' | 'usePressed' | 'pausePressed') {
    touchState.update((s) => ({ ...s, [key]: true } as any));
    requestAnimationFrame(() => {
      touchState.update((s) => ({ ...s, [key]: false } as any));
    });
  }

  function setHeldFire(v: boolean) {
    touchState.update((s) => ({ ...s, fireHeld: v, firePressed: v ? true : s.firePressed }));
    if (v) {
      requestAnimationFrame(() => touchState.update((s) => ({ ...s, firePressed: false })));
    }
  }

  // Prevent passive scroll
  const prevent = (e: TouchEvent) => e.preventDefault();
  window.addEventListener('touchmove', prevent, { passive: false });
  onDestroy(() => window.removeEventListener('touchmove', prevent as any));
</script>

<div class="pointer-events-auto absolute inset-0">
  <!-- Left stick -->
  <div class="absolute bottom-6 left-6" bind:this={left} on:touchstart={(e) => startStick(e, 'L')} on:touchmove={moveStick} on:touchend={endStick} on:touchcancel={endStick}>
    <div class="h-28 w-28 rounded-full border border-white/15 bg-white/5"></div>
  </div>

  <!-- Right stick -->
  <div class="absolute bottom-6 right-6" bind:this={right} on:touchstart={(e) => startStick(e, 'R')} on:touchmove={moveStick} on:touchend={endStick} on:touchcancel={endStick}>
    <div class="h-28 w-28 rounded-full border border-white/15 bg-white/5"></div>
  </div>

  <!-- Buttons -->
  <div class="absolute right-6 bottom-[9.5rem] flex flex-col gap-3">
    <button class="rounded-2xl border border-white/15 bg-white/10 px-5 py-3 font-medium" on:pointerdown={() => setHeldFire(true)} on:pointerup={() => setHeldFire(false)} on:pointercancel={() => setHeldFire(false)}>
      Shoot
    </button>
    <div class="flex gap-3">
      <button class="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 font-medium" on:click={() => press('pickupPressed')}>Pickup</button>
      <button class="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 font-medium" on:click={() => press('usePressed')}>Throw</button>
    </div>
    <button class="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 font-medium" on:click={() => press('pausePressed')}>Pause</button>
  </div>
</div>
