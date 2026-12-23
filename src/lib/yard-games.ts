export type Point = { x: number; y: number };
export const rounds = 3;
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
export const origin = { x: 300, y: 301 };
export function marbles(round: number) {
  const dx = [0, 40, -37][round] ?? 0;
  return [
    { x: 144 + dx, y: 135, r: 29, score: 1 },
    { x: 315 - dx, y: 63, r: 17, score: 3 },
    { x: 451 + dx, y: 117, r: 23, score: 2 },
  ];
}
export function aimAt(p: Point) {
  return clamp((Math.atan2(p.x - origin.x, origin.y - p.y) * 180) / Math.PI, -72, 72);
}
export function shoot(round: number, angle: number, power: number) {
  const dx = Math.sin((angle * Math.PI) / 180),
    dy = -Math.cos((angle * Math.PI) / 180);
  let d = power * 3.45,
    score = 0;
  const along = (x: number, y: number) => dx * x + dy * y;
  // Sweep the full segment, stopping at the first contact, even on a slow phone.
  for (const b of marbles(round)) {
    const x = b.x - origin.x,
      y = b.y - origin.y;
    const offset = (b.r + 13) ** 2 - (x * dy - y * dx) ** 2;
    if (offset < 0) continue;
    const hit = along(x, y) - Math.sqrt(offset);
    if (hit >= 0 && hit <= d) {
      d = hit;
      score = b.score;
    }
  }
  return { score, x: origin.x + dx * d, y: origin.y + dy * d };
}
export function hoop(round: number) {
  return { x: [462, 499, 434][round]!, y: [130, 105, 119][round]!, wind: [0, 20, -18][round]! };
}
export function toss(round: number, angle: number, power: number) {
  const ring = hoop(round);
  const a = (angle * Math.PI) / 180,
    speed = 310 + power * 2.8;
  const vx = speed * Math.cos(a) + ring.wind,
    vy = speed * Math.sin(a);
  const at = (t: number) => ({ x: 74 + vx * t, y: 278 - vy * t + 158 * t * t });
  const cross = (ring.x - 74) / vx;
  const delta = at(cross).y - ring.y;
  const land = (vy + Math.sqrt(vy * vy + 4 * 158 * 27)) / 316;
  return {
    at,
    delta,
    score: Math.abs(delta) <= 21 ? 3 : Math.abs(delta) <= 42 ? 1 : 0,
    duration: Math.min(cross + 0.17, land, 528 / vx),
  };
}
export function shotByTeu(marble: boolean, round: number, random = Math.random) {
  if (marble) {
    const b = marbles(round)[Math.floor(random() * 3)]!;
    return { angle: aimAt(b) + (random() - 0.5) * 19, power: 65 + random() * 30 };
  }
  let power = 0,
    best = Infinity;
  const angle = 49;
  for (let f = 10; f <= 100; f++) {
    const delta = Math.abs(toss(round, angle, f).delta);
    if (delta < best) {
      power = f;
      best = delta;
    }
  }
  return { angle, power: clamp(power + (random() - 0.5) * 32, 10, 100) };
}
export function spinScore(tension: number, balance: number) {
  return Math.round(
    10 *
      Math.max(0, 1 - Math.abs(tension - 80) / 80) *
      Math.max(0, 1 - Math.abs(balance - 50) / 50),
  );
}
export const needle = (ms: number, stage: number) => 50 - 50 * Math.cos(ms / (stage ? 272 : 360));
export const hopTiles = (round: number) =>
  Array.from({ length: 9 }, (_, i) => i + 1).filter((n) => n !== [4, 7, 2][round]);
export function hopStep(round: number, step: number, tile: number) {
  const correct = hopTiles(round)[step] === tile;
  return { correct, points: step + Number(correct), end: !correct || step === 7 };
}
export const dodge = (hand: number, tail: number) => Number(tail !== 0 && tail === -hand);
export function tally(points: number[]) {
  const scores: [number, number] = [0, 0];
  points.forEach((p, i) => {
    scores[(i % 2) as 0 | 1] += p;
  });
  return {
    scores,
    over: points.length >= rounds * 2,
    side: (points.length % 2) as 0 | 1,
    round: Math.floor(points.length / 2),
  };
}
