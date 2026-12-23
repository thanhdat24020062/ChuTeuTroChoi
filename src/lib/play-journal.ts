import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { FOLK_GAMES, onlineGames } from "./folk-games";

const KEY = "teu-journal-v1";
type Journal = { favorites: string[]; recent: string[]; finished: string[]; correct: number };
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
  const onScreen = j.recent.filter((id) => onlineGames.some((g) => g.id === id)).length;
  return [
    { name: "Bước vào sân đình", task: "Thử một trò bất kỳ", count: j.recent.length, goal: 1 },
    { name: "Trọn một ván", task: "Chơi hết một ván trên máy", count: j.finished.length, goal: 1 },
    { name: "Trạng nhí", task: "Trả lời đúng 10 câu đố", count: j.correct, goal: 10 },
    {
      name: "Bạn của Tễu",
      task: "Chơi đủ 5 trò trên máy",
      count: onScreen,
      goal: onlineGames.length,
    },
    {
      name: "Vui ngoài sân",
      task: "Xem mô phỏng 6 trò ngoài đời",
      count: j.recent.length - onScreen,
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
export function recordPlay(id: string, event: "try" | "finish" | "correct" = "try") {
  if (!allIds.has(id)) return;
  const j = read();
  if (j.recent[0] === id && event === "try") return;
  save({
    ...j,
    recent: [id, ...j.recent.filter((x) => x !== id)],
    finished: event === "finish" ? [...new Set([...j.finished, id])] : j.finished,
    correct: j.correct + Number(event === "correct"),
  });
}
