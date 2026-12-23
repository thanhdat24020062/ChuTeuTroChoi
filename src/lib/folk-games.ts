/** Catalogue of Vietnamese folk games and the rule that suggests which one to play. No React here. */

export const yardInstructions = {
  "ban-bi": [
    "Chạm trên sân để ngắm, rồi chỉnh lực bắn.",
    "Bắn trúng viên bi màu để ghi điểm. Viên càng nhỏ càng được nhiều điểm.",
  ],
  "nhay-lo-co": [
    "Chạm các ô từ một đến chín, bỏ qua ô có túi vải.",
    "Mỗi ô đúng được một điểm. Chạm sai thì lượt chơi kết thúc.",
  ],
  "rong-ran-len-may": [
    "Nhìn thầy thuốc giơ tay về bên nào, rồi đưa đuôi rồng sang bên kia để né.",
    "Mỗi lần né thành công được một điểm. Mỗi lượt có năm lần thử.",
  ],
  "danh-quay": [
    "Bấm kéo dây khi kim vào vùng vàng. Rồi bấm thả quay khi kim về giữa.",
    "Kéo và thả càng chuẩn, con quay càng lâu và điểm càng cao.",
  ],
  "nem-con": [
    "Chọn góc ném và chỉnh lực để quả còn bay qua vòng.",
    "Qua vòng được ba điểm. Chạm vành được một điểm. Nhớ xem hướng gió nhé!",
  ],
} as const;
export type YardId = keyof typeof yardInstructions;
export function isYardGame(id: string): id is YardId {
  return Object.hasOwn(yardInstructions, id);
}
export const yardEnd = "Mỗi bên chơi ba lượt. Ai nhiều điểm hơn sẽ thắng.";
export type BoardMode = "two" | "computer";
export type GameMode = BoardMode | "solo";

export function boardSearch({ mode }: Record<string, unknown>): { mode?: BoardMode } {
  return mode === "two" || mode === "computer" ? { mode } : {};
}

export function riddleSearch(search: Record<string, unknown>): { mode?: GameMode } {
  return search["mode"] === "solo" ? { mode: "solo" } : boardSearch(search);
}

export type PlaceId = "trong-nha" | "san" | "bai-rong";

export const ACTIVITY_OPTIONS = [
  { id: "nhe", label: "Nhẹ nhàng" },
  { id: "vua", label: "Vừa phải" },
  { id: "manh", label: "Sôi nổi" },
] as const;
export const GEAR_OPTIONS = [
  { id: "khong", label: "Không cần dụng cụ" },
  { id: "don-gian", label: "Đồ sẵn có" },
  { id: "do-choi", label: "Đồ chơi riêng" },
  { id: "man-hinh", label: "Điện thoại, máy tính" },
] as const;

export type FolkGame = {
  activity: (typeof ACTIVITY_OPTIONS)[number]["id"];
  gear: (typeof GEAR_OPTIONS)[number]["id"];
  supplies?: string;
  id: string;
  name: string;
  minPlayers: number;
  maxPlayers: number;
  places: PlaceId[];
  minAge: number;
  maxAge: number;
  /** A relaxed suggested session, not a rule or a countdown. */
  minMinutes: number;
  maxMinutes: number;
  blurb: string;
  /** Set when the game can be played right in this app. */
  playPath?: `/${YardId}` | "/o-an-quan" | "/co-ganh" | "/cau-do" | "/oan-tu-ti" | "/tap-tam-vong";
};

export type Range = { min: number; max: number };

export const PLAYER_OPTIONS = [
  { id: "1", label: "Một mình", min: 1, max: 1 },
  { id: "2", label: "2 người", min: 2, max: 2 },
  { id: "3-5", label: "3–5 người", min: 3, max: 5 },
  { id: "6-10", label: "6–10 người", min: 6, max: 10 },
  { id: "11+", label: "Cả lớp (trên 10)", min: 11, max: 99 },
] as const;

