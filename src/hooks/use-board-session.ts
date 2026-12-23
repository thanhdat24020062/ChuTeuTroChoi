import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { recordPlay, createMatch, type PlayResult } from "@/lib/play-journal";
import {
  boardKey,
  readBoard,
  replay,
  undoTurn,
  type BoardId,
  type Level,
  type Rules,
} from "@/lib/practice";
import type { BoardMode } from "@/lib/folk-games";

export function useBoardSession<S, M extends object>(
  id: BoardId,
  mode: BoardMode,
  rules: Rules<S, M>,
) {
  const key = boardKey(id, mode);
  const match = useRef<ReturnType<typeof createMatch> | null>(null);
  const [game, setGame] = useState<S>(() => rules.createGame());
  const [moves, setMoves] = useState<M[]>([]);
  const [level, setLevel] = useState<Level>("Vừa");
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(true);
  const [complete, setComplete] = useState(false);
  useEffect(() => {
    let raw = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      setSaved(false);
    }
    const previous = readBoard(rules, raw);
    match.current = createMatch(id, mode, previous.match);
    if (previous.moves.length) {
      setGame(previous.game);
      setMoves(previous.moves);
      toast("Đã mở lại ván đang chơi", { id: key, duration: 2000 });
    }
    setLevel(previous.level);
    setLoaded(true);
  }, [key, rules, id, mode]);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          moves: complete ? [] : moves,
          level,
          match: complete ? undefined : match.current?.snapshot(),
        }),
      );
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [complete, key, level, loaded, moves]);
  const remember = useCallback(
    (move: M, side: 0 | 1, result: PlayResult) => {
      match.current?.confirm(moves.length + 1, side, "move", result);
      setMoves((previous) => [...previous, move]);
      recordPlay(id);
    },
    [id, moves.length],
  );
  const finish = useCallback(
    (next: S, over: boolean) => {
      setGame(next);
      if (over) {
        setComplete(true);
        recordPlay(id, "finish");
      }
    },
    [id],
  );
  function rewind(reset = false) {
    if (reset) match.current = createMatch(id, mode);
    const back = reset ? [] : undoTurn(moves, mode);
    setMoves(back);
    setGame(replay(rules, back));
    setComplete(false);
  }
  return {
    game,
    loaded,
    level,
    setLevel,
    remember,
    finish,
    rewind,
    moves,
    hasMoves: moves.length > 0,
    saved,
  };
}
