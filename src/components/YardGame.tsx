import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Bot, Footprints, RotateCcw, Users } from "lucide-react";
import {
  asOutdoor,
  FOLK_GAMES,
  yardInstructions,
  yardEnd,
  type YardId,
  type BoardMode,
} from "@/lib/folk-games";
import { createMatch, recordPlay } from "@/lib/play-journal";
import { playSound } from "@/lib/sound";
import {
  aimAt,
  hopTiles,
  hopStep,
  spinScore,
  needle,
  dodge,
  shoot,
  toss,
  hoop,
  shotByTeu,
  tally,
  rounds,
} from "@/lib/yard-games";
import { GuideVoice } from "./GuideVoice";
import { OutdoorGuide } from "./OutdoorGuide";
import { OutdoorArt, YardShot, TopArt, DragonLine, MapEmblem } from "./folk-art";
import { GameFacts } from "./GameFacts";

type Turn = {
  round: number;
  cpu: boolean;
  finish: (points: number, note: string) => void;
  locked: boolean;
};
const primary = "festival-btn w-full justify-center bg-primary text-card disabled:opacity-60";
const gold = "festival-btn w-full justify-center bg-nghe disabled:opacity-60";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Tie a delayed action to this turn. Unmount, reset or a changed step cancels it.
function useDelay(run: () => void, ms: number | null, step = 0) {
  const callback = useRef(run);
  useEffect(() => {
    callback.current = run;
  });
  useEffect(() => {
    if (ms === null) return;
    const t = window.setTimeout(() => callback.current(), ms);
    return () => clearTimeout(t);
  }, [ms, step]);
}

