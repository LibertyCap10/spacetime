export type Vec3 = { x: number; y: number; z: number };

export type Obstacle = { id: string; pos: Vec3; size: Vec3 };
export type Enemy = { id: string; pos: Vec3; yaw: number; alive: boolean; cooldown: number };
export type Pickup = { id: string; pos: Vec3; kind: 'pistol' | 'shard' };
export type Projectile = { id: string; pos: Vec3; vel: Vec3; kind: 'enemyBullet' | 'thrown'; ttl: number };

export type Snapshot = {
  running: boolean;
  paused: boolean;
  dead: boolean;
  kills: number;
  timeSurvived: number;
  timeScale: number;
  arenaHalf: number;
  camera: { pos: Vec3; yaw: number; pitch: number };
  player: { pos: Vec3; held: null | { kind: 'pistol' | 'shard' } };
  obstacles: Obstacle[];
  enemies: Enemy[];
  pickups: Pickup[];
  projectiles: Projectile[];
};

export const v3 = (x=0,y=0,z=0):Vec3=>({x,y,z});
export const add=(a:Vec3,b:Vec3):Vec3=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
export const sub=(a:Vec3,b:Vec3):Vec3=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
export const mul=(a:Vec3,s:number):Vec3=>({x:a.x*s,y:a.y*s,z:a.z*s});
export const len=(a:Vec3)=>Math.hypot(a.x,a.y,a.z);
export const norm=(a:Vec3):Vec3=>{const l=len(a);return l<1e-6?v3(0,0,0):v3(a.x/l,a.y/l,a.z/l)};
export const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
