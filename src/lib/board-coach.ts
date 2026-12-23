import { z } from "zod";
import * as ganh from "./coganh";
import * as quan from "./oanquan";
import { normalizeName } from "./folk-games";
import type { BoardId, Rules } from "./practice";

const index = z.number().int().min(0).max(24);
export const boardRequest = z
  .object({
    mode: z.enum(["two", "computer"]),
    moves: z.array(z.tuple([index, z.number().int().min(-1).max(24)])).max(5000),
    selected: index.nullable(),
    animating: z.boolean(),
    vertical: z.boolean(),
  })
  .strict();
type Request = z.infer<typeof boardRequest>;
type Pair = [number, number];
type Option = {
  pair: Pair;
  name: string;
  value: number;
  gain: number;
  reply?: string | undefined;
  maxReply: number;
  detail?: string;
  captured?: number;
};
type Side = 0 | 1;
type Position = { turn: Side; summary: string; layout: string; end: string; options: Option[] };
type Analysis = { answer: string; facts: string };
const square = (n: number) => "ABCDE"[n % 5] + String(1 + Math.floor(n / 5));
const chessName = (m: ganh.Move) => square(m.from) + " → " + square(m.to);
const stoneName = (m: quan.Move, vertical: boolean) => {
  const first = m.dir === (m.cell < 6 ? -1 : 1);
  return (
    "ô " +
    (m.cell % 6) +
    ", rải " +
    (vertical ? (first ? "lên" : "xuống") : first ? "sang trái" : "sang phải")
  );
};

function chess(s: ganh.GameState): Position {
  const red = ganh.countPieces(s.board, 0);
  const options = ganh.evaluateMoves(s).map(({ move, flips, value }): Option => {
    const { next, steps } = ganh.playMove(s, move);
    const replies = ganh
      .legalMoves(next)
      .map((m) => {
        const { next: after, steps } = ganh.playMove(next, m);
        return {
          name: chessName(m),
          gain: steps.reduce((n, x) => n + x.flipped.length, 0),
          wins: !!after.result,
        };
      })
      .sort((a, b) => Number(b.wins) - Number(a.wins) || b.gain - a.gain);
    const r = replies[0];
    return {
      pair: [move.from, move.to],
      name: chessName(move),
      gain: flips,
      detail: steps
        .filter((step) => step.flipped.length > 0)
        .map(
          (step) =>
            (step.kind === "ganh" ? "gánh " : "chẹt ") + step.flipped.map(square).join(", "),
        )
        .join(" và "),
      value,
      maxReply: Math.max(0, ...replies.map((x) => x.gain)),
      reply: r
        ? r.name + " (" + r.gain + " quân" + (r.wins ? ", thắng ngay" : "") + ")"
        : undefined,
    };
  });
  return {
    turn: s.turn,
    summary: "Đỏ " + red + " quân · Xanh " + (16 - red) + " quân",
    layout: [0, 1, 2, 3, 4]
      .map((i) =>
        s.board
          .slice(i * 5, i * 5 + 5)
          .map((v, j) => square(i * 5 + j) + " " + (v === null ? "trống" : v ? "xanh" : "đỏ"))
          .join(", "),
      )
      .join("\n"),
    end: s.result
      ? (s.result.winner === 0 ? "Đỏ" : "Xanh") +
        " thắng vì đối thủ " +
        (s.result.reason === "blocked" ? "hết đường đi." : "hết quân.")
      : "",
    options,
  };
}

function stones(s: quan.GameState, vertical: boolean): Position {
  const options = quan
    .evaluateMoves(s)
    .map(({ move, reply, value, gain, captured, maxReply }): Option => ({
      pair: [move.cell, move.dir],
      name: stoneName(move, vertical),
      value,
      gain,
      captured,
      maxReply,
      reply: reply ? stoneName(reply.move, vertical) + " (" + reply.gain + " điểm)" : undefined,
    }));
  return {
    turn: s.turn,
    summary: "Bên 1 được " + s.scores[0] + " điểm · Bên 2 được " + s.scores[1] + " điểm",
    layout: s.board
      .map(
        (cell, i) =>
          (i % 6 === 0
            ? "Quan " + (i ? (vertical ? "dưới" : "phải") : vertical ? "trên" : "trái")
            : "Bên " + (i < 6 ? 1 : 2) + ", ô " + (i % 6)) +
          " có " +
          cell.dan +
          " dân, " +
          cell.quan +
          " quan",
      )
      .join("\n"),
    end: s.over
      ? s.scores[0] === s.scores[1]
        ? "Hai bên hòa."
        : "Bên " + (s.scores[0] > s.scores[1] ? 1 : 2) + " thắng."
      : "",
    options,
  };
}

