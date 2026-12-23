import { useContext } from "react";
import { CurrentBoard } from "@/hooks/use-live-board";
import type { HTMLAttributes } from "react";
import { Maximize2, Minimize2, Minus, GripVertical, Sparkles } from "lucide-react";
import { FOLK_GAMES, type FolkGame } from "@/lib/folk-games";
import { OutdoorGuide } from "@/components/OutdoorGuide";
import { useSession } from "@/hooks/use-session";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Plus, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { ChuTeuMascot } from "@/components/ChuTeuMascot";
import {
  Cloud,
  VillageView,
  Dinh,
  IconBoard,
  IconDinh,
  IconFan,
  IconKite,
} from "@/components/folk-art";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  getMessages,
  listConversations,
  removeConversation,
  startConversation,
  type ChatMessage,
} from "@/lib/chat.functions";
import { cn } from "@/lib/utils";

const STARTERS = [
  {
    text: "Giải thích luật chơi Ô ăn quan thật dễ hiểu",
    icon: IconBoard,
    tone: "bg-[color-mix(in_oklch,var(--nghe)_26%,var(--card))] hover:bg-nghe",
  },
  {
    text: "Trong Cờ gánh, “gánh” và “chẹt” khác nhau thế nào?",
    icon: IconFan,
    tone: "bg-[color-mix(in_oklch,var(--ma)_22%,var(--card))] hover:bg-ma",
  },
  {
    text: "20 bạn trong lớp, 15 phút, không cần dụng cụ thì chơi gì?",
    icon: IconKite,
    tone: "bg-jade-soft hover:bg-ho",
  },
] as const;

type Dock = {
  game: FolkGame | undefined;
  visible: boolean;
  expanded: boolean;
  close: () => void;
  toggle: () => void;
  notify: () => void;
  drag: HTMLAttributes<HTMLElement>;
};
export default function ChatScreen({ dock }: { dock: Dock | undefined }) {
  const { ready, userId } = useSession();
  if (!ready)
    return (
      <p role="status" className="p-8 text-center">
        Chú Tễu đang tới…
      </p>
    );
  return <Conversation key={userId ?? "guest"} userId={userId} dock={dock} />;
}

