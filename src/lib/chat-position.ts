export type Position = { x: number; y: number };
export const defaultPosition = { x: 1, y: 1 };
const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Store a fraction of the free space so the control stays reachable after rotation.
export function readPosition(raw: string | null): Position {
  try {
    const p = JSON.parse(raw ?? "null");
    if (Number.isFinite(p?.x) && Number.isFinite(p?.y)) return { x: clamp(p.x), y: clamp(p.y) };
  } catch {
    /* Fall back to the bottom right. */
  }
  return defaultPosition;
}
export function movePosition(
  start: Position,
  dx: number,
  dy: number,
  width: number,
  height: number,
) {
  return {
    x: width > 0 ? clamp(start.x + dx / width) : start.x,
    y: height > 0 ? clamp(start.y + dy / height) : start.y,
  };
}
