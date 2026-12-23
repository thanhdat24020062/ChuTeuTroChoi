import { createContext, useContext, useEffect } from "react";
import type { BoardMode } from "@/lib/folk-games";
import type { BoardId } from "@/lib/practice";
import type { Move as StoneMove } from "@/lib/oanquan";
import type { Move as ChessMove } from "@/lib/coganh";

export type LiveBoard = {
  id: BoardId;
  mode: BoardMode;
  moves: [number, number][];
  selected: number | null;
  animating: boolean;
  over: boolean;
  showHint: () => void;
};
export const UpdateBoard = createContext<(board: LiveBoard | null) => void>(() => {});
export const CurrentBoard = createContext<LiveBoard | null>(null);

export function useLiveBoard(
  id: BoardId,
  mode: BoardMode,
  moves: (StoneMove | ChessMove)[],
  loaded: boolean,
  selected: number | null,
  animating: boolean,
  over: boolean,
  showHint: () => void,
) {
  const update = useContext(UpdateBoard);
  useEffect(() => {
    if (!loaded) return;
    update({
      id,
      mode,
      moves: moves.map((m) => ("cell" in m ? [m.cell, m.dir] : [m.from, m.to])),
      selected,
      animating,
      over,
      showHint,
    });
    return () => update(null);
  }, [id, mode, moves, loaded, selected, animating, over, showHint, update]);
}
