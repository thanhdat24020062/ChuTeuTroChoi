import "./game-atlas.css";
import { useRef, useState } from "react";
import { CheckCircle2, CircleDashed, Minus, Plus, Scan } from "lucide-react";
import { AtlasPaper, LegendBorder, MapEmblem, MapLeader } from "./folk-art";
import land from "@/lib/vietnam-map.json";
import {
  bounded,
  spreadLabels,
  labels,
  places,
  project,
  scales,
  regions,
  type initialMap,
} from "@/lib/game-map";

type View = typeof initialMap;
export default function GameAtlas({
  view,
  update,
  pick,
}: {
  view: View;
  update: (next: Partial<View>) => void;
  pick: (id: string, overview?: boolean) => void;
}) {
  const [hidden, setHidden] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const zoom = scales[view.level] ?? 1;
  const drag = useRef<{ x: number; y: number; left: number; top: number; id: number } | null>(null);
  function change(level: number) {
    const z = scales[level];
    if (!z) return;
    const point = places.find((p) => p.id === view.selected);
    const center = zoom === 1 && point ? project(point) : view;
    if (level === 0) setHidden(false);
    update({ level, x: bounded(center.x, z), y: bounded(center.y, z) });
  }
  const size = 560 / zoom;
  const left = view.x - size / 2,
    top = view.y - size / 2;
  const inset = zoom === 1 ? 60 / 680 : 0;
  const pins = hidden
    ? []
    : places.flatMap((p) => {
        const pos = project(p);
        const x = 100 * (inset + ((1 - 2 * inset) * (pos.x - left)) / size);
        const y = 100 * (inset + ((1 - 2 * inset) * (pos.y - top)) / size);
        if (x < 0 || x > 100 || y < 0 || y > 100) return [];
        // Keep labels in distinct slots as nearby places move together under zoom.
        const [pinX, pinY] = labels[p.id] ?? [x, y];
        return [
          {
            p,
            x,
            y,
            pinX,
            pinY,
            active: view.selected === p.id,
            done: view.visited.includes(p.id),
          },
        ];
      });
  if (zoom > 1)
    spreadLabels(
      pins,
      [
        [397, 543],
        [407, 299],
        [485, 204],
      ].map(([x, y]) => ({ x: (100 * (x! - left)) / size, y: (100 * (y! - top)) / size })),
    );
  const button =
    "press grid size-11 place-items-center rounded-xl border-2 border-ink bg-card disabled:opacity-40";
  return (
    <>
      <div className="mb-3 flex gap-1.5" aria-label="Khám phá ba miền">
        {regions.map((region, i) => {
          const group = places.filter((p) => p.region === region);
          const active = group.some((p) => p.id === view.selected);
          return (
            <button
              key={region}
              type="button"
              disabled={!group.length}
              aria-pressed={active}
              onClick={() => {
                const first = group.find((p) => !view.visited.includes(p.id)) ?? group[0];
                setHidden(false);
                if (first) pick(first.id, true);
              }}
              className="atlas-region press flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl border-2 border-ink bg-card text-sm font-bold aria-pressed:bg-nghe"
            >
              <span className="hidden sm:inline">Miền </span>
              {["Bắc", "Trung", "Nam"][i]}{" "}
              <span className="text-xs">
                {group.filter((p) => view.visited.includes(p.id)).length}/{group.length}
              </span>
            </button>
          );
        })}
      </div>
      <div
        className="relative aspect-square overflow-hidden rounded-[1.45rem] border-[3px] border-ink bg-jade-soft shadow-[0_5px_0_var(--wood-deep)] select-none"
        ref={mapRef}
        role="group"
        aria-label="Bản đồ Việt Nam, có Hoàng Sa và Trường Sa. Chọn địa danh để nghe chuyện."
        style={{
          containerType: "inline-size",
          touchAction: zoom > 1 ? "none" : "pan-y",
          cursor: zoom > 1 ? "grab" : "auto",
        }}
        onPointerDown={(e) => {
          if (zoom === 1 || !e.isPrimary || (e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, left: view.x, top: view.y, id: e.pointerId };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const ratio = size / e.currentTarget.clientWidth;
          update({
            x: bounded(start.left - (e.clientX - start.x) * ratio, zoom),
            y: bounded(start.top - (e.clientY - start.y) * ratio, zoom),
          });
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div
          className="pointer-events-none absolute"
          style={{
            width: (1 - 2 * inset) * zoom * 100 + "%",
            height: (1 - 2 * inset) * zoom * 100 + "%",
            left: (inset - left / size) * 100 + "%",
            top: (inset - top / size) * 100 + "%",
          }}
        >
          <AtlasPaper land={land} />
        </div>
        {zoom === 1 && <LegendBorder />}
        {pins.map(({ p, x, y, pinX, pinY, active }) => (
          <MapLeader key={p.id} x={x} y={y} toX={pinX} toY={pinY} active={active} />
        ))}
        {pins.map(({ p, x, y, pinX, pinY, active, done }) => {
          const Mark = done ? CheckCircle2 : CircleDashed;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              aria-label={
                p.place + " · " + p.game.name + " · " + (done ? "Đã khám phá" : "Chưa xem")
              }
              title={p.game.name}
              className="atlas-pin"
              data-side={pinX < 35 ? "left" : "right"}
              data-done={done}
              style={{ left: pinX + "%", top: pinY + "%" }}
              onClick={() => pick(p.id)}
            >
              <span
                className="absolute size-[2.1cqw] -translate-x-1/2 -translate-y-1/2"
                style={{ left: `calc(50% + ${x - pinX}cqw)`, top: `calc(50% + ${y - pinY}cqw)` }}
              />
              <span className="atlas-badge">
                <MapEmblem id={p.gameId} className="size-[82%]" />
              </span>
              <span className="atlas-tag">
                {p.place}
                <small>
                  <Mark aria-hidden="true" />
                  {done ? "Đã khám phá" : "Chưa xem"}
                </small>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            className={button}
            aria-label="Thu nhỏ"
            disabled={zoom === 1}
            onClick={() => change(view.level - 1)}
          >
            <Minus size={18} />
          </button>
          <output className="w-12 text-center text-sm font-bold">{Math.round(zoom * 100)}%</output>
          <button
            className={button}
            aria-label="Phóng to"
            disabled={view.level === scales.length - 1}
            onClick={() => change(view.level + 1)}
          >
            <Plus size={18} />
          </button>
        </div>
        <button
          onClick={() => change(0)}
          className="press inline-flex min-h-11 items-center gap-1 rounded-xl border-2 border-ink bg-card px-3 text-sm font-bold"
        >
          <Scan size={18} />
          Toàn cảnh
        </button>
      </div>
      <button
        className="mx-auto mt-2 block min-h-9 text-sm font-semibold text-jade underline"
        type="button"
        onClick={() => {
          setHidden((v) => !v);
          mapRef.current?.scrollIntoView({ block: "center" });
        }}
      >
        {hidden ? "Hiện các điểm trò chơi" : "Ẩn nhãn để ngắm bản đồ"}
      </button>
      <p className="mt-2 text-center text-sm text-wood-deep">
        {zoom > 1
          ? "Kéo để di chuyển bản đồ."
          : hidden
            ? "Bắc ở phía trên, Nam ở phía dưới."
            : "Chọn một địa danh để nghe chuyện và chơi thử."}
      </p>
    </>
  );
}
