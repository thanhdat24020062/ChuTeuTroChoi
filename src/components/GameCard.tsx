import { GuideVoice } from "./GuideVoice";
import { asScreen, isYardGame } from "@/lib/folk-games";
import { Heart } from "lucide-react";
import { toggleFavorite, useJournal } from "@/lib/play-journal";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock3,
  Users,
  Play,
  Monitor,
  Footprints,
  PackageOpen,
  MapPin,
} from "lucide-react";
import {
  type FolkGame,
  ageLabel,
  durationLabel,
  playersLabel,
  gearLabel,
  activityLabel,
  placesLabel,
} from "@/lib/folk-games";
import { OutdoorGuide } from "./OutdoorGuide";
import { OnlineArt, OutdoorArt } from "./folk-art";

export function GameCard({ game: original }: { game: FolkGame }) {
  const game = asScreen(original);
  const path = game.playPath;
  const loved = useJournal().favorites.includes(game.id);
  const style =
    "paper-card press group game-link flex w-full h-full flex-col p-3 text-left focus-visible:outline-4 focus-visible:outline-primary hover:shadow-[0_6px_0_var(--ink)]";
  const content = (
    <>
      <span className="relative block w-full overflow-hidden rounded-2xl">
        {path ? (
          <span
            className="play-tile grid aspect-[320/162] w-full place-items-center"
            data-game={game.id}
          >
            <OnlineArt path={path} className="game-picture absolute top-[6%] h-[88%] w-4/5" />
          </span>
        ) : (
          <OutdoorArt id={game.id} className="block w-full" />
        )}
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border border-ink bg-card px-2 py-1 text-xs font-bold">
          {path ? (
            <>
              <Monitor size={13} />
              Chơi trên máy
            </>
          ) : (
            <>
              <Play size={13} />
              Ngoài đời
            </>
          )}
        </span>
      </span>
      <span className="brand-wordmark mt-3 px-1 text-2xl">{game.name}</span>
      <span className="mt-2 flex flex-wrap items-center gap-1.5 px-1 text-xs font-semibold">
        <span className="inline-flex items-center gap-1 rounded-lg bg-nghe/30 px-2 py-1">
          <Users size={14} />
          {playersLabel(game)}
        </span>
        <span className="rounded-lg bg-ma/30 px-2 py-1">{ageLabel(game)}</span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-ho/25 px-2 py-1">
          <Clock3 size={14} />
          {durationLabel(game)}
        </span>
      </span>
      <span className="mt-2 flex-1 px-1 text-sm leading-relaxed text-muted-foreground">
        {game.blurb}
      </span>
      <span className="mt-3 flex w-full flex-col gap-1.5 border-t border-dashed border-ink/25 px-1 pt-3 text-xs font-semibold">
        <span className="flex items-center gap-1.5">
          <MapPin size={15} className="shrink-0 text-jade" />
          {placesLabel(game)}
        </span>
        <span className="flex flex-wrap gap-x-3 gap-y-1.5">
          <span className="flex items-center gap-1.5">
            <Footprints size={15} className="text-jade" />
            {activityLabel(game)}
          </span>
          <span className="flex items-center gap-1.5">
            <PackageOpen size={15} className="text-jade" />
            {gearLabel(game)}
          </span>
        </span>
      </span>
      <span
        className={
          "mt-4 inline-flex w-full items-center justify-between rounded-xl border-2 border-ink px-3 py-2.5 text-sm font-bold " +
          (path ? "bg-primary text-primary-foreground" : "bg-nghe")
        }
      >
        {path ? "Xem luật và chơi" : "Mô phỏng và cách chơi"}
        <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
      </span>
    </>
  );
  return (
    <div className="relative h-full">
      <GuideVoice
        small
        name={game.name}
        id={path && isYardGame(game.id) ? "san-" + game.id : game.id}
      />
      <button
        type="button"
        aria-pressed={loved}
        aria-label={(loved ? "Bỏ yêu thích " : "Yêu thích ") + game.name}
        className="press absolute right-5 top-5 z-10 grid size-10 place-items-center rounded-full border-2 border-ink bg-card text-primary shadow-[0_2px_var(--ink)] hover:bg-accent"
        onClick={() => toggleFavorite(game.id)}
      >
        <Heart
          key={String(loved)}
          size={21}
          fill={loved ? "currentColor" : "none"}
          className={loved ? "animate-pop-in" : ""}
        />
      </button>
      {path ? (
        <Link to={path} className={style}>
          {content}
        </Link>
      ) : (
        <OutdoorGuide game={game}>
          <button type="button" className={style}>
            {content}
          </button>
        </OutdoorGuide>
      )}
    </div>
  );
}
