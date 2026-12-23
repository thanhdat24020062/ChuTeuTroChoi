import { IconAge, IconClock, IconPlayers } from "@/components/folk-art";
import { ageLabel, durationLabel, FOLK_GAMES, asScreen, playersLabel } from "@/lib/folk-games";
import { cn } from "@/lib/utils";

const TONES = ["bg-nghe/35", "bg-ma/25", "bg-ho/25"] as const;

/** Three quick facts, read before starting a game. The times are suggestions, never a countdown. */
export function GameFacts({
  gameId,
  compact = false,
  outdoor = false,
}: {
  gameId: string;
  compact?: boolean;
  outdoor?: boolean;
}) {
  const entry = FOLK_GAMES.find((entry) => entry.id === gameId);
  if (!entry) return null;
  const game = outdoor ? entry : asScreen(entry);

  const facts = [
    {
      label: "Người chơi",
      value: game.playPath && !outdoor ? "1–2 người" : playersLabel(game),
      icon: IconPlayers,
    },
    { label: "Độ tuổi", value: ageLabel(game), icon: IconAge },
    { label: "Thời gian", value: durationLabel(game), icon: IconClock },
  ];

  return (
    <section
      aria-label={`Gợi ý cho ${game.name}: ${facts.map((fact) => `${fact.label} ${fact.value}`).join(", ")}`}
      className={cn(
        "grid grid-cols-3 gap-2",
        compact ? "mt-4" : "paper-card mt-4 p-2.5 md:gap-3 md:p-3",
      )}
    >
      {facts.map((fact, index) => (
        <div
          key={fact.label}
          className={cn(
            "flex min-w-0 items-center gap-2 rounded-xl border-2 border-ink/45 px-2 py-2",
            TONES[index],
            compact
              ? "flex-col justify-center text-center"
              : "flex-col justify-center text-center sm:flex-row sm:px-3 sm:text-left",
          )}
        >
          <fact.icon className="size-6 shrink-0 text-wood-deep md:size-7" />
          <span className="min-w-0">
            <span
              className={cn(
                "block font-semibold text-muted-foreground",
                compact ? "text-[10px]" : "text-[11px] md:text-xs",
              )}
            >
              {fact.label}
            </span>
            <span
              className={cn(
                "block leading-tight font-bold whitespace-nowrap",
                compact
                  ? "mt-0.5 text-[11px] sm:text-xs"
                  : "mt-0.5 text-xs sm:text-sm md:text-base",
              )}
            >
              {fact.value}
            </span>
          </span>
        </div>
      ))}
    </section>
  );
}
