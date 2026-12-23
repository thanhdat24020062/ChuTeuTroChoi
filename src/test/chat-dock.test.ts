import { describe, expect, it } from "vitest";
import { readPosition, movePosition } from "@/lib/chat-position";
import { guestRequest, guideReply } from "@/lib/guest-chat.server";
import { onlineGames } from "@/lib/folk-games";
describe("Floating chat", () => {
  it("keeps both the launcher and panel in view, even with no free space", () => {
    const initial = readPosition(null);
    expect(initial).toEqual({ x: 1, y: 1 });
    expect(movePosition(initial, -300, 150, 200, 100)).toEqual({ x: 0, y: 1 });
    expect(movePosition(initial, -50, -100, 100, 0)).toEqual({ x: 0.5, y: 1 });
  });
  it("validates saved coordinates", () => {
    expect(readPosition("{")).toEqual(readPosition(null));
    expect(readPosition('{"x":1.5,"y":-1}')).toEqual({ x: 1, y: 0 });
    expect(readPosition('{"x":"0","y":1}')).toEqual(readPosition(null));
  });
  it.each(onlineGames)("understands short questions in $name", (g) => {
    const data = guestRequest.parse({ guest: true, gameId: g.id, message: "tinh diem ra sao?" });
    expect(guideReply(data)).toContain(g.name + " · ");
    expect(guideReply(data).toLowerCase()).toContain("điểm");
  });
  it("lets explicit names and suggestions take priority over the current game", () => {
    const ask = (message: string) =>
      guideReply({ guest: true, message, history: [], gameId: "co-ganh" });
    expect(ask("Ô ăn quan tính điểm ra sao?")).toContain("10 điểm");
    expect(ask("20 bạn trong lớp, 15 phút, không cần dụng cụ thì chơi gì?")).toContain(
      "Chim bay cò bay",
    );
  });
  it("does not accept unrelated client state", () => {
    expect(
      guestRequest.safeParse({ guest: true, gameId: "co-ganh", message: "abc", board: [1] })
        .success,
    ).toBe(false);
  });
});
