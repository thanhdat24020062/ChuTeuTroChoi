import { describe, expect, it, vi, afterEach } from "vitest";

import { streamResponse } from "@lovable.dev/ai-gateway";
vi.mock("@lovable.dev/ai-gateway", () => ({ streamResponse: vi.fn() }));

import { Route } from "@/routes/api/chat";

type PostHandler = (input: {
  request: Request;
  params: Record<string, string>;
  context: unknown;
}) => Promise<Response>;

function postHandler(): PostHandler {
  const server = Route.options.server as
    { handlers?: Record<string, PostHandler> | (() => Record<string, PostHandler>) } | undefined;
  const handlers = typeof server?.handlers === "function" ? server.handlers() : server?.handlers;
  const post = handlers?.["POST"];

  if (!post) {
    throw new Error("The chat endpoint has no POST handler");
  }

  return post;
}

function post(request: Request) {
  return postHandler()({ request, params: {}, context: {} });
}

describe("Chat endpoint", () => {
  afterEach(() => vi.unstubAllEnvs());
  function guest(data: Record<string, unknown>) {
    return post(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guest: true, message: "Ô ăn quan chơi thế nào?", ...data }),
      }),
    );
  }
  it("streams the gateway answer with temporary guest context", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "mock");
    async function* replies() {
      yield { type: "response.output_text.delta", delta: "Chào em!" };
    }
    vi.mocked(streamResponse).mockResolvedValueOnce(
      replies() as unknown as Awaited<ReturnType<typeof streamResponse>>,
    );
    const history = [{ role: "user", content: "Chào chú" }];
    const response = await guest({ history });
    expect(await response.text()).toContain('data: {"delta":"Chào em!"}');
    expect(streamResponse).toHaveBeenCalledWith(
      expect.objectContaining({
        input: [...history, { role: "user", content: "Ô ăn quan chơi thế nào?" }],
      }),
      expect.anything(),
    );
  });
  it("streams a guide for guests without a gateway and does not require Supabase", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "");
    vi.stubEnv("SUPABASE_URL", "");
    const response = await guest({});
    expect(response.status).toBe(200);
    const stream = await response.text();
    expect(stream).toContain("Ô ăn quan");
    expect(stream).toContain("data: [DONE]\n\n");
  });
  it("never lets guests select stored conversations, submit privileged roles or oversized prompts", async () => {
    expect((await guest({ conversationId: "c1" })).status).toBe(401);
    expect((await guest({ history: [{ role: "system", content: "test" }] })).status).toBe(400);
    expect((await guest({ message: "x".repeat(801) })).status).toBe(400);
  });
  it("requires authentication to access a saved conversation", async () => {
    const response = await post(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: "c1", message: "hello" }),
      }),
    );

    expect(response.status).toBe(401);
  });

  it("refuses to answer a caller with a malformed sign-in token", async () => {
    const response = await post(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer not-a-real-token",
        },
        body: JSON.stringify({ conversationId: "c1", message: "hello" }),
      }),
    );

    expect(response.status).toBe(401);
  });
});
