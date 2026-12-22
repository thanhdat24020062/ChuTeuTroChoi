import { useState, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Users,
  MapPin,
  Footprints,
  PackageOpen,
  CakeSlice,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Check,
  ChevronDown,
  ChevronUp,
  X,
  ArrowDown,
  SearchX,
} from "lucide-react";
import { GameCard } from "@/components/GameCard";
import { ChuTeuMascot } from "@/components/ChuTeuMascot";
import { Cloud, Bamboo, Festoon, Kite, Dinh, WaveBand, Lotus } from "@/components/folk-art";
import {
  AGE_OPTIONS,
  PLACE_OPTIONS,
  PLAYER_OPTIONS,
  ACTIVITY_OPTIONS,
  GEAR_OPTIONS,
  suggestGames,
  type GameChoice,
  type FolkGame,
} from "@/lib/folk-games";

const filters = [
  {
    key: "nguoi",
    title: "Có mấy người chơi?",
    icon: Users,
    items: PLAYER_OPTIONS,
    tone: "bg-nghe",
  },
  { key: "noi", title: "Chơi ở đâu?", icon: MapPin, items: PLACE_OPTIONS, tone: "bg-ho/60" },
  { key: "tuoi", title: "Độ tuổi", icon: CakeSlice, items: AGE_OPTIONS, tone: "bg-ma/70" },
  {
    key: "vandong",
    title: "Mức vận động",
    icon: Footprints,
    items: ACTIVITY_OPTIONS,
    tone: "bg-brick/50",
  },
  { key: "dungcu", title: "Dụng cụ", icon: PackageOpen, items: GEAR_OPTIONS, tone: "bg-nghe" },
] as const;
type Key = (typeof filters)[number]["key"];
type Search = Partial<Record<Key, string>>;

