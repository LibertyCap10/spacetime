<script lang="ts">
  import { onDestroy, onMount, createEventDispatcher } from 'svelte';
  import { Canvas, T } from '@threlte/core';
  import * as THREE from 'three';
  import { settings } from '$lib/stores/settings';
  import { get } from 'svelte/store';

  import { createKeyboardMouse } from '$lib/game/input/keyboardMouse';
  import { createGamepadInput } from '$lib/game/input/gamepad';
  import { composeInput } from '$lib/game/input/input';
  import { touchState } from '$lib/game/input/touchStore';
  import { createEngine } from '$lib/game/core/engine';
  import type { Snapshot } from '$lib/game/core/types';

  const dispatch = createEventDispatcher<{ snapshot: Snapshot }>();

  let container: HTMLDivElement;
  let snap: Snapshot | null = null;
  let engine: Awaited<ReturnType<typeof createEngine>> | null = null;

  let kb = createKeyboardMouse({
    mouseSensitivity: () => get(settings).mouseSensitivity,
    invertY: () => get(settings).invertY
  });
  let gp = createGamepadInput();

  let raf = 0;
  let last = 0;

  function applyCamera(camera: THREE.PerspectiveCamera) {
    if (!snap) return;
    camera.position.set(snap.camera.pos.x, snap.camera.pos.y, snap.camera.pos.z);
    camera.rotation.set(snap.camera.pitch, snap.camera.yaw, 0, 'YXZ');
  }

  async function startEngine() {
    engine = await createEngine({});
    snap = engine.snapshot;
    dispatch('snapshot', engine.snapshot);

    last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (engine) {
        const input = composeInput({ kb, gp });
        engine.tick(dt, input);
        snap = engine.snapshot;
        dispatch('snapshot', engine.snapshot);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  function exitToMenu() {
    window.location.href = '/';
  }

  onMount(() => {
    kb.setPointerLockEnabled(true);
    kb.attach(container);

    const onTogglePause = () => {
      touchState.update((s) => ({ ...s, pausePressed: true }));
      requestAnimationFrame(() => touchState.update((s) => ({ ...s, pausePressed: false })));
    };
    const onReset = () => engine?.reset();
    const onExit = () => exitToMenu();

    window.addEventListener('spacetime-toggle-pause', onTogglePause as any);
    window.addEventListener('spacetime-reset', onReset as any);
    window.addEventListener('spacetime-exit', onExit as any);

    startEngine();

    return () => {
      window.removeEventListener('spacetime-toggle-pause', onTogglePause as any);
      window.removeEventListener('spacetime-reset', onReset as any);
      window.removeEventListener('spacetime-exit', onExit as any);
    };
  });

  onDestroy(() => {
    cancelAnimationFrame(raf);
    kb.detach();
  });

  const floorMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, metalness: 0 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#e6e6e6', roughness: 0.95, metalness: 0 });
  const enemyMat = new THREE.MeshStandardMaterial({ color: '#ff003c', roughness: 0.4, metalness: 0.05 });
  const bulletMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.3, metalness: 0.2 });
  const shardMat = new THREE.MeshStandardMaterial({ color: '#d9d9d9', roughness: 0.6, metalness: 0.1 });
</script>

