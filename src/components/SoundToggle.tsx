import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { musicOn, setMusic, subscribeMusic, theatreMusicOn, setTheatreMusic } from "@/lib/sound";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "./ui/dialog";
import { Music2, Volume2, VolumeX, Speech, Drum } from "lucide-react";
import {
  getVolumes,
  setVolume,
  defaultVolumes,
  isSoundOn,
  playSound,
  setSoundOn,
  subscribeSound,
} from "@/lib/sound";
export function SoundToggle({ theatre = false }: { theatre?: boolean }) {
  const score = useSyncExternalStore(subscribeMusic, theatreMusicOn, () => true);
  const volumes = useSyncExternalStore(subscribeSound, getVolumes, () => defaultVolumes);
  const music = useSyncExternalStore(subscribeMusic, musicOn, () => false);
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => true);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Điều chỉnh âm lượng"
          title="Âm lượng"
          className={cn(
            "press flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink shadow-[0_2px_0_var(--ink)]",
            on ? "bg-card text-ink" : "bg-muted text-muted-foreground",
          )}
        >
          {on ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </DialogTrigger>
      <DialogContent className="paper-card max-h-[94dvh] w-[92vw] max-w-sm gap-3 overflow-y-auto p-5">
        <DialogHeader>
          <DialogTitle className="brand-wordmark text-3xl text-primary">Âm lượng</DialogTitle>
          <DialogDescription>
            {on ? "Tự lưu mức âm trên máy này." : "Đang tắt tất cả âm thanh."}
          </DialogDescription>
        </DialogHeader>
        {(
          [
            ["music", theatre ? "Nhạc rối nước" : "Nhạc nền", Music2],
            ["effects", "Hiệu ứng trò chơi", Drum],
            ["voice", "Giọng Tễu", Speech],
          ] as const
        ).map(([channel, label, Icon]) => (
          <label key={channel} className="block font-semibold">
            <span className="flex items-center gap-2">
              <Icon size={18} />
              {label}
              <span aria-hidden className="ml-auto tabular-nums">
                {volumes[channel]}%
              </span>
            </span>
            <input
              type="range"
              className="block h-9 w-full cursor-pointer accent-jade"
              min={0}
              max={100}
              value={volumes[channel]}
              aria-label={label}
              aria-valuetext={volumes[channel] + "%"}
              onChange={(e) => setVolume(channel, e.currentTarget.valueAsNumber)}
              onPointerUp={() => {
                if (channel === "effects") playSound("trong");
              }}
            />
          </label>
        ))}
        {theatre && (
          <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              className="size-5 accent-jade"
              checked={music}
              onChange={(e) => setMusic(e.currentTarget.checked)}
            />
            Phát nhạc nền khi đóng màn
          </label>
        )}
        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            className="press flex min-h-11 items-center gap-1 rounded-xl border-2 border-ink bg-jade-soft px-3 text-sm font-bold"
            aria-pressed={theatre ? score : music}
            onClick={() => (theatre ? setTheatreMusic(!theatreMusicOn()) : setMusic(!musicOn()))}
          >
            <Music2 size={16} />
            {(theatre ? score : music) ? "Tắt nhạc" : "Bật nhạc"}
          </button>
          <button
            type="button"
            className="press flex min-h-11 items-center gap-1 rounded-xl border-2 border-ink bg-nghe px-3 text-sm font-bold"
            onClick={() => {
              setSoundOn(!on);
              if (!on) playSound("trong");
            }}
          >
            {on ? <VolumeX size={16} /> : <Volume2 size={16} />}
            {on ? "Tắt tất cả" : "Bật âm thanh"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