export const Route = createFileRoute("/goi-y-tro-choi")({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const valid: Search = {};
    for (const { key, items } of filters) {
      const value = String(raw[key] ?? "");
      if (items.some((item) => item.id === value)) valid[key] = value;
    }
    return valid;
  },
  head: () => ({
    meta: [
      { title: "Gợi ý trò chơi — Chú Tễu AI" },
      {
        name: "description",
        content: "Tìm trò chơi dân gian theo số người, nơi chơi, độ tuổi, mức vận động và dụng cụ.",
      },
      { property: "og:title", content: "Hôm nay chơi gì cùng chú Tễu?" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: SuggestPage,
});

function preferences(search: Search): GameChoice {
  const players = PLAYER_OPTIONS.find((item) => item.id === search.nguoi);
  const age = AGE_OPTIONS.find((item) => item.id === search.tuoi);
  const place = PLACE_OPTIONS.find((item) => item.id === search.noi)?.id;
  const activity = ACTIVITY_OPTIONS.find((item) => item.id === search.vandong)?.id;
  const gear = GEAR_OPTIONS.find((item) => item.id === search.dungcu)?.id;
  return {
    ...(players && { players }),
    ...(age && { age }),
    ...(place && { place }),
    ...(activity && { activity }),
    ...(gear && { gear }),
  };
}

function ArrangeResults({ games }: { games: FolkGame[] }) {
  const [limit, setLimit] = useState(6);
  const [pick, setPick] = useState<FolkGame>();
  // Show both kinds of activities without making the visitor scroll past all the board games.
  const screen = games.filter((g) => g.playPath);
  const outdoors = games.filter((g) => !g.playPath);
  const mixed = screen
    .flatMap((game, i) => (outdoors[i] ? [game, outdoors[i]!] : [game]))
    .concat(outdoors.slice(screen.length));
  const shown = pick ? [pick] : mixed.slice(0, limit);
  function surprise() {
    const pool = mixed.filter((g) => g.id !== pick?.id);
    setPick(pool[Math.floor(Math.random() * pool.length)]);
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="brand-wordmark text-2xl sm:text-3xl" aria-live="polite">
          {pick ? "Chú Tễu chọn cho bạn" : games.length + " trò phù hợp"}
        </h2>
        {games.length > 1 && (
          <button
            onClick={surprise}
            className="press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-nghe px-4 text-sm font-bold shadow-[0_3px_0_var(--ink)]"
          >
            <Shuffle size={17} />
            {pick ? "Đổi trò khác" : "Chọn giúp mình"}
          </button>
        )}
      </div>
      {pick && (
        <button
          className="mt-3 inline-flex items-center gap-1 py-2 font-semibold text-primary"
          onClick={() => setPick(undefined)}
        >
          <RotateCcw size={15} />
          Xem lại {games.length} trò
        </button>
      )}
      <ul className={"mt-5 grid gap-5 " + (pick ? "max-w-lg mx-auto" : "sm:grid-cols-2")}>
        {shown.map((game, i) => (
          <li
            key={game.id}
            className="animate-rise"
            style={{ animationDelay: Math.min(i, 5) * 45 + "ms" }}
          >
            <GameCard game={game} />
          </li>
        ))}
      </ul>
      {!pick && limit < mixed.length && (
        <div className="mt-7 text-center">
          <button
            className="press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-ink bg-card px-6 font-bold shadow-[0_3px_0_var(--ink)]"
            onClick={() => setLimit((n) => n + 6)}
          >
            Xem thêm {Math.min(6, mixed.length - limit)} trò <ChevronDown size={18} />
          </button>
        </div>
      )}
    </>
  );
}

function SuggestPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [expanded, setExpanded] = useState(true);
  const results = useRef<HTMLElement>(null);
  const form = useRef<HTMLElement>(null);
  const selected = filters.filter((f) => search[f.key]);
  const { exact } = suggestGames(preferences(search));
  const update = (next: Search) =>
    void navigate({ to: ".", search: next, replace: true, resetScroll: false });
  const without = (key: Key) => {
    const next = { ...search };
    delete next[key];
    return next;
  };
  const jumpTo = (node: HTMLElement | null) =>
    node?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  return (
    <main className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-6 md:py-8">
      <section className="paper-card relative isolate flex min-h-44 items-center overflow-hidden bg-ho/20 px-5 py-6 sm:min-h-62 sm:px-10 sm:py-8">
        <Cloud className="absolute right-[24%] top-2 -z-10 w-24 animate-cloud opacity-65" />
        <Kite className="absolute right-[4%] top-1 -z-10 hidden w-14 origin-top animate-kite sm:block" />
        <Festoon className="absolute left-[36%] -top-1 -z-10 hidden w-[25%] lg:block" />
        <Bamboo className="absolute right-0 bottom-0 -z-10 hidden h-32 md:block" />
        <div className="relative z-10 w-[69%]">
          <span className="wood-sign text-sm">Gợi ý trò chơi</span>
          <h1 className="brand-wordmark mt-3 text-3xl sm:text-5xl md:text-6xl">
            Hôm nay <span className="text-primary">chơi gì</span> nhỉ?
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed sm:text-base">
            Chọn điều bạn muốn, chú Tễu tìm trò phù hợp ngay. Bỏ trống mục nào cũng được!
          </p>
        </div>
        <div className="absolute -right-3 bottom-1 w-[40%] max-w-88 sm:right-[3%]">
          <Dinh className="absolute bottom-1 w-full" />
          <ChuTeuMascot
            className="mx-auto w-[65%] max-w-36"
            message={null}
            cheer={selected.length}
          />
        </div>
        <WaveBand className="absolute bottom-0 left-0 opacity-55" />
      </section>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[21rem_minmax(0,1fr)] xl:gap-9">
        <aside className="paper-card scroll-mt-20 p-4 sm:p-5" ref={form}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="brand-wordmark hidden items-center gap-2 text-2xl lg:flex">
              <SlidersHorizontal size={20} />
              Chọn tiêu chí
            </h2>
            <button
              className="brand-wordmark inline-flex min-h-11 items-center gap-2 text-xl lg:hidden"
              aria-expanded={expanded}
              aria-controls="filters"
              onClick={() => setExpanded(!expanded)}
            >
              <SlidersHorizontal size={18} />
              Bộ lọc ({selected.length})
              {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            <button
              onClick={() => update({})}
              disabled={!selected.length}
              className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-primary disabled:text-muted-foreground"
            >
              <RotateCcw size={15} />
              Đặt lại
            </button>
          </div>
          <div
            id="filters"
            className={
              (expanded ? "grid " : "hidden ") + "gap-x-6 sm:grid-cols-2 lg:grid lg:grid-cols-1"
            }
          >
            {filters.map(({ key, title, icon: Icon, items, tone }) => (
              <fieldset
                key={key}
                className="mt-4 min-w-0 border-t border-dashed border-ink/25 pt-3"
              >
                <legend className="float-left mb-3 flex w-full items-center gap-2 font-bold">
                  <span
                    className={
                      "grid size-8 place-items-center rounded-full border border-ink " + tone
                    }
                  >
                    <Icon size={17} />
                  </span>
                  {title}
                </legend>
                <div className="clear-both flex flex-wrap gap-2">
                  {items.map((item) => {
                    const active = search[key] === item.id;
                    return (
                      <button
                        key={item.id}
                        aria-pressed={active}
                        className={
                          "filter-choice press relative inline-flex min-h-10 items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-sm font-semibold " +
                          (active
                            ? "border-ink bg-nghe shadow-[0_2px_0_var(--ink)]"
                            : "border-ink/30 bg-background hover:border-ink")
                        }
                        onClick={() =>
                          update(active ? without(key) : { ...search, [key]: item.id })
                        }
                      >
                        {active && (
                          <Check
                            aria-hidden
                            className="absolute -right-1.5 -top-1.5 animate-pop-in rounded-full bg-ink p-0.5 text-card"
                            size={17}
                          />
                        )}
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <button
              onClick={() => jumpTo(results.current)}
              className="press mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-primary px-3 font-bold text-primary-foreground shadow-[0_3px_0_var(--ink)] sm:col-span-2 lg:col-span-1"
            >
              <ArrowDown size={18} />
              {exact.length ? "Xem " + exact.length + " trò phù hợp" : "Xem gợi ý điều chỉnh"}
            </button>
          </div>
        </aside>
        <section ref={results} className="min-w-0 scroll-mt-20">
          {selected.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {selected.map(({ key, items }) => {
                const label = items.find((item) => item.id === search[key])?.label;
                return (
                  <button
                    key={key}
                    className="press inline-flex min-h-9 items-center gap-2 rounded-full border border-ink/45 bg-card px-3 text-xs font-semibold"
                    aria-label={"Bỏ " + label}
                    onClick={() => update(without(key))}
                  >
                    {label}
                    <X size={14} />
                  </button>
                );
              })}
            </div>
          )}
          {exact.length ? (
            <ArrangeResults key={JSON.stringify(search)} games={exact} />
          ) : (
            <div className="paper-card animate-rise p-6 text-center">
              <SearchX className="mx-auto mb-4 size-12 text-primary" />
              <h2 className="brand-wordmark text-2xl">Chưa có trò nào hợp đủ các lựa chọn</h2>
              <p className="my-3">Thử bỏ một tiêu chí hoặc chọn lại từ đầu nhé.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {selected.map(({ key, items }) => {
                  const count = suggestGames(preferences(without(key))).exact.length;
                  return count > 0 ? (
                    <button
                      key={key}
                      className="press rounded-xl border-2 border-ink bg-nghe px-4 py-2 text-sm font-bold"
                      onClick={() => update(without(key))}
                    >
                      Bỏ “{items.find((item) => item.id === search[key])?.label}” · {count} trò
                    </button>
                  ) : null;
                })}
              </div>
              <button
                onClick={() => update({})}
                className="my-3 py-2 font-bold text-primary underline"
              >
                Xóa tất cả bộ lọc
              </button>
              <Lotus className="mx-auto w-16" />
            </div>
          )}
          <button
            onClick={() => {
              setExpanded(true);
              jumpTo(form.current);
            }}
            className="mx-auto mt-6 flex items-center gap-2 py-3 font-semibold text-primary"
          >
            <SlidersHorizontal size={16} />
            Điều chỉnh bộ lọc
          </button>
        </section>
      </div>
    </main>
  );
}