function Shot({ marble, round, cpu, finish, locked }: Turn & { marble: boolean }) {
  const [aim, setAim] = useState(() =>
    cpu ? shotByTeu(marble, round) : { angle: marble ? 0 : 48, power: 52 },
  );
  const [progress, setProgress] = useState<number | null>(null);
  const { angle, power } = aim;
  const moving = progress !== null;
  const stop = shoot(round, angle, power),
    flight = toss(round, angle, power);
  const block = locked || moving || cpu;
  function fire() {
    setProgress(0);
    playSound(marble ? "soi" : "trong");
  }
  useDelay(fire, cpu && !moving && !locked ? 900 : null);
  useEffect(() => {
    if (!moving || locked) return;
    const start = performance.now(),
      ms = reduced() ? 70 : marble ? 620 : 1050;
    let frame = 0;
    function travel() {
      const t = Math.min(1, (performance.now() - start) / ms);
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(travel);
      else if (marble)
        finish(
          stop.score,
          stop.score ? "Bi chạm đích!" : "Chưa chạm bi. Thử chỉnh hướng hoặc tăng lực.",
        );
      else
        finish(
          flight.score,
          flight.score === 3
            ? "Lọt vòng!"
            : flight.score
              ? "Chạm vành!"
              : flight.delta > 0
                ? "Ném hơi thấp. Thử tăng lực."
                : "Ném hơi cao. Thử giảm lực.",
        );
    }
    frame = requestAnimationFrame(travel);
    return () => cancelAnimationFrame(frame);
  }, [moving, locked, marble, stop.score, flight.delta, flight.score, finish]);
  return (
    <div className="space-y-3">
      <YardShot
        marble={marble}
        round={round}
        angle={angle}
        power={power}
        progress={progress}
        aim={block ? undefined : (p) => setAim({ ...aim, angle: Math.round(aimAt(p)) })}
      />
      <p className="text-center text-sm font-bold">
        {marble
          ? "Chạm sân để ngắm. Bi nhỏ nhất được 3 điểm."
          : hoop(round).wind === 0
            ? "Lặng gió"
            : hoop(round).wind > 0
              ? "Gió xuôi · Sang phải"
              : "Gió ngược · Sang trái"}
      </p>
      <div className="grid grid-cols-2 gap-4">
        {(["angle", "power"] as const).map((k) => (
          <label className="font-semibold" key={k}>
            {k === "angle" ? "Góc" : "Lực"} · {Math.round(aim[k])}
            {k === "angle" ? "°" : "%"}
            <input
              type="range"
              disabled={block}
              className="block h-9 w-full accent-primary"
              min={k === "angle" ? (marble ? -72 : 30) : 10}
              max={k === "angle" ? 72 : 100}
              value={aim[k]}
              onChange={(e) => setAim({ ...aim, [k]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
      {!locked && (
        <button className={primary} disabled={block} onClick={fire}>
          {cpu ? "Tễu đang ngắm…" : marble ? "Bắn bi" : "Ném còn"}
        </button>
      )}
    </div>
  );
}
function Top({ cpu, finish, locked }: Turn) {
  const [pull, setPull] = useState<number | null>(null),
    [mark, setMark] = useState(0),
    [score, setScore] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [delay] = useState(() => Math.random() * 320 - 160);
  const phase = pull === null ? 0 : 1;
  const [manual, setManual] = useState(false);
  useEffect(() => {
    setManual(reduced() && !cpu);
  }, [cpu]);
  useEffect(() => {
    if (manual || score !== null) return;
    const start = performance.now();
    const t = window.setInterval(() => setMark(needle(performance.now() - start, phase)), 25);
    return () => clearInterval(t);
  }, [phase, manual, score]);
  function act() {
    playSound("mo");
    if (pull === null) {
      setPull(mark);
      setMark(0);
    } else setScore(spinScore(pull, mark));
  }
  const duration = score === null ? 0 : 1650 + score * 145;
  useEffect(() => {
    if (!duration || locked || reduced()) return;
    const start = performance.now();
    let frame = requestAnimationFrame(draw);
    function draw(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    return () => cancelAnimationFrame(frame);
  }, [duration, locked]);
  useDelay(act, cpu && score === null ? (phase ? 438 : 802) + delay : null, phase);
  useDelay(
    () =>
      finish(
        score!,
        score! >= 8
          ? "Quay rất cân!"
          : score! > 0
            ? "Quay được rồi!"
            : "Quay bị nghiêng. Thử lại ở tâm nhé.",
      ),
    score === null || locked ? null : reduced() ? 220 : duration,
  );
  const target = phase ? 50 : 80;
  return (
    <div className="space-y-4">
      <TopArt progress={locked || (score !== null && reduced()) ? 1 : progress} score={score} />
      <p className="text-center text-lg font-bold">
        {score !== null
          ? locked
            ? "Quay được " + score + " điểm"
            : "Con quay đang xoay…"
          : phase
            ? "Thả khi kim ở tâm"
            : "Kéo khi kim vào vùng vàng"}
      </p>
      <div className="relative h-8 rounded-full border-2 border-ink bg-jade-soft">
        <div
          style={{ left: target - 10 + "%" }}
          className="absolute inset-y-0 w-1/5 rounded-full bg-nghe"
        />
        <div
          style={{ left: mark + "%" }}
          className="absolute -inset-y-1 w-2 -translate-x-1/2 rounded border border-ink bg-primary"
        />
      </div>
      {manual && (
        <input
          className="w-full accent-primary"
          aria-label="Vị trí kim"
          type="range"
          min="0"
          max="100"
          value={mark}
          onChange={(e) => setMark(Number(e.target.value))}
          disabled={score !== null}
        />
      )}
      {score === null && (
        <button className={phase ? primary : gold} disabled={cpu} onClick={act}>
          {phase ? "Thả quay" : "Kéo dây"}
        </button>
      )}
    </div>
  );
}
function Hop({ round, cpu, finish, locked }: Turn) {
  const [step, setStep] = useState(0),
    [wrong, setWrong] = useState<number>();
  const tiles = hopTiles(round),
    next = tiles[step];
  function jump(tile: number) {
    if (locked || wrong || !next) return;
    const { correct, points, end } = hopStep(round, step, tile);
    if (correct) {
      playSound("mo");
      setStep(points);
    } else setWrong(tile);
    if (end) finish(points, correct ? "Về đích!" : "Trượt chân! Ô cần nhảy là " + next + ".");
  }
  useDelay(
    () => jump(Math.random() < 0.91 ? next! : next === 1 ? 2 : 1),
    cpu && !locked ? 420 : null,
    step,
  );
  return (
    <div className="relative rounded-3xl border-2 border-ink bg-ma/35 p-3">
      <p className="mb-2 text-center text-lg font-bold" aria-live="polite">
        {locked ? "Đã qua " + step + " ô" : "Nhảy tới ô " + next + " · Tránh túi vải"}
      </p>
      <div className="mx-auto grid max-w-64 grid-cols-2 gap-1">
        {[9, 7, 8, 6, 4, 5, 3, 1, 2].map((tile) => {
          const bag = !tiles.includes(tile),
            past = tiles.slice(0, step).includes(tile);
          return (
            <button
              key={tile}
              aria-label={"Ô " + tile + (bag ? " có túi vải" : "")}
              disabled={locked || cpu}
              onClick={() => jump(tile)}
              className={
                "press relative grid h-12 place-items-center rounded-xl border-2 border-ink text-2xl font-black sm:h-14 " +
                (tile % 3 === 0 ? "col-span-2 mx-auto w-1/2 " : "") +
                (wrong === tile
                  ? "bg-primary text-card"
                  : past
                    ? "bg-jade text-card"
                    : bag
                      ? "bg-brick"
                      : next === tile
                        ? "bg-nghe"
                        : "bg-card")
              }
            >
              {bag ? <MapEmblem id="nhay-bao-bo" className="size-10" /> : tile}
              {tiles[step - 1] === tile && (
                <Footprints className="absolute right-1 animate-pop-in" size={18} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function Snake({ cpu, finish, locked }: Turn) {
  const [step, setStep] = useState(0),
    [tail, setTail] = useState(0),
    [points, setPoints] = useState(0);
  const [hands, setHands] = useState<number[]>([1, 1, 1, 1, 1]);
  useEffect(() => {
    setHands(Array.from({ length: 5 }, () => (Math.random() < 0.5 ? -1 : 1)));
  }, []);
  const hand = hands[step]!;
  function choose(side: number) {
    if (locked || tail) return;
    const success = dodge(hand, side);
    playSound(success ? "dung" : "sai");
    setPoints(points + success);
    setTail(side);
  }
  useDelay(
    () => choose(Math.random() < 0.75 ? -hand : hand),
    cpu && !tail && !locked ? 660 : null,
    step,
  );
  useDelay(
    () => {
      if (step === 4) finish(points, "Né được " + points + " trong 5 lần.");
      else {
        setStep(step + 1);
        setTail(0);
      }
    },
    tail && !locked ? 620 : null,
    step,
  );
  return (
    <div className="space-y-4">
      <DragonLine hand={hand} tail={tail} />
      <p className="text-center font-bold" aria-live="polite">
        {step + 1}/5 ·{" "}
        {tail
          ? tail === hand
            ? "Bị bắt rồi!"
            : "Né được rồi!"
          : "Thầy thuốc bắt bên " + (hand < 0 ? "trái" : "phải") + "!"}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {[-1, 1].map((d) => (
          <button
            key={d}
            className={gold}
            onClick={() => choose(d)}
            disabled={cpu || !!tail || locked}
          >
            {d < 0 ? "Né trái" : "Né phải"}
          </button>
        ))}
      </div>
    </div>
  );
}
export function YardGame({ id, mode }: { id: YardId; mode: BoardMode | undefined }) {
  const game = FOLK_GAMES.find((g) => g.id === id)!;
  const fromMap = useLocation({ select: (l) => l.hash === "ban-do" });
  const [session, setSession] = useState(0);
  const [points, setPoints] = useState<number[]>([]);
  const [feedback, setFeedback] = useState("");
  const [match, setMatch] = useState(() => createMatch(id, mode ?? "solo"));
  const gate = useRef(false);
  const { scores, side, over } = tally(points);
  const names = mode === "computer" ? ["Em", "Tễu"] : ["Bạn 1", "Bạn 2"];
  const locked = !!feedback;
  const last = Math.max(0, points.length - Number(locked));
  const activeSide = last % 2;
  const activeRound = Math.floor(last / 2);
  const title = over
    ? scores[0] === scores[1]
      ? "Hòa rồi!"
      : names[scores[0] > scores[1] ? 0 : 1] + " thắng!"
    : mode === "computer" && activeSide === 0
      ? "Lượt của em"
      : "Lượt của " + names[activeSide];
  function finish(value: number, note: string) {
    if (!mode || gate.current || over) return;
    gate.current = true;
    const next = [...points, value],
      result = tally(next);
    setPoints(next);
    setFeedback(note);
    playSound(result.over ? "thang" : value ? "dung" : "sai");
    match.confirm(next.length, side, "round", {
      points: value,
      scores: result.scores,
      over: result.over,
    });
    recordPlay(id, result.over ? "finish" : "try");
  }
  function restart() {
    gate.current = false;
    setPoints([]);
    setFeedback("");
    setSession((n) => n + 1);
    setMatch(createMatch(id, mode ?? "solo"));
  }
  const turn = { round: activeRound, cpu: mode === "computer" && activeSide === 1, finish, locked };
  const hash = fromMap ? "ban-do" : "";
  const rules = (
    <div className="space-y-3">
      <GuideVoice id={"san-" + id} name={game.name} />
      <ol className="space-y-2">
        {[...yardInstructions[id], yardEnd].map((s, i) => (
          <li className="flex items-start gap-2 leading-relaxed" key={s}>
            <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-nghe font-bold">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
  const help = (
    <OutdoorGuide game={asOutdoor(game)}>
      <button className="press inline-flex min-h-11 items-center justify-center gap-1.5 text-sm font-bold text-jade underline">
        <Footprints size={18} />
        Mô phỏng và cách chơi ngoài đời
      </button>
    </OutdoorGuide>
  );
  return (
    <main className="mx-auto max-w-5xl px-3 py-4 pb-24 sm:px-6">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Link
          className="press font-bold hover:underline"
          to={fromMap ? "/ban-do" : "/kho-tro-choi"}
          hash={fromMap ? "chuyen" : ""}
        >
          {fromMap ? "Về bản đồ" : "Kho trò chơi"}
        </Link>
        {mode && (
          <>
            <Link
              to={game.playPath!}
              hash={hash}
              className="press inline-flex items-center gap-1 text-sm font-semibold"
            >
              <BookOpen size={16} />
              Đổi chế độ
            </Link>
            <button
              className="press inline-flex min-h-10 items-center gap-1 font-semibold"
              onClick={restart}
            >
              <RotateCcw size={16} />
              Chơi lại
            </button>
          </>
        )}
      </header>
      {!mode ? (
        <div className="grid items-center gap-5 md:grid-cols-2">
          <div>
            <h1 className="brand-wordmark mb-4 text-4xl text-primary md:text-5xl">{game.name}</h1>
            <OutdoorArt id={id} className="w-full rounded-3xl border-2 border-ink" />
            <GameFacts gameId={id} compact />
          </div>
          <section className="paper-card p-4 sm:p-6">
            <h2 className="brand-wordmark mb-3 text-3xl">Cách chơi trên máy</h2>
            {rules}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link to={game.playPath!} hash={hash} search={{ mode: "two" }} className={gold}>
                <Users size={18} />
                Chơi với bạn
              </Link>
              <Link
                to={game.playPath!}
                hash={hash}
                search={{ mode: "computer" }}
                className={primary}
              >
                <Bot size={18} />
                Chơi với máy
              </Link>
            </div>
            <div className="mt-3 text-center">{help}</div>
          </section>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.9fr_1fr]">
          <section className="paper-card min-w-0 p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-1">
              <h1 className="brand-wordmark text-2xl text-primary sm:text-3xl">{game.name}</h1>
              <b className="rounded-full bg-nghe/50 px-3 py-1">
                Hiệp {activeRound + 1}/{rounds}
              </b>
            </div>
            <div className="mb-3 flex items-center justify-between gap-1" aria-live="polite">
              {names.map((name, i) => (
                <span
                  key={name}
                  className={
                    "rounded-xl border-2 border-ink px-2 py-1 text-sm font-bold sm:px-4 sm:text-lg " +
                    (i === activeSide ? "bg-nghe" : "bg-card")
                  }
                >
                  {name} · {scores[i]}
                </span>
              ))}
              <span className="order-first text-sm font-bold text-jade sm:text-base">{title}</span>
            </div>
            <div key={session + "-" + last}>
              {id === "nhay-lo-co" ? (
                <Hop {...turn} />
              ) : id === "danh-quay" ? (
                <Top {...turn} />
              ) : id === "rong-ran-len-may" ? (
                <Snake {...turn} />
              ) : (
                <Shot {...turn} marble={id === "ban-bi"} />
              )}
            </div>
            {locked && (
              <div role="status" className="mt-3 space-y-3 text-center">
                <div className="animate-pop-in rounded-2xl bg-jade-soft p-2 font-bold">
                  <span className="mr-2 text-xl text-primary">
                    {names[activeSide]} +{points[last]}
                  </span>
                  {feedback}
                </div>
                <button
                  className={gold}
                  onClick={
                    over
                      ? restart
                      : () => {
                          gate.current = false;
                          setFeedback("");
                        }
                  }
                >
                  {over ? "Chơi ván mới" : "Đến lượt " + names[side]}
                </button>
              </div>
            )}
          </section>
          <aside className="paper-card p-4">
            <h2 className="brand-wordmark mb-3 text-2xl">Cách chơi</h2>
            {rules}
            <div className="mt-4 border-t-2 border-dashed border-ink/20 pt-2">{help}</div>
          </aside>
        </div>
      )}
    </main>
  );
}
