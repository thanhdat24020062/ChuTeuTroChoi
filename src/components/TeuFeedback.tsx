import { History, MessageCircle, MessageCircleOff, X } from "lucide-react";
import type { useTeuFeedback } from "@/hooks/use-teu-feedback";
import { ChuTeuMascot, type TeuPose } from "./ChuTeuMascot";

type Props = {
  hints: ReturnType<typeof useTeuFeedback>;
  onExample?: () => void;
  restingPose?: TeuPose;
  prompt?: string | undefined;
};
const icon =
  "press grid size-9 shrink-0 place-items-center rounded-full border border-ink/40 bg-card text-ink hover:bg-nghe disabled:opacity-40";
export function TeuFeedback({ hints, onExample, restingPose = "idle", prompt }: Props) {
  const { visible, muted, last, close, toggle, reopen } = hints;
  const kind = visible?.kind;
  const pose =
    kind === "win" || kind === "right" || kind === "capture"
      ? "celebrate"
      : kind === "error" || kind === "wrong" || kind === "loss"
        ? "encourage"
        : kind
          ? "story"
          : restingPose;
  const toggleLabel = muted ? "Bật lời nhắc của Tễu" : "Tắt lời nhắc của Tễu";
  const example = kind === "example" && onExample;
  return (
    <div data-testid="teu-feedback" className="my-2 flex min-h-18 items-center gap-2">
      <ChuTeuMascot
        className={onExample ? "w-12 shrink-0" : "w-14 shrink-0 md:w-22"}
        message={null}
        pose={pose}
      />
      <div className="min-w-0 flex-1">
        <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {visible?.text}
        </span>
        {visible ? (
          <div className="relative flex min-h-14 items-center rounded-[1rem_1.25rem_1rem_.4rem] border-2 border-ink bg-card pl-2.5 shadow-[0_3px_0_var(--wood)] motion-safe:animate-pop-in">
            <span
              aria-hidden
              className="absolute -left-[6px] size-2.5 rotate-45 border-b-2 border-l-2 border-ink bg-card"
            />
            <div className="min-w-0 flex-1 py-1 text-sm font-semibold leading-tight">
              <span data-testid="teu-line" aria-hidden className="line-clamp-2">
                {visible.text}
              </span>
              {example && (
                <button
                  type="button"
                  className="font-bold text-primary underline"
                  onClick={example}
                >
                  Xem ví dụ
                </button>
              )}
            </div>
            <button
              type="button"
              className="press grid size-8 shrink-0 place-items-center"
              aria-label="Đóng lời nhắc"
              onClick={close}
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <p className="text-sm font-semibold text-muted-foreground">
            {muted
              ? "Đã tắt lời nhắc"
              : prompt || (last ? "Lời gần nhất của Tễu" : "Chú Tễu đồng hành")}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-1">
        <button
          type="button"
          className={icon}
          title={toggleLabel}
          aria-label={toggleLabel}
          onClick={toggle}
        >
          {muted ? <MessageCircleOff size={17} /> : <MessageCircle size={17} />}
        </button>
        <button
          type="button"
          className={icon}
          title="Xem lại lời gần nhất"
          aria-label="Xem lại lời gần nhất"
          disabled={!last}
          onClick={reopen}
        >
          <History size={17} />
        </button>
      </div>
    </div>
  );
}