// Rebuild from legal choices. Never trust client scores, claimed captures, or whose turn it is.
function restore<S, M extends object>(
  rules: Rules<S, M>,
  moves: Pair[],
  encode: (move: M) => Pair,
  inspect: (state: S) => Position,
) {
  let state = rules.createGame();
  const recent: S[] = [];
  for (const [a, b] of moves) {
    const move = rules.legalMoves(state).find((m) => {
      const [x, y] = encode(m);
      return a === x && b === y;
    });
    if (!move) throw new Error("Invalid game history");
    recent.push(state);
    if (recent.length > 2) recent.shift();
    state = rules.playMove(state, move).next;
  }
  return {
    current: inspect(state),
    previous: (distance: number) => inspect(recent[recent.length - distance]!),
  };
}

function analyze(id: BoardId, data: Request, message: string): Analysis {
  const isChess = id === "co-ganh";
  const { moves, mode, vertical, selected } = data;
  const { current, previous } = isChess
    ? restore(ganh, moves, (m) => [m.from, m.to], chess)
    : restore(
        quan,
        moves,
        (m) => [m.cell, m.dir],
        (s) => stones(s, vertical),
      );
  const q = normalizeName(message);
  const unit = isChess ? " quân" : " điểm";
  const side = (n: Side) =>
    (mode === "computer" ? (n ? "Máy" : "Bạn") : "Người chơi " + (n + 1)) +
    (isChess ? (n ? " (xanh)" : " (đỏ)") : "");
  const turn = side(current.turn);
  const title =
    (data.animating ? "Dự tính sau khi đi xong" : "Bàn cờ") +
    " · " +
    moves.length +
    " nước\n" +
    current.summary +
    "\n" +
    (current.end || "Đến lượt " + turn + ".");
  const describe = (o: Option) => {
    const gain = isChess
      ? o.gain
        ? "đổi màu " + o.gain + unit + " (" + o.detail + ")"
        : "chưa đổi màu quân nào"
      : "ghi " +
        o.gain +
        unit +
        (o.captured !== o.gain
          ? " (ăn " + o.captured + " điểm, còn lại do thu quân cuối ván)"
          : "");
    const result =
      isChess && Math.abs(o.value) === 1000
        ? o.value > 0
          ? " Có đường thắng trong tối đa 4 lượt."
          : " Đối thủ có thể buộc thắng trong tối đa 4 lượt."
        : "";
    return (
      o.name +
      " · " +
      gain +
      "." +
      (o.reply ? " Đối thủ có thể đáp " + o.reply + "." : " Ván kết thúc.") +
      result
    );
  };
  const strongest = (options: Option[]) =>
    options.reduce((best, o) =>
      o.value > best.value || (!isChess && o.value === best.value && o.gain > best.gain) ? o : best,
    );
  const best = current.options.length ? strongest(current.options) : null;
  const compare = (o: Option) =>
    isChess
      ? Math.abs(o.value) === 1000
        ? ""
        : "Nếu hai bên đi tối ưu trong 4 lượt, " +
          turn +
          (o.value === 0
            ? " giữ thế cân bằng."
            : (o.value > 0 ? " hơn " : " kém ") + Math.abs(o.value) + " quân.")
      : (o.reply ? "Sau nước đáp bất lợi nhất, " : "Khi kết thúc, ") +
        turn +
        " " +
        (o.value === 0
          ? "hòa điểm"
          : (o.value > 0 ? "dẫn " : "kém ") + Math.abs(o.value) + " điểm") +
        ".";
  const immediate = (o: Option) => o.captured ?? o.gain;
  const high = [...current.options].sort(
    (a, b) => immediate(b) - immediate(a) || b.value - a.value,
  )[0];
  const preferred = best ? describe(best) + " " + compare(best) : current.end;
  const askedLast =
    /vua|nuoc truoc|luot truoc|danh gia|sai o dau|da di|cham nuoc|moi di|di roi|nuoc cua minh|minh di tot/.test(
      q,
    );
  let review = "";
  if (askedLast || moves.length) {
    const machine = mode === "computer" && /cua may|may vua|may di|doi thu|cua teu/.test(q);
    const distance = mode === "computer" && current.turn === (machine ? 1 : 0) ? 2 : 1;
    if (distance > moves.length) review = "Chưa có nước đi của bên này để chấm.";
    else {
      const before = previous(distance);
      const pair = moves[moves.length - distance]!;
      const played = before.options.find((o) => o.pair[0] === pair[0] && o.pair[1] === pair[1])!;
      const top = strongest(before.options);
      const gap = top.value - played.value;
      review =
        side(before.turn) +
        " đã đi " +
        played.name +
        ", " +
        (isChess && !played.gain
          ? "chưa đổi màu quân nào"
          : (isChess ? "đổi màu " : "ghi ") +
            played.gain +
            unit +
            (played.detail ? " (" + played.detail + ")" : "")) +
        ". ";
      review +=
        gap === 0
          ? "Đây là một trong những nước tốt nhất khi xét " + (isChess ? "4" : "2") + " lượt."
          : "Có phương án tốt hơn. " +
            describe(top) +
            (isChess
              ? ""
              : " Phương án đó cải thiện chênh lệch ít nhất " +
                gap +
                " điểm khi hai bên đáp tối ưu.");
      if (played.reply) review += "\nĐáp trả có thể gặp sau nước đã đi là " + played.reply + ".";
      if (distance === 2) {
        const [x, y] = moves[moves.length - 1]!;
        review +=
          "\nThực tế " +
          side(current.turn === 0 ? 1 : 0) +
          " đã đáp " +
          (isChess
            ? chessName({ from: x, to: y })
            : stoneName({ cell: x, dir: y as quan.Dir }, vertical)) +
          ".";
      }
    }
  }
  const facts = [
    title,
    current.layout,
    "Gợi ý theo luật và tìm kiếm",
    preferred,
    "Nhận xét nước trước",
    review,
    "Các nước hợp lệ, điểm và phản đòn",
    ...current.options.map((o) => describe(o) + " Giá trị " + o.value),
    isChess
      ? "Giá trị là chênh lệch quân sau tối đa 4 lượt, ±1000 là thắng/thua."
      : "Giá trị là chênh lệch điểm thấp nhất sau nước đáp của đối thủ.",
    selected === null ? "" : "Đang chọn " + (isChess ? square(selected) : "ô " + (selected % 6)),
  ].join("\n");
  let answer = preferred;
  const position = q.match(/\b([a-e])([1-5])\b/g);
  const cell = q.match(/\bo (?:so )?([1-5])\b/);
  const point = (v: string) => v.charCodeAt(0) - 97 + 5 * (Number(v[1]) - 1);
  const from =
    isChess && position?.[0]
      ? point(position[0])
      : !isChess && cell
        ? Number(cell[1]) + 6 * current.turn
        : /quan nay|o nay|dang chon/.test(q)
          ? selected
          : null;
  if (askedLast) answer = review;
  else if (isChess && /ganh duoc|nuoc ganh|chet duoc|nuoc chet|an duoc quan/.test(q)) {
    const tactic = /chet/.test(q) ? "chẹt" : /ganh/.test(q) && !q.includes("co ganh") ? "gánh" : "";
    const captures = current.options.filter((o) => o.gain > 0 && o.detail?.includes(tactic));
    answer = captures.length
      ? captures.map(describe).join("\n")
      : "Lượt này chưa có nước " + (tactic || "đổi màu") + " quân ngay. " + preferred;
  } else if (/liet ke|vi tri cac quan|hien thi ban/.test(q)) answer = current.layout;
  else if (/nuoc hop le|cac nuoc di|duong di/.test(q) && best)
    answer =
      "Các nước hợp lệ gồm " + current.options.map((o) => o.name).join(" · ") + ".\n\n" + preferred;
  else if (!best) answer = "Có thể xem lại nước vừa đi hoặc bắt đầu ván mới.";
  else if (from !== null) {
    const to = position?.[1] ? point(position[1]) : null;
    const directions = /trai|len/.test(q) ? -1 : /phai|xuong/.test(q) ? 1 : 0;
    const choices = current.options.filter(
      (o) =>
        o.pair[0] === from &&
        (isChess
          ? to === null || o.pair[1] === to
          : !directions || o.pair[1] === (current.turn === 0 ? directions : -directions)),
    );
    answer = choices.length
      ? choices.map(describe).join("\n")
      : "Không có nước đi hợp lệ như vậy ở lượt này.";
    answer += "\n\nChú đề xuất " + preferred;
  } else if (/nhieu nhat|an nhieu|diem cao|toi da/.test(q) && high) {
    answer =
      "Ăn ngay nhiều nhất · " +
      describe(high) +
      "\n\n" +
      (best === high
        ? "Đây cũng là lựa chọn của chú. " + compare(best)
        : "Để hạn chế phản đòn, chú chọn " + preferred);
  } else if (
    /bao nhieu quan|bao nhieu diem|ai dang|the co|tinh hinh|doc ban|luot ai|luot cua ai/.test(q)
  ) {
    answer = "Có " + current.options.length + " nước hợp lệ. " + preferred;
  } else if (/an it nhat|an it|an lai|phan don|an toan|phong thu/.test(q)) {
    const safe = [...current.options].sort(
      (a, b) => a.maxReply - b.maxReply || b.value - a.value,
    )[0]!;
    answer =
      "Để hạn chế số " +
      (isChess ? "quân" : "điểm") +
      " đối thủ lấy ngay, thử " +
      describe(safe) +
      (best === safe ? " " + compare(best) : "\n\nTính cả hai bên, chú chọn " + preferred);
  }
  return {
    answer: title + "\n\n" + answer,
    facts: facts + "\nPhân tích theo câu đang hỏi\n" + answer,
  };
}

export function boardAnalysis(id: unknown, raw: unknown, message: string) {
  if (raw === undefined) return undefined;
  if (id !== "co-ganh" && id !== "o-an-quan") throw new Error("Not a board game");
  const data = boardRequest.parse(raw);
  return analyze(id, data, message);
}
