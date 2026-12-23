import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type KeyboardEvent,
} from "react";
import { useLocation } from "@tanstack/react-router";
import { MessageCircleMore } from "lucide-react";
import { onlineGames } from "@/lib/folk-games";
import { defaultPosition, movePosition, readPosition, type Position } from "@/lib/chat-position";

const ChatScreen = lazy(() => import("./ChatScreen"));
const key = "teu-chat-position-v1";
type Drag = {
  id: number;
  start: Position;
  left: number;
  top: number;
  width: number;
  height: number;
  moved: boolean;
};

function usePlacement(inGame: boolean) {
  const [custom, setPos] = useState<Position | null>(null);
  const [small, setSmall] = useState(false);
  const corner = inGame && small && !custom;
  const pos = custom ?? (corner ? { x: 0, y: 0 } : defaultPosition);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) setPos(readPosition(saved));
    } catch {
      /* Storage disabled. */
    }
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setSmall(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  function commit(p: Position) {
    setPos(p);
    try {
      localStorage.setItem(key, JSON.stringify(p));
    } catch {
      /* Keep the in-memory position. */
    }
  }
  function start(e: PointerEvent<HTMLElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    const element = e.currentTarget.closest<HTMLElement>("[data-floating]")!;
    const bounds = element.parentElement!;
    suppressClick.current = false;
    drag.current = {
      id: e.pointerId,
      start: pos,
      left: e.clientX,
      top: e.clientY,
      width: bounds.clientWidth - element.offsetWidth,
      height: bounds.clientHeight - element.offsetHeight,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.left,
      dy = e.clientY - d.top;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    suppressClick.current = true;
    setMoving(true);
    setPos(movePosition(d.start, dx, dy, d.width, d.height));
  }
  function end(e: PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    setMoving(false);
    if (d.moved)
      commit(movePosition(d.start, e.clientX - d.left, e.clientY - d.top, d.width, d.height));
  }
  function cancel(e: PointerEvent<HTMLElement>) {
    if (drag.current?.id !== e.pointerId) return;
    setPos(drag.current.start);
    drag.current = null;
    setMoving(false);
  }
  function arrows(e: KeyboardEvent<HTMLButtonElement>) {
    const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
    const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
    if (!dx && !dy) return;
    e.preventDefault();
    commit(movePosition(pos, dx, dy, 10, 10));
  }
  return {
    moving,
    corner,
    suppressClick,
    arrows,
    style: {
      left: pos.x * 100 + "%",
      top: pos.y * 100 + "%",
      transform: "translate(" + -pos.x * 100 + "%, " + -pos.y * 100 + "%)",
    },
    handlers: {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: end,
      onLostPointerCapture: cancel,
      onPointerCancel: cancel,
    },
  };
}

export function ChatDock() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const full = pathname === "/app";
  const game = onlineGames.find((g) => g.playPath === pathname);
  const allowed = !!game || ["/", "/goi-y-tro-choi", "/kho-tro-choi"].includes(pathname);
  const [started, setStarted] = useState(full);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [unread, setUnread] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const placement = usePlacement(!!game);
  function show() {
    setStarted(true);
    setUnread(false);
    setOpen(true);
  }
  useEffect(() => {
    window.addEventListener("teu:open-chat", show);
    return () => window.removeEventListener("teu:open-chat", show);
  }, []);
  useEffect(() => {
    setOpen(false);
    if (full) {
      setStarted(true);
      setUnread(false);
    }
  }, [pathname, full]);
  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    const container = frame.current;
    const sync = () => {
      if (!container || !viewport) return;
      Object.assign(container.style, {
        height: viewport.height + "px",
        width: viewport.width + "px",
        top: viewport.offsetTop + "px",
        left: viewport.offsetLeft + "px",
      });
    };
    sync();
    viewport?.addEventListener("resize", sync);
    viewport?.addEventListener("scroll", sync);
    panel.current?.focus({ preventScroll: true });
    function onEscape(e: globalThis.KeyboardEvent) {
      // A prompt button can disappear or become disabled while the reply streams.
      if (
        e.key === "Escape" &&
        e.target === document.body &&
        !e.isComposing &&
        !e.defaultPrevented &&
        !document.querySelector('[aria-modal="true"]')
      )
        close();
    }
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("keydown", onEscape);
      viewport?.removeEventListener("resize", sync);
      viewport?.removeEventListener("scroll", sync);
      container?.removeAttribute("style");
    };
  }, [open]);
  function close() {
    setOpen(false);
    setExpanded(false);
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }
  const visible = open && allowed;
  // Keep the same conversation alive across the full page, the smaller window and game routes.
  return (
    <div ref={frame} className={full ? undefined : "teu-chat-frame"}>
      <div className={full ? undefined : "relative size-full"}>
        {allowed && !open && (
          <button
            type="button"
            ref={button}
            data-floating=""
            {...placement.handlers}
            style={placement.style}
            data-corner={placement.corner}
            onPointerUp={(e) => {
              placement.handlers.onPointerUp(e);
              // Mobile browsers can suppress the next click after moving a control.
              if (e.pointerType === "touch" && e.isPrimary && !placement.suppressClick.current) {
                const target = e.currentTarget;
                window.setTimeout(() => {
                  if (target.isConnected && !placement.suppressClick.current) show();
                }, 160);
              }
            }}
            onKeyDown={placement.arrows}
            onClick={(e) => {
              if (e.detail !== 0 && placement.suppressClick.current) return;
              show();
            }}
            title="Hỏi chú Tễu · Kéo để di chuyển"
            aria-label={unread ? "Hỏi chú Tễu AI, có câu trả lời mới" : "Hỏi chú Tễu AI"}
            aria-describedby="teu-drag-hint"
            aria-haspopup="dialog"
            className="teu-chat-launch group absolute size-14 rounded-full border-[3px] border-ink bg-nghe sm:size-16"
            data-moving={placement.moving}
          >
            <span id="teu-drag-hint" className="sr-only">
              Kéo hoặc dùng các phím mũi tên để di chuyển. Nhấn để trò chuyện.
            </span>
            <img
              draggable={false}
              src="/favicon.png"
              alt=""
              className="pointer-events-none size-full rounded-full transition-transform group-hover:-rotate-6 group-hover:scale-105"
            />
            <span className="teu-chat-badge absolute -right-1.5 -bottom-1 grid size-7 place-items-center rounded-full border-2 border-ink bg-primary text-primary-foreground">
              <MessageCircleMore size={17} strokeWidth={2.6} />
            </span>
            {unread && (
              <span className="absolute -top-1 right-0 size-4 rounded-full border-2 border-card bg-primary" />
            )}
          </button>
        )}
        {(started || full) && (
          <div
            ref={panel}
            data-floating=""
            hidden={!full && !visible}
            role={visible ? "dialog" : undefined}
            aria-label={visible ? "Trò chuyện cùng chú Tễu" : undefined}
            tabIndex={visible ? -1 : undefined}
            onKeyDown={(e) => {
              if (
                e.key === "Escape" &&
                visible &&
                !e.defaultPrevented &&
                !e.nativeEvent.isComposing
              ) {
                e.stopPropagation();
                close();
              }
            }}
            style={full ? undefined : placement.style}
            className={
              full
                ? undefined
                : "teu-chat-panel absolute overflow-hidden rounded-3xl border-2 border-ink bg-background outline-none"
            }
            data-expanded={expanded}
          >
            <Suspense
              fallback={
                <div role="status" className="p-6 text-center">
                  Chú Tễu đang tới…
                </div>
              }
            >
              <ChatScreen
                dock={
                  full
                    ? undefined
                    : {
                        game,
                        visible,
                        expanded,
                        close,
                        toggle: () => setExpanded(!expanded),
                        drag: placement.handlers,
                        notify: () => setUnread(true),
                      }
                }
              />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
