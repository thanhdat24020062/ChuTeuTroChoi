import { z } from "zod";
import { FOLK_GAMES, durationLabel, playersLabel } from "./folk-games";
import { outdoorGuides } from "./outdoor-guides";

export const guestRequest = z
  .object({
    guest: z.literal(true),
    message: z.string().trim().min(1).max(800),
    history: z
      .array(
        z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(1500) }).strict(),
      )
      .max(8)
      .default([]),
  })
  .strict();

// Bound anonymous usage per running server instance. Never store messages or visitor identifiers.
let windowStart = 0;
let requests = 0;
export function allowGuestRequest(now = Date.now()) {
  if (now - windowStart >= 60_000) {
    windowStart = now;
    requests = 0;
  }
  return ++requests <= 40;
}

const simplify = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
const rules: Record<string, string> = {
  "o-an-quan":
    "Em chọn một ô dân bên mình, bốc hết sỏi và rải mỗi ô một viên theo hướng đã chọn. Ô kế còn dân thì bốc tiếp, gặp ô quan có quân thì dừng. Nếu ô kế trống, em ăn quân ở ô sau, trừ quan chưa đủ 5 dân. Khi hết cả hai quan, ai nhiều điểm hơn thắng. Một quan được 10 điểm, mỗi dân được 1 điểm.",
  "co-ganh":
    "Mỗi bên có 8 quân. Mỗi lượt em đi một bước theo đường kẻ đến điểm trống. Gánh là đi vào giữa hai quân của bạn để đổi cả hai sang màu của em. Chẹt là kẹp một quân bạn giữa hai quân của em để đổi màu quân ở giữa. Em thắng khi đối thủ hết quân hoặc hết đường đi.",
  "cau-do":
    "Em chọn chủ đề rồi chọn đáp án. Mỗi câu đúng được một điểm. Khi thi đấu, mỗi bên có 5 lượt. Em cũng có thể luyện một mình để đưa chú Tễu về sân đình.",
};

export function guideReply({ message, history }: z.infer<typeof guestRequest>) {
  const question = simplify(message);
  const find = (text: string) => FOLK_GAMES.find((g) => text.includes(simplify(g.name)));
  const game =
    find(question) ??
    (/ganh|chet/.test(question)
      ? find("co ganh")
      : question.includes("cau do")
        ? find("cau do")
        : undefined) ??
    (/may nguoi|bao nhieu|choi sao|the nao|bao lau|luat|cach choi/.test(question)
      ? history
          .slice()
          .reverse()
          .filter((m) => m.role === "user")
          .map((m) => find(simplify(m.content)))
          .find(Boolean)
      : undefined);
  const source = "📖 Từ kho hướng dẫn · AI đang tạm nghỉ\n\n";
  if (!game)
    return (
      source +
      "Chào em! Chú có thể tra luật của các trò trong kho. Em thử hỏi “Ô ăn quan chơi thế nào?” hoặc “Kéo co cần mấy bạn?” nhé."
    );
  const guide = outdoorGuides[game.id];
  return (
    source +
    game.name +
    " · " +
    playersLabel(game) +
    " · " +
    durationLabel(game) +
    "\n\n" +
    (rules[game.id] ?? guide?.slice(1).join(" ") ?? game.blurb)
  );
}
