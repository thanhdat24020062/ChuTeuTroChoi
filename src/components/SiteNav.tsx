import { useEffect, useSyncExternalStore } from "react";
import { Link, useLocation } from "@tanstack/react-router";

import { IconBoard, IconDinh, IconDrum, IconFan, IconKite } from "@/components/folk-art";
import { isSoundOn, playSound, setSoundOn, subscribeSound } from "@/lib/sound";
import { onlineGames } from "@/lib/folk-games";
import { cn } from "@/lib/utils";

const linkClass = (active: boolean) =>
  cn(
    "press flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-[0.9rem_0.7rem_1rem_0.75rem] border-2 px-1 py-0.5 text-center text-[11px] leading-tight font-semibold lg:flex-row lg:gap-2 md:px-2 lg:px-4 lg:py-2 md:text-sm",
    active
      ? "border-ink bg-nghe text-ink shadow-[0_2px_0_var(--ink)]"
      : "border-transparent text-muted-foreground hover:bg-accent/60 hover:text-foreground",
  );

function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => true);

  // A soft wooden tick whenever a child presses a button or a link.
  useEffect(() => {
    const onPress = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest("button, a")) playSound("tick");
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, []);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Âm thanh đang bật. Bấm để tắt." : "Âm thanh đang tắt. Bấm để bật."}
      title={on ? "Tắt âm thanh" : "Bật âm thanh"}
      onClick={() => {
        setSoundOn(!on);
        if (!on) playSound("trong");
      }}
      className={cn(
        "press flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink shadow-[0_2px_0_var(--ink)]",
        on ? "bg-card text-ink" : "bg-muted text-muted-foreground",
      )}
    >
      <IconDrum className="size-5" muted={!on} />
    </button>
  );
}

/** The bar at the top of every page: chú Tễu's logo, the main sections and the sound switch. */
export function SiteNav() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = (active: boolean) => (active ? ("page" as const) : undefined);

  const onChat = pathname.startsWith("/app");
  const onHome = pathname === "/";
  const onGames =
    pathname === "/kho-tro-choi" || onlineGames.some((game) => game.playPath === pathname);
  const onSuggest = pathname.startsWith("/goi-y-tro-choi");

  return (
    <header className="sticky top-0 z-40 h-16 border-b-2 border-ink bg-background shadow-[0_3px_0_var(--nghe)]">
      <div className="mx-auto flex h-full w-full max-w-7xl items-center gap-1 px-2 md:gap-4 md:px-8">
        <Link
          to="/"
          aria-label="Chú Tễu AI — về trang chủ"
          className="press hidden min-[360px]:block shrink-0 rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
        >
          <img
            src="/favicon.png"
            alt="Logo chú Tễu"
            width={44}
            height={44}
            className="size-9 sm:size-11 rounded-full border-2 border-ink bg-nghe"
          />
        </Link>

        <nav
          aria-label="Mục chính"
          className="grid min-w-0 flex-1 grid-cols-4 gap-0.5 lg:flex lg:justify-end lg:gap-1.5"
        >
          <Link to="/app" className={linkClass(onChat)} aria-current={current(onChat)}>
            <IconFan className="size-5 shrink-0" />
            Chú Tễu AI
          </Link>
          <Link to="/" className={linkClass(onHome)} aria-current={current(onHome)}>
            <IconDinh className="size-5 shrink-0" />
            Trang chủ
          </Link>
          <Link to="/kho-tro-choi" className={linkClass(onGames)} aria-current={current(onGames)}>
            <IconBoard className="size-5 shrink-0" />
            Kho trò chơi
          </Link>
          <Link
            to="/goi-y-tro-choi"
            className={linkClass(onSuggest)}
            aria-current={current(onSuggest)}
          >
            <IconKite className="size-5 shrink-0" />
            Gợi ý trò chơi
          </Link>
        </nav>

        <SoundToggle />
      </div>
    </header>
  );
}
