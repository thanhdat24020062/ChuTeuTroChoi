import { boardRequest } from "./board-coach";
import { z } from "zod";
import {
  FOLK_GAMES,
  isYardGame,
  yardInstructions,
  yardEnd,
  durationLabel,
  playersLabel,
  normalizeName,
  suggestGames,
  type GameChoice,
} from "./folk-games";
import { outdoorGuides } from "./outdoor-guides";

export const guestRequest = z
  .object({
    guest: z.literal(true),
    gameId: z.string().max(64).optional(),
    board: boardRequest.optional(),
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

function suggestions(question: string) {
  const players = question.match(/\b(\d+) (?:ban|nguoi|em|hoc sinh|tre)\b/)?.[1];
  const minutes = question.match(/\b(\d+) phut\b/)?.[1];
  const age = question.match(/\b(\d+) tuoi\b/)?.[1];
  const choice: GameChoice = {};
  if (players) choice.players = { min: Number(players), max: Number(players) };
  else if (question.includes("mot minh")) choice.players = { min: 1, max: 1 };
  if (age) choice.age = { min: Number(age), max: Number(age) };
  if (/ngoai san|san truong|san nha|tren san/.test(question)) choice.place = "san";
  else if (/trong nha|trong lop|lop hoc/.test(question)) choice.place = "trong-nha";
  else if (/bai rong|ngoai troi/.test(question)) choice.place = "bai-rong";
  if (/khong (?:can |co )?(?:dung cu|dao cu|do choi)/.test(question)) choice.gear = "khong";
  if (question.includes("nhe nhang")) choice.activity = "nhe";
  if (!minutes && !Object.keys(choice).length && !/goi y|choi gi|tro nao/.test(question)) return;
  const matches = suggestGames(choice)
    .exact.filter((g) => !minutes || g.minMinutes <= Number(minutes))
    .slice(0, 3);
  if (!matches.length)
    return "Chú chưa tìm thấy trò vừa đủ các điều kiện này. Em thử chia nhóm nhỏ hơn hoặc đổi chỗ chơi nhé.";
  return (
    "Chú chọn được " +
    matches.length +
    " trò cho em. Thời gian dưới đây là ước tính cho mỗi trò.\n\n" +
    matches
      .map((g) => g.name + " · " + playersLabel(g) + " · " + durationLabel(g) + "\n" + g.blurb)
      .join("\n\n")
  );
}
const rules: Record<string, string> = {
  "oan-tu-ti":
    "Hai bên cùng chọn búa, kéo hoặc bao. Búa thắng kéo, kéo thắng bao, bao thắng búa. Cùng chọn một hình thì hòa. Sau 6 lượt, ai nhiều điểm hơn thắng.",
  "tap-tam-vong":
    "Một bên giấu viên sỏi ở tay trái hoặc tay phải. Bạn còn lại đoán đúng thì được một điểm, đoán sai thì người giấu được điểm. Đổi vai mỗi lượt và so điểm sau 6 lượt.",
  "o-an-quan":
    "Em chọn một ô dân bên mình, bốc hết sỏi và rải mỗi ô một viên theo hướng đã chọn. Ô kế còn dân thì bốc tiếp, gặp ô quan có quân thì dừng. Nếu ô kế trống, em ăn quân ở ô sau, trừ quan chưa đủ 5 dân. Khi hết cả hai quan, ai nhiều điểm hơn thắng. Một quan được 10 điểm, mỗi dân được 1 điểm.",
  "co-ganh":
    "Mỗi bên có 8 quân. Mỗi lượt em đi một bước theo đường kẻ đến điểm trống. Gánh là đi vào giữa hai quân của bạn để đổi cả hai sang màu của em. Chẹt là kẹp một quân bạn giữa hai quân của em để đổi màu quân ở giữa. Em thắng khi đối thủ hết quân hoặc hết đường đi.",
  "cau-do":
    "Em chọn chủ đề rồi chọn đáp án. Mỗi câu đúng được một điểm. Khi thi đấu, mỗi bên có 5 lượt. Em cũng có thể luyện một mình để đưa chú Tễu về sân đình.",
};

export function guideReply({ message, history, gameId }: z.infer<typeof guestRequest>) {
  const question = normalizeName(message);
  const find = (text: string) =>
    FOLK_GAMES.find((g) => (" " + text + " ").includes(" " + normalizeName(g.name) + " "));
  const game =
    find(question) ??
    (/\b(?:ganh|chet)\b/.test(question)
      ? find("co ganh")
      : question.includes("cau do")
        ? find("cau do")
        : undefined) ??
    (/goi y tro|choi gi|tro nao|tro khac|\d+ (?:ban|nguoi|phut|tuoi)/.test(question)
      ? undefined
      : FOLK_GAMES.find((g) => g.playPath && g.id === gameId)) ??
    (/may nguoi|bao nhieu|choi sao|the nao|bao lau|luat|cach choi/.test(question)
      ? history
          .slice()
          .reverse()
          .filter((m) => m.role === "user")
          .map((m) => find(normalizeName(m.content)))
          .find(Boolean)
      : undefined);
  const source = "📖 Từ kho hướng dẫn · AI đang tạm nghỉ\n\n";
  if (!game)
    return (
      source +
      (suggestions(question) ??
        "Chào em! Chú có thể tra luật của các trò trong kho. Em thử hỏi “Ô ăn quan chơi thế nào?” hoặc “Kéo co cần mấy bạn?” nhé.")
    );
  if (isYardGame(game.id) && !/ngoai doi|dung cu|may nguoi/.test(question))
    return (
      source +
      game.name +
      " · Chơi trên máy\n\n" +
      yardInstructions[game.id].join(" ") +
      " " +
      yardEnd
    );
  const guide = outdoorGuides[game.id];
  const scoring: Record<string, string> = {
    "o-an-quan":
      "Mỗi dân được 1 điểm, mỗi quan được 10 điểm. Ví dụ, ăn được 1 quan và 4 dân thì em có 14 điểm. Khi hết hai quan, cộng cả số dân còn ở hàng của mình để so điểm.",
    "co-ganh":
      "Điểm của em là số quân mang màu của em. Mỗi lần gánh hoặc chẹt, quân đổi màu sẽ được cộng cho em và trừ bên kia. Em thắng khi đối thủ hết quân hoặc hết đường đi.",
    "cau-do": "Mỗi đáp án đúng được 1 điểm. Khi thi đấu, mỗi bên có 5 lượt. Bằng điểm thì hòa.",
    "oan-tu-ti":
      "Thắng một lượt được 1 điểm. Nếu hai bên ra giống nhau thì hòa và không bên nào được điểm. So điểm sau 6 lượt.",
    "tap-tam-vong":
      "Đoán trúng tay có viên sỏi được 1 điểm. Nếu đoán sai thì người giấu được 1 điểm. Sau 6 lượt, ai nhiều điểm hơn thắng.",
  };
  const score = /diem|tinh thang/.test(question) ? scoring[game.id] : undefined;
  return (
    source +
    game.name +
    " · " +
    playersLabel(game) +
    " · " +
    durationLabel(game) +
    "\n\n" +
    (score ?? rules[game.id] ?? guide?.slice(1).join(" ") ?? game.blurb)
  );
}
