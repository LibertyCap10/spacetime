<script lang="ts">
  import GameView from './GameView.svelte';
  import HUD from './ui/HUD.svelte';
  import PauseMenu from './ui/PauseMenu.svelte';
  import TouchControls from './ui/TouchControls.svelte';
  import { settings } from '$lib/stores/settings';
  import { get } from 'svelte/store';

  let snapshot: import('$lib/game/core/types').Snapshot | null = null;
  let paused = false;
  let dead = false;

  const onSnapshot = (e: CustomEvent<import('$lib/game/core/types').Snapshot>) => {
    snapshot = e.detail;
    paused = snapshot.paused;
    dead = snapshot.dead;
  };

  const togglePause = () => window.dispatchEvent(new CustomEvent('spacetime-toggle-pause'));
  const reset = () => window.dispatchEvent(new CustomEvent('spacetime-reset'));
  const exit = () => window.dispatchEvent(new CustomEvent('spacetime-exit'));
  const toggleTouch = () => settings.update((s) => ({ ...s, showTouchControls: !s.showTouchControls }));
</script>

<div class="relative h-[100svh] w-screen overflow-hidden bg-black text-white">
  <GameView on:snapshot={onSnapshot} />

  {#if snapshot}
    <HUD {snapshot} onPause={togglePause} />
  {/if}

  {#if get(settings).showTouchControls}
    <TouchControls />
  {/if}

  {#if paused}
    <PauseMenu onResume={togglePause} onReset={reset} onExit={exit} onToggleTouch={toggleTouch} />
  {/if}

  {#if dead}
    <div class="pointer-events-auto absolute inset-0 flex items-center justify-center bg-black/60">
      <div class="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
        <div class="text-2xl font-semibold">Shattered.</div>
        <div class="mt-2 text-sm text-white/70">Tap / click / press any action to restart.</div>
        <div class="mt-4 flex gap-3 justify-center">
          <button class="rounded-2xl bg-white text-black px-4 py-2 font-medium" on:click={reset}>Restart</button>
          <button class="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 font-medium" on:click={exit}>Main menu</button>
        </div>
      </div>
    </div>
  {/if}
</div>
