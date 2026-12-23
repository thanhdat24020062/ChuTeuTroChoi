import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { recordPlay } from "@/lib/play-journal";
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
    if (previous.moves.length) {
      setGame(previous.game);
      setMoves(previous.moves);
      toast("Đã mở lại ván đang chơi", { id: key, duration: 2000 });
    }
    setLevel(previous.level);
    setLoaded(true);
  }, [key, rules]);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify({ moves: complete ? [] : moves, level }));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [complete, key, level, loaded, moves]);
  const remember = useCallback(
    (move: M) => {
      setMoves((previous) => [...previous, move]);
      recordPlay(id);
    },
    [id],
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