export const PLACE_OPTIONS = [
  { id: "trong-nha", label: "Trong nhà, lớp học" },
  { id: "san", label: "Sân trường, sân nhà" },
  { id: "bai-rong", label: "Bãi rộng ngoài trời" },
] as const satisfies readonly { id: PlaceId; label: string }[];

export const AGE_OPTIONS = [
  { id: "4-5", label: "4–5 tuổi", min: 4, max: 5 },
  { id: "6-8", label: "6–8 tuổi", min: 6, max: 8 },
  { id: "9-11", label: "9–11 tuổi", min: 9, max: 11 },
  { id: "12-15", label: "12–15 tuổi", min: 12, max: 15 },
  { id: "16-17", label: "16–17 tuổi", min: 16, max: 17 },
  { id: "18+", label: "18 tuổi trở lên", min: 18, max: Infinity },
] as const;

export const FOLK_GAMES: FolkGame[] = [
  {
    id: "o-an-quan",
    activity: "nhe",
    gear: "man-hinh",
    name: "Ô ăn quan",
    minPlayers: 1,
    maxPlayers: 2,
    places: ["trong-nha", "san"],
    minAge: 6,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Rải quân quanh bàn, tính toán để ăn được nhiều dân và quan nhất.",
    playPath: "/o-an-quan",
  },
  {
    id: "co-ganh",
    activity: "nhe",
    gear: "man-hinh",
    name: "Cờ gánh",
    minPlayers: 1,
    maxPlayers: 2,
    places: ["trong-nha", "san"],
    minAge: 8,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Đi quân vào giữa để “gánh”, kẹp hai đầu để “chẹt”, đổi quân bạn thành quân mình.",
    playPath: "/co-ganh",
  },
  {
    id: "cau-do",
    activity: "nhe",
    gear: "man-hinh",
    name: "Câu đố dân gian",
    minPlayers: 1,
    maxPlayers: 2,
    places: ["trong-nha", "san"],
    minAge: 6,
    maxAge: Infinity,
    minMinutes: 5,
    maxMinutes: 15,
    blurb: "Đố nhau những câu đố ông bà để lại về con vật, cây trái, đồ vật.",
    playPath: "/cau-do",
  },
  {
    id: "oan-tu-ti",
    activity: "nhe",
    gear: "man-hinh",
    name: "Oẳn tù tì",
    playPath: "/oan-tu-ti",
    minPlayers: 1,
    maxPlayers: 2,
    places: ["trong-nha", "san", "bai-rong"],
    minAge: 4,
    maxAge: Infinity,
    minMinutes: 1,
    maxMinutes: 5,
    blurb: "Cùng ra búa, kéo hoặc bao: búa thắng kéo, kéo thắng bao, bao thắng búa.",
  },
  {
    id: "choi-chuyen",
    activity: "nhe",
    gear: "do-choi",
    supplies: "Que chuyền, bóng nhỏ",
    name: "Chơi chuyền",
    minPlayers: 1,
    maxPlayers: 5,
    places: ["trong-nha", "san"],
    minAge: 6,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Tung quả bóng nhỏ lên, nhặt que theo bài hát rồi bắt lại bóng trước khi rơi.",
  },
  {
    id: "tap-tam-vong",
    activity: "nhe",
    gear: "man-hinh",
    name: "Tập tầm vông",
    playPath: "/tap-tam-vong",
    minPlayers: 1,
    maxPlayers: 2,
    places: ["trong-nha", "san"],
    minAge: 4,
    maxAge: 8,
    minMinutes: 5,
    maxMinutes: 10,
    blurb: "Giấu một vật nhỏ trong tay, hát xong bạn đoán xem tay nào có, tay nào không.",
  },
  {
    id: "keo-cua-lua-xe",
    activity: "nhe",
    gear: "khong",
    name: "Kéo cưa lừa xẻ",
    minPlayers: 2,
    maxPlayers: 2,
    places: ["trong-nha", "san"],
    minAge: 4,
    maxAge: 8,
    minMinutes: 3,
    maxMinutes: 5,
    blurb: "Hai bạn ngồi đối diện, nắm tay nhau đẩy qua kéo lại theo nhịp bài đồng dao.",
  },
  {
    id: "lon-cau-vong",
    activity: "vua",
    gear: "khong",
    name: "Lộn cầu vồng",
    minPlayers: 2,
    maxPlayers: 2,
    places: ["trong-nha", "san"],
    minAge: 4,
    maxAge: 8,
    minMinutes: 3,
    maxMinutes: 5,
    blurb: "Hai bạn nắm tay vung theo bài hát, hết câu thì cùng xoay người lộn một vòng.",
  },
  {
    id: "chi-chi-chanh-chanh",
    activity: "nhe",
    gear: "khong",
    name: "Chi chi chành chành",
    minPlayers: 3,
    maxPlayers: 8,
    places: ["trong-nha", "san"],
    minAge: 4,
    maxAge: 8,
    minMinutes: 5,
    maxMinutes: 10,
    blurb:
      "Các bạn đặt ngón tay vào lòng bàn tay người cái, hết bài phải rút thật nhanh kẻo bị nắm.",
  },
  {
    id: "nu-na-nu-nong",
    activity: "nhe",
    gear: "khong",
    name: "Nu na nu nống",
    minPlayers: 3,
    maxPlayers: 10,
    places: ["trong-nha", "san"],
    minAge: 4,
    maxAge: 8,
    minMinutes: 5,
    maxMinutes: 10,
    blurb:
      "Ngồi duỗi chân thành hàng, vừa hát vừa đập nhẹ từng chân, chân nào trúng chữ cuối thì co lại.",
  },
  {
    id: "chim-bay-co-bay",
    activity: "vua",
    gear: "khong",
    name: "Chim bay cò bay",
    minPlayers: 5,
    maxPlayers: 99,
    places: ["trong-nha", "san"],
    minAge: 4,
    maxAge: 11,
    minMinutes: 5,
    maxMinutes: 10,
    blurb:
      "Quản trò hô tên một vật: vật bay được thì giơ tay nhảy lên, không bay được thì đứng yên.",
  },
  {
    id: "tron-tim",
    activity: "vua",
    gear: "khong",
    name: "Trốn tìm",
    minPlayers: 3,
    maxPlayers: 15,
    places: ["trong-nha", "san", "bai-rong"],
    minAge: 4,
    maxAge: 11,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Một bạn nhắm mắt đếm, các bạn khác đi trốn; đếm xong thì mở mắt đi tìm.",
  },
  {
    id: "nhay-lo-co",
    playPath: "/nhay-lo-co",
    activity: "vua",
    gear: "don-gian",
    supplies: "Phấn, túi vải",
    name: "Nhảy lò cò",
    minPlayers: 2,
    maxPlayers: 6,
    places: ["san"],
    minAge: 6,
    maxAge: 11,
    minMinutes: 10,
    maxMinutes: 20,
    blurb:
      "Vẽ các ô trên sân, thảy miếng ngói vào ô rồi nhảy một chân qua từng ô, không giẫm vạch.",
  },
  {
    id: "ban-bi",
    playPath: "/ban-bi",
    activity: "nhe",
    gear: "do-choi",
    supplies: "Bi ve",
    name: "Bắn bi",
    minPlayers: 2,
    maxPlayers: 6,
    places: ["san"],
    minAge: 8,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Dùng ngón tay búng viên bi của mình cho trúng bi của bạn hoặc lọt vào lỗ.",
  },
  {
    id: "danh-quay",
    playPath: "/danh-quay",
    activity: "vua",
    gear: "do-choi",
    supplies: "Con quay, dây",
    name: "Đánh quay",
    minPlayers: 1,
    maxPlayers: 6,
    places: ["san"],
    minAge: 9,
    maxAge: Infinity,
    minMinutes: 5,
    maxMinutes: 15,
    blurb: "Quấn dây quanh con quay rồi vung tay thả; quay của ai xoay lâu nhất thì thắng.",
  },
  {
    id: "nhay-day",
    activity: "manh",
    gear: "don-gian",
    supplies: "Dây nhảy",
    name: "Nhảy dây",
    minPlayers: 1,
    maxPlayers: 10,
    places: ["san", "bai-rong"],
    minAge: 6,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Nhảy qua sợi dây đang quay, một mình hoặc hai bạn quay cho cả nhóm cùng nhảy.",
  },
  {
    id: "da-cau",
    activity: "manh",
    gear: "do-choi",
    supplies: "Quả cầu",
    name: "Đá cầu",
    minPlayers: 1,
    maxPlayers: 10,
    places: ["san", "bai-rong"],
    minAge: 9,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Tâng quả cầu bằng chân, chuyền qua lại cho nhau, không để cầu rơi xuống đất.",
  },
  {
    id: "rong-ran-len-may",
    playPath: "/rong-ran-len-may",
    activity: "manh",
    gear: "khong",
    name: "Rồng rắn lên mây",
    minPlayers: 5,
    maxPlayers: 15,
    places: ["san", "bai-rong"],
    minAge: 4,
    maxAge: 11,
    minMinutes: 5,
    maxMinutes: 10,
    blurb: "Cả nhóm nối đuôi nhau làm rồng rắn, thầy thuốc tìm cách bắt bạn ở khúc đuôi.",
  },
  {
    id: "dung-dang-dung-de",
    activity: "vua",
    gear: "khong",
    name: "Dung dăng dung dẻ",
    minPlayers: 4,
    maxPlayers: 15,
    places: ["san", "bai-rong"],
    minAge: 4,
    maxAge: 8,
    minMinutes: 5,
    maxMinutes: 10,
    blurb:
      "Nắm tay nhau vừa đi vừa hát, đến câu “ngồi xệp xuống đây” thì ngồi nhanh vào vòng tròn.",
  },
  {
    id: "bit-mat-bat-de",
    activity: "vua",
    gear: "don-gian",
    supplies: "Khăn bịt mắt",
    name: "Bịt mắt bắt dê",
    minPlayers: 5,
    maxPlayers: 20,
    places: ["san", "bai-rong"],
    minAge: 6,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 15,
    blurb: "Một bạn bịt mắt đi tìm, các bạn đứng quanh vỗ tay làm “dê” cho bạn ấy bắt.",
  },
  {
    id: "ca-sau-len-bo",
    activity: "manh",
    gear: "khong",
    name: "Cá sấu lên bờ",
    minPlayers: 5,
    maxPlayers: 20,
    places: ["san"],
    minAge: 6,
    maxAge: 11,
    minMinutes: 5,
    maxMinutes: 10,
    blurb: "Vẽ vạch làm bờ; bạn làm cá sấu đuổi bắt những ai còn ở dưới “nước” chưa kịp lên bờ.",
  },
  {
    id: "tha-dia-ba-ba",
    activity: "manh",
    gear: "khong",
    name: "Thả đỉa ba ba",
    minPlayers: 6,
    maxPlayers: 20,
    places: ["san", "bai-rong"],
    minAge: 4,
    maxAge: 11,
    minMinutes: 5,
    maxMinutes: 10,
    blurb: "Vẽ hai vạch làm sông; bạn làm đỉa đứng giữa sông bắt những ai lội qua.",
  },
  {
    id: "meo-duoi-chuot",
    activity: "manh",
    gear: "khong",
    name: "Mèo đuổi chuột",
    minPlayers: 8,
    maxPlayers: 30,
    places: ["san", "bai-rong"],
    minAge: 4,
    maxAge: 11,
    minMinutes: 10,
    maxMinutes: 15,
    blurb: "Cả nhóm nắm tay thành vòng tròn và giơ cao làm hang, mèo đuổi chuột chạy luồn qua.",
  },
  {
    id: "keo-co",
    activity: "manh",
    gear: "don-gian",
    supplies: "Dây thừng, khăn",
    name: "Kéo co",
    minPlayers: 6,
    maxPlayers: 40,
    places: ["san", "bai-rong"],
    minAge: 6,
    maxAge: Infinity,
    minMinutes: 5,
    maxMinutes: 10,
    blurb: "Hai đội nắm hai đầu dây thừng, đội nào kéo được đội kia qua vạch thì thắng.",
  },
  {
    id: "cuop-co",
    activity: "manh",
    gear: "don-gian",
    supplies: "Cờ nhỏ hoặc khăn",
    name: "Cướp cờ",
    minPlayers: 8,
    maxPlayers: 30,
    places: ["san", "bai-rong"],
    minAge: 8,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Quản trò gọi số, bạn mang số đó của hai đội chạy lên giành cờ về mà không bị chạm.",
  },
  {
    id: "nhay-bao-bo",
    activity: "manh",
    gear: "don-gian",
    supplies: "Bao bố",
    name: "Nhảy bao bố",
    minPlayers: 4,
    maxPlayers: 30,
    places: ["san", "bai-rong"],
    minAge: 8,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 15,
    blurb: "Đứng trong bao, hai tay giữ miệng bao rồi nhảy thật nhanh về đích.",
  },
  {
    id: "tha-dieu",
    activity: "vua",
    gear: "do-choi",
    supplies: "Diều, dây diều",
    name: "Thả diều",
    minPlayers: 1,
    maxPlayers: 10,
    places: ["bai-rong"],
    minAge: 6,
    maxAge: Infinity,
    minMinutes: 15,
    maxMinutes: 30,
    blurb: "Chạy đón gió cho diều bay lên rồi thả dây, giữ diều bay thật cao, thật lâu.",
  },
  {
    id: "di-ca-kheo",
    activity: "vua",
    gear: "do-choi",
    supplies: "Cà kheo thấp",
    name: "Đi cà kheo",
    minPlayers: 2,
    maxPlayers: 10,
    places: ["san", "bai-rong"],
    minAge: 12,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Đứng trên hai cây tre có bậc để chân, giữ thăng bằng và thi xem ai đi về đích trước.",
  },
  {
    id: "nem-con",
    playPath: "/nem-con",
    activity: "vua",
    gear: "do-choi",
    supplies: "Quả còn, vòng đích",
    name: "Ném còn",
    minPlayers: 6,
    maxPlayers: 40,
    places: ["bai-rong"],
    minAge: 9,
    maxAge: Infinity,
    minMinutes: 10,
    maxMinutes: 20,
    blurb: "Tung quả còn bằng vải sao cho bay lọt qua vòng tròn trên đỉnh cây nêu cao.",
  },
];

