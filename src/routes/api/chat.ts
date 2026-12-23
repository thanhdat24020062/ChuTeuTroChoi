import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { allowGuestRequest, guestRequest, guideReply } from "@/lib/guest-chat.server";
import { streamResponse } from "@lovable.dev/ai-gateway";

import type { Database } from "@/integrations/supabase/types";
import { FOLK_GAMES } from "@/lib/folk-games";

const SYSTEM_PROMPT = `Bạn là chú Tễu, người dẫn trò vui tính của múa rối nước Việt Nam, đang hỏi đáp với học sinh dưới 16 tuổi về trò chơi dân gian Việt Nam và luật chơi.
Trả lời bằng tiếng Việt, ngắn gọn, dễ hiểu, thân thiện. Khi giải thích luật chơi, nêu lần lượt: cần mấy người, chuẩn bị gì, cách chơi từng bước, thế nào là thắng, và một mẹo nhỏ.
Không yêu cầu trẻ chia sẻ thông tin cá nhân. Trang web có sẵn để chơi trên máy: ${FOLK_GAMES.filter(
  (game) => game.playPath,
)
  .map((game) => game.name)
  .join(", ")}. Kho trò chơi còn giới thiệu: ${FOLK_GAMES.filter((game) => !game.playPath)
  .map((game) => game.name)
  .join(", ")}.
Nếu em hỏi nên chơi gì, hãy hỏi lại số người chơi, nơi chơi và độ tuổi, rồi gợi ý trò phù hợp; cũng có thể nhắc em mở mục "Gợi ý trò chơi".
Nếu câu hỏi không liên quan đến trò chơi, câu đố, sự tích hay văn hoá dân gian, hãy trả lời thật ngắn rồi dẫn em quay về chủ đề trò chơi.
Mọi nội dung phải phù hợp với trẻ em: không tục tĩu, không bạo lực, không nội dung người lớn. Nếu được hỏi điều không phù hợp, hãy nhẹ nhàng từ chối và gợi ý một trò chơi khác.`;

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    if (
      isNewSupabaseApiKey(supabaseKey) &&
      headers.get("Authorization") === `Bearer ${supabaseKey}`
    ) {
      headers.delete("Authorization");
    }

    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

async function authenticate(request: Request) {
  const supabaseUrl = process.env["SUPABASE_URL"];
  const supabaseKey = process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Backend is not configured");
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Unauthorized");
  }

  const token = authHeader.slice("Bearer ".length);
  if (!token || token.split(".").length !== 3) {
    throw new Error("Unauthorized");
  }

  const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
    global: {
      fetch: createSupabaseFetch(supabaseKey),
      headers: { Authorization: `Bearer ${token}` },
    },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase.auth.getClaims(token);
  if (error || !data?.claims?.sub) {
    throw new Error("Unauthorized");
  }

  return { supabase, userId: data.claims.sub };
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (Number(request.headers.get("content-length")) > 64000)
          return new Response(null, { status: 413 });
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return new Response("Invalid request body", { status: 400 });
        }

        // Guests can only stream answers based on the supplied turns. They never get a
        // database client. All requests with credentials must pass bearer verification.
        if (!request.headers.has("authorization")) {
          if (!body || typeof body !== "object" || !("guest" in body) || "conversationId" in body)
            return new Response("Unauthorized", { status: 401 });
          if (
            !request.headers.get("content-type")?.startsWith("application/json") ||
            request.headers.get("sec-fetch-site") === "cross-site"
          )
            return new Response(null, { status: 403 });
          const guest = guestRequest.safeParse(body);
          if (!guest.success) return new Response(null, { status: 400 });
          if (!allowGuestRequest()) return new Response(null, { status: 429 });
          const { message, history, gameId } = guest.data;
          return answerStream(
            [...history, { role: "user", content: message }],
            request,
            gameId,
            () => guideReply(guest.data),
          );
        }

        let auth: Awaited<ReturnType<typeof authenticate>>;
        try {
          auth = await authenticate(request);
        } catch {
          return new Response("Unauthorized", { status: 401 });
        }
        const { supabase, userId } = auth;
        const payload = (body ?? {}) as {
          conversationId?: unknown;
          message?: unknown;
          gameId?: unknown;
        };
        const conversationId =
          typeof payload.conversationId === "string" ? payload.conversationId : "";
        const message = typeof payload.message === "string" ? payload.message.trim() : "";

        if (!conversationId || !message) {
          return new Response("Missing conversationId or message", { status: 400 });
        }

        const { data: conversation, error: conversationError } = await supabase
          .from("conversations")
          .select("id, title")
          .eq("id", conversationId)
          .single();

        if (conversationError || !conversation) {
          return new Response("Conversation not found", { status: 404 });
        }

        const { error: insertError } = await supabase.from("messages").insert({
          conversation_id: conversationId,
          user_id: userId,
          role: "user",
          content: message,
        });

        if (insertError) {
          return new Response("Could not save your message", { status: 500 });
        }

        const { data: history } = await supabase
          .from("messages")
          .select("role, content")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: false })
          .limit(40);

        const input = (history ?? []).reverse().map((row) => ({
          role: row.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: row.content,
        }));

        return answerStream(input, request, payload.gameId, undefined, async (answer) => {
          const now = () => new Date().toISOString();
          if (answer) {
            await supabase.from("messages").insert({
              conversation_id: conversationId,
              user_id: userId,
              role: "assistant",
              content: answer,
            });
          }

          const title =
            conversation.title === "New chat"
              ? message.slice(0, 48).trim() || "New chat"
              : conversation.title;

          await supabase
            .from("conversations")
            .update({ title, updated_at: now() })
            .eq("id", conversationId);
        });
      },
    },
  },
});

type Turn = { role: "assistant" | "user"; content: string };
function answerStream(
  input: Turn[],
  request: Request,
  gameId: unknown,
  fallback?: () => string,
  save?: (answer: string) => Promise<void>,
) {
  const game = FOLK_GAMES.find((g) => g.playPath && g.id === gameId);
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let answer = "";
      const send = (value: unknown) =>
        controller.enqueue(encoder.encode("data: " + JSON.stringify(value) + "\n\n"));
      try {
        if (!process.env["LOVABLE_API_KEY"] && fallback) throw new Error("Gateway not configured");
        const events = await streamResponse(
          {
            model: "openai/gpt-6-astra",
            instructions: game
              ? SYSTEM_PROMPT +
                "\nNgười chơi đang mở trò " +
                game.name +
                ". Nếu câu hỏi không nêu tên trò, ưu tiên giải thích trò này. Bạn chỉ biết tên trò, không biết vị trí quân trên bàn."
              : SYSTEM_PROMPT,
            input,
            ...(fallback ? { max_output_tokens: 650 } : {}),
          },
          { signal: request.signal },
        );
        for await (const event of events) {
          if (event.type === "response.output_text.delta") {
            answer += event.delta;
            send({ delta: event.delta });
          }
        }
        if (!answer) throw new Error("Empty response");
        await save?.(answer);
      } catch {
        if (request.signal.aborted) {
          controller.close();
          return;
        }
        if (!answer && fallback) send({ delta: fallback() });
        else send({ error: "Chú Tễu chưa trả lời được. Em thử lại sau nhé." });
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store",
      Connection: "keep-alive",
    },
  });
}
