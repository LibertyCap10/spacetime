import RAPIER from '@dimforge/rapier3d-compat';
import type { InputFrame } from '../input/types';
import { mulberry32, randRange } from '$lib/utils/rng';
import type { Enemy, Obstacle, Pickup, Projectile, Snapshot, Vec3 } from './types';
import { add, clamp, len, mul, norm, sub, v3 } from './types';

type EngineConfig = { arenaHalf?: number; seed?: number };
const UID = () => Math.random().toString(16).slice(2) + '-' + Date.now().toString(16);

export type Engine = {
  snapshot: Snapshot;
  reset(): void;
  setPaused(v: boolean): void;
  tick(dt: number, input: InputFrame): void;
};

export async function createEngine(cfg: EngineConfig = {}): Promise<Engine> {
  await RAPIER.init();

  const arenaHalf = cfg.arenaHalf ?? 14;
  const seed = cfg.seed ?? Math.floor(Math.random() * 1e9);
  const rand = mulberry32(seed);

  const gravity = new RAPIER.Vector3(0, -9.81, 0);
  let world = new RAPIER.World(gravity);

  function makeFixedBox(pos: Vec3, size: Vec3): void {
    const rb = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(pos.x, pos.y, pos.z));
    world.createCollider(RAPIER.ColliderDesc.cuboid(size.x / 2, size.y / 2, size.z / 2), rb);
  }

  function makeKinematicCapsule(pos: Vec3, radius: number, halfHeight: number): RAPIER.RigidBody {
    const rb = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(pos.x, pos.y, pos.z).setCanSleep(false));
    world.createCollider(RAPIER.ColliderDesc.capsule(halfHeight, radius), rb);
    return rb;
  }

  let paused = false;
  let running = true;
  let dead = false;
  let kills = 0;
  let timeSurvived = 0;

  let yaw = 0;
  let pitch = 0;

  let timeScale = 1;
  const idleScale = 0.03;

  let obstacles: Obstacle[] = [];
  let enemies: Enemy[] = [];
  let pickups: Pickup[] = [];
  let projectiles: Projectile[] = [];

  let playerRb: RAPIER.RigidBody;
  let playerHeld: null | { kind: 'pistol' | 'shard' } = null;

  let wave = 0;
  let spawnTimer = 0;

  function rebuildWorld() {
    world = new RAPIER.World(gravity);
    obstacles = [];
    enemies = [];
    pickups = [];
    projectiles = [];

    makeFixedBox(v3(0, -0.5, 0), v3(arenaHalf * 2, 1, arenaHalf * 2));

    const wallT = 1;
    makeFixedBox(v3(0, 1, -arenaHalf - wallT / 2), v3(arenaHalf * 2 + wallT * 2, 4, wallT));
    makeFixedBox(v3(0, 1, arenaHalf + wallT / 2), v3(arenaHalf * 2 + wallT * 2, 4, wallT));
    makeFixedBox(v3(-arenaHalf - wallT / 2, 1, 0), v3(wallT, 4, arenaHalf * 2 + wallT * 2));
    makeFixedBox(v3(arenaHalf + wallT / 2, 1, 0), v3(wallT, 4, arenaHalf * 2 + wallT * 2));

    const coverCount = 18;
    for (let i = 0; i < coverCount; i++) {
      const sx = randRange(rand, 0.8, 2.4);
      const sz = randRange(rand, 0.8, 2.4);
      const sy = randRange(rand, 1.0, 2.8);
      const px = randRange(rand, -arenaHalf * 0.75, arenaHalf * 0.75);
      const pz = randRange(rand, -arenaHalf * 0.75, arenaHalf * 0.75);
      const id = `obs-${i}`;
      const ob = { id, pos: v3(px, sy / 2, pz), size: v3(sx, sy, sz) };
      obstacles.push(ob);
      makeFixedBox(ob.pos, ob.size);
    }

    playerRb = makeKinematicCapsule(v3(0, 1.2, 0), 0.35, 0.45);

    pickups.push({ id: 'p0', kind: 'pistol', pos: v3(1.5, 0.25, 1.5) });
    pickups.push({ id: 'p1', kind: 'shard', pos: v3(-2.0, 0.25, 2.5) });

    wave = 0;
    spawnTimer = 0.6;
    spawnWave(2);

    yaw = 0;
    pitch = 0;
    timeScale = 1;
    dead = false;
    kills = 0;
    timeSurvived = 0;
    playerHeld = null;
  }

  function spawnWave(n: number) {
    wave += 1;
    for (let i = 0; i < n; i++) {
      const side = rand() < 0.5 ? -1 : 1;
      const px = side * randRange(rand, arenaHalf * 0.5, arenaHalf * 0.85);
      const pz = randRange(rand, -arenaHalf * 0.85, arenaHalf * 0.85);
      enemies.push({ id: `e-${UID()}`, pos: v3(px, 1.1, pz), yaw: 0, alive: true, cooldown: randRange(rand, 0.4, 1.2) });
    }
    if (wave % 2 === 0) {
      pickups.push({ id: `p-${UID()}`, kind: rand() < 0.4 ? 'pistol' : 'shard', pos: v3(randRange(rand, -4, 4), 0.25, randRange(rand, -4, 4)) });
    }
  }

  rebuildWorld();

  function playerPos(): Vec3 {
    const t = playerRb.translation();
    return v3(t.x, t.y, t.z);
  }

  function forwardFromYawPitch(y: number, p: number) {
    const cy = Math.cos(y);
    const sy = Math.sin(y);
    const cp = Math.cos(p);
    const sp = Math.sin(p);
    return norm(v3(sy * cp, sp, cy * cp));
  }

  function rightFromYaw(y: number) {
    const cy = Math.cos(y);
    const sy = Math.sin(y);
    return v3(cy, 0, -sy);
  }

  function raySphere(origin: Vec3, dir: Vec3, center: Vec3, radius: number): number | null {
    const oc = sub(origin, center);
    const b = oc.x * dir.x + oc.y * dir.y + oc.z * dir.z;
    const c = oc.x * oc.x + oc.y * oc.y + oc.z * oc.z - radius * radius;
    const disc = b * b - c;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    if (t < 0) return null;
    return t;
  }

  function killEnemy(e: Enemy) {
    if (!e.alive) return;
    e.alive = false;
    kills += 1;
    for (let i = 0; i < 8; i++) {
      const dir = norm(v3(randRange(rand, -1, 1), randRange(rand, 0.2, 1.2), randRange(rand, -1, 1)));
      projectiles.push({ id: `d-${UID()}`, kind: 'thrown', pos: { ...e.pos }, vel: mul(dir, randRange(rand, 4, 8)), ttl: randRange(rand, 0.18, 0.32) });
    }
  }

  function computeTimeScale(dt: number, input: InputFrame) {
    const moveMag = Math.hypot(input.move.x, input.move.y);
    const lookMag = Math.min(1, Math.hypot(input.look.x, input.look.y) / 2);
    const acted = input.firePressed || input.pickupPressed || input.usePressed ? 0.6 : 0;
    const energy = clamp(moveMag * 0.95 + lookMag * 0.25 + acted, 0, 1);
    const target = idleScale + (1 - idleScale) * energy;
    const k = 10;
    timeScale += (target - timeScale) * (1 - Math.exp(-k * dt));
    timeScale = clamp(timeScale, 0, 1);
  }

  function step(dt: number, input: InputFrame) {
    if (!running) return;
    if (paused || dead) return;

    yaw += input.look.x * dt;
    pitch += input.look.y * dt;
    pitch = clamp(pitch, -1.2, 1.2);

    computeTimeScale(dt, input);

    const speed = 6.0;
    const fwd = forwardFromYawPitch(yaw, 0);
    const right = rightFromYaw(yaw);
    let mv = add(mul(right, input.move.x), mul(fwd, input.move.y));
    if (len(mv) > 1) mv = norm(mv);

    const p = playerPos();
    const next = add(p, mul(mv, speed * dt));
    next.x = clamp(next.x, -arenaHalf + 0.6, arenaHalf - 0.6);
    next.z = clamp(next.z, -arenaHalf + 0.6, arenaHalf - 0.6);
    playerRb.setNextKinematicTranslation(new RAPIER.Vector3(next.x, next.y, next.z));

    const sdt = dt * timeScale;

    if (input.firePressed) {
      const origin = add(next, v3(0, 0.55, 0));
      const dir = forwardFromYawPitch(yaw, pitch);
      let best: { e: Enemy; t: number } | null = null;
      for (const e of enemies) {
        if (!e.alive) continue;
        const t = raySphere(origin, dir, add(e.pos, v3(0, 0.4, 0)), 0.55);
        if (t == null) continue;
        if (!best || t < best.t) best = { e, t };
      }
      if (best) killEnemy(best.e);
    }

    if (input.pickupPressed && !playerHeld) {
      const origin = add(next, v3(0, 0.4, 0));
      const dir = forwardFromYawPitch(yaw, pitch);
      let best: { i: number; d: number } | null = null;
      for (let i = 0; i < pickups.length; i++) {
        const it = pickups[i];
        const to = sub(it.pos, origin);
        const dist = len(to);
        if (dist > 1.4) continue;
        const facing = (to.x * dir.x + to.y * dir.y + to.z * dir.z) / (dist + 1e-6);
        if (facing < 0.35) continue;
        if (!best || dist < best.d) best = { i, d: dist };
      }
      if (best) {
        const it = pickups.splice(best.i, 1)[0];
        playerHeld = { kind: it.kind };
      }
    }

    if (input.usePressed && playerHeld) {
      const origin = add(next, v3(0, 0.8, 0));
      const dir = forwardFromYawPitch(yaw, pitch);
      const sp = playerHeld.kind === 'shard' ? 18 : 26;
      projectiles.push({ id: `t-${UID()}`, kind: 'thrown', pos: { ...origin }, vel: mul(dir, sp), ttl: 2.2 });
      playerHeld = null;
    }

    for (const e of enemies) {
      if (!e.alive) continue;
      const toP = sub(next, e.pos);
      const toF = v3(toP.x, 0, toP.z);
      const dist = len(toF);
      const dir = dist > 0.01 ? mul(toF, 1 / dist) : v3(0, 0, 0);
      e.yaw = Math.atan2(dir.x, dir.z);
      const espeed = 2.3;
      if (dist > 2.8) {
        e.pos = add(e.pos, mul(dir, espeed * sdt));
        e.pos.x = clamp(e.pos.x, -arenaHalf + 0.9, arenaHalf - 0.9);
        e.pos.z = clamp(e.pos.z, -arenaHalf + 0.9, arenaHalf - 0.9);
      }
      e.cooldown -= sdt;
      if (e.cooldown <= 0) {
        e.cooldown = clamp(1.2 - wave * 0.03, 0.45, 1.2) + randRange(rand, 0, 0.25);
        const muzzle = add(e.pos, v3(0, 0.75, 0));
        const aim = norm(sub(add(next, v3(0, 0.6, 0)), muzzle));
        const bSpeed = 11 + wave * 0.15;
        projectiles.push({ id: `b-${UID()}`, kind: 'enemyBullet', pos: { ...muzzle }, vel: mul(aim, bSpeed), ttl: 3.0 });
      }
    }

    for (const pr of projectiles) {
      pr.pos = add(pr.pos, mul(pr.vel, sdt));
      pr.ttl -= sdt;
    }
    projectiles = projectiles.filter((p) => p.ttl > 0);

    const pCenter = add(next, v3(0, 0.6, 0));
    for (const pr of projectiles) {
      if (pr.kind === 'enemyBullet') {
        if (len(sub(pr.pos, pCenter)) < 0.45) dead = true;
      } else {
        for (const e of enemies) {
          if (!e.alive) continue;
          if (len(sub(pr.pos, add(e.pos, v3(0, 0.6, 0)))) < 0.65) {
            killEnemy(e);
            pr.ttl = 0;
            break;
          }
        }
      }
    }
    projectiles = projectiles.filter((p) => p.ttl > 0);

    enemies = enemies.filter((e) => (e.alive ? true : rand() > 0.995));

    spawnTimer -= sdt;
    if (spawnTimer <= 0) {
      const base = 3.3;
      spawnTimer = clamp(base - wave * 0.06, 0.9, base) + randRange(rand, 0, 0.25);
      const n = clamp(1 + Math.floor(wave / 2), 1, 4);
      spawnWave(n);
    }

    world.timestep = sdt;
    world.step();

    timeSurvived += sdt;
  }

  function reset() {
    rebuildWorld();
  }

  const snapshot: Snapshot = {
    running,
    paused,
    dead,
    kills,
    timeSurvived,
    timeScale,
    arenaHalf,
    camera: { pos: v3(0, 1.7, 0), yaw: 0, pitch: 0 },
    player: { pos: v3(0, 1.2, 0), held: null },
    obstacles,
    enemies,
    pickups,
    projectiles
  };

  function syncSnapshot() {
    snapshot.running = running;
    snapshot.paused = paused;
    snapshot.dead = dead;
    snapshot.kills = kills;
    snapshot.timeSurvived = timeSurvived;
    snapshot.timeScale = timeScale;
    snapshot.arenaHalf = arenaHalf;

    const p = playerPos();
    snapshot.player.pos = { ...p };
    snapshot.player.held = playerHeld ? { ...playerHeld } : null;

    snapshot.camera.pos = add(p, v3(0, 0.55, 0));
    snapshot.camera.yaw = yaw;
    snapshot.camera.pitch = pitch;

    snapshot.obstacles = obstacles;
    snapshot.enemies = enemies;
    snapshot.pickups = pickups;
    snapshot.projectiles = projectiles;
  }

  syncSnapshot();

  return {
    snapshot,
    reset() {
      reset();
      syncSnapshot();
    },
    setPaused(v: boolean) {
      paused = v;
      syncSnapshot();
    },
    tick(dt: number, input: InputFrame) {
      if (input.pausePressed) paused = !paused;
      if (input.resetPressed) {
        reset();
        syncSnapshot();
        return;
      }
      if (dead && (input.firePressed || input.usePressed || input.pickupPressed)) {
        reset();
        syncSnapshot();
        return;
      }
      step(dt, input);
      syncSnapshot();
    }
  };
}
