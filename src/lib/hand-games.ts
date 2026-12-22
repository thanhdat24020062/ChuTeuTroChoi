export const handChoices = {
  "oan-tu-ti": ["Búa", "Kéo", "Bao"],
  "tap-tam-vong": ["Tay trái", "Tay phải"],
} as const;
export type HandGameId = keyof typeof handChoices;
export type HandRound = { first: number; second: number; winner: 0 | 1 | null };
export const roundCount = 6;

// For Tập tầm vông, the first choice is the hiding hand, the second is the guess.
export function resolveHandRound(
  id: HandGameId,
  round: number,
  first: number,
  second: number,
): HandRound {
  const count = handChoices[id].length;
  if (![first, second].every((n) => Number.isInteger(n) && n >= 0 && n < count))
    throw new Error("Invalid choice");
  const hider = round % 2;
  const winner =
    id === "oan-tu-ti"
      ? first === second
        ? null
        : (first + 1) % 3 === second
          ? 0
          : 1
      : first === second
        ? 1 - hider
        : hider;
  return { first, second, winner: winner === null ? null : winner === 0 ? 0 : 1 };
}
export function machineHand(id: HandGameId, random = Math.random) {
  return Math.floor(random() * handChoices[id].length);
}
export function handScore(rounds: HandRound[]) {
  const scores: [number, number] = [0, 0];
  for (const { winner } of rounds) if (winner !== null) scores[winner]++;
  return scores;
}
