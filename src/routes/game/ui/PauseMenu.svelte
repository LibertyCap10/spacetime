<script lang="ts">
  export let onResume: () => void;
  export let onReset: () => void;
  export let onExit: () => void;
  export let onToggleTouch: () => void;
</script>

<div class="pointer-events-auto absolute inset-0 flex items-center justify-center bg-black/70">
  <div class="w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-6">
    <div class="text-2xl font-semibold">Paused</div>
    <div class="mt-4 grid gap-3">
      <button class="rounded-2xl bg-white text-black py-3 font-medium" on:click={onResume}>Resume</button>
      <button class="rounded-2xl border border-white/15 bg-white/5 py-3 font-medium" on:click={onToggleTouch}>Toggle touch controls</button>
      <button class="rounded-2xl border border-white/15 bg-white/5 py-3 font-medium" on:click={onReset}>Reset run</button>
      <button class="rounded-2xl border border-white/15 bg-white/5 py-3 font-medium" on:click={onExit}>Exit to title</button>
    </div>
  </div>
</div>
