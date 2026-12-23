import type { BoardMode, GameMode } from "./folk-games";
import type * as Ganh from "./coganh";
import type * as Quan from "./oanquan";

type Side = 0 | 1;
export type Cue = {
  kind: "error" | "example" | "progress" | "capture" | "right" | "wrong" | "win" | "loss" | "draw";
  lines: [string, string, string];
};

const who = (mode: GameMode, side: Side) =>
  mode === "two" ? "Bạn " + (side + 1) : side ? "Máy" : "Bạn";

export function outcome(mode: GameMode, winner: Side | null): Cue {
  if (winner === null)
    return {
      kind: "draw",
      lines: [
        "Hai bên hòa nhau rồi!",
        "Ván này bất phân thắng bại!",
        "Hòa rồi! Chơi thêm ván nhé?",
      ],
    };
  if (mode === "computer" && winner === 1)
    return {
      kind: "loss",
      lines: [
        "Máy thắng rồi. Thử lại nhé!",
        "Ván này máy thắng. Cố lên!",
        "Máy thắng! Chơi lại cùng Tễu nhé?",
      ],
    };
  const name = who(mode, winner);
  return {
    kind: "win",
    lines: [
      name + " thắng rồi!",
      "Chúc mừng! " + name + " thắng!",
      name + " giành chiến thắng rồi!",
    ],
  };
}

export function answerCue(mode: GameMode, side: Side, correct: boolean, milestone = false): Cue {
  const name = who(mode, side);
  if (milestone && correct)
    return {
      kind: "progress",
      lines: [
        "Về sân đình rồi! Giỏi quá!",
        "Đủ mười bước rồi, đi tiếp nhé!",
        "Đến đình rồi! Cùng đi tiếp nào!",
      ],
    };
  if (correct)
    return {
      kind: "right",
      lines: [
        name + " trả lời đúng rồi!",
        name + " chọn đúng rồi đấy!",
        name + " giải được câu này rồi!",
      ],
    };
  return {
    kind: "wrong",
    lines: [
      name + " chưa đúng. Đọc lại nhé!",
      name + " đoán trượt. Đọc lại đề nhé!",
      name + " chọn sai. Xem lại đề nhé!",
    ],
  };
}

export function ganhCue(mode: BoardMode, steps: Ganh.Step[], next: Ganh.GameState): Cue | null {
  if (next.result) return outcome(mode, next.result.winner);
  const first = steps[0];
  if (!first) return null;
  const name = who(mode, first.player);
  const count = steps.reduce((n, s) => n + s.flipped.length, 0);
  if (count) {
    const pair = count === 2 && steps.some((s) => s.kind === "ganh" && s.flipped.length === 2);
    return {
      kind: "capture",
      lines: [
        pair ? name + " vừa đổi màu hai quân cùng lúc!" : name + " vừa đổi màu " + count + " quân!",
        name + " lật được " + count + " quân rồi!",
        name + " vừa lấy được " + count + " quân!",
      ],
    };
  }
  if (mode === "computer" && first.player === 1) return null;
  const dest = "ABCDE"[first.to % 5] + String(Math.floor(first.to / 5) + 1);
  return {
    kind: "progress",
    lines: [
      name + " vừa đi tới " + dest + ".",
      name + " đã đưa quân đến " + dest + ".",
      name + " đi đúng đường tới " + dest + ".",
    ],
  };
}

export function quanCue(mode: BoardMode, steps: Quan.Step[], next: Quan.GameState): Cue | null {
  const [a, b] = next.scores;
  if (next.over) return outcome(mode, a === b ? null : a > b ? 0 : 1);
  const first = steps[0];
  if (!first) return null;
  const name = who(mode, first.player);
  const captures = steps.filter((s) => s.kind === "capture");
  const total = captures.reduce((n, s) => n + s.amount, 0);
  if (total) {
    const score = total + " điểm";
    return {
      kind: "capture",
      lines: [
        name + " ăn " + captures.length + " ô, được " + score + "!",
        name + " vừa ăn được " + score + "!",
        name + " thu về " + score + " từ " + captures.length + " ô!",
      ],
    };
  }
  if (mode === "computer" && first.player === 1) return null;
  return {
    kind: "progress",
    lines: [
      name + " rải xong rồi!",
      name + " đã rải hết quân trên tay.",
      name + " đã xong lượt rải quân.",
    ],
  };
}

export function errorCue(reason: string, target: string): Cue {
  return {
    kind: "error",
    lines: [
      reason + " Chọn " + target + " nhé!",
      reason + " Thử " + target + " xem!",
      reason + " Chạm " + target + " nào!",
    ],
  };
}
export const exampleCue: Cue = {
  kind: "example",
  lines: ["Xem ví dụ với Tễu nhé?", "Thử xem một nước mẫu nhé?", "Muốn xem Tễu chỉ một nước chứ?"],
};
