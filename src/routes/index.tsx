import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { PencilLine } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { ChuTeuMascot } from "@/components/ChuTeuMascot";
import {
  Bamboo,
  Banyan,
  Festoon,
  Cloud,
  Swallows,
  OnlineArt,
  Dinh,
  DrumSun,
  IconFan,
  IconKite,
  Kite,
  Lotus,
  WaveBand,
} from "@/components/folk-art";
import { useSession } from "@/hooks/use-session";
import { getMyAccess } from "@/lib/riddles.functions";
import { GameWheel } from "@/components/GameWheel";
import { Playbook } from "@/components/Playbook";
import { FOLK_GAMES, onlineGames } from "@/lib/folk-games";

const TITLE = "Chú Tễu AI — sân đình tuổi thơ, trò chơi dân gian Việt Nam";
const DESCRIPTION =
  "Bước vào sân đình cùng chú Tễu: chơi Ô ăn quan, Cờ gánh, Oẳn tù tì, Tập tầm vông, giải câu đố dân gian, nhờ gợi ý trò chơi theo nhóm và hỏi đáp luật chơi.";

export const Route = createFileRoute("/")({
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
  component: Home,
});

const invitations: Record<string, [string, string]> = {
  "o-an-quan": ["Rải sỏi, ăn quan", "Rải sỏi thật khéo để ăn được nhiều quân nhé!"],
  "co-ganh": ["Gánh và chẹt", "Em tìm được nước gánh hai quân không?"],
  "cau-do": ["Hơn 300 câu đố", "Đố em biết… Ông bà để lại những câu đố nào?"],
  "oan-tu-ti": ["Búa, kéo hay bao?", "Oẳn tù tì, ra cái gì, ra cái này!"],
  "tap-tam-vong": ["Đoán tay giấu sỏi", "Tập tầm vông, tay không tay có. Đố em sỏi ở đâu?"],
};

function greeting(hour: number): string {
  if (hour >= 5 && hour < 11) return "Chào buổi sáng! Ra sân đình chơi nào!";
  if (hour >= 11 && hour < 18) return "Chiều nay mình chơi trò gì nhỉ?";
  return "Tối rồi, giải vài câu đố cùng chú nhé!";
}

