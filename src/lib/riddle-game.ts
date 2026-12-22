import type { Riddle } from "./riddles.functions";

export type Round = { riddle: Riddle; options: string[] };
export const MATCH_LENGTH = 10;

export function shuffle<T>(items: T[], random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export function buildRound(riddle: Riddle, all: Riddle[], random = Math.random): Round {
  const same = all.filter((r) => r.category === riddle.category);
  const other = all.filter((r) => r.category !== riddle.category);
  const answers = new Set([riddle.answer]);
  for (const item of [...shuffle(same, random), ...shuffle(other, random)]) {
    answers.add(item.answer);
    if (answers.size === 4) break;
  }
  return { riddle, options: shuffle([...answers], random) };
}

// Tễu is a simulated quiz opponent. A mistake is always one of the displayed choices.
export function computerAnswer(round: Round, random = Math.random) {
  const wrong = round.options.filter((option) => option !== round.riddle.answer);
  if (!wrong.length || random() < 0.6) return round.riddle.answer;
  return wrong[Math.floor(random() * wrong.length)]!;
}

export function matchStatus(results: readonly boolean[]) {
  const scores: [number, number] = [0, 0];
  results.forEach((correct, i) => {
    if (correct) scores[i % 2 === 0 ? 0 : 1]++;
  });
  const over = results.length >= MATCH_LENGTH;
  const winner = !over || scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;
  return { scores, over, winner, next: results.length % 2 === 0 ? 0 : 1 } as const;
}
