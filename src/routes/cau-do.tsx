import { createMatch, recordPlay } from "@/lib/play-journal";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, X } from "lucide-react";

import { TeuFeedback } from "@/components/TeuFeedback";
import { useTeuFeedback } from "@/hooks/use-teu-feedback";
import { answerCue, outcome } from "@/lib/teu-feedback";
import { ScoreBurst } from "@/components/ScoreBurst";
import { Confetti } from "@/components/Confetti";
import { GameIntro } from "@/components/GameIntro";
import { riddleSearch, type GameMode } from "@/lib/folk-games";
import {
  buildRound,
  computerAnswer,
  MATCH_LENGTH,
  matchStatus,
  shuffle,
  type Round,
} from "@/lib/riddle-game";
import { GameFacts } from "@/components/GameFacts";
import { IconDinh } from "@/components/folk-art";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/sound";
import { CATEGORY_IDS, CATEGORY_LABELS, categoryLabel } from "@/lib/riddle-categories";
import { getAllRiddles, type Riddle } from "@/lib/riddles.functions";

const riddlesQueryOptions = queryOptions({
  queryKey: ["riddles", "all"],
  queryFn: () => getAllRiddles(),
  staleTime: 5 * 60 * 1000,
});

export const Route = createFileRoute("/cau-do")({
  head: () => ({
    meta: [
      { title: "Câu đố dân gian — Chú Tễu AI" },
      {
        name: "description",
        content:
          "Giải hơn 300 câu đố dân gian Việt Nam về con vật, cây trái, đồ vật, thiên nhiên và chữ nghĩa, phù hợp với học sinh.",
      },
      { property: "og:title", content: "Câu đố dân gian — Chú Tễu AI" },
      {
        property: "og:description",
        content: "Hơn 300 câu đố dân gian Việt Nam dành cho học sinh.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: riddleSearch,
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="text-lg">Chưa tải được câu đố. Em thử mở lại trang nhé.</p>
      <Link to="/" className="mt-4 inline-block text-primary underline">
        Về trang chủ
      </Link>
    </div>
  ),
  notFoundComponent: () => <p className="p-8 text-center">Không tìm thấy trang.</p>,
  component: RiddleGame,
});

/** Right answers needed to walk chú Tễu home to the communal house. */
const ROAD = 10;
// Four answers, four shapes and colours, so they are easy to tell apart and to point at.
const MARKS = [
  { shape: "rounded-full bg-son text-card", inner: "", tint: "bg-card hover:bg-son/10" },
  { shape: "rounded-md bg-nghe", inner: "", tint: "bg-card hover:bg-nghe/30" },
  { shape: "rotate-45 rounded-md bg-ma", inner: "-rotate-45", tint: "bg-card hover:bg-ma/30" },
  { shape: "rounded-[50%_50%_50%_0] bg-ho", inner: "", tint: "bg-card hover:bg-ho/40" },
] as const;

function RiddleGame() {
  const { mode } = Route.useSearch();
  if (!mode) return <GameIntro id="cau-do" />;
  return (
    <Suspense
      fallback={
        <p className="p-10 text-center" role="status">
          Đang tải câu đố…
        </p>
      }
    >
      <RiddleSession key={mode} mode={mode} />
    </Suspense>
  );
}

function RiddleSession({ mode }: { mode: GameMode }) {
  const { data } = useSuspenseQuery(riddlesQueryOptions);
  // Keep the questions stable throughout a match even if the query refreshes.
  const [riddles] = useState(data);
  const hints = useTeuFeedback();
  const { say, reset: resetHints, close } = hints;
  const [events, setEvents] = useState(() => createMatch("cau-do", mode));
  const [results, setResults] = useState<boolean[]>([]);
  const duel = mode !== "solo";
  const match = matchStatus(results);
  const names = mode === "two" ? ["Người chơi 1", "Người chơi 2"] : ["Bạn", "Chú Tễu"];
  const [category, setCategory] = useState<string>("");
  const [queue, setQueue] = useState<Riddle[]>([]);
  const [round, setRound] = useState<Round | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(0);

  const pool = useMemo(
    () => (category ? riddles.filter((r) => r.category === category) : riddles),
    [category, riddles],
  );

  const deal = useCallback(
    (from: Riddle[]) => {
      close();
      const source = from.length > 0 ? from : shuffle(pool);
      const [first, ...rest] = source;
      setQueue(rest);
      setPicked(null);
      setRound(first ? buildRound(first, riddles) : null);
    },
    [pool, riddles, close],
  );

  // Shuffling is random, so it only happens in the browser after the page has loaded.
  useEffect(() => {
    resetHints();
    deal([]);
  }, [deal, resetHints]);

  const current = picked === null ? match.next : 1 - match.next;
  useEffect(() => {
    if (match.over) window.scrollTo(0, 0);
  }, [match.over]);
  const machineTurn = mode === "computer" && current === 1;
  const choose = useCallback(
    (option: string) => {
      if (!round || picked !== null || match.over || !round.options.includes(option)) return;
      setPicked(option);
      const correct = option === round.riddle.answer;
      if (!machineTurn) recordPlay("cau-do", correct ? "correct" : "try");
      if (duel) {
        const updated = [...results, correct];
        const after = matchStatus(updated);
        if (correct)
          events.confirm(updated.length, match.next, "answer", {
            points: 1,
            scores: after.scores,
            over: after.over,
          });
        say(after.over ? outcome(mode, after.winner) : answerCue(mode, match.next, correct));
        setResults(updated);
      } else {
        say(answerCue(mode, 0, correct, (right + 1) % ROAD === 0));
      }
      setDone((value) => value + 1);
      if (correct) setRight((value) => value + 1);
    },
    [round, picked, duel, match.over, machineTurn, match.next, events, results, mode, right, say],
  );

  useEffect(() => {
    if (!machineTurn || !round || picked !== null || match.over) return;
    const timer = window.setTimeout(() => choose(computerAnswer(round)), 2200);
    return () => window.clearTimeout(timer);
  }, [machineTurn, round, picked, match.over, choose]);

  const replay = () => {
    resetHints();
    setEvents(createMatch("cau-do", mode));
    setResults([]);
    setDone(0);
    setRight(0);
    deal([]);
  };

  const answeredRight = round !== null && picked === round.riddle.answer;
  useEffect(() => {
    if (match.over || (!duel && right === ROAD)) recordPlay("cau-do", "finish");
  }, [match.over, duel, right]);
  // The road home: every right answer is one stepping stone, ten stones reach the communal house.
  const stops = answeredRight && right % ROAD === 0 ? ROAD : right % ROAD;
  const arrivals = Math.floor(right / ROAD);

  useEffect(() => {
    if (picked === null || !round) return;
    if (picked !== round.riddle.answer) playSound("sai");
    else playSound((duel ? match.over : right % ROAD === 0) ? "thang" : "dung");
    // Only the moment of answering makes a sound.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked]);

  const prompt =
    picked !== null
      ? undefined
      : machineTurn
        ? "Tễu đang suy nghĩ…"
        : duel
          ? "Đến lượt " + names[current] + "."
          : "Em nghĩ đáp án là gì?";

  const chipClass = (active: boolean) =>
    active
      ? "press rounded-full border-2 border-ink bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_2px_0_var(--ink)]"
      : "press rounded-full border-2 border-ink/50 bg-card px-4 py-2 text-sm font-medium hover:bg-accent";

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-4xl flex-col px-4 py-5 md:px-8 md:py-8">
      <Confetti
        burst={
          duel
            ? match.over && match.winner !== null && !(mode === "computer" && match.winner === 1)
              ? 1
              : 0
            : answeredRight && stops === ROAD
              ? arrivals
              : 0
        }
      />

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <Link
            to="/kho-tro-choi"
            className="inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Kho trò chơi
          </Link>
          <h1 className="wood-sign text-2xl md:text-3xl">Câu đố dân gian</h1>
        </div>
        <Link
          to="/cau-do"
          search={{}}
          className="rounded-full border-2 border-ink px-4 py-2 font-semibold"
        >
          Đổi chế độ
        </Link>
        {!duel && (
          <p className="relative text-sm font-semibold">
            <ScoreBurst score={right} />
            Đúng {right} / {done} câu
          </p>
        )}
      </header>

      {!duel && <GameFacts gameId="cau-do" />}

      {duel ? (
        <section className="paper-card mt-4 p-3 text-center" aria-live="polite">
          <p className="font-bold text-wood-deep">
            Câu {Math.min(results.length + (picked === null ? 1 : 0), MATCH_LENGTH)} /{" "}
            {MATCH_LENGTH}
          </p>
          <div className="my-3 grid grid-cols-2 gap-3">
            {names.map((name, i) => (
              <div
                key={name}
                className={
                  "relative rounded-2xl border-2 p-2 font-bold " +
                  (current === i && !match.over
                    ? "border-ink bg-nghe"
                    : "border-ink/30 bg-background")
                }
              >
                <ScoreBurst score={match.scores[i] ?? 0} />
                {name} · {match.scores[i]} điểm
              </div>
            ))}
          </div>
          <p className="brand-wordmark text-2xl">
            {match.over
              ? match.winner === null
                ? "Hai bên hòa nhau!"
                : names[match.winner] + " thắng!"
              : machineTurn && !picked
                ? "Chú Tễu đang suy nghĩ…"
                : picked
                  ? names[current] + (answeredRight ? " trả lời đúng!" : " chưa trả lời đúng.")
                  : "Lượt của " + names[current]}
          </p>
          {match.over && (
            <Button className="mt-3" onClick={replay}>
              Chơi lại
            </Button>
          )}
        </section>
      ) : (
        <>
          <div
            role="img"
            aria-label={`Đường về sân đình: đã đi ${stops} trên ${ROAD} bước`}
            className="mt-5 flex items-center gap-1 md:gap-2"
          >
            {Array.from({ length: ROAD }, (_, i) => (
              <span key={i} className="relative flex h-9 flex-1 items-center justify-center">
                <span
                  className={
                    (i < stops ? "border-ink bg-ma " : "border-ink/40 bg-card ") +
                    "block h-3.5 w-full rounded-[50%] border-2 transition-colors duration-500"
                  }
                />
                {i === stops - 1 ? (
                  <img
                    key={stops}
                    src="/favicon.png"
                    alt=""
                    width={32}
                    height={32}
                    className="absolute bottom-2 size-8 animate-pop-in rounded-full border-2 border-ink bg-nghe"
                  />
                ) : null}
              </span>
            ))}
            <IconDinh
              className={(stops === ROAD ? "text-son " : "text-ink/60 ") + "size-9 shrink-0"}
            />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Mỗi câu đúng, chú Tễu bước thêm một bước về sân đình. Có {riddles.length} câu đố.
          </p>
        </>
      )}
      {match.over && <TeuFeedback hints={hints} />}
      {(!duel || results.length === 0) && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className={chipClass(category === "")}
            onClick={() => setCategory("")}
          >
            Tất cả
          </button>
          {CATEGORY_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={chipClass(category === id)}
              disabled={!riddles.some((r) => r.category === id)}
              onClick={() => setCategory(id)}
            >
              {CATEGORY_LABELS[id]}
            </button>
          ))}
        </div>
      )}

      {round ? (
        <section key={round.riddle.id} className="mt-6 md:mt-8">
          {/* The riddle unrolls like a paper scroll between two wooden rods. */}
          <div className="wood-grain relative z-10 h-5 rounded-full border-2 border-ink shadow-[0_3px_0_var(--wood-deep)]" />
          <div className="mx-3 animate-unroll border-x-2 border-ink bg-card px-5 py-6 md:mx-5 md:px-10 md:py-9">
            <p className="text-sm font-bold text-primary">{categoryLabel(round.riddle.category)}</p>
            <p className="brand-wordmark mt-2 text-2xl leading-snug whitespace-pre-line md:text-4xl md:leading-snug">
              {round.riddle.question}
            </p>
          </div>
          <div className="wood-grain relative z-10 h-5 rounded-full border-2 border-ink shadow-[0_3px_0_var(--wood-deep)]" />

          <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
            {round.options.map((option, index) => {
              const isAnswer = option === round.riddle.answer;
              const state =
                picked === null ? "idle" : isAnswer ? "right" : option === picked ? "wrong" : "dim";
              const mark = MARKS[index % MARKS.length];
              return (
                <button
                  key={option}
                  type="button"
                  disabled={picked !== null || machineTurn || match.over}
                  onClick={() => choose(option)}
                  className={
                    "hand-cut flex min-h-16 items-center gap-3 border-2 px-4 py-3 text-left text-base font-semibold md:text-lg " +
                    (state === "right"
                      ? "animate-cell-pop border-ink bg-ma shadow-[0_4px_0_var(--ink)]"
                      : state === "wrong"
                        ? "answer-wobble border-destructive bg-destructive/10"
                        : state === "dim"
                          ? "border-ink/30 opacity-50"
                          : `press border-ink shadow-[0_4px_0_var(--ink)] ${mark?.tint ?? "bg-card"}`)
                  }
                >
                  <span
                    aria-hidden
                    className={`${mark?.shape ?? ""} flex size-9 shrink-0 items-center justify-center border-2 border-ink text-sm font-bold`}
                  >
                    <span className={mark?.inner ?? ""}>{"ABCD"[index]}</span>
                  </span>
                  <span className="min-w-0 flex-1">{option}</span>
                  {state === "right" ? <Check className="h-6 w-6 shrink-0" /> : null}
                  {state === "wrong" ? <X className="h-6 w-6 shrink-0 text-destructive" /> : null}
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            {!match.over && (
              <TeuFeedback
                hints={hints}
                prompt={prompt}
                restingPose={picked !== null ? "idle" : machineTurn ? "think" : "listen"}
              />
            )}
            <div className="text-center">
              {picked !== null && !answeredRight && !hints.visible && (
                <p role="status" className="text-sm font-semibold text-destructive">
                  {machineTurn ? "Máy chọn sai." : "Chưa đúng."} Xem lại ô có dấu tích nhé.
                </p>
              )}
              {!match.over && (!duel || picked !== null) && (
                <Button
                  size="lg"
                  variant={picked === null ? "outline" : "default"}
                  className="mt-3 h-12 text-base"
                  onClick={() => {
                    deal(queue);
                    if (duel) window.scrollTo(0, 0);
                  }}
                >
                  {duel ? "Lượt tiếp theo" : picked === null ? "Bỏ qua câu này" : "Câu tiếp theo"}
                </Button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <p className="mt-10 text-muted-foreground">
          {pool.length ? "Đang chuẩn bị câu đố…" : "Chưa có câu đố. Em thử chọn chủ đề khác nhé."}
        </p>
      )}
    </main>
  );
}
