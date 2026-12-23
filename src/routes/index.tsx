import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowRight, Map, PencilLine, Users, BookOpen } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { ChuTeuMascot } from "@/components/ChuTeuMascot";
import {
  Bamboo,
  Banyan,
  Festoon,
  Cloud,
  Swallows,
  OnlineArt,
  YardIcon,
  Dinh,
  DrumSun,
  CourtyardChalk,
  InvitationArt,
  Dragonfly,
  PuppetPond,
  LuckyCarp,
  Kite,
  Lotus,
  WaveBand,
} from "@/components/folk-art";
import { useSession } from "@/hooks/use-session";
import { getMyAccess } from "@/lib/riddles.functions";
import { WaterTheatre } from "@/components/WaterTheatre";
import { GameWheel } from "@/components/GameWheel";
import { Playbook } from "@/components/Playbook";
import { FOLK_GAMES, onlineGames, isYardGame } from "@/lib/folk-games";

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
  "ban-bi": ["Ngắm bi, chỉnh lực", "Bắn trúng viên nhỏ nhất được ba điểm đấy!"],
  "nhay-lo-co": ["Nhảy qua túi vải", "Tới lượt em nhảy lò cò rồi!"],
  "danh-quay": ["Canh nhịp thả quay", "Đợi kim vào giữa rồi thả quay nhé!"],
  "rong-ran-len-may": ["Giữ đuôi rồng", "Rồng rắn lên mây, có cây lúc lắc!"],
  "nem-con": ["Ném qua vòng", "Nhìn chiều gió, cùng ném còn nào!"],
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
          <Kite
            ribbon
            className="pointer-events-none absolute top-1 right-[7%] h-11 overflow-visible origin-top animate-kite sm:right-[41%] md:h-14 lg:right-[31%] xl:h-[4.75rem]"
          />
        </div>

        <section className="relative">
          <Bamboo className="pointer-events-none absolute bottom-0 left-1 h-36 origin-bottom animate-sway overflow-visible sm:hidden xl:block xl:h-[clamp(10rem,calc(100vw-70rem),15rem)]" />
          <Banyan className="pointer-events-none absolute -right-4 bottom-0 h-36 overflow-visible sm:-right-8 sm:h-48 xl:right-0 xl:h-64" />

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
                <Link className="festival-btn bg-jade text-card" to="/ban-do">
                  <Map size={19} />
                  Bản đồ trò chơi Việt Nam
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-52 pt-24 sm:w-60 md:w-72">
              <Dinh className="pointer-events-none absolute bottom-0 left-1/2 w-[125%] max-w-none -translate-x-1/2" />
              <ChuTeuMascot
                className="relative z-10 mx-auto w-32 md:w-44"
                pose={zone ? "story" : "idle"}
                message={zone ? (invitations[zone]?.[1] ?? hello) : hello}
              />
            </div>
          </div>
        </section>
      </div>
      <WaterTheatre />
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
          <div className="relative">
            <CourtyardChalk />
            <div className="yard-choices">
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
                    {isYardGame(game.id) ? (
                      <YardIcon id={game.id} className="game-picture relative size-full" />
                    ) : (
                      <OnlineArt path={game.playPath} className="game-picture relative size-full" />
                    )}
                  </span>
                  <span className="yard-label relative -mt-2 flex max-w-full flex-col items-center">
                    <span className="wood-sign max-w-full text-center text-xl leading-tight md:text-2xl">
                      {game.name}
                    </span>
                    <span className="rounded-b-xl border-2 border-t-0 border-ink bg-card px-2 py-1 text-center text-xs font-semibold md:text-sm">
                      {invitations[game.id]?.[0]}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className="relative mx-auto w-full max-w-6xl px-4 pt-10 md:px-8 md:pt-14"
        aria-label="Cùng Tễu chọn trò"
      >
        <div className="grid gap-5 md:grid-cols-2 md:gap-8">
          <Link to="/goi-y-tro-choi" className="festival-invite group bg-nghe">
            <InvitationArt kite />
            <span className="relative">
              <span className="brand-wordmark block text-2xl md:text-3xl">Gợi ý trò chơi</span>
              <span className="mt-1 block text-sm leading-relaxed">
                Chọn số người, nơi chơi, độ tuổi, mức vận động và dụng cụ sẵn có.
              </span>
            </span>
            <ArrowRight aria-hidden size={22} />
          </Link>
          <Link to="/app" className="festival-invite group bg-ho">
            <InvitationArt />
            <span className="relative">
              <span className="brand-wordmark block text-2xl md:text-3xl">Hỏi chú Tễu</span>
              <span className="mt-1 block text-sm leading-relaxed">
                Hỏi luật chơi hoặc nhờ chú gợi ý nước đi. Em có thể hỏi ngay, không cần đăng nhập.
              </span>
            </span>
            <ArrowRight aria-hidden size={22} />
          </Link>
        </div>
        <div className="river-divider mt-9 flex items-center gap-4 md:mt-12">
          <WaveBand className="min-w-0 flex-1" />
          <Lotus className="pond-float w-16 shrink-0 md:w-20" />
          <WaveBand className="min-w-0 flex-1" />
        </div>
      </section>

      <section className="teu-story relative isolate" aria-label="Chuyện bên thủy đình">
        <div className="story-columns mx-auto grid max-w-6xl items-center gap-6 px-5 pt-4 md:px-8">
          <div className="story-copy">
            <h2 className="brand-wordmark text-3xl text-primary md:text-4xl">Chú Tễu là ai?</h2>
            <p className="mt-2 leading-relaxed">
              Chú Tễu là chú rối vui tính dẫn chuyện trong múa rối nước Việt Nam. Ở sân đình này,
              chú chỉ em cách chơi, nhắc từng nước đi và giải đáp thắc mắc.
            </p>
            <Link to="/kho-tro-choi" className="story-link">
              <BookOpen size={18} /> Khám phá {FOLK_GAMES.length} trò chơi <ArrowRight size={17} />
            </Link>
          </div>

          <div className="story-stage relative mx-auto w-full max-w-72">
            <DrumSun className="story-sun absolute inset-x-[10%] top-0 w-4/5 text-nghe" />
            <Cloud className="invitation-cloud absolute top-[13%] left-0 w-1/3" />
            <Cloud className="absolute top-[25%] right-0 w-1/4" />
            <Dinh className="absolute bottom-[5%] left-0 w-full" />
            <ChuTeuMascot className="relative mx-auto w-[43%]" message={null} pose="greet" />
            <Dragonfly className="pond-skimmer absolute top-1/4 right-[6%] w-[17%]" />
            <Lotus className="pond-float absolute bottom-0 left-[4%] w-[23%]" />
            <Lotus className="pond-float absolute right-[6%] bottom-1 w-[19%]" />
          </div>

          <div className="story-copy">
            <h2 className="brand-wordmark text-3xl text-jade md:text-4xl">Dành cho ai?</h2>
            <p className="mt-2 leading-relaxed">
              Các bạn nhỏ và gia đình có thể chơi ngay, không cần đăng nhập. Thầy cô có thể chọn trò
              cho cả lớp và tham khảo cách tổ chức ngoài sân.
            </p>
            <Link to="/goi-y-tro-choi" search={{ nguoi: "11+" }} className="story-link">
              <Users size={18} /> Chọn trò cho cả lớp <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        <div aria-hidden className="story-pond pointer-events-none relative mt-6 h-20 sm:h-24">
          <Bamboo className="absolute -left-1 bottom-5 h-36 sm:h-48" />
          <Bamboo className="absolute -right-2 bottom-6 h-32 -scale-x-100 sm:h-44" />
          <PuppetPond className="absolute inset-x-0 bottom-0 h-[75%] w-full border-y-2 border-ink" />
          <LuckyCarp className="carp-jump absolute bottom-[15%] left-[25%] w-14 sm:w-20" />
          <div className="absolute bottom-[8%] left-[63%] w-14 -scale-x-100 sm:w-16">
            <LuckyCarp className="carp-jump w-full [animation-delay:-1.6s]" />
          </div>
          <Lotus className="pond-float absolute bottom-[12%] left-[5%] w-16 sm:w-24" />
          <Lotus className="pond-float absolute bottom-[24%] left-[46%] w-12 sm:w-16" />
          <Lotus className="pond-float absolute right-[5%] bottom-[16%] w-16 sm:w-24" />
          <Dragonfly className="pond-skimmer absolute top-0 left-[80%] w-10 sm:w-14" />
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 py-6 pr-24 pl-4 text-sm text-muted-foreground md:pl-8">
        <span className="brand-wordmark mr-auto text-lg text-wood-deep">
          Chú Tễu AI · Sân đình tuổi thơ
        </span>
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
