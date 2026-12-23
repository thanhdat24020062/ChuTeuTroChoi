import { useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BoardMode } from "@/lib/folk-games";
import type { BoardId } from "@/lib/practice";
export type Speed = "slow" | "normal" | "fast";
const SPEED_LABEL: Record<Speed, string> = { slow: "Chậm", normal: "Vừa", fast: "Nhanh" };
type Props = {
  id: BoardId;
  title: string;
  mode: BoardMode;
  speed: Speed;
  setSpeed: (s: Speed) => void;
  confirmReset: boolean;
  reset: () => void;
  children: ReactNode;
};
export function BoardHeader({
  id,
  title,
  mode,
  speed,
  setSpeed,
  confirmReset,
  reset,
  children,
}: Props) {
  const fromMap = useLocation({ select: (location) => location.hash === "ban-do" });
  const [expanded, setExpanded] = useState(false);
  const toggle = (active: boolean) =>
    active
      ? "rounded-full bg-foreground px-3.5 py-1.5 text-sm font-semibold text-background"
      : "rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground";

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          to={fromMap ? "/ban-do" : "/kho-tro-choi"}
          hash={fromMap ? "chuyen" : ""}
          className="inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />{" "}
          <span>
            {fromMap ? (
              "Bản đồ"
            ) : (
              <>
                Kho<span className="hidden sm:inline"> trò chơi</span>
              </>
            )}
          </span>
        </Link>
        <h1 className="wood-sign text-lg sm:text-2xl md:text-2xl">{title}</h1>
      </div>

      <Button
        className={id === "co-ganh" ? "px-2" : "md:hidden px-2"}
        aria-expanded={expanded}
        aria-controls="board-settings"
        variant="outline"
        onClick={() => setExpanded(!expanded)}
      >
        <SlidersHorizontal /> Tùy chọn
      </Button>
      <div
        id="board-settings"
        className={
          (expanded ? "flex" : "hidden") +
          (id === "co-ganh" ? "" : " md:flex") +
          " flex-wrap items-center gap-2"
        }
      >
        <div
          role="group"
          aria-label="Kiểu chơi"
          className="flex rounded-full border-2 border-ink bg-card p-1"
        >
          <Link
            to={id === "co-ganh" ? "/co-ganh" : "/o-an-quan"}
            replace
            hash={fromMap ? "ban-do" : ""}
            search={{ mode: "two" }}
            className={toggle(mode === "two")}
          >
            Hai người
          </Link>
          <Link
            to={id === "co-ganh" ? "/co-ganh" : "/o-an-quan"}
            replace
            hash={fromMap ? "ban-do" : ""}
            search={{ mode: "computer" }}
            className={toggle(mode === "computer")}
          >
            Đấu với chú Tễu
          </Link>
        </div>

        <div
          role="group"
          aria-label="Tốc độ hoạt ảnh"
          className="flex rounded-full border-2 border-ink bg-card p-1"
        >
          {(["slow", "normal", "fast"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={toggle(speed === value)}
              onClick={() => setSpeed(value)}
            >
              {SPEED_LABEL[value]}
            </button>
          ))}
        </div>

        {children}

        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => {
            if (!confirmReset || window.confirm("Bắt đầu ván mới và bỏ ván đang chơi?")) {
              reset();
              setExpanded(false);
            }
          }}
        >
          <RotateCcw /> Ván mới
        </Button>
      </div>
    </header>
  );
}
