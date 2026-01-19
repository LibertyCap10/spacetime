<script lang="ts">
  import { goto } from '$app/navigation';
  import { settings } from '$lib/stores/settings';
  import { onMount } from 'svelte';

  let hasGamepad = false;
  let gamepadId = '';

  onMount(() => {
    const tick = () => {
      const gps = navigator.getGamepads?.() ?? [];
      const g = [...gps].find(Boolean) as Gamepad | undefined;
      hasGamepad = !!g;
      gamepadId = g?.id ?? '';
      requestAnimationFrame(tick);
    };
    tick();
  });

  const start = () => goto('/game');
  const toggleTouch = () => settings.update((s) => ({ ...s, showTouchControls: !s.showTouchControls }));
</script>

<div class="min-h-screen safe-pad flex items-center justify-center bg-black text-white">
  <div class="w-full max-w-xl px-6">
    <div class="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight">SpaceTime</h1>
          <p class="mt-1 text-sm text-white/70">Time moves when you move.</p>
        </div>
        <div class="h-12 w-12 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
          <div class="h-0 w-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[18px] border-b-red-500"></div>
        </div>
      </div>

      <div class="mt-6 grid gap-3">
        <button class="w-full rounded-2xl bg-white text-black py-3 font-medium hover:bg-white/90 active:scale-[0.99]" on:click={start}>
          Play
        </button>

        <button class="w-full rounded-2xl border border-white/15 bg-white/5 py-3 font-medium hover:bg-white/10" on:click={toggleTouch}>
          Toggle touch controls default
        </button>

        <div class="mt-2 rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-white/80">
          <div class="font-medium text-white">Controls</div>
          <ul class="mt-2 space-y-1 text-white/75">
            <li><span class="text-white">Desktop:</span> WASD + mouse look, LMB shoot, RMB/E pickup, Space throw</li>
            <li><span class="text-white">Mobile:</span> left stick move, right stick look, buttons</li>
            <li><span class="text-white">Controller:</span> LS move, RS look, RT/A shoot, X/LB pickup, Start pause</li>
          </ul>
          {#if hasGamepad}
            <div class="mt-3 text-xs text-emerald-300">Controller detected: {gamepadId}</div>
          {/if}
        </div>
      </div>

      <div class="mt-6 text-xs text-white/50">Tip: stand still to freeze bullets. Move/aim/shoot to advance time.</div>
    </div>
  </div>
</div>
