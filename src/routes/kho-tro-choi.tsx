import { Heart, History, LayoutGrid, Monitor, Trees, Search, X } from "lucide-react";
import { useJournal } from "@/lib/play-journal";
import { GameWheel } from "@/components/GameWheel";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GameCard } from "@/components/GameCard";
import { IconKite, Festoon, Lotus, Bamboo, Cloud } from "@/components/folk-art";
import { FOLK_GAMES, normalizeName } from "@/lib/folk-games";

const TITLE = "Kho trò chơi — Chú Tễu AI";
const DESCRIPTION =
  "Chơi Ô ăn quan, Cờ gánh, Oẳn tù tì, Tập tầm vông và Câu đố dân gian trên máy. Xem mô phỏng và hướng dẫn 24 trò chơi ngoài đời.";

const categories = [
  { id: "tat-ca", label: "Tất cả", icon: LayoutGrid },
  { id: "tren-may", label: "Chơi trên máy", icon: Monitor },
  { id: "ngoai-doi", label: "Ngoài đời", icon: Trees },
  { id: "yeu-thich", label: "Yêu thích", icon: Heart },
  { id: "gan-day", label: "Gần đây", icon: History },
] as const;
type Category = (typeof categories)[number]["id"];
type SearchParams = { muc?: Category | undefined; q?: string | undefined };
export const Route = createFileRoute("/kho-tro-choi")({
  validateSearch: (raw: Record<string, unknown>): SearchParams => ({
    muc: categories.find((item) => item.id === raw["muc"])?.id,
    q: typeof raw["q"] === "string" ? raw["q"].slice(0, 60) : undefined,
  }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GameLibrary,
});

function GameLibrary() {
  const { muc = "tat-ca", q: initial = "" } = Route.useSearch();
  const [q, setQ] = useState(initial);
  const navigate = Route.useNavigate();
  const { favorites, recent } = useJournal();
  const update = (group: Category, keyword: string) => {
    setQ(keyword);
    void navigate({
      viewTransition: false,
      to: ".",
      replace: true,
      resetScroll: false,
      search: { muc: group === "tat-ca" ? undefined : group, q: keyword || undefined },
    });
  };
  const byId = (ids: string[]) => ids.flatMap((id) => FOLK_GAMES.filter((game) => game.id === id));
  const groups = {
    "tat-ca": FOLK_GAMES,
    "tren-may": FOLK_GAMES.filter((g) => g.playPath),
    "ngoai-doi": FOLK_GAMES.filter((g) => !g.playPath),
    "yeu-thich": byId(favorites),
    "gan-day": byId(recent),
  };
  const keyword = normalizeName(q);
  const shown = groups[muc].filter((g) =>
    normalizeName(g.name + " " + (g.supplies ?? "")).includes(keyword),
  );
  return (
    <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 md:py-8">
      <section className="paper-card relative isolate overflow-hidden bg-nghe/20 p-5 sm:p-8">
        <Cloud className="absolute right-[36%] top-5 -z-10 hidden w-24 lg:block" />
        <Festoon className="absolute -top-1 right-5 -z-10 hidden w-64 sm:block" />
        <Bamboo className="absolute bottom-0 right-1 -z-10 hidden h-32 md:block" />
        <div className="flex flex-wrap items-end justify-between gap-5 md:pr-12">
          <div>
            <span className="wood-sign text-sm">Kho trò chơi</span>
            <h1 className="brand-wordmark mt-3 text-4xl leading-tight md:text-5xl">
              Chọn một trò, <span className="text-primary">chơi thôi!</span>
            </h1>
            <p className="mt-1 text-sm md:text-base">
              Chơi cùng chú Tễu, rủ bạn chơi chung máy hoặc xem mô phỏng ngoài đời.
            </p>
          </div>
          <Link to="/goi-y-tro-choi" className="festival-btn bg-nghe">
            <IconKite className="size-6" />
            Gợi ý theo nhóm
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex min-h-12 min-w-0 basis-full items-center gap-3 rounded-2xl border-2 border-ink bg-card px-4 focus-within:ring-2 focus-within:ring-jade sm:flex-1">
            <Search size={20} className="shrink-0 text-jade" />
            <input
              aria-label="Tìm trò chơi"
              type="text"
              maxLength={60}
              className="h-11 min-w-0 flex-1 outline-none"
              placeholder="Tìm tên trò hoặc dụng cụ…"
              value={q}
              onChange={(event) => update(muc, event.target.value)}
            />
            {q && (
              <button aria-label="Xóa tìm kiếm" onClick={() => update(muc, "")}>
                <X size={20} />
              </button>
            )}
          </div>
          <GameWheel games={shown} />
        </div>
      </section>
      <div className="my-5 flex flex-wrap gap-2" role="group" aria-label="Lọc kho trò chơi">
        {categories.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === muc}
            onClick={() => update(id, q)}
            className={
              "press inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3 text-sm font-bold " +
              (muc === id
                ? "border-ink bg-nghe shadow-[0_2px_var(--ink)]"
                : "border-ink/25 bg-card hover:border-ink")
            }
          >
            <Icon size={17} className={id === "yeu-thich" ? "text-primary" : ""} />
            {label}
            <span className="text-xs opacity-75">{groups[id].length}</span>
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {shown.length} trò chơi
      </p>
      {shown.length ? (
        <ul key={muc} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
      ) : (
        <div className="paper-card p-8 text-center">
          <Lotus className="mx-auto w-24" />
          <h2 className="brand-wordmark my-4 text-2xl">
            {q
              ? "Chưa tìm thấy trò phù hợp"
              : muc === "yeu-thich"
                ? "Bấm trái tim trên thẻ để lưu trò em thích"
                : "Chơi một ván hoặc mở mô phỏng để lưu vào đây"}
          </h2>
          <button className="festival-btn bg-nghe" onClick={() => update("tat-ca", "")}>
            Xem tất cả trò chơi
          </button>
        </div>
      )}
    </main>
  );
}
