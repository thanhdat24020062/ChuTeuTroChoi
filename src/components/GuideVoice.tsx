import { useVoice } from "@/hooks/use-voice";
import { Volume2, Square } from "lucide-react";
export function GuideVoice({
  id,
  name,
  small = false,
}: {
  id: string;
  name: string;
  small?: boolean;
}) {
  const { play, speaking, error } = useVoice("/huong-dan/" + id + ".mp3");
  const label = speaking ? "Dừng hướng dẫn" : "Nghe hướng dẫn";
  return (
    <span
      className={
        small
          ? "absolute right-5 top-[4.25rem] z-10 flex flex-col items-end"
          : "inline-flex flex-wrap items-center gap-2"
      }
    >
      <button
        type="button"
        title={label}
        aria-label={label + " " + name}
        aria-pressed={speaking}
        onClick={play}
        className={
          "press inline-flex min-h-10 items-center justify-center gap-2 rounded-full border-2 border-ink font-bold shadow-[0_2px_var(--ink)] " +
          (speaking ? "bg-primary text-card " : "bg-jade-soft text-ink ") +
          (small ? "size-10" : "px-4 py-1 text-sm")
        }
      >
        {speaking ? <Square size={16} /> : <Volume2 size={19} />}
        {!small && label}
      </button>
      {error && (
        <span role="status" className="rounded-lg bg-card px-2 py-1 text-xs font-bold">
          Chưa tải được lời đọc.
        </span>
      )}
    </span>
  );
}
