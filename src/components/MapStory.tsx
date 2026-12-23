import { useVoice } from "@/hooks/use-voice";
import { Link } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, Footprints, MapPin, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Place } from "@/lib/game-map";
import { ChuTeuMascot } from "./ChuTeuMascot";
import { OutdoorGuide } from "./OutdoorGuide";
import { OnlineArt, OutdoorArt } from "./folk-art";

const action =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-ink px-3 py-2 font-bold shadow-[0_3px_0_var(--ink)]";
export function MapStory({
  place,
  visited,
  confirm,
  next,
}: {
  place: Place;
  visited: boolean;
  confirm: () => void;
  next: () => void;
}) {
  const { game } = place;
  const voice = useVoice("/ke-chuyen/" + place.id + ".mp3");
  const end = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState(false);
  useEffect(() => {
    if (!end.current || typeof IntersectionObserver === "undefined") {
      setRead(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setRead(true);
        observer.disconnect();
      }
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, []);
  return (
    <article className="space-y-3 text-ink">
      <div className="flex items-center gap-3">
        <ChuTeuMascot
          className="w-14 shrink-0"
          message={null}
          pose={voice.speaking ? "story" : "idle"}
        />
        <div>
          <p className="text-sm font-bold text-jade">
            {place.region} · {place.place}
          </p>
          <h2 className="brand-wordmark text-3xl leading-tight text-primary">{game.name}</h2>
        </div>
      </div>
      <div className="relative hidden h-36 overflow-hidden rounded-2xl border-2 border-ink bg-ho/25 lg:grid lg:place-items-center">
        {game.playPath ? (
          <OnlineArt path={game.playPath} className="h-36" />
        ) : (
          <OutdoorArt id={game.id} className="h-36" />
        )}
      </div>
      <h3 className="brand-wordmark text-2xl">{place.title}</h3>
      <button
        type="button"
        className="press inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-jade bg-jade-soft px-4 font-bold"
        onClick={voice.play}
      >
        {voice.speaking ? <Square size={16} /> : <Volume2 size={18} />}
        {voice.speaking ? "Dừng kể" : "Nghe Tễu kể"}
      </button>
      {voice.error && (
        <p role="status" className="text-sm font-medium">
          Chưa tải được giọng kể. Em vẫn có thể đọc câu chuyện bên dưới.
        </p>
      )}
      <p className="leading-relaxed">{place.story}</p>
      <div ref={end} className="text-sm">
        <details>
          <summary className="cursor-pointer py-1.5 font-semibold text-jade">Xem tư liệu</summary>
          <p className="flex items-center gap-2 py-1">
            <MapPin size={16} />
            {place.landmark}
          </p>
          <a className="block py-1 underline" href={place.source} target="_blank" rel="noreferrer">
            {place.credit}
          </a>
          <a
            className="block py-1 underline"
            href={place.locationSource}
            target="_blank"
            rel="noreferrer"
          >
            {place.locationCredit}
          </a>
        </details>
      </div>
      <div className="flex flex-wrap gap-3 pt-1">
        {game.playPath ? (
          <Link
            className={action + " flex-1 bg-nghe"}
            to={game.playPath}
            hash="ban-do"
            onClick={voice.stop}
          >
            <BookOpen size={18} />
            Xem luật và chơi
          </Link>
        ) : (
          <OutdoorGuide game={game}>
            <button type="button" className={action + " flex-1 bg-nghe"} onClick={voice.stop}>
              <Footprints size={19} />
              Cách chơi và mô phỏng
            </button>
          </OutdoorGuide>
        )}
      </div>
      <div aria-live="polite">
        {visited ? (
          <p className="flex items-center justify-center gap-2 py-2 font-bold text-ma-deep">
            <CheckCircle2 size={20} />
            Đã khám phá · {place.place}
          </p>
        ) : (
          <button
            className={action + " w-full bg-card disabled:opacity-50"}
            disabled={!read}
            onClick={confirm}
          >
            <CheckCircle2 size={18} />
            Em đã xem xong
          </button>
        )}
      </div>
      <button
        type="button"
        className="press block min-h-10 w-full font-bold text-jade underline"
        onClick={next}
      >
        Đến điểm tiếp theo →
      </button>
    </article>
  );
}