// Keep the original group sizes, gear and spaces when the outdoor version is chosen.
export function asOutdoor(game: FolkGame): FolkGame {
  if (!isYardGame(game.id)) return game;
  const result = { ...game };
  delete result.playPath;
  return result;
}
export function asScreen(game: FolkGame): FolkGame {
  if (!game.playPath || !isYardGame(game.id)) return game;
  const result: FolkGame = {
    ...game,
    gear: "man-hinh",
    minPlayers: 1,
    maxPlayers: 2,
    places: ["trong-nha", "san", "bai-rong"],
    activity: "nhe",
    minMinutes: 2,
    maxMinutes: 5,
  };
  delete result.supplies;
  return result;
}
/** P01 scope. A planned entry stays a guide until its existing catalogue record has a playPath. */
export const nextGameIds = [
  "o-an-quan",
  "cau-do",
  "co-ganh",
  "ban-bi",
  "nhay-lo-co",
  "rong-ran-len-may",
  "danh-quay",
] as const;
export const nextGames = nextGameIds.map((id) => {
  const game = FOLK_GAMES.find((g) => g.id === id);
  if (!game) throw new Error("Unknown game " + id);
  return game;
});

export const onlineGames = FOLK_GAMES.filter(
  (game): game is FolkGame & { playPath: NonNullable<FolkGame["playPath"]> } => !!game.playPath,
);

