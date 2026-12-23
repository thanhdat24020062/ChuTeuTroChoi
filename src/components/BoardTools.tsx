import { Lightbulb, SkipForward, Undo2, Check, Bot } from "lucide-react";
import type { BoardMode } from "@/lib/folk-games";
import { levels, type Level } from "@/lib/practice";

type Props = {
  mode: BoardMode;
  level: Level;
  setLevel: (level: Level) => void;
  canChoose: boolean;
  busy: boolean;
  canUndo: boolean;
  saved: boolean;
  onUndo: () => void;
  onHint: () => void;
  onSkip: () => void;
};
export function BoardTools({
  mode,
  level,
  setLevel,
  canChoose,
  busy,
  canUndo,
  saved,
  onUndo,
  onHint,
  onSkip,
}: Props) {
  const action =
    "press inline-flex min-h-10 items-center gap-1 sm:gap-1.5 rounded-full border-2 border-ink px-2 sm:px-3 text-sm font-bold max-[350px]:[&>svg]:hidden disabled:opacity-45";
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1 sm:gap-2 rounded-2xl border border-ink/25 bg-card/80 p-2">
      {mode === "computer" && (
        <>
          <select
            aria-label="Độ khó"
            className="mr-auto min-h-10 rounded-full bg-jade px-2 text-sm font-bold text-card sm:hidden"
            value={level}
            onChange={(e) => setLevel(e.target.value as Level)}
          >
            {levels.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <div
            className="mr-auto hidden sm:flex items-center gap-1.5 text-sm font-semibold"
            role="group"
            aria-label="Độ khó"
          >
            <Bot size={19} className="text-jade" />
            Độ khó
            {levels.map((l) => (
              <button
                key={l}
                className={
                  "press min-h-10 rounded-full border px-3 " +
                  (level === l ? "border-ink bg-jade text-card" : "border-ink/20 hover:bg-accent")
                }
                onClick={() => setLevel(l)}
                aria-pressed={level === l}
              >
                {l}
              </button>
            ))}
          </div>
        </>
      )}
      {busy ? (
        <button className={action + " bg-nghe"} onClick={onSkip}>
          <SkipForward size={16} />
          <span>
            Xem kết quả<span className="hidden sm:inline"> lượt</span>
          </span>
        </button>
      ) : (
        <button className={action + " bg-nghe"} onClick={onHint} disabled={!canChoose}>
          <Lightbulb size={17} />
          Gợi ý nước đi
        </button>
      )}
      <button className={action + " bg-card"} disabled={!canUndo || busy} onClick={onUndo}>
        <Undo2 size={17} />
        Đi lại
      </button>
      {!saved ? (
        <span className="text-xs text-primary">Trình duyệt chưa cho lưu ván</span>
      ) : canUndo && !busy ? (
        <span className="hidden sm:inline-flex items-center gap-1 px-1 text-xs text-jade">
          <Check size={14} />
          Đã lưu
        </span>
      ) : null}
    </div>
  );
}
