import { Link, useLocation } from "@tanstack/react-router";
import { boardKey } from "@/lib/practice";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Users,
} from "lucide-react";
import { GuideVoice } from "./GuideVoice";
import { GameFacts } from "./GameFacts";
import { Cloud, GameExampleArt, HandDemoArt, Lotus } from "./folk-art";
import { FOLK_GAMES } from "@/lib/folk-games";

const guides = {
  "oan-tu-ti": {
    rules: [
      "Mỗi lượt, hai bên bí mật chọn búa, kéo hoặc bao.",
      "Búa thắng kéo, kéo thắng bao, bao thắng búa. Cùng chọn một hình thì hòa.",
      "Thắng một lượt được 1 điểm. Sau 6 lượt, ai nhiều điểm hơn thắng.",
    ],
    demo: [
      "Nhớ luật nhé! Bao bọc được búa nên bao thắng búa.",
      "Trong lượt này, em chọn búa và bạn chọn kéo.",
      "Búa thắng kéo. Em được 1 điểm!",
    ],
  },
  "tap-tam-vong": {
    rules: [
      "Một bên giấu viên sỏi trong tay trái hoặc tay phải. Bên kia đoán xem sỏi ở đâu.",
      "Đoán đúng thì người đoán được 1 điểm. Đoán sai thì người giấu được 1 điểm.",
      "Đổi vai sau mỗi lượt. Sau 6 lượt, ai nhiều điểm hơn thắng.",
    ],
    demo: [
      "Chú Tễu sắp giấu một viên sỏi. Em nhớ nhìn cả hai tay nhé.",
      "Em đoán viên sỏi ở tay bên trái màn hình.",
      "Đoán đúng rồi! Sỏi ở tay trái, em được 1 điểm.",
    ],
  },
  "o-an-quan": {
    rules: [
      "Mỗi bên giữ 5 ô dân. Chọn một ô có quân bên mình rồi chọn hướng rải.",
      "Rải mỗi ô một quân. Nếu ô kế là ô dân có quân, bốc tiếp. Gặp ô quan có quân thì dừng.",
      "Nếu ô kế trống, ăn quân ở ô sau. Chỉ ăn quan khi trong ô có ít nhất 5 dân.",
      "Hết hai quan thì tính điểm. Dân được 1 điểm, quan được 10 điểm. Ai nhiều điểm hơn sẽ thắng.",
    ],
    demo: [
      "Ô viền đỏ có 2 quân. Bốc cả hai lên và rải sang phải.",
      "Mỗi ô nhận một quân. Sau viên cuối là một ô trống.",
      "Bỏ qua ô trống, ăn cả 4 quân ở ô tiếp theo. Em được 4 điểm!",
    ],
  },
  "co-ganh": {
    rules: [
      "Mỗi bên có 8 quân. Chọn quân của mình rồi đi một bước theo đường kẻ đến điểm trống.",
      "Gánh bằng cách đi vào giữa hai quân đối thủ để đổi cả hai sang màu của mình.",
      "Chẹt bằng cách kẹp một quân đối thủ giữa hai quân của mình trên một đường thẳng.",
      "Đổi hết quân đối thủ hoặc khiến đối thủ hết đường đi để thắng.",
    ],
    demo: [
      "Em cầm quân đỏ. Tìm điểm trống giữa hai quân xanh.",
      "Đi quân đỏ lên một bước, vào giữa hai quân xanh.",
      "Gánh được hai quân! Cả hai cùng đổi sang màu đỏ.",
    ],
  },
  "cau-do": {
    rules: [
      "Chọn chủ đề, đọc câu đố và chạm vào một đáp án. Mỗi câu đúng được 1 điểm.",
      "Khi thi đấu, hai bên thay phiên trả lời 10 câu, mỗi bên 5 lượt.",
      "Sau 10 câu, bên nhiều điểm hơn thắng. Bằng điểm thì hòa.",
      "Khi luyện một mình, mỗi 10 câu đúng sẽ đưa chú Tễu về sân đình.",
    ],
    demo: [
      "Đọc câu đố. Em có nhận ra tiếng gáy quen thuộc không?",
      "Chạm vào đáp án em chọn, chẳng hạn “Gà trống”.",
      "Đúng rồi! Gà trống gáy ò ó o. Em được 1 điểm.",
    ],
  },
} as const;

type GameId = keyof typeof guides;

