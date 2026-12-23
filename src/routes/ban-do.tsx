import { createFileRoute, Link, CatchBoundary } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, CircleDashed, List, Map, Trash2 } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { MapEmblem, WaveBand } from "@/components/folk-art";
import { MapStory } from "@/components/MapStory";
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  bounded,
  geoSources,
  initialMap,
  mapKey,
  places,
  project,
  readMap,
  scales,
  stops,
} from "@/lib/game-map";

const GameAtlas = lazy(() => import("@/components/GameAtlas"));
export const Route = createFileRoute("/ban-do")({
  head: () => ({ meta: [{ title: "Bản đồ trò chơi Việt Nam — Chú Tễu AI" }] }),
  component: GameMap,
});

function GameMap() {
  const [view, setView] = useState(initialMap);
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState(true);
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState(false);
  const selected = places.find((p) => p.id === view.selected);
  useEffect(() => {
    const small = window.matchMedia("(max-width: 1023px)");
    const sync = () => setMobile(small.matches);
    sync();
    setOpen(window.location.hash === "#chuyen");
    small.addEventListener("change", sync);
    try {
      setView(readMap(localStorage.getItem(mapKey)));
    } catch {
      setAvailable(false);
    }
    setReady(true);
    return () => small.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      if (view === initialMap) localStorage.removeItem(mapKey);
      else localStorage.setItem(mapKey, JSON.stringify(view));
    } catch {
      setAvailable(false);
    }
  }, [view, ready]);

  function update(partial: Partial<typeof view>) {
    setView((previous) => ({ ...previous, ...partial }));
  }
  function pick(id: string, overview = false) {
    const place = places.find((p) => p.id === id);
    if (!place) return;
    const { x, y } = project(place),
      z = overview ? 1 : (scales[view.level] ?? 1);
    update({ selected: id, level: overview ? 0 : view.level, x: bounded(x, z), y: bounded(y, z) });
    setOpen(true);
  }
  function clear() {
    if (!window.confirm("Xóa dấu khám phá và vị trí đã lưu trên máy này?")) return;
    setOpen(false);
    setView(initialMap);
  }
  function next() {
    if (!selected) return;
    const other = places[(places.indexOf(selected) + 1) % places.length];
    if (other) pick(other.id);
  }
  const story = selected && (
    <MapStory
      key={selected.id}
      place={selected}
      next={next}
      visited={view.visited.includes(selected.id)}
      confirm={() => update({ visited: [...new Set([...view.visited, selected.id])] })}
    />
  );
  const list = (
    <div className="grid gap-3">
      {places.map((place) => {
        const done = view.visited.includes(place.id);
        const Status = done ? CheckCircle2 : CircleDashed;
        return (
          <button
            type="button"
            key={place.id}
            aria-pressed={view.selected === place.id}
            onClick={() => pick(place.id)}
            className="press hand-cut flex items-center gap-3 border-2 border-ink bg-card p-3 text-left shadow-[0_3px_0_var(--wood)] aria-pressed:bg-nghe/40"
          >
            <MapEmblem id={place.game.id} className="size-12 shrink-0" />
            <span>
              <span className="block text-sm font-bold text-jade">
                {place.region} · {place.place}
              </span>
              <span className="brand-wordmark block text-2xl">{place.game.name}</span>

              <span className="mt-1 flex items-center gap-1 text-sm font-bold">
                <Status size={16} />
                {done ? "Đã khám phá" : "Chưa xem"}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
  const tabs =
    "press inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold aria-pressed:bg-ink aria-pressed:text-card";
  return (
    <main className="mx-auto w-full max-w-6xl px-3 py-4 md:px-8">
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="press inline-flex min-h-10 items-center gap-2 font-semibold">
          <ArrowLeft size={18} />
          Trang chủ
        </Link>
        <span
          role="status"
          className="rounded-full border-2 border-ink bg-nghe px-3 py-1 text-sm font-bold"
        >
          {view.visited.length}/{places.length} đã khám phá
        </span>
      </div>
      <h1 className="brand-wordmark mt-2 text-3xl leading-tight md:text-5xl">
        Bản đồ trò chơi <span className="text-primary">Việt Nam</span>
      </h1>
      <p className="mt-1 text-sm md:text-base">
        Cùng Tễu khám phá {places.length} trò từ Bắc vào Nam. Một trò có thể được chơi ở nhiều nơi!
      </p>
      {!available && <p role="status">Máy chưa cho lưu. Em vẫn khám phá được trong lần mở này.</p>}
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[1.12fr_1fr] lg:gap-8">
        <section aria-label="Chọn điểm khám phá" className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="inline-flex rounded-full border-2 border-ink bg-card p-0.5">
              <button
                className={tabs}
                aria-pressed={!view.list}
                onClick={() => update({ list: false })}
              >
                <Map size={17} />
                Bản đồ
              </button>
              <button
                className={tabs}
                aria-pressed={view.list}
                onClick={() => update({ list: true })}
              >
                <List size={17} />
                Danh sách
              </button>
            </div>
            <button
              className="press flex min-h-11 items-center gap-1 text-sm font-bold text-primary underline"
              onClick={clear}
            >
              <Trash2 size={16} />
              Xóa dấu
            </button>
          </div>
          {stops.length !== places.length && (
            <p role="status">Điểm chưa duyệt tạm ẩn đến khi có đủ tư liệu.</p>
          )}
          {view.list ? (
            list
          ) : (
            <CatchBoundary
              getResetKey={() => "atlas"}
              errorComponent={() => (
                <>
                  <p role="status">Chưa tải được bản đồ. Chọn điểm trong danh sách nhé.</p>
                  {list}
                </>
              )}
            >
              <Suspense
                fallback={
                  <p role="status" className="grid aspect-square place-items-center">
                    Đang mở bản đồ…
                  </p>
                }
              >
                {ready && <GameAtlas view={view} update={update} pick={pick} />}
              </Suspense>
            </CatchBoundary>
          )}
          {mobile && selected && (
            <button
              onClick={() => setOpen(true)}
              className="press mt-3 w-full rounded-xl border-2 border-ink bg-nghe p-3 font-bold"
            >
              Xem chuyện · {selected.place}
            </button>
          )}
        </section>
        {mobile ? (
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent
              key={selected?.id}
              side="bottom"
              className="max-h-[65dvh] overflow-y-auto rounded-t-3xl border-t-2 border-ink bg-background px-5 pt-4 pb-8"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>Chuyện ở {selected?.place}</SheetTitle>
                <SheetDescription>Đọc, nghe hoặc mở trò chơi.</SheetDescription>
              </SheetHeader>
              <div className="mx-auto mb-1 h-1 w-12 rounded-full bg-ink/30" />
              {story}
            </SheetContent>
          </Sheet>
        ) : (
          <aside aria-label="Chuyện nơi em chọn" className="paper-card p-5">
            {story}
          </aside>
        )}
      </div>
      <WaveBand className="mt-6" />
      <p className="mt-3 text-sm">
        Bắc, Trung, Nam là vùng khám phá văn hóa. Bản đồ minh họa không thể hiện ranh giới hành
        chính hay ranh giới biển. Các chấm đảo được phóng đại, chỉ thể hiện một số đảo và bãi.
      </p>
      <details className="mt-2 mb-8 text-sm">
        <summary className="cursor-pointer py-2 font-bold text-jade">
          Nguồn bản đồ, vị trí và quyền sử dụng
        </summary>
        <p>
          Đường nét từ Natural Earth, chiếu trên mặt phẳng và làm tròn. Các chấm thể hiện vị trí gần
          đúng của địa phương, không chỉ địa chỉ chính xác của trường học hay nơi tổ chức. Viền rồng
          và bọc trứng gợi nhắc truyền thuyết Con Rồng Cháu Tiên.
        </p>
        <ul className="mt-2 grid gap-2 md:grid-cols-2">
          {geoSources.map(([label, url]) => (
            <li key={url}>
              <a className="underline" href={url} target="_blank" rel="noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-2">
          Giọng nhân vật nhí được tổng hợp bằng{" "}
          <a
            className="underline"
            href="https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo"
            target="_blank"
            rel="noreferrer"
          >
            VieNeu-TTS v3 Turbo
          </a>{" "}
          và điều chỉnh âm sắc. Tư liệu của từng trò nằm trong mục “Xem tư liệu”.
        </p>
      </details>
    </main>
  );
}
