import { createFileRoute, Link } from "@tanstack/react-router";
import { GameCard } from "@/components/GameCard";
import { IconKite } from "@/components/folk-art";
import { FOLK_GAMES, onlineGames } from "@/lib/folk-games";

const TITLE = "Kho trò chơi — Chú Tễu AI";
const DESCRIPTION =
  "Chơi Ô ăn quan, Cờ gánh, Oẳn tù tì, Tập tầm vông và Câu đố dân gian trên máy. Xem mô phỏng và hướng dẫn 24 trò chơi ngoài đời.";

export const Route = createFileRoute("/kho-tro-choi")({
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
  const outdoor = FOLK_GAMES.filter((game) => !game.playPath);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-10">
      <p className="wood-sign text-sm md:text-base">Kho trò chơi</p>
      <h1 className="brand-wordmark mt-3 text-4xl leading-tight md:text-6xl">
        Chọn một trò, <span className="text-primary">chơi thôi!</span>
      </h1>

      <h2 className="brand-wordmark mt-8 text-2xl md:mt-12 md:text-3xl">Chơi trên máy</h2>
      <p className="mt-1 text-sm text-muted-foreground md:text-base">
        Chọn một trong {onlineGames.length} trò để đấu với chú Tễu hoặc chơi cùng bạn trên một thiết
        bị.
      </p>
      <section className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {onlineGames.map((game) => (
          <GameCard game={game} key={game.id} />
        ))}
      </section>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-3 md:mt-14">
        <div className="min-w-0">
          <h2 className="brand-wordmark text-2xl md:text-3xl">Rủ bạn ra sân chơi</h2>
          <p className="mt-1 text-sm text-muted-foreground md:text-base">
            {outdoor.length} trò chơi dân gian để chơi cùng bạn bè ngoài đời.
          </p>
        </div>
        <Link
          to="/goi-y-tro-choi"
          className="press inline-flex items-center gap-2 rounded-full border-2 border-ink bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_3px_0_var(--ink)]"
        >
          <IconKite className="size-5" /> Nhờ chú Tễu gợi ý
        </Link>
      </div>

      <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {outdoor.map((game) => (
          <li key={game.id}>
            <GameCard game={game} />
          </li>
        ))}
      </ul>
    </main>
  );
}
