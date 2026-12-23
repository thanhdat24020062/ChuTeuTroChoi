import { createMatch, recordPlay } from "@/lib/play-journal";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, EyeOff, RotateCcw } from "lucide-react";
import { type BoardMode, FOLK_GAMES } from "@/lib/folk-games";
import {
  type HandGameId,
  type HandRound,
  handChoices,
  machineHand,
  resolveHandRound,
  roundCount,
  handScore,
} from "@/lib/hand-games";
import { playSound } from "@/lib/sound";
import { HandArt } from "./folk-art";
import { Confetti } from "./Confetti";
import { ScoreBurst } from "./ScoreBurst";

export function HandGame({ id, mode }: { id: HandGameId; mode: BoardMode }) {
  const [events, setEvents] = useState(() => createMatch(id, mode));
  const [rounds, setRounds] = useState<HandRound[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [passing, setPassing] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const game = FOLK_GAMES.find((g) => g.id === id)!;
  const guessing = id === "tap-tam-vong";
  const choices = handChoices[id];
  const names = mode === "two" ? ["Người chơi 1", "Người chơi 2"] : ["Bạn", "Chú Tễu"];
  const scores = handScore(rounds);
  const over = rounds.length === roundCount;
  const round = rounds.length - Number(revealed);
  const opener = guessing ? round % 2 : 0;
  const player = first === null ? opener : 1 - opener;
  const result = revealed ? rounds.at(-1) : null;
  const champion = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;

  function choose(choice: number) {
    if (passing || revealed) return;
    if (first === null && mode === "two") {
      setFirst(choice);
      setPassing(true);
      return;
    }
    const other = first ?? machineHand(id);
    const resolved = resolveHandRound(
      id,
      round,
      first === null && opener === 0 ? choice : other,
      first === null && opener === 0 ? other : choice,
    );
    recordPlay(id, rounds.length + 1 === roundCount ? "finish" : "try");
    const updated = [...rounds, resolved];
    if (resolved.winner !== null)
      events.confirm(updated.length, resolved.winner, "round", {
        points: 1,
        scores: handScore(updated),
        over: updated.length === roundCount,
      });
    setRounds(updated);
    setRevealed(true);
    playSound(
      resolved.winner === null
        ? "mo"
        : resolved.winner === 1 && mode === "computer"
          ? "soi"
          : "dung",
    );
  }
  function next() {
    if (over) {
      setEvents(createMatch(id, mode));
      setRounds([]);
    }
    setRevealed(false);
    setFirst(null);
  }
  const action =
    "press inline-flex items-center gap-2 rounded-full border-2 border-ink bg-primary px-6 py-3 font-bold text-primary-foreground shadow-[0_4px_0_var(--ink)]";
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <Confetti burst={over && champion !== null && (mode === "two" || champion === 0) ? 1 : 0} />
      <Link
        to={game.playPath!}
        search={{}}
        className="inline-flex items-center gap-2 text-sm font-semibold"
      >
        <ArrowLeft size={16} /> Cách chơi và đổi chế độ
      </Link>
      <div className="my-5 flex items-center justify-between gap-2">
        <h1 className="brand-wordmark text-4xl text-primary">{game.name}</h1>
        <span className="wood-sign shrink-0">
          Lượt {round + 1}/{roundCount}
        </span>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-3">
        {names.map((name, i) => (
          <div
            key={i}
            className={
              "paper-card relative p-3 text-center font-bold " +
              (i === 0 ? "text-primary" : "text-jade")
            }
          >
            {name}
            <strong className="brand-wordmark block text-4xl">{scores[i]}</strong>
            <ScoreBurst score={scores[i] ?? 0} />
          </div>
        ))}
      </div>
      <section className="paper-card bg-ho/20 px-3 py-8 text-center sm:p-8" aria-live="polite">
        {result ? (
          <>
            <p className="brand-wordmark text-3xl">
              {result.winner === null ? "Hòa lượt này!" : names[result.winner] + " được 1 điểm!"}
            </p>
            <div className="my-5 grid grid-cols-2 gap-3">
              {[result.first, result.second].map((choice, i) => (
                <div className="hand-reveal" key={i}>
                  <p className="font-bold">{names[i === 0 ? opener : 1 - opener]}</p>
                  <HandArt
                    className="mx-auto w-full max-w-40"
                    sign={
                      guessing
                        ? i === 0
                          ? "open"
                          : "fist"
                        : (["fist", "peace", "open"] as const)[choice]!
                    }
                    stone={guessing && i === 0}
                  />
                  <p>
                    {guessing ? (i === 0 ? "Giấu ở " : "Đoán ") : ""}
                    {guessing ? choices[choice]?.toLowerCase() : choices[choice]}
                  </p>
                </div>
              ))}
            </div>
            {over && (
              <p className="brand-wordmark mb-5 text-3xl text-primary">
                {champion === null ? "Hai bên hòa nhau!" : names[champion] + " thắng cả ván!"}
              </p>
            )}
            <button className={action} onClick={next}>
              {over ? (
                <>
                  <RotateCcw />
                  Chơi lại
                </>
              ) : (
                "Lượt tiếp theo"
              )}
            </button>
          </>
        ) : passing ? (
          <div className="animate-rise py-8">
            <EyeOff className="mx-auto size-12" />
            <p className="brand-wordmark my-6 text-2xl">
              Đã giấu lựa chọn. Chuyển máy cho {names[player]} nhé!
            </p>
            <button className={action} onClick={() => setPassing(false)}>
              Mình sẵn sàng
            </button>
          </div>
        ) : (
          <>
            <p className="brand-wordmark text-2xl md:text-3xl">
              {names[mode === "computer" ? 0 : player]}{" "}
              {guessing
                ? first !== null || (mode === "computer" && opener === 1)
                  ? "đoán xem viên sỏi ở tay nào!"
                  : "giấu viên sỏi vào một tay nhé!"
                : "chọn búa, kéo hay bao?"}
            </p>
            <div
              className={"mt-7 grid gap-2 sm:gap-5 " + (guessing ? "grid-cols-2" : "grid-cols-3")}
            >
              {choices.map((label, i) => (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  className="press paper-card group animate-rise px-1 py-5 font-bold hover:bg-nghe sm:text-xl"
                >
                  <HandArt
                    sign={guessing ? "fist" : (["fist", "peace", "open"] as const)[i]!}
                    className={
                      "mx-auto w-full max-w-36 group-hover:animate-wiggle " +
                      (guessing && i === 1 ? "-scale-x-100" : "")
                    }
                  />
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              {mode === "two"
                ? "Giữ bí mật lựa chọn của mình trước khi chuyển máy nhé."
                : guessing
                  ? "Em và chú Tễu đổi vai sau mỗi lượt."
                  : "Búa thắng kéo, kéo thắng bao, bao thắng búa."}
            </p>
          </>
        )}
      </section>
    </main>
  );
}
