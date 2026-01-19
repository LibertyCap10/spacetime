<script lang="ts">
  export let snapshot: import('$lib/game/core/types').Snapshot;
  export let onPause: () => void;

  const fmt = (n: number) => (n < 10 ? `0${n.toFixed(0)}` : n.toFixed(0));
</script>

<div class="pointer-events-none absolute inset-0 safe-pad">
  <div class="pointer-events-auto absolute left-4 top-4 flex gap-2">
    <button class="rounded-2xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium hover:bg-white/10" on:click={onPause}>Pause</button>
  </div>

  <div class="absolute right-4 top-4 text-right text-sm">
    <div class="font-semibold">Kills: {snapshot.kills}</div>
    <div class="text-white/70">Time: {snapshot.timeSurvived.toFixed(1)}s</div>
    <div class="text-white/60 text-xs">TimeScale: {(snapshot.timeScale * 100).toFixed(0)}%</div>
  </div>

  <div class="absolute left-1/2 -translate-x-1/2 top-4 text-xs text-white/70">
    move to move time
  </div>

  <div class="absolute left-1/2 -translate-x-1/2 bottom-5 text-xs text-white/60">
    WASD / sticks • click/RT shoot • E/right click/X pickup • Space throw
  </div>
</div>