function Example({ id }: { id: GameId }) {
  const [step, setStep] = useState(0);
  const demo = guides[id].demo;
  return (
    <section
      aria-label="Ví dụ cách chơi"
      className="hand-cut flex flex-col overflow-hidden border-2 border-ink bg-card"
    >
      <div className="relative grid min-h-44 flex-1 place-items-center overflow-hidden bg-ho/25 px-3 pt-9 pb-2 sm:min-h-56 md:min-h-72">
        <Cloud className="absolute top-8 -left-6 w-28 opacity-60" />
        <Cloud className="absolute top-2 -right-4 w-24 opacity-60" />
        <Lotus className="absolute -right-1 bottom-0 w-16 opacity-70" />
        <span className="wood-sign absolute top-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm">
          Ví dụ một lượt
        </span>
        <div key={step} className="relative mt-3 w-full max-w-md animate-pop-in">
          {id === "tap-tam-vong" || id === "oan-tu-ti" ? (
            <HandDemoArt guessing={id === "tap-tam-vong"} step={step} className="w-full" />
          ) : (
            <GameExampleArt game={id} step={step} className="w-full" />
          )}
        </div>
      </div>
      <div className="border-t-2 border-ink p-4 md:p-5">
        <p aria-live="polite" className="min-h-12 font-semibold leading-6">
          <span className="mr-2 font-bold text-primary">{step + 1}/3</span>
          {demo[step]}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Bước trước"
            disabled={step === 0}
            onClick={() => setStep(step - 1)}
            className="press grid size-11 place-items-center rounded-full border-2 border-ink disabled:opacity-35"
          >
            <ChevronLeft />
          </button>
          <div className="flex gap-1.5" aria-hidden>
            {demo.map((line, i) => (
              <span
                key={line}
                className={
                  i === step ? "h-2.5 w-6 rounded-full bg-son" : "size-2.5 rounded-full bg-ink/25"
                }
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStep((step + 1) % demo.length)}
            className="press inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-ink bg-nghe px-4 text-sm font-bold"
          >
            {step === 2 ? (
              <>
                Xem lại <RotateCcw size={17} />
              </>
            ) : (
              <>
                Bước tiếp <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export function GameIntro({ id }: { id: GameId }) {
  const fromMap = useLocation({ select: (location) => location.hash === "ban-do" });
  const [resume, setResume] = useState({ two: false, computer: false });
  useEffect(() => {
    if (id !== "co-ganh" && id !== "o-an-quan") return;
    function pending(key: string) {
      try {
        const data = JSON.parse(localStorage.getItem(key) ?? "null");
        return Array.isArray(data?.moves) && data.moves.length > 0;
      } catch {
        return false;
      }
    }
    setResume({ two: pending(boardKey(id, "two")), computer: pending(boardKey(id, "computer")) });
  }, [id]);
  const game = FOLK_GAMES.find((entry) => entry.id === id)!;
  const action =
    "press flex min-h-16 items-center justify-center gap-2 rounded-2xl border-2 border-ink px-2 py-3 font-bold shadow-[0_4px_0_var(--ink)]";
  return (
    <main className="mx-auto max-w-6xl animate-rise px-4 py-5 md:px-8 md:py-8">
      <Link
        to={fromMap ? "/ban-do" : "/kho-tro-choi"}
        hash={fromMap ? "chuyen" : ""}
        className="inline-flex items-center gap-2 text-sm font-semibold hover:text-primary"
      >
        <ArrowLeft size={17} /> {fromMap ? "Về bản đồ" : "Kho trò chơi"}
      </Link>
      <div className="mt-3 grid items-center gap-4 md:grid-cols-2 md:gap-10">
        <div>
          <h1 className="brand-wordmark text-4xl text-primary md:text-6xl">{game.name}</h1>
          <p className="mt-2 leading-relaxed">{game.blurb}</p>
        </div>
        <GameFacts gameId={id} compact />
      </div>
      <div className="mt-5 grid gap-6 md:mt-7 md:grid-cols-2 md:gap-10">
        <a
          href="#chon-doi-thu"
          className="inline-flex items-center gap-2 font-bold text-primary md:hidden"
        >
          Chọn người chơi cùng <ArrowDown size={17} />
        </a>
        <Example id={id} />
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="brand-wordmark text-3xl">Cách chơi</h2>
            <GuideVoice id={id} name={game.name} />
          </div>
          <ol className="mt-3 space-y-3">
            {guides[id].rules.map((line, i) => (
              <li key={line} className="flex gap-3 leading-relaxed">
                <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-nghe font-bold">
                  {i + 1}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
          <h2
            id="chon-doi-thu"
            className="brand-wordmark mt-6 border-t-2 border-dashed border-ink/25 pt-4 text-2xl"
          >
            Em muốn chơi cùng ai?
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Link
              to={game.playPath!}
              hash={fromMap ? "ban-do" : ""}
              search={{ mode: "two" }}
              className={action + " bg-ma/50"}
            >
              <Users className="hidden shrink-0 sm:block" />
              <span>
                Chơi với bạn
                <small className="block font-medium">
                  {resume.two ? "Tiếp tục ván chung" : "Chung một máy"}
                </small>
              </span>
            </Link>
            <Link
              to={game.playPath!}
              hash={fromMap ? "ban-do" : ""}
              search={{ mode: "computer" }}
              className={action + " bg-primary text-primary-foreground"}
            >
              <Bot className="hidden shrink-0 sm:block" />
              <span>
                Chơi với máy
                <small className="block font-medium">
                  {resume.computer ? "Tiếp tục với Tễu" : "Đấu với chú Tễu"}
                </small>
              </span>
            </Link>
          </div>
          {id === "cau-do" && (
            <Link
              to="/cau-do"
              search={{ mode: "solo" }}
              className="mt-4 inline-flex items-center gap-2 py-1 font-semibold text-primary hover:underline"
            >
              Luyện một mình <ArrowRight size={18} />
            </Link>
          )}
        </section>
      </div>
    </main>
  );
}