/** Pick the winner across the full pool before filling the other five sectors. */
export function drawGames(
  games: FolkGame[],
  previous?: string,
  random: () => number = Math.random,
) {
  if (games.length < 2) throw new Error("The wheel requires at least two games");
  const choices = games.filter((g) => g.id !== previous);
  const winner = choices[Math.floor(random() * choices.length)]!;
  const pool = games.filter((g) => g.id !== winner.id);
  const slots: FolkGame[] = [];
  while (pool.length && slots.length < 5)
    slots.push(pool.splice(Math.floor(random() * pool.length), 1)[0]!);
  const index = Math.floor(random() * (slots.length + 1));
  slots.splice(index, 0, winner);
  return { games: slots, index };
}

export type GameChoice = {
  players?: Range;
  place?: PlaceId;
  age?: Range;
  activity?: FolkGame["activity"];
  gear?: FolkGame["gear"];
};

const overlaps = (a: Range, b: Range) => a.min <= b.max && b.min <= a.max;

function mismatches(game: FolkGame, choice: GameChoice) {
  const missed: (keyof GameChoice)[] = [];
  if (choice.players && !overlaps({ min: game.minPlayers, max: game.maxPlayers }, choice.players))
    missed.push("players");
  if (choice.place && !game.places.includes(choice.place)) missed.push("place");
  if (choice.age && !overlaps({ min: game.minAge, max: game.maxAge }, choice.age))
    missed.push("age");
  if (choice.activity && game.activity !== choice.activity) missed.push("activity");
  if (choice.gear && game.gear !== choice.gear) missed.push("gear");
  return missed;
}