<div bind:this={container} class="absolute inset-0">
  <Canvas
    clearColor="#000000"
    dpr={Math.min(2, (typeof window !== 'undefined' ? window.devicePixelRatio : 1) * get(settings).qualityScale)}
    on:created={(e) => {
      const cam = e.detail.camera as THREE.PerspectiveCamera;
      applyCamera(cam);
    }}
  >
    <T.HemisphereLight args={[0xffffff, 0x111111, 0.9]} />
    <T.DirectionalLight position={[8, 10, 6]} intensity={0.9} />

    {#if snap}
      <T.Group on:frame={(e) => applyCamera((e.detail.camera as THREE.PerspectiveCamera) ?? (null as any))} />

      <T.Mesh position={[0, -0.5, 0]} material={floorMat}>
        <T.BoxGeometry args={[snap.arenaHalf * 2, 1, snap.arenaHalf * 2]} />
      </T.Mesh>

      {#each [
        { p: [0, 1, -snap.arenaHalf - 0.5], s: [snap.arenaHalf * 2 + 2, 4, 1] },
        { p: [0, 1, snap.arenaHalf + 0.5], s: [snap.arenaHalf * 2 + 2, 4, 1] },
        { p: [-snap.arenaHalf - 0.5, 1, 0], s: [1, 4, snap.arenaHalf * 2 + 2] },
        { p: [snap.arenaHalf + 0.5, 1, 0], s: [1, 4, snap.arenaHalf * 2 + 2] }
      ] as w (w.p[0] + '-' + w.p[2])}
        <T.Mesh position={w.p} material={wallMat}>
          <T.BoxGeometry args={w.s} />
        </T.Mesh>
      {/each}

      {#each snap.obstacles as o (o.id)}
        <T.Mesh position={[o.pos.x, o.pos.y, o.pos.z]} material={wallMat}>
          <T.BoxGeometry args={[o.size.x, o.size.y, o.size.z]} />
        </T.Mesh>
      {/each}

      {#each snap.enemies as e (e.id)}
        {#if e.alive}
          <T.Group position={[e.pos.x, e.pos.y, e.pos.z]} rotation={[0, e.yaw, 0]}>
            <T.Mesh position={[0, 0.6, 0]} material={enemyMat}>
              <T.BoxGeometry args={[0.7, 1.1, 0.35]} />
            </T.Mesh>
            <T.Mesh position={[0, 1.35, 0]} material={enemyMat}>
              <T.DodecahedronGeometry args={[0.28, 0]} />
            </T.Mesh>
            <T.Mesh position={[-0.18, 0.1, 0]} material={enemyMat}>
              <T.BoxGeometry args={[0.22, 0.7, 0.22]} />
            </T.Mesh>
            <T.Mesh position={[0.18, 0.1, 0]} material={enemyMat}>
              <T.BoxGeometry args={[0.22, 0.7, 0.22]} />
            </T.Mesh>
          </T.Group>
        {/if}
      {/each}

      {#each snap.pickups as p (p.id)}
        <T.Group position={[p.pos.x, p.pos.y, p.pos.z]}>
          {#if p.kind === 'pistol'}
            <T.Mesh rotation={[0, 0.6, 0]} material={bulletMat}>
              <T.BoxGeometry args={[0.45, 0.12, 0.22]} />
            </T.Mesh>
          {:else}
            <T.Mesh rotation={[0.4, 0.6, 0]} material={shardMat}>
              <T.ConeGeometry args={[0.18, 0.7, 4]} />
            </T.Mesh>
          {/if}
        </T.Group>
      {/each}

      {#each snap.projectiles as pr (pr.id)}
        {#if pr.kind === 'enemyBullet'}
          <T.Mesh position={[pr.pos.x, pr.pos.y, pr.pos.z]} material={bulletMat}>
            <T.SphereGeometry args={[0.09, 10, 10]} />
          </T.Mesh>
        {:else}
          <T.Mesh position={[pr.pos.x, pr.pos.y, pr.pos.z]} material={shardMat}>
            <T.TetrahedronGeometry args={[0.12, 0]} />
          </T.Mesh>
        {/if}
      {/each}

      {#if snap.player.held}
        <T.Group position={[snap.camera.pos.x, snap.camera.pos.y - 0.2, snap.camera.pos.z]} rotation={[snap.camera.pitch, snap.camera.yaw, 0]}>
          <T.Group position={[0.2, -0.2, -0.5]}>
            {#if snap.player.held.kind === 'pistol'}
              <T.Mesh material={bulletMat}>
                <T.BoxGeometry args={[0.45, 0.12, 0.22]} />
              </T.Mesh>
            {:else}
              <T.Mesh material={shardMat} rotation={[0.4, 0.6, 0]}>
                <T.ConeGeometry args={[0.18, 0.7, 4]} />
              </T.Mesh>
            {/if}
          </T.Group>
        </T.Group>
      {/if}
    {/if}
  </Canvas>
</div>
