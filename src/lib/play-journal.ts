import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { FOLK_GAMES, onlineGames, isYardGame, type BoardMode, type GameMode } from "./folk-games";

const KEY = "teu-journal-v1";
type Journal = {
  yardScreen?: string[];
  yardOutdoor?: string[];
  favorites: string[];
  recent: string[];
  finished: string[];
  correct: number;
};
const empty: Journal = { favorites: [], recent: [], finished: [], correct: 0 };
const allIds = new Set(FOLK_GAMES.map((g) => g.id));
const ids = (value: unknown) =>
  Array.isArray(value)
    ? [...new Set(value.filter((id): id is string => typeof id === "string" && allIds.has(id)))]
    : [];

export function parseJournal(raw: string | null): Journal {
  if (!raw) return empty;
  try {
    const data = JSON.parse(raw);
    return {
      ...(data.yardScreen ? { yardScreen: ids(data.yardScreen) } : {}),
      ...(data.yardOutdoor ? { yardOutdoor: ids(data.yardOutdoor) } : {}),
      favorites: ids(data.favorites),
      recent: ids(data.recent),
      finished: ids(data.finished),
      correct: Number.isSafeInteger(data.correct) && data.correct >= 0 ? data.correct : 0,
    };
  } catch {
    return empty;
  }
}

export function badges(j: Journal) {
  const onScreen = j.recent.filter((id) =>
    isYardGame(id) ? j.yardScreen?.includes(id) : onlineGames.some((g) => g.id === id),
  ).length;
  const outdoors = j.recent.filter((id) =>
    isYardGame(id) ? (j.yardOutdoor?.includes(id) ?? true) : !onlineGames.some((g) => g.id === id),
  ).length;
  return [
    { name: "Bước vào sân đình", task: "Thử một trò bất kỳ", count: j.recent.length, goal: 1 },
    { name: "Trọn một ván", task: "Chơi hết một ván trên máy", count: j.finished.length, goal: 1 },
    { name: "Trạng nhí", task: "Trả lời đúng 10 câu đố", count: j.correct, goal: 10 },
    {
      name: "Bạn của Tễu",
      task: "Chơi 5 trò khác nhau trên máy",
      count: onScreen,
      goal: 5,
    },
    {
      name: "Vui ngoài sân",
      task: "Xem mô phỏng 6 trò ngoài đời",
      count: outdoors,
      goal: 6,
    },
    {
      name: "Đi khắp hội làng",
      task: "Khám phá toàn bộ kho trò chơi",
      count: j.recent.length,
      goal: FOLK_GAMES.length,
    },
  ];
}

let current: Journal | undefined;
const listeners = new Set<() => void>();
function read() {
  if (!current) {
    try {
      current = parseJournal(localStorage.getItem(KEY));
    } catch {
      current = empty;
    }
  }
  return current;
}
function sync(event: StorageEvent) {
  if (event.key && event.key !== KEY) return;
  current = undefined;
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  if (listeners.size === 1) window.addEventListener("storage", sync);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) window.removeEventListener("storage", sync);
  };
}
export function useJournal() {
  return useSyncExternalStore(subscribe, read, () => empty);
}
function save(next: Journal) {
  const old = badges(read());
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* Session-only in private browsers. */
  }
  listeners.forEach((fn) => fn());
  badges(next).forEach((b, i) => {
    if (b.count >= b.goal && old[i]!.count < b.goal)
      toast.success("Huy hiệu mới · " + b.name, { description: b.task, duration: 2700 });
  });
}
export function toggleFavorite(id: string) {
  const j = read();
  save({
    ...j,
    favorites: j.favorites.includes(id)
      ? j.favorites.filter((x) => x !== id)
      : [id, ...j.favorites],
  });
}
export function recordPlay(id: string, event: "try" | "finish" | "correct" | "outdoor" = "try") {
  if (!allIds.has(id)) return;
  const j = read();
  if (j.recent[0] === id && event === "try" && (!isYardGame(id) || j.yardScreen?.includes(id)))
    return;
  // Before the yard games opened on screen, every visit to one was a simulation.
  const outdoor = j.yardOutdoor ?? j.recent.filter(isYardGame);
  const played = event === "outdoor" ? outdoor.concat(id) : outdoor;
  save({
    ...j,
    ...(isYardGame(id)
      ? {
          yardOutdoor: [...new Set(played)],
          yardScreen: [...new Set([...(j.yardScreen ?? []), ...(event === "outdoor" ? [] : [id])])],
        }
      : {}),
    recent: [id, ...j.recent.filter((x) => x !== id)],
    finished: event === "finish" ? [...new Set([...j.finished, id])] : j.finished,
    correct: j.correct + Number(event === "correct"),
  });
}

export type PlayResult = { points: number; scores: [number, number]; over: boolean };
export type ConfirmedPlay = {
  gameId: string;
  matchId: string;
  eventId: string;
  mode: BoardMode;
  side: 0 | 1;
  turn: number;
  type: "move" | "answer" | "round";
  result: PlayResult;
};

const confirmed = "teu:confirmed";
export function onConfirmedPlay(listener: (event: ConfirmedPlay) => void) {
  const receive = (event: Event) => listener((event as CustomEvent<ConfirmedPlay>).detail);
  window.addEventListener(confirmed, receive);
  return () => window.removeEventListener(confirmed, receive);
}

// The ordinal is a slot in a match. Undoing and replaying a slot cannot award it twice.
export function createMatch(
  gameId: string,
  mode: GameMode,
  saved?: { matchId: string; lastTurn: number },
) {
  let matchId = saved?.matchId;
  let lastTurn = saved?.lastTurn ?? 0;
  return {
    snapshot: () => (matchId ? { matchId, lastTurn } : undefined),
    confirm(turn: number, side: 0 | 1, type: ConfirmedPlay["type"], result: PlayResult) {
      if (
        mode === "solo" ||
        !Number.isSafeInteger(turn) ||
        turn <= lastTurn ||
        !onlineGames.some((g) => g.id === gameId)
      )
        return;
      if (type === "answer" && result.points !== 1) return;
      matchId ??=
        crypto.randomUUID?.() ??
        Array.from(crypto.getRandomValues(new Uint8Array(18)), (n) =>
          n.toString(16).padStart(2, "0"),
        ).join("");
      lastTurn = turn;
      const detail: ConfirmedPlay = {
        gameId,
        matchId,
        eventId: matchId + ":" + turn,
        mode,
        side,
        turn,
        type,
        result: { ...result, scores: [...result.scores] },
      };
      window.dispatchEvent(new CustomEvent(confirmed, { detail }));
    },
  };
}
