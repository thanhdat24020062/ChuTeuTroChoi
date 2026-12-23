import { FOLK_GAMES } from "./folk-games";

export type MapStop = {
  id: string;
  region: string;
  place: string;
  landmark: string;
  gameId: string;
  lat: number;
  lon: number;
  approved: boolean;
  title: string;
  story: string;
  credit: string;
  source: string;
  locationSource: string;
  locationCredit: string;
};

// Each record documents a place where a game was played, not its origin.
export const stops: MapStop[] = [
  {
    id: "ha-noi",
    region: "Miền Bắc",
    place: "Hà Nội",
    landmark: "Bảo tàng Dân tộc học Việt Nam",
    gameId: "di-ca-kheo",
    lat: 21.0404,
    lon: 105.7987,
    approved: true,
    title: "Cao thêm một đôi chân",
    story:
      "Trung thu ở bảo tàng, các bạn nhỏ được nghệ nhân chỉ cách làm đèn ông sao và mặt nạ giấy bồi. Ngoài sân còn có trò đi cà kheo. Nếu bỗng cao thêm một khúc tre, em sẽ nhấc chân nào trước để giữ thăng bằng?",
    credit: "Báo Tin tức · TTXVN",
    source:
      "https://baotintuc.vn/trai-nghiem-tet-trung-thu-truyen-thong-tai-bao-tang-dan-toc-hoc-viet-nam-post544591.html",
    locationCredit: "Visit Hanoi",
    locationSource:
      "https://visithanoi.hanoi.gov.vn/hanoi-heritage/vietnam-museum-of-ethnology-explore-vietnams-54-ethnic-cultures",
  },
  {
    id: "hoi-an",
    region: "Miền Trung",
    place: "Hội An",
    landmark: "Bảo tàng Văn hóa dân gian",
    gameId: "o-an-quan",
    lat: 15.8762,
    lon: 108.3299,
    approved: true,
    title: "Những ô nhỏ trong phố cổ",
    story:
      "Ở Hội An, khách đến bảo tàng có thể thử mặc áo bà ba, tập viết chữ bằng bút lông và ngồi xuống chơi ô ăn quan. Em thử hình dung tiếng từng viên sỏi chạm đất. Rải đến viên cuối cùng, em sẽ nhìn vào ô nào?",
    credit: "Di sản văn hóa thế giới Hội An",
    source:
      "https://www.hoianworldheritage.org.vn/vi/news/Du-lich-Hoi-An/tham-quan-cac-bao-tang-chuyen-de-o-hoi-an-mot-cach-cham-vao-di-san-2993.hwh",
    locationCredit: "Wikimedia Commons · vị trí ảnh tại bảo tàng",
    locationSource:
      "https://commons.wikimedia.org/wiki/File:View_from_Museum_of_Folk_Culture_(15242428038).jpg",
  },
  {
    id: "go-thap",
    region: "Miền Nam",
    place: "Gò Tháp",
    landmark: "Khu di tích Gò Tháp, Đồng Tháp",
    gameId: "keo-co",
    lat: 10.60481,
    lon: 105.82808,
    approved: true,
    title: "Cùng kéo theo một nhịp",
    story:
      "Trong ngày hội Vía Bà Chúa Xứ Gò Tháp, người đi hội có thể ghé chợ quê, xem hát tuồng cổ, rồi cùng nhau kéo co. Nếu đứng đầu hàng, em sẽ hô thế nào để cả đội cùng kéo một lúc?",
    credit: "Báo Đồng Tháp · 2026",
    source:
      "https://baodongthap.vn/gan-ket-cong-dong-quang-ba-hinh-anh-que-huong-dong-thap-a240337.html",
    locationCredit: "GeoNames 9289657 qua Mapcarta · CC BY 4.0",
    locationSource: "https://mapcarta.com/30924992",
  },
  {
    id: "lao-cai",
    region: "Miền Bắc",
    place: "Lào Cai",
    landmark: "Hội đền Thượng",
    gameId: "bit-mat-bat-de",
    lat: 22.48556,
    lon: 103.97066,
    approved: true,
    title: "Đôi tai tinh như mèo",
    story:
      "Ở hội đền Thượng, có người thử leo cột mỡ, có người đi cầu thăng bằng. Còn Tễu thích bịt mắt bắt dê! Khi chẳng nhìn thấy gì, bạn có nhận ra tiếng bước chân của bạn thân không?",
    credit: "Báo Lào Cai",
    source:
      "https://baolaocai.vn/soi-dong-cac-tro-choi-dan-gian-tai-le-hoi-den-thuong-post397271.html",
    locationCredit: "GeoNames 1576303 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1576303/",
  },
  {
    id: "chiem-hoa",
    region: "Miền Bắc",
    place: "Chiêm Hóa",
    landmark: "Hội Lồng Tông, Tuyên Quang",
    gameId: "nem-con",
    lat: 22.14413,
    lon: 105.27277,
    approved: true,
    title: "Quả còn bay đầu xuân",
    story:
      "Đến hội Lồng Tông ở Chiêm Hóa, mình vừa được xem thi khâu quả còn, vừa được xem ném còn. Nếu được tự khâu một quả, bạn sẽ chọn vải màu gì để nhìn thật rõ giữa trời xanh?",
    credit: "Cổng thông tin Tuyên Quang",
    source:
      "https://www.tuyenquang.gov.vn/vi/post/ron-rang-le-hoi-long-tong-xa-chiem-hoa-nam-2026?id=212735&type=NEWS",
    locationCredit: "GeoNames 1585550 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1585550/",
  },
  {
    id: "moc-chau",
    region: "Miền Bắc",
    place: "Mộc Châu",
    landmark: "Pa Khen, Sơn La",
    gameId: "danh-quay",
    lat: 20.85199,
    lon: 104.62177,
    approved: true,
    title: "Vòng quay ngày Tết",
    story:
      "Ở Mộc Châu, người Mông gọi trò đánh quay là tu lu. Ngày Tết, hai đội có thể thi xem ai đánh trúng con quay bên kia mà con quay của mình vẫn quay tít. Khéo thật đấy!",
    credit: "Báo Sơn La",
    source:
      "https://baosonla.vn/tet-cua-dong-bao-tay-bac/tu-lu-tro-choi-dan-gian-dip-tet-cua-dan-toc-mong-13572.html",
    locationCredit: "GeoNames 1574561 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1574561/",
  },
  {
    id: "ninh-binh",
    region: "Miền Bắc",
    place: "Ninh Bình",
    landmark: "Trường THPT Trần Hưng Đạo",
    gameId: "rong-ran-len-may",
    lat: 20.2474,
    lon: 105.97188,
    approved: true,
    title: "Đuôi rồng chạy đâu rồi?",
    story:
      "Sáng thứ năm ở trường Trần Hưng Đạo từng có giờ chơi rồng rắn lên mây. Cả hàng nối đuôi uốn lượn như một chú rồng dài. Bạn thích làm đầu rồng hay làm chiếc đuôi thoăn thoắt?",
    credit: "Báo Ninh Bình",
    source:
      "https://baoninhbinh.org.vn/truong-thpt-tran-hung-dao-day-manh-phong-trao-xay-dung-truong-hoc-than-thien-ho-20090807094300000.html",
    locationCredit: "GeoNames 1905210 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1905210/",
  },
  {
    id: "can-loc",
    region: "Miền Trung",
    place: "Can Lộc",
    landmark: "Trường Tiểu học Ngô Đức Kế, Hà Tĩnh",
    gameId: "meo-duoi-chuot",
    lat: 18.48333,
    lon: 105.76667,
    approved: true,
    title: "Cổng nào cho chuột?",
    story:
      "Ở Can Lộc, sân trường Ngô Đức Kế có cả trò mèo đuổi chuột. Nào, mình nắm tay nhau làm cổng nhé! Chuột vừa luồn qua bên này, mèo có kịp chạy theo không nhỉ?",
    credit: "Báo Hà Tĩnh",
    source:
      "https://baohatinh.vn/hoc-sinh-can-loc-hao-hung-voi-cac-tro-choi-dan-gian-trong-truong-hoc-post246389.html",
    locationCredit: "GeoNames 1586217 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1586217/",
  },
  {
    id: "hue",
    region: "Miền Trung",
    place: "Huế",
    landmark: "Phu Văn Lâu và quảng trường Ngọ Môn",
    gameId: "tha-dieu",
    lat: 16.4619,
    lon: 107.59546,
    approved: true,
    title: "Rồng bay trên kinh thành",
    story:
      "Ở lễ hội diều Huế, có cả chú diều rồng dài tới năm mươi mét! Buổi chiều, các câu lạc bộ từ ba miền cùng thả diều. Nếu được vẽ một cánh diều, bạn sẽ vẽ chim én hay cá vàng?",
    credit: "Báo Quân đội nhân dân",
    source: "https://www.qdnd.vn/van-hoa/doi-song/le-hoi-dieu-hue-2022-691756",
    locationCredit: "GeoNames 1580240 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1580240/",
  },
  {
    id: "tuy-loan",
    region: "Miền Trung",
    place: "Túy Loan",
    landmark: "Đình làng Túy Loan, Đà Nẵng",
    gameId: "co-ganh",
    lat: 15.98333,
    lon: 108.11667,
    approved: true,
    title: "Bàn cờ bên sân đình",
    story:
      "Hội đình làng Túy Loan có cả thi nướng bánh tráng và thi cờ gánh. Tưởng tượng hương bánh thơm bay đến bàn cờ nhé! Bạn có tìm được chỗ đứng giữa hai quân đối phương để gánh không?",
    credit: "Báo Đà Nẵng",
    source:
      "https://baodanang.vn/le-hoi-dinh-lang-tuy-loan-dien-ra-trong-hai-ngay-18-va-19-2-3236640.html",
    locationCredit: "GeoNames 1564785 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1564785/",
  },
  {
    id: "tu-an",
    region: "Miền Trung",
    place: "Tự An",
    landmark: "Ngày hội văn hóa ở Buôn Ma Thuột",
    gameId: "nhay-bao-bo",
    lat: 12.66747,
    lon: 108.03775,
    approved: true,
    title: "Bật lên nào!",
    story:
      "Ở ngày hội văn hóa Tự An, các đội thi nhảy bao bố tiếp sức. Hai chân cùng ở trong bao thì chạy sao được nhỉ? Một, hai, bật! Tới lượt bạn nối tiếp rồi đấy!",
    credit: "Báo Đắk Lắk",
    source:
      "https://www.baodaklak.vn/channel/3487/201108/ngay-hoi-van-hoa-tai-phuong-tu-an-tp-buon-ma-thuot-2091939/",
    locationCredit: "GeoNames 1586896 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1586896/",
  },
  {
    id: "nha-trang",
    region: "Miền Trung",
    place: "Nha Trang",
    landmark: "Làng nghề Trường Sơn",
    gameId: "cuop-co",
    lat: 12.24507,
    lon: 109.19432,
    approved: true,
    title: "Lắng nghe số của mình",
    story:
      "Đến làng nghề Trường Sơn ở Nha Trang, các bạn nhỏ được xem dệt chiếu, làm gốm và chơi cướp cờ. Mình cùng đứng sau vạch nào! Nghe gọi đúng số của mình thì mới chạy nhé!",
    credit: "Báo Khánh Hòa",
    source:
      "https://baokhanhhoa.vn/phong-su-anh/202302/lang-nghe-truong-son-dia-diem-ly-tuong-cho-hoat-dong-trai-nghiem-8276818/",
    locationCredit: "GeoNames 1572151 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1572151/",
  },
  {
    id: "tp-hcm",
    region: "Miền Nam",
    place: "TP.HCM",
    landmark: "Trường THPT Nguyễn Thị Diệu",
    gameId: "nhay-lo-co",
    lat: 10.82302,
    lon: 106.62965,
    approved: true,
    title: "Giờ ra chơi hạnh phúc",
    story:
      "Trường Nguyễn Thị Diệu có giờ ra chơi hạnh phúc với âm nhạc, banh chuyền và cả nhảy lò cò. Tễu thử đứng một chân, dang hai tay như cánh chim. Bạn giữ thăng bằng bằng cách nào?",
    credit: "Báo Tuổi Trẻ",
    source:
      "https://tuoitre.vn/truong-o-tphcm-keo-hoc-sinh-roi-dien-thoai-bang-o-an-quan-nhay-lo-co-10026111311401139.htm",
    locationCredit: "GeoNames 1566083 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1566083/",
  },
  {
    id: "thot-not",
    region: "Miền Nam",
    place: "Thốt Nốt",
    landmark: "Nhà Thiếu nhi Thốt Nốt, Cần Thơ",
    gameId: "choi-chuyen",
    lat: 10.27213,
    lon: 105.5338,
    approved: true,
    title: "Tung bóng, nhặt que",
    story:
      "Gần Tết, hơn ba trăm năm mươi bạn nhỏ đã đến ngày hội trò chơi ở Thốt Nốt. Giữa bao tiếng reo vui còn có trò chuyền chuyền. Trong lúc bóng bay lên, bạn nhặt được mấy que?",
    credit: "Báo Cần Thơ",
    source: "https://baocantho.com.vn/dua-tro-choi-dan-gian-den-voi-hoc-sinh-a42791.html",
    locationCredit: "GeoNames 1565136 · CC BY 4.0",
    locationSource: "https://www.geonames.org/1565136/",
  },
  {
    id: "ca-mau",
    region: "Miền Nam",
    place: "Cà Mau",
    landmark: "Làng rừng ở Vồ Dơi, Trần Hợi",
    gameId: "nhay-day",
    lat: 9.17672,
    lon: 104.93566,
    approved: true,
    title: "Nhịp dây giữa làng rừng",
    story:
      "Đi cắm trại ở Vồ Dơi, các bạn nhỏ chơi trốn tìm, đá cầu và nhảy dây. Bạn nghe thấy gì khi sợi dây chạm đất? Thử đếm theo nhịp cùng Tễu nào! Một, hai, ba!",
    credit: "Báo Cà Mau",
    source: "https://baocamau.vn/suc-song-tro-choi-dan-gian-a29026.html",
    locationCredit: "GeoNames 9643215 · CC BY 4.0",
    locationSource: "https://www.geonames.org/9643215/",
  },
];
export const geoSources = [
  [
    "Natural Earth 1:10m · dữ liệu v5.1.2",
    "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/",
  ],
  ["Quyền sử dụng · phạm vi công cộng", "https://www.naturalearthdata.com/about/terms-of-use/"],
  ["Hoàng Sa · Cổng thông tin Đà Nẵng", "https://danang.gov.vn/vi/web/dng/w/ubnd-huyen-hoang-sa-i"],
  [
    "Tọa độ Trường Sa · Du lịch số Khánh Hòa",
    "https://dulichso.khanhhoa.gov.vn/article/bia-chu-quyen-quan-dao-truong-sa-tai-dao-song-tu-tay-va-dao-nam-yet-980",
  ],
  ["Giấy phép GeoNames · CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
] as const;
export function publishedStops(entries: MapStop[]) {
  return entries.flatMap((entry) => {
    const game = FOLK_GAMES.find((g) => g.id === entry.gameId);
    if (
      !game ||
      !entry.approved ||
      !entry.source.startsWith("https://") ||
      !entry.locationSource.startsWith("https://") ||
      !entry.story.trim() ||
      !(entry.lat >= 8 && entry.lat <= 24 && entry.lon >= 102 && entry.lon <= 110)
    )
      return [];
    return [{ ...entry, game }];
  });
}
export const regions = ["Miền Bắc", "Miền Trung", "Miền Nam"] as const;
export const places = publishedStops(stops).sort((a, b) => b.lat - a.lat);
export type Place = (typeof places)[number];
export const mapKey = "teu-map-v1";
export const scales = [1, 1.4, 2, 2.8] as const;
export const project = ({ lon, lat }: Pick<MapStop, "lon" | "lat">) => ({
  x: 12 + (lon - 100) * 30,
  y: (24.5 - lat) * 31,
});
// Label centres in the square frame. The coordinate dot always stays on the geography.
export const labels: Record<string, [number, number]> = {
  "lao-cai": [14, 7],
  "chiem-hoa": [55, 7],
  "moc-chau": [14, 18],
  "ha-noi": [58, 18],
  "ninh-binh": [59, 28.2],
  "can-loc": [15, 29],
  hue: [18, 40],
  "tuy-loan": [18, 51],
  "hoi-an": [54, 38.5],
  "tu-an": [16, 62],
  "nha-trang": [68, 59.7],
  "tp-hcm": [56, 71],
  "go-thap": [14, 73],
  "thot-not": [14, 84],
  "ca-mau": [43, 89],
};
type Point = { x: number; y: number };
type Label = Point & { pinX: number; pinY: number };
// Find clear space near each visible dot during a drag. Use percentages so the
// same clearance works on a phone, with or without the smaller status line.
export function spreadLabels(pins: Label[], seaNames: Point[]) {
  const slots: Label[] = [];
  for (const pin of pins) {
    const preferred = pin.pinX < 35 ? -1 : 1;
    let best = Infinity;
    for (let x = 14; x <= 86; x += 3) {
      for (let y = 6; y <= 94; y += 2) {
        const dx = x - pin.x,
          dy = y - pin.y;
        let cost = dx * dx + 2 * dy * dy + (dx * preferred < 0 ? 80 : 0);
        if (cost >= best) continue;
        if (slots.some((s) => Math.abs(s.pinX - x) < 26 && Math.abs(s.pinY - y) < 11)) continue;
        if (pins.some((p) => Math.abs(p.x - x) < 14 && Math.abs(p.y - y) < 6.5)) cost += 5000;
        if (seaNames.some((p) => Math.abs(p.x - x) < 31 && Math.abs(p.y - y) < 9)) cost += 1800;
        if (cost < best) {
          best = cost;
          pin.pinX = x;
          pin.pinY = y;
        }
      }
    }
    slots.push(pin);
  }
}
export function bounded(n: number, zoom: number) {
  const edge = 280 / zoom;
  return Math.min(560 - edge, Math.max(edge, n));
}
export const initialMap = {
  selected: places.find((p) => p.id === "ha-noi")?.id ?? places[0]?.id ?? "",
  level: 0,
  x: 280,
  y: 280,
  list: false,
  visited: [] as string[],
};
export function readMap(raw: string | null): typeof initialMap {
  try {
    const data = JSON.parse(raw ?? "null");
    const valid = (id: unknown) => places.some((p) => p.id === id);
    if (!data || !places.length) return initialMap;
    const level = Number.isInteger(data.level) && scales[data.level] ? Number(data.level) : 0;
    const zoom = scales[level] ?? 1;
    return {
      selected: valid(data.selected) ? String(data.selected) : initialMap.selected,
      level,
      x: bounded(Number.isFinite(data.x) ? data.x : 280, zoom),
      y: bounded(Number.isFinite(data.y) ? data.y : 280, zoom),
      list: data.list === true,
      visited: places
        .filter((p) => Array.isArray(data.visited) && data.visited.includes(p.id))
        .map((p) => p.id),
    };
  } catch {
    return initialMap;
  }
}