function Conversation({ userId, dock }: { userId: string | null; dock: Dock | undefined }) {
  const game = dock?.game;
  const gameId = game?.id;
  const live = useContext(CurrentBoard);
  const board = live && live.id === gameId ? live : null;
  const compact = !!dock;
  const hidden = dock && !dock.visible;
  const guest = !userId;
  const [temporary, setTemporary] = useState<ChatMessage[]>([]);
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const wasBusy = useRef(false);
  const conversationsQuery = useQuery({
    queryKey: ["conversations", userId],
    queryFn: () => listConversations(),
    enabled: !guest && !dock,
  });

  const messagesQuery = useQuery({
    queryKey: ["messages", userId, activeId],
    queryFn: () => getMessages({ data: { conversationId: activeId ?? "" } }),
    enabled: !guest && activeId !== null,
  });

  const messages = guest ? temporary : (messagesQuery.data ?? []);
  const lastReply = messages.at(-1)?.role === "assistant";
  useEffect(() => {
    if (wasBusy.current && !busy && dock && !dock.visible && lastReply) dock.notify();
    wasBusy.current = busy;
  }, [busy, dock, lastReply]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) {
      const latest = node.querySelector<HTMLElement>('[role="log"] > :last-child');
      node.scrollTop =
        compact && !busy && latest
          ? latest.offsetTop - 12
          : messages.length || streaming || busy
            ? node.scrollHeight
            : 0;
    }
  }, [messages.length, streaming, busy, hidden, dock?.expanded, compact]);

  const openConversation = useCallback((id: string) => {
    setActiveId(id);
    setStreaming("");
    setHistoryOpen(false);
  }, []);

  const newChat = useCallback(() => {
    setTemporary([]);
    setActiveId(null);
    setStreaming("");
    setDraft("");
    setHistoryOpen(false);
  }, []);

  const dropConversation = useCallback(
    async (id: string) => {
      try {
        await removeConversation({ data: { conversationId: id } });
        if (activeId === id) {
          setActiveId(null);
        }
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        queryClient.removeQueries({ queryKey: ["messages", userId, id] });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Chưa xóa được cuộc trò chuyện này.");
      }
    },
    [activeId, queryClient, userId],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setHistoryOpen(false);
  }, []);

  const send = useCallback(
    async (prompt?: string) => {
      const text = (prompt ?? draft).trim();
      if (!text || busy) {
        return;
      }

      setBusy(true);
      if (!prompt) setDraft("");
      setStreaming("");

      let conversationId = activeId;

      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (!guest) {
          const { data } = await supabase.auth.getSession();
          if (!data.session || data.session.user.id !== userId)
            throw new Error("Bạn cần đăng nhập lại.");
          headers["Authorization"] = "Bearer " + data.session.access_token;
          if (!conversationId) {
            conversationId = (await startConversation()).id;
            setActiveId(conversationId);
          }
        }
        const append = (role: ChatMessage["role"], content: string) => {
          const entry = {
            id: role + "-" + Date.now(),
            role,
            content,
            created_at: new Date().toISOString(),
          };
          if (guest) setTemporary((previous) => [...previous, entry]);
          else
            queryClient.setQueryData<ChatMessage[]>(
              ["messages", userId, conversationId],
              (current) => [...(current ?? []), entry],
            );
        };
        append("user", text);
        const position = board
          ? {
              mode: board.mode,
              moves: board.moves,
              selected: board.selected,
              animating: board.animating,
              vertical: window.matchMedia("(max-width: 767px)").matches,
            }
          : undefined;
        const response = await fetch("/api/chat", {
          method: "POST",
          headers,
          body: JSON.stringify(
            guest
              ? {
                  guest: true,
                  board: position,
                  gameId,
                  message: text,
                  history: temporary
                    .slice(-8)
                    .map(({ role, content }) => ({ role, content: content.slice(0, 1500) })),
                }
              : { conversationId, message: text, gameId, board: position },
          ),
        });
        if (response.status === 429)
          throw new Error("Chú cần nghỉ một lát. Em thử lại sau một phút nhé.");
        if (!response.ok || !response.body) {
          throw new Error("Chú Tễu chưa trả lời được. Bạn thử lại nhé.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let answer = "";

        for (;;) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() ?? "";

          for (const chunk of chunks) {
            const line = chunk.trim();
            if (!line.startsWith("data:")) {
              continue;
            }

            const payload = line.slice("data:".length).trim();
            if (payload === "[DONE]") {
              continue;
            }

            const parsed = JSON.parse(payload) as { delta?: string; error?: string };
            if (parsed.error) {
              throw new Error(parsed.error);
            }

            if (parsed.delta) {
              answer += parsed.delta;
              setStreaming(answer);
            }
          }
        }

        if (answer) append("assistant", answer);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Đã có lỗi xảy ra.");
      } finally {
        setStreaming("");
        setBusy(false);
        if (!guest) void queryClient.invalidateQueries({ queryKey: ["conversations", userId] });
      }
    },
    [activeId, busy, draft, queryClient, guest, userId, temporary, gameId, board],
  );

  if (hidden) return null;
  const conversations = conversationsQuery.data ?? [];
  const Wrapper = dock ? "section" : "main";
  const iconBtn =
    "press grid size-9 shrink-0 place-items-center rounded-full hover:bg-card/65 focus-visible:ring-2 focus-visible:ring-ink";
  const prompts = board
    ? [
        ...(!board.over
          ? ["Nên đi nước nào?", board.id === "o-an-quan" ? "Ăn nhiều nhất?" : "Phòng thủ thế nào?"]
          : []),
        ...(board.moves.length ? ["Nước vừa rồi của mình tốt không?"] : []),
        ...(board.selected !== null ? ["Ô đang chọn thì sao?"] : []),
        "Luật chơi",
      ]
    : null;
  const questions =
    prompts ?? (game ? ["Chơi thế nào?", "Tính điểm ra sao?"] : STARTERS.map((s) => s.text));

  return (
    <Wrapper
      className={
        dock
          ? "relative isolate flex size-full flex-col"
          : "relative isolate mx-auto flex h-[calc(100dvh-4rem)] w-full max-w-6xl flex-col overflow-hidden px-3 py-3 md:px-6 md:py-5"
      }
    >
      {(dock || messages.length > 0 || streaming) && (
        <div
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
            dock ? "top-14 bottom-16" : "my-3 rounded-3xl",
            (messages.length > 0 || streaming) && "opacity-35",
          )}
        >
          <VillageView place="chat" />
        </div>
      )}
      {dock ? (
        <header className="flex shrink-0 items-center border-b-2 border-ink bg-nghe px-2 py-2 text-ink">
          <div
            {...dock.drag}
            title="Kéo để di chuyển"
            className="flex min-w-0 flex-1 cursor-grab touch-none items-center gap-1 select-none active:cursor-grabbing"
          >
            <GripVertical className="shrink-0 opacity-60" size={14} />
            <img
              src="/favicon.png"
              draggable={false}
              alt=""
              className="size-9 rounded-full border-2 border-ink bg-card"
            />
            <div className="ml-1 min-w-0">
              <h2 className="brand-wordmark text-lg leading-tight">Chú Tễu AI</h2>
              <p className="truncate text-xs font-medium">
                {game?.name ?? "Hỏi đáp trò chơi"}
                {board ? " · " + board.moves.length + " nước" : ""}
              </p>
            </div>
          </div>
          <button
            className={iconBtn}
            disabled={busy}
            aria-label="Cuộc trò chuyện mới"
            title="Chuyện mới"
            onClick={newChat}
          >
            <Plus size={19} />
          </button>
          <button
            className={iconBtn}
            aria-label={dock.expanded ? "Thu nhỏ cửa sổ" : "Phóng to cửa sổ"}
            title={dock.expanded ? "Thu nhỏ" : "Phóng to"}
            onClick={dock.toggle}
          >
            {dock.expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
          <button
            className={iconBtn}
            aria-label="Thu gọn trò chuyện"
            title="Thu gọn"
            onClick={dock.close}
          >
            <Minus size={21} />
          </button>
        </header>
      ) : (
        <>
          <Cloud className="pointer-events-none absolute top-2 right-[8%] -z-10 w-24 animate-cloud opacity-45 md:w-36" />

          <header className="paper-card relative z-10 grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 overflow-hidden bg-nghe/35 p-2.5 md:gap-4 md:p-3">
            <Dinh className="pointer-events-none absolute right-[17%] bottom-0 hidden w-24 opacity-15 lg:block" />
            {guest ? (
              <Link
                to="/login"
                className="press rounded-xl border-2 border-ink bg-card px-2 py-2 text-xs font-bold md:text-sm"
              >
                Đăng nhập
              </Link>
            ) : (
              <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={busy}
                    aria-label="Mở các cuộc trò chuyện"
                    className="size-10 rounded-xl bg-card md:w-auto md:px-3"
                  >
                    <Menu />
                    <span className="hidden md:inline">Câu chuyện đã lưu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="flex w-[86%] flex-col gap-0 border-r-2 border-ink bg-sidebar p-0 text-sidebar-foreground"
                >
                  <SheetHeader className="relative overflow-hidden border-b-2 border-dashed border-ink/30 px-5 py-5 text-left">
                    <Cloud className="pointer-events-none absolute top-1 right-3 w-20 opacity-50" />
                    <SheetTitle className="relative brand-wordmark text-3xl">
                      Sân chuyện của chú Tễu
                    </SheetTitle>
                    <SheetDescription className="relative text-sm text-muted-foreground">
                      Những câu hỏi em đã trò chuyện cùng chú.
                    </SheetDescription>
                  </SheetHeader>

                  <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
                    {conversations.length === 0 ? (
                      <div className="m-2 rounded-2xl border-2 border-dashed border-ink/35 bg-card px-4 py-6 text-center">
                        <IconFan className="mx-auto size-8 text-primary" />
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          Chưa có câu chuyện nào. Em hãy hỏi chú một trò chơi nhé.
                        </p>
                      </div>
                    ) : (
                      conversations.map((conversation) => (
                        <div key={conversation.id} className="group flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openConversation(conversation.id)}
                            className={cn(
                              "press min-w-0 flex-1 truncate rounded-xl border-2 px-3 py-2.5 text-left text-sm font-medium",
                              conversation.id === activeId
                                ? "border-ink bg-nghe text-ink shadow-[0_2px_0_var(--ink)]"
                                : "border-transparent bg-card/60 hover:border-ink/30 hover:bg-accent/60",
                            )}
                          >
                            {conversation.title}
                          </button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Xóa ${conversation.title}`}
                            className="size-9 shrink-0"
                            onClick={() => void dropConversation(conversation.id)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="border-t-2 border-dashed border-ink/30 p-3">
                    <Button
                      variant="outline"
                      className="w-full rounded-xl bg-card"
                      onClick={() => void signOut()}
                    >
                      Đăng xuất
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            )}

            <div className="relative min-w-0 text-center">
              <h1 className="brand-wordmark truncate text-xl leading-none text-wood-deep md:text-2xl">
                <span className="sm:hidden">Hỏi chú Tễu</span>
                <span className="hidden sm:inline">Hỏi đáp cùng chú Tễu</span>
              </h1>
              <p className="mt-1 hidden text-xs font-medium text-muted-foreground sm:block">
                {guest
                  ? "Trò chuyện không cần đăng nhập · Không lưu vào tài khoản"
                  : "Hỏi một trò · nghe luật chơi · rủ bạn cùng vui"}
              </p>
            </div>

            <Button
              variant="outline"
              size="icon"
              disabled={busy}
              aria-label="Cuộc trò chuyện mới"
              className="size-10 rounded-xl bg-card md:w-auto md:px-3"
              onClick={newChat}
            >
              <Plus />
              <span className="hidden md:inline">Chuyện mới</span>
            </Button>
          </header>
        </>
      )}

      <div
        ref={scrollRef}
        className={cn(
          "relative min-h-0 flex-1 overflow-y-auto overscroll-contain py-4 [overflow-wrap:anywhere]",
          dock ? "px-2" : "md:py-5",
        )}
      >
        {messages.length === 0 && !streaming && dock ? (
          <div className="relative mx-auto flex min-h-full max-w-md flex-col justify-center gap-2 px-2">
            <div className="relative mx-auto w-[clamp(4rem,10dvh,6rem)]">
              <Dinh className="absolute bottom-0 left-1/2 w-40 max-w-none -translate-x-1/2" />
              <ChuTeuMascot message={null} className="relative w-full" />
            </div>
            <div className="mx-auto rounded-2xl bg-card/85 px-3 py-1 text-center">
              <h3 className="brand-wordmark text-2xl text-primary">Chú Tễu nghe đây!</h3>
              <p className="mt-1 text-sm">
                {game
                  ? "Em muốn hỏi gì về " + game.name + "?"
                  : "Em muốn tìm trò vui hay hỏi cách chơi?"}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {questions.map((text) => (
                <button
                  key={text}
                  className="press inline-flex items-center gap-1.5 rounded-2xl border border-ink/45 bg-card px-3 py-2 text-left text-sm font-semibold hover:bg-nghe/30"
                  onClick={() => void send(text)}
                >
                  <Sparkles size={15} className="shrink-0 text-primary" />
                  {text}
                </button>
              ))}
            </div>
          </div>
        ) : messages.length === 0 && !streaming ? (
          <div className="chat-welcome paper-card relative isolate flex min-h-full flex-col justify-center overflow-hidden p-4 pb-14 md:p-8 md:pb-16">
            <VillageView place="chat" />
            <div className="relative grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_14rem] md:gap-10">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <img
                    src="/favicon.png"
                    className="size-10 rounded-full border-2 border-ink bg-nghe md:hidden"
                    alt=""
                  />
                  <p className="wood-sign text-sm">Góc hỏi đáp dưới mái đình</p>
                </div>
                <h2 className="brand-wordmark mt-4 text-3xl leading-tight md:text-5xl">
                  Em muốn hỏi <span className="whitespace-nowrap text-primary">chú Tễu</span> về trò
                  nào?
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                  Chú kể cách chơi, giải thích từng luật và giúp em chọn trò hợp với nhóm bạn.{" "}
                  {guest
                    ? "Em có thể hỏi ngay. Chuyện của mình chỉ hiện đến khi em rời trang."
                    : "Em có thể xem lại các cuộc trò chuyện đã lưu."}
                </p>

                <div className="mt-5 space-y-2.5">
                  {STARTERS.map(({ text, icon: StarterIcon, tone }) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => setDraft(text)}
                      className={cn(
                        "press hand-cut flex w-full items-center gap-3 border-2 border-ink/55 px-4 py-3 text-left text-sm font-semibold shadow-[0_2px_0_color-mix(in_oklch,var(--ink)_22%,transparent)] md:text-base",
                        tone,
                      )}
                    >
                      <StarterIcon className="size-6 shrink-0 text-wood-deep" />
                      <span className="min-w-0">{text}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mx-auto hidden w-44 pt-24 md:block">
                <Dinh className="pointer-events-none absolute bottom-0 left-1/2 w-72 max-w-none -translate-x-1/2" />
                <ChuTeuMascot
                  className="relative z-10 mx-auto w-40"
                  message="Em cứ hỏi, chú kể thật dễ hiểu nhé!"
                />
              </div>
            </div>
          </div>
        ) : (
          <div
            role="log"
            aria-label="Tin nhắn"
            className={cn("mx-auto max-w-4xl space-y-4 px-1", !dock && "md:px-4")}
          >
            {messages.map((message) => (
              <Bubble key={message.id} message={message} current={gameId} />
            ))}
            {streaming ? (
              <Bubble message={{ role: "assistant", content: streaming }} current={gameId} />
            ) : null}
            {busy && !streaming ? <Typing /> : null}
          </div>
        )}
      </div>

      {prompts && messages.length > 0 && (
        <div className="flex shrink-0 flex-wrap gap-1 bg-card/70 px-2 py-1 overflow-y-auto max-h-28">
          {board &&
            !board.over &&
            !board.animating &&
            (board.mode === "two" || board.moves.length % 2 === 0) && (
              <button
                type="button"
                className="press rounded-full bg-jade px-2 py-1.5 text-xs font-bold text-card"
                onClick={() => {
                  board.showHint();
                  dock?.close();
                }}
              >
                Chỉ nước tốt trên bàn
              </button>
            )}
          {prompts.map((text) => (
            <button
              key={text}
              disabled={busy}
              className="press rounded-full border border-jade/40 bg-card px-2 py-1.5 text-xs font-semibold text-jade hover:bg-nghe/25 disabled:opacity-50"
              onClick={() => void send(text)}
            >
              {text}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
        className={cn(
          "relative z-10 shrink-0 bg-card",
          dock ? "border-t border-ink/25 p-2" : "paper-card p-2.5",
        )}
      >
        <div className="flex items-end gap-2">
          {!dock && <IconDinh className="mb-2.5 ml-1 hidden size-6 shrink-0 text-wood sm:block" />}
          <Textarea
            aria-label="Câu hỏi cho chú Tễu"
            maxLength={guest ? 800 : undefined}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                void send();
              }
            }}
            placeholder={dock ? "Hỏi chú Tễu…" : "Ví dụ: Cờ gánh chơi thế nào?…"}
            rows={1}
            className="max-h-36 min-h-11 flex-1 resize-none border-0 bg-transparent px-2 py-2.5 text-base shadow-none placeholder:text-muted-foreground/80 focus-visible:ring-0 md:text-base"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Gửi"
            disabled={busy || !draft.trim()}
            className="mb-0.5 size-11 shrink-0 rounded-full border-2 border-ink shadow-[0_3px_0_var(--ink)]"
          >
            <Send />
          </Button>
        </div>
        <p className="mt-1 text-center text-[11px] text-muted-foreground">
          {guest
            ? dock
              ? "Đừng gửi tên thật, địa chỉ hay số điện thoại nhé!"
              : "Chế độ khách · Đừng gửi tên thật, địa chỉ hoặc số điện thoại nhé!"
            : "Nhấn Enter để gửi · Shift + Enter để xuống dòng"}
        </p>
      </form>
    </Wrapper>
  );
}

function Bubble({
  message,
  current,
}: {
  current: string | undefined;
  message: { role: "user" | "assistant"; content: string };
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex animate-rise justify-end">
        <p className="max-w-[85%] rounded-[1.3rem_1.3rem_0.45rem_1.3rem] border-2 border-ink bg-surface-strong px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap text-surface-strong-foreground shadow-[0_3px_0_color-mix(in_oklch,var(--ink)_25%,transparent)] md:text-base">
          {message.content}
        </p>
      </div>
    );
  }

  const games = FOLK_GAMES.filter(
    (g) => g.id !== current && message.content.includes(g.name + " · "),
  ).slice(0, 3);
  const action =
    "press rounded-full border-2 border-ink bg-nghe px-3 py-2 text-sm font-bold hover:bg-accent";
  return (
    <div className="flex animate-rise items-start gap-2.5">
      <img
        src="/favicon.png"
        alt=""
        width={40}
        height={40}
        className="mt-4 size-9 shrink-0 rounded-full border-2 border-ink bg-nghe md:size-10"
      />
      <div className="min-w-0 max-w-[85%]">
        <span className="ml-2 text-xs font-bold text-wood-deep">Chú Tễu</span>
        <p className="mt-1 rounded-[0.45rem_1.3rem_1.3rem_1.3rem] border-2 border-ink/65 bg-card px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap text-card-foreground shadow-[0_3px_0_color-mix(in_oklch,var(--ink)_18%,transparent)] md:text-base">
          {message.content}
        </p>
        {games.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {games.map((g) =>
              g.playPath ? (
                <Link className={action} key={g.id} to={g.playPath}>
                  Chơi {g.name}
                </Link>
              ) : (
                <OutdoorGuide key={g.id} game={g}>
                  <button className={action}>Xem {g.name}</button>
                </OutdoorGuide>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Typing() {
  return (
    <div className="flex animate-rise items-start gap-2.5">
      <img
        src="/favicon.png"
        alt=""
        width={36}
        height={36}
        className="mt-4 size-9 shrink-0 rounded-full border-2 border-ink bg-nghe"
      />
      <div>
        <span className="ml-2 text-xs font-bold text-wood-deep">Chú Tễu đang nghĩ…</span>
        <div className="mt-1 flex w-fit items-center gap-1.5 rounded-[0.45rem_1.3rem_1.3rem_1.3rem] border-2 border-ink/65 bg-card px-5 py-4">
          {[0, 160, 320].map((delay) => (
            <span
              key={delay}
              className="size-2 animate-pulse-dot rounded-full bg-primary"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