export function matchCount(game: FolkGame, choice: GameChoice) {
  return Object.keys(choice).length - mismatches(game, choice).length;
}

export function suggestGames(choice: GameChoice, games: FolkGame[] = FOLK_GAMES) {
  const exact: FolkGame[] = [];
  const near: FolkGame[] = [];
  for (const entry of games) {
    const screen = asScreen(entry);
    const outdoors = asOutdoor(entry);
    const game =
      screen === entry
        ? entry
        : choice.gear === "man-hinh" || (!choice.gear && !mismatches(screen, choice).length)
          ? screen
          : outdoors;
    const missed = mismatches(game, choice);
    if (!missed.length) exact.push(game);
    else if (missed.length === 1 && (missed[0] === "players" || missed[0] === "place"))
      near.push(game);
  }
  const playableFirst = (a: FolkGame, b: FolkGame) => Number(!!b.playPath) - Number(!!a.playPath);
  return {
    exact: exact.sort(playableFirst),
    near: exact.length < 3 ? near.sort(playableFirst) : [],
  };
}

export function ageLabel(game: FolkGame) {
  return Number.isFinite(game.maxAge)
    ? `${game.minAge}–${game.maxAge} tuổi`
    : `Từ ${game.minAge} tuổi`;
}
export function activityLabel(game: FolkGame) {
  return ACTIVITY_OPTIONS.find((option) => option.id === game.activity)!.label;
}
export function gearLabel(game: FolkGame) {
  return game.supplies ?? GEAR_OPTIONS.find((option) => option.id === game.gear)!.label;
}

export function playersLabel(game: FolkGame): string {
  if (game.minPlayers === game.maxPlayers) return `${game.minPlayers} người`;
  if (game.maxPlayers === 99) return `Từ ${game.minPlayers} người`;
  return `${game.minPlayers}–${game.maxPlayers} người`;
}

export function durationLabel(game: FolkGame): string {
  if (game.minMinutes === game.maxMinutes) return `${game.minMinutes} phút`;
  return `${game.minMinutes}–${game.maxMinutes} phút`;
}

export function placesLabel(game: FolkGame): string {
  return PLACE_OPTIONS.filter((place) => game.places.includes(place.id))
    .map((place) => place.label)
    .join(" · ");
}

export function normalizeName(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