function Home() {
  const session = useSession();
  const fetchAccess = useServerFn(getMyAccess);
  const access = useQuery({
    queryKey: ["my-access", session.userId],
    queryFn: () => fetchAccess(),
    enabled: session.userId !== null,
  });
  const isTeacher = access.data?.isTeacher === true;

  // The clock is only known in the browser, so the greeting changes after the page has loaded.
  const [hello, setHello] = useState("Xin chào! Vào sân đình chơi nào!");
  const [zone, setZone] = useState<string | null>(null);
  useEffect(() => setHello(greeting(new Date().getHours())), []);

  const point = (id: string) => ({
    onMouseEnter: () => setZone(id),
    onMouseLeave: () => setZone(null),
    onFocus: () => setZone(id),
    onBlur: () => setZone(null),
  });

  return (
    <main className="flex min-h-[calc(100dvh-4rem)] flex-col overflow-x-clip">
      <div className="festival-sky relative">
        {/* Sky: clouds and a kite, kept in their own strip so they never sit on top of words. */}
        <div aria-hidden className="relative mx-auto h-12 w-full max-w-6xl md:h-14">
          <Swallows />
          <Cloud className="absolute top-2 left-[6%] w-20 animate-cloud md:w-28" />
          <Cloud className="absolute top-4 left-[52%] w-16 animate-cloud [animation-delay:-14s] sm:left-[36%] md:top-8 md:w-24 lg:left-[46%]" />
          <Kite className="absolute top-1 right-[7%] h-11 origin-top animate-kite sm:right-[41%] md:h-[4.75rem] lg:right-[31%]" />
        </div>

        <section className="relative">
          <Bamboo className="pointer-events-none absolute bottom-0 left-0 hidden h-60 origin-bottom animate-sway xl:block" />
          <Banyan className="pointer-events-none absolute right-0 bottom-0 hidden h-64 xl:block" />

          <div className="relative mx-auto grid w-full max-w-6xl items-end gap-x-6 px-4 sm:grid-cols-[minmax(0,1fr)_auto] md:px-8">
            <div className="min-w-0 pb-2 sm:pb-6 md:pb-9">
              <p className="wood-sign text-sm md:text-base">Sân đình tuổi thơ</p>
              <h1 className="brand-wordmark mt-3 text-4xl md:text-5xl lg:text-6xl">
                Vào chơi cùng <span className="whitespace-nowrap text-primary">chú Tễu</span> nào!
              </h1>
              <p className="mt-2 max-w-xl text-base leading-relaxed md:text-lg">
                Đấu trí cùng chú Tễu, giải câu đố hoặc khám phá {FOLK_GAMES.length} trò chơi dân
                gian Việt Nam cùng bạn bè.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 md:gap-3">
                <GameWheel games={FOLK_GAMES} />
                <Playbook />
              </div>
            </div>

            <div className="relative mx-auto w-52 pt-24 sm:w-60 md:w-72">
              <Dinh className="pointer-events-none absolute bottom-0 left-1/2 w-[125%] max-w-none -translate-x-1/2" />
              <ChuTeuMascot
                className="relative z-10 mx-auto w-32 md:w-44"
                message={zone ? (invitations[zone]?.[1] ?? hello) : hello}
              />
            </div>
          </div>
        </section>
      </div>
      <section
        aria-labelledby="yard-title"
        className="brick-yard relative border-y-[3px] border-ink"
      >
        <div className="mx-auto max-w-7xl px-3 pt-4 pb-8 sm:px-6">
          <div className="flex items-start justify-center gap-5">
            <Festoon className="hidden w-1/4 sm:block" />
            <h2
              id="yard-title"
              className="brand-wordmark rounded-full border-2 border-ink bg-card px-5 py-2 text-xl shadow-[0_3px_0_var(--ink)] md:text-2xl"
            >
              Em muốn chơi trò nào?
            </h2>
            <Festoon className="hidden w-1/4 sm:block" />
          </div>
          <div className="mx-auto mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-6 lg:grid-cols-5 lg:gap-5">
            {onlineGames.map((game) => (
              <Link
                key={game.id}
                to={game.playPath}
                {...point(game.id)}
                data-game={game.id}
                className="yard-game game-link relative flex min-w-0 flex-col items-center rounded-3xl focus-visible:outline-4 focus-visible:outline-card"
              >
                <span className="yard-art relative grid w-full place-items-center">
                  <span
                    className="yard-disc absolute rounded-full border-2 border-ink"
                    aria-hidden
                  />
                  <OnlineArt path={game.playPath} className="game-picture relative size-full" />
                </span>
                <span className="wood-sign relative -mt-2 whitespace-nowrap text-xl md:text-2xl">
                  {game.name}
                </span>
                <span className="rounded-b-xl border-2 border-t-0 border-ink bg-card px-2 py-1 text-center text-xs font-semibold md:text-sm">
                  {invitations[game.id]?.[0]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 md:px-8 md:py-14">
        <div className="grid gap-5 md:grid-cols-[3fr_2fr] md:gap-8">
          <Link
            to="/goi-y-tro-choi"
            className="press group flex items-center gap-4 rounded-[2rem_1.2rem_1.8rem_1.4rem] border-2 border-ink bg-nghe p-5 shadow-[0_5px_0_var(--ink)] md:p-7"
          >
            <IconKite className="size-12 shrink-0 text-son group-hover:animate-wiggle md:size-16" />
            <span className="min-w-0">
              <span className="brand-wordmark block text-2xl md:text-3xl">Gợi ý trò chơi</span>
              <span className="mt-1 block text-sm leading-relaxed md:text-base">
                Chọn số người, nơi chơi, độ tuổi, mức vận động và dụng cụ sẵn có.
              </span>
            </span>
          </Link>
          <Link
            to="/app"
            className="press group flex items-center gap-4 rounded-[1.3rem_1.9rem_1.4rem_2rem] border-2 border-ink bg-ho p-5 shadow-[0_5px_0_var(--ink)] md:translate-y-4 md:p-7"
          >
            <IconFan className="size-12 shrink-0 group-hover:animate-wiggle" />
            <span className="min-w-0">
              <span className="brand-wordmark block text-2xl">Hỏi chú Tễu</span>
              <span className="mt-1 block text-sm leading-relaxed">
                Hỏi chú Tễu về luật chơi ngay, không cần đăng nhập.
              </span>
            </span>
          </Link>
        </div>

        <WaveBand className="mt-12 md:mt-16" />

        <div className="relative mt-8 grid gap-8 md:grid-cols-2 md:gap-12">
          <DrumSun className="pointer-events-none absolute -top-4 right-0 size-28 text-nghe/60 md:left-[44%] md:size-36" />
          <div className="relative">
            <h2 className="brand-wordmark text-2xl md:text-3xl">Chú Tễu là ai?</h2>
            <p className="mt-2 leading-relaxed">
              Chú Tễu là chú rối vui tính dẫn chuyện trong múa rối nước Việt Nam. Ở đây, chú hướng
              dẫn cách chơi, nhắc từng nước đi và trả lời các câu hỏi của em về trò chơi.
            </p>
          </div>
          <div className="relative">
            <h2 className="brand-wordmark flex items-center gap-2 text-2xl md:text-3xl">
              Dành cho ai? <Lotus className="h-8" />
            </h2>
            <p className="mt-2 leading-relaxed">
              Dành cho các bạn nhỏ, gia đình và thầy cô. Mọi người có thể chơi ngay mà không cần
              đăng nhập. Câu đố do thầy cô phụ trách biên tập.
            </p>
          </div>
        </div>
      </section>

      <footer className="mx-auto mt-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 pb-8 text-sm text-muted-foreground md:px-8">
        {isTeacher ? (
          <Link
            to="/admin"
            className="press inline-flex items-center gap-2 rounded-full border-2 border-ink bg-primary px-4 py-2 font-semibold text-primary-foreground"
          >
            <PencilLine className="h-4 w-4" />
            Biên tập câu đố (thầy cô)
          </Link>
        ) : null}
        {session.ready && session.userId ? (
          <>
            <span className="max-w-48 truncate">{session.email}</span>
            <button
              type="button"
              className="press rounded-full border-2 border-ink bg-card px-4 py-2 font-medium text-foreground"
              onClick={() => void supabase.auth.signOut()}
            >
              Đăng xuất
            </button>
          </>
        ) : session.ready ? (
          <Link
            to="/login"
            className="press rounded-full border-2 border-ink bg-card px-4 py-2 font-medium text-foreground"
          >
            Thầy cô đăng nhập
          </Link>
        ) : null}
      </footer>
    </main>
  );
}
