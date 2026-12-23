# Chú Tễu AI · cập nhật sau P12

Sau P12 đã bổ sung hướng dẫn có giọng đọc, nhạc nền, sân khấu rối nước và 5 trò trên máy theo yêu cầu riêng. Khi làm tiếp các bước đánh số, xem ghi chú cuối tệp để giữ các tính năng này.

Đã làm P01 trên `main` tại `C:\Workspace\TeuAI`, mốc sạch `070f468`. Xem tình trạng demo bên dưới. Lượt sau bắt đầu từ `AGENTS.md` và `git status -sb`, giữ các thay đổi chưa commit. Dành cho trẻ 8–14 tuổi, dùng tiếng Việt, tranh SVG và màu của nhóm. Giữ luật thuần trong `src/lib`, hoạt ảnh ở giao diện. Không sửa tệp tự sinh, schema hoặc bí mật Lovable.

## Cập nhật demo sau mỗi lượt sửa

- Giữ tính năng đã có khi prompt mô tả bản cũ. Kiểm tra cả hành vi cũ và mới. Sau mỗi lượt sửa ứng dụng đã kiểm tra, dùng kỹ năng Sites cập nhật [demo công khai](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site) trừ khi người dùng yêu cầu khác. Giữ project `appgprj_6b2a701f1e7c8191a34e17b5eb0fd04f` và quyền public. Kho GitHub và Sites tách riêng.
- Mở kho Sites trong `.tanstack/teu-public` bằng công cụ Sites. So sánh từng tệp thay đổi, giữ các tùy chỉnh của demo trong ChatScreen, trang chủ, riddles.server, __root, build-demo và pack-site. Không chép nguyên thư mục hay .env. Bản demo chỉ sử dụng cấu hình công khai VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY và VITE_SUPABASE_PROJECT_ID qua môi trường lúc dựng. Bun có ở `.tanstack/build-tools/node_modules/@oven/bun-windows-x64/bin`. Chạy TypeScript, build-site, đóng gói, lưu và triển khai bằng Sites, xác minh kết quả.
- `src/hooks/use-demo-updates.ts` trong kho Sites kiểm tra `/demo-version` mỗi 20 giây khi tab hiện và khi quay lại. Trang chủ rảnh 8 giây tự tải lại nếu có bản mới. Khi chơi, trò chuyện hoặc tương tác sẽ có lựa chọn tải lại sau. Demo nhận bản đã triển khai, không theo dõi tệp đang viết trên máy.

## Chạy tại thư mục gốc

React 19, TypeScript, TanStack Start/Router/Query, Vite 8, Tailwind 4, Supabase và Vitest. Dùng `bun install --frozen-lockfile` nếu thiếu phụ thuộc. Giữ `.env` ngoài Git. PowerShell với Node 22.12+ chạy như sau.

```powershell
node --env-file=.env node_modules/vite/bin/vite.js dev --host 127.0.0.1 --port 5173
node_modules\.bin\tsc.cmd --noEmit
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

## Thứ tự và điểm nối

Các đường dẫn dưới đây tính từ `src/` trừ khi ghi khác.

| Bước | Điểm nối |
| --- | --- |
| P01 Nền tảng | `lib/folk-games.ts` giữ 29 mục. `nextGames` tra 7 ID từ chính danh mục. Chỉ `playPath` thật mới mở chơi. `onlineGames` vẫn có đủ 5 trò cũ. |
| P02 Tễu | `routes/index.tsx` ghép đình, Tễu, vòng quay, sổ tay và thẻ trò. `components/ChuTeuMascot.tsx` nhận bảy tư thế và tự phe phẩy quạt. Thân, tay WebP ở `public/__l5e/assets-v1/`, tham chiếu từ `assets/*.asset.json`. |
| P03 Bong bóng | `routes/__root.tsx` gắn `components/ChatDock.tsx`, `ChatScreen.tsx`. `hooks/use-live-board.ts` đưa ván tới `routes/api/chat.ts` và `lib/board-coach.ts`. Giữ xác thực và luồng trả lời hiện có. |
| P04 Nội dung | `components/GameIntro.tsx`, `OutdoorGuide.tsx`, `lib/outdoor-guides.ts`, `guest-chat.server.ts`, `riddles.functions.ts`. |
| P05 Âm thanh | `lib/sound.ts` tổng hợp âm Web Audio, `components/SiteNav.tsx` bật/tắt. |
| P06 Giọng đọc | `GuideVoice`, `useVoice` và 34 tệp trong `public/huong-dan`. |
| P07 Ra sân | Tái dùng `routes/index.tsx`, `kho-tro-choi.tsx`, `goi-y-tro-choi.tsx` và `components/GameCard.tsx`. |
| P08 Bắn bi | `ban-bi` |
| P09 Nhảy lò cò | `nhay-lo-co` |
| P10 Rồng rắn | `rong-ran-len-may` |
| P11 Đánh quay | `danh-quay` |
| P12 Bản đồ | `/ban-do` có 15 điểm, nghe kể, mở trò và lưu dấu trên máy. Xem mục P12 cuối tệp. |
| P13 Sân đình | Đã có `Dinh`, `OutdoorArt`, `PlaygroundArt` trong `components/folk-art.tsx`, token và chuyển động ở `styles.css`. |
| P14 Thành tích | `lib/play-journal.ts` và `components/Playbook.tsx` có sổ tay cục bộ. Dùng sự kiện bên dưới. |
| P15 Kiểm thử | `test/confirmed-play.test.tsx`, các bài luật trong `test/` và đối chiếu trình duyệt. |

P08–11 mới có hướng dẫn, minh họa và mô phỏng. Chưa có luật chơi tương tác hay đường dẫn chơi. Không thêm liên kết giả. Oẳn tù tì và Tập tầm vông vẫn chơi ở `/oan-tu-ti` và `/tap-tam-vong` ngoài nhóm bảy trò. `lib/hand-games.ts` xử lý sáu lượt, thắng lượt được một điểm.

## Dùng lại sự kiện

`lib/play-journal.ts` bổ sung `createMatch` và `onConfirmedPlay`. Tạo một lần mỗi ván, chỉ gọi `confirm` trong callback đã có kết quả hợp lệ. Ví dụ nhận trong React bằng `useEffect(() => onConfirmedPlay(handlePlay), [handlePlay])`. Hàm trả về gỡ đăng ký. Sự kiện cục bộ `teu:confirmed` mang `gameId, matchId, eventId, mode, side, turn, type, result`. Bên 0/1, lượt từ 1, kết quả gồm `points, scores, over`. Nước hợp lệ có thể được 0 điểm. Dùng `eventId` để chống cộng lặp, không cộng cả bảng điểm.

- Hai bàn gọi `remember` trong `hooks/use-board-session.ts` sau `playMove` tại trang trò, trước hoạt ảnh. `lib/practice.ts` đọc được cả bản lưu cũ. Lưu mã ván và lượt cao nhất, đi lại lượt đã ghi không thưởng lần nữa. Ván mới đổi mã.
- `routes/cau-do.tsx` phát `answer` khi trả lời đúng trong thi đấu. `components/HandGame.tsx` phát `round` cho bên thắng khi chốt lượt. Không phát khi sai, hòa trò tay, xem ví dụ, xem lại, chọn tạm, gợi ý hoặc luyện `solo`. Điểm luyện và sổ tay cũ giữ nguyên. Không có đồng bộ sự kiện giữa thiết bị.

## Mốc đối chiếu thực tế

Trước 69/69, sau 72/72. TypeScript, lint và build đều đạt. Chrome localhost 5174 mở từng trò từ trang chủ, chạy hai bước hướng dẫn và xem lại, vào từng chế độ. Cố định `Math.random` ở 0,999 trong trang thử. Giữ nguyên URL, điểm và lượt dưới đây.

| Trang và luật | `?mode=two` | `?mode=computer` |
| --- | --- | --- |
| `/o-an-quan` · `lib/oanquan.ts` · dân 1, quan 10, quan non dưới 5 dân, rải lại tốn 5 | Ô 2 sang phải, 6–0, lượt 2 | Máy đáp, 6–6, về bạn |
| `/co-ganh` · `lib/coganh.ts` · 5×5, gánh và chẹt đổi màu, thắng khi đối thủ hết quân hoặc đường đi | E3 → D3, 8–8, lượt xanh | 8–8, về đỏ |
| `/cau-do` · `lib/riddle-game.ts` · 10 câu luân phiên, đúng +1 | 1–0, người 2 nhận câu 2 | 1–0 sau máy trả lời sai |

`/cau-do?mode=solo` đúng 1/1, không phát sự kiện. Hai bàn ghi đúng một sự kiện mỗi nước, hai sau máy đáp. Đi lại không tăng số đếm. StrictMode vẽ lại, hoàn tất hoạt ảnh, khôi phục và chơi lại cùng lượt vẫn chỉ ghi một lần.

Mốc cũ có cảnh báo Node về localStorage và Vite bỏ qua inlineDynamicImports. Test mới dùng bộ nhớ giả cho lưu ván. Sandbox chặn tải câu đố ở 5173, máy chủ localhost có mạng đọc được Supabase. Chưa kiểm thử tài khoản giáo viên hay mô hình trả phí. Kết thúc mốc P01.

## P02 · Chú Tễu biết diễn

- Trong `src/components/ChuTeuMascot.tsx`, đổi prop `pose` để diễn một lần rồi nghỉ. Dùng `idle`, `greet`, `listen`, `story`, `think`, `encourage` hoặc `celebrate`. Ví dụ `<ChuTeuMascot pose="listen" message={null} />`. Tăng `cheer` vẫn kích hoạt ăn mừng. Trang chủ dùng kể chuyện khi chọn vùng trò, `src/routes/cau-do.tsx` dùng lắng nghe, suy nghĩ, động viên và ăn mừng.
- `src/components/folk-art.tsx` dùng `TeuArm` nối cổ tay và dựng phần áo sau quạt, `TeuForearm` cho cẳng tay, `TeuSplash` cho sóng khi nhảy. Trong `src/styles.css`, cẳng tay xoay quanh khuỷu (108, 595) trên khung 720 × 960. `.teu-fist` giữ chung `TeuFan` và ngón tay, bù góc ở (130, 660) cả khi kể chuyện. Giữ WebP gốc và mí mắt SVG. Chưa có lớp miệng riêng.
- Chạm lần lượt để quạt chào, nháy mắt, nhảy, cúi đầu, nhìn quanh. Khi nghỉ có nhún người, tà áo và huy hiệu đung đưa, vẫy tay, chớp mắt. Một bộ hẹn giờ chọn động tác xen kẽ và quạt hai nhịp sau 5–9 giây nghỉ. Phản hồi trong ván được ưu tiên.
- Chrome localhost trong 25 giây ghi ba đợt quạt ở 5,75 s, 14,71 s và 22,10 s, mỗi đợt 1,2 s. Đã kiểm tra chuyển động tay qua từng khung, năm phản ứng, chạm 20 lần chỉ chào một lần, chuyển trang, cuộn, mô phỏng ẩn tab, giảm chuyển động và nút quay ở 375/768/1366 px.
- `src/test/ChuTeuMascot.test.tsx` kiểm tra thêm chuỗi chạm và tay giữ quạt. 76/76 kiểm thử, TypeScript, lint và build đạt. Dừng ở P02. Theo yêu cầu mới, đã xuất bản demo v8 (Sites e5bc1e8). Đã kiểm tra trên link công khai các động tác quạt, nháy mắt, nhảy và phản hồi HTTP 200 từ /demo-version. Đã mô phỏng đổi phiên bản ở trang chủ và Cờ gánh trên máy.

## P03 · Bong bóng theo tình huống

- `src/lib/teu-feedback.ts` tạo ba cách nói cho mỗi tình huống. Hai trang `src/routes/o-an-quan.tsx`, `src/routes/co-ganh.tsx` gọi `say(quanCue(...))` hoặc `say(ganhCue(...))` khi hoạt ảnh kết thúc, kể cả khi bỏ qua. Gộp các bước ăn trong một lượt, tách điểm ăn khỏi rải lại và thu quân cuối ván. `src/routes/cau-do.tsx` dùng `answerCue` hoặc `outcome` khi chốt lựa chọn. Lời nhắc không nhận đáp án. Không phát thêm sự kiện tính điểm P01.
- Tạo `const hints = useTeuFeedback()` từ `src/hooks/use-teu-feedback.ts` cho mỗi ván, gắn `<TeuFeedback hints={hints} onExample={suggest} />` từ `src/components/TeuFeedback.tsx` cạnh bàn. `mistake` nhận lỗi và đích hợp lệ, `clearError` khi chọn đúng, `reset` khi đổi ván hay đi lại. Lời hiện 4,5 giây. Cùng lỗi lặp thì mời xem ví dụ sau 5 giây. Lưu tùy chọn tắt trong `teu-hints-muted`, có mở lại và vùng đọc màn hình.
- Chrome 360 × 800 trên máy đã thử bấm sai 5 lần, xem ví dụ, tắt và mở lại, gánh đúng 2 quân, ăn 2 ô được 9 điểm, máy ăn 6 điểm, thua 30–40 và chơi ván mới. Dùng chuỗi nước hợp lệ trong bộ nhớ trình duyệt thử để tới thế cần kiểm tra. Không che quân, ván mới không còn lời cũ. Câu đố dùng cổng 5174 có mạng, kiểm tra 10 câu hai người, chơi lại, luyện tập và đấu máy.
- `src/test/teu-feedback.test.tsx` thêm 6 bài. 82/82 đạt, TypeScript, lint, build và kiểm tra khoảng trắng đều đạt. Chưa thử máy đọc màn hình thực tế. P03 chỉ chạy cục bộ theo yêu cầu.

## Phong cảnh trang chủ sau P03

- `src/components/folk-art.tsx`, `src/routes/index.tsx` và `src/styles.css` thêm tán đa, rễ, tre, cờ đuôi nheo và đuôi diều có nơ (`<Kite ribbon />`). `Swallows` chọn ngẫu nhiên từng con, tạm dừng khi khuất, ẩn tab hoặc giảm chuyển động.
- Chrome từ 360 đến 1366 px, kiểm tra giảm chuyển động, TypeScript, lint và build đạt. Tổng 83/83 bài đạt gồm `src/test/swallows.test.tsx`. Sites v9 (`dcf0e7a`) đã cập nhật riêng phong cảnh trên nền v8, chưa bao gồm P03.

## P12 · Bản đồ trò chơi Việt Nam

- Từ `src/routes/index.tsx` vào `src/routes/ban-do.tsx`. Dùng `src/components/GameAtlas.tsx` cho kéo và thu phóng 100–280%, tranh và ký hiệu ở `src/components/folk-art.tsx`. Danh sách mở được bằng bàn phím và thay bản đồ nếu không tải được phần này. `src/components/MapStory.tsx` dùng giọng vi-VN của trình duyệt khi bấm nghe, mở `OutdoorGuide` hoặc trò có `playPath`. `GameIntro.tsx` và `BoardHeader.tsx` giữ dấu `#ban-do` khi đổi chế độ, về `/ban-do#chuyen` để mở lại chuyện.
- Thêm điểm trong `src/lib/game-map.ts` với ID trò có sẵn, tọa độ, tư liệu địa điểm và chuyện. Giữ `approved: false` đến khi đối chiếu nguồn và kiểm tra nhãn ở mọi cỡ. `publishedStops` lọc trước khi hiển thị. Điều chỉnh biểu tượng và vị trí nhãn khi thêm trò. Ba ghi nhận gồm đi cà kheo ở Bảo tàng Dân tộc học Việt Nam (TTXVN), ô ăn quan ở Bảo tàng Văn hóa dân gian Hội An (Di sản Hội An), kéo co tại Gò Tháp (Báo Đồng Tháp). Không suy ra nơi phát tích. Các liên kết nguồn, vị trí và quyền sử dụng trong trang đã trả HTTP 200.
- Dữ liệu [Natural Earth 1:10m v5.1.2](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson) thuộc [phạm vi công cộng](https://www.naturalearthdata.com/about/terms-of-use/). Tải vào `.tanstack/ne10.geojson`, chạy `node scripts/extract-vietnam.mjs .tanstack/ne10.geojson` để tái tạo `src/lib/vietnam-map.json`. Chiếu trụ cách đều, cùng công thức với `project`. Giữ 25 đường bao và ký hiệu phóng đại cho 7 điểm Hoàng Sa, 14 điểm Trường Sa. Đối chiếu [phạm vi hai quần đảo](https://btllang.mod.gov.vn/tin-tuc/tin-tong-hop/2482-hoang-sa-truong-sa-khoi-thong-nhat-ve-dia-ly-va-chu-quyen-viet-nam.html), Đà Nẵng và Khánh Hòa. Trang dùng hai nguồn địa phương do liên kết đầu có lúc hết thời gian chờ. Đây là minh họa văn hóa, chỉ có một số đảo và bãi, không thể hiện ranh giới hành chính hoặc biển.
- `localStorage` khóa `teu-map-v1` giữ tâm, mức phóng, điểm chọn, dạng xem và dấu xác nhận. Đọc đến cuối chuyện rồi bấm “Em đã xem xong” mới ghi dấu. “Xóa dấu” có xác nhận và chỉ xóa khóa này. Chưa đồng bộ giữa thiết bị.
- Chrome trên máy đã thử kích thước 320–1340 px, kiểm tra nhãn toàn cảnh, chạm điểm, mở hai mô phỏng và cả hai chế độ Ô ăn quan. Quay về vẫn giữ Hội An ở 140% với máy và đúng tâm sau kéo ở 200% với bạn. Đóng và mở lại Chrome giữ dấu và mức 200%. Đã thử xóa, bàn phím và chặn tải GameAtlas. Giọng vi-VN phát sự kiện bắt đầu và kết thúc sau khoảng 16 giây. Chưa nghe qua loa thật, thiết bị thiếu giọng vẫn đọc được chữ.
- `src/test/game-map.test.ts` kiểm tra dữ liệu chưa duyệt, hình học và khôi phục dấu. 86/86 bài đạt, TypeScript, lint và build đạt. Còn cảnh báo Node về localStorage lúc chạy Vitest và kích thước gói khi dựng. Chỉ chạy cục bộ ở `http://127.0.0.1:5174/ban-do`. Dừng tại P12.

### Chỉnh sửa P12 · Hành trình 15 trò

- Phiên bản hiện tại thay phần ba điểm và giọng trình duyệt ở trên. Danh mục `src/lib/game-map.ts` có 5 điểm Bắc, 6 Trung, 4 Nam xếp theo vĩ độ. Vẫn dùng khóa lưu cũ. Mỗi mục có nguồn bài và tọa độ, chỉ mở trong “Xem tư liệu” của `src/components/MapStory.tsx`. Đã mở các liên kết mới, kể cả trang Báo Ninh Bình cần JavaScript để tải bài. Tọa độ bổ sung lấy từ [GeoNames Việt Nam](https://download.geonames.org/export/dump/VN.zip) theo CC BY 4.0, đại diện cho khu vực. Ghi nhận trò tại địa phương, không xác định xuất xứ.
- `src/components/GameAtlas.tsx` dùng `labels` ở toàn cảnh và `spreadLabels` khi phóng. Nút miền mở điểm đầu tiên chưa xem. Có thể ẩn nhãn, đi tiếp từ chuyện đang mở, chơi Cờ gánh hoặc Ô ăn quan hoặc mở mô phỏng của 13 trò còn lại. `src/components/folk-art.tsx` và `src/components/game-atlas.css` có la bàn, rồng, ngọc, nước, mây, sen, bọc trứng và chế độ giảm chuyển động. Nét vẽ mới của dự án, tham khảo [kỹ thuật sóng SVG](https://www.quackit.com/svg/animations/tutorial/svg_example_backgrounds.cfm).
- Tệp `public/ke-chuyen/<id>.mp3` được tải khi bấm nghe, tổng 1.11 MB cho 15 tệp. Kể phần `story` bằng giọng nhân vật nhí tổng hợp. Dùng [VieNeu-TTS v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) Apache 2.0, SDK vieneu 3.3.0, tokenizers 0.22.2, mẫu Ngọc Linh. Chỉnh cao độ và cộng hưởng với tỉ lệ 1,205–1,285, chỉnh riêng tốc độ bằng atempo để nhịp còn 93%, chuẩn hóa -17 LUFS, MP3 mono 24 kHz 56 kb/s. Không lấy mẫu trẻ thật. Nếu sửa chuyện cần kết xuất lại tệp tương ứng. Không tải mô hình trong web, không đổi sang giọng hệ thống khi lỗi.
- Đã thử Chrome 320–1340 px, kiểm tra nhãn và la bàn, chọn 15 điểm và khởi phát đủ 15 tệp, dừng khi đổi điểm, tắt hoạt ảnh khi giảm chuyển động. Chặn tải tệp vẫn cho đọc và xác nhận. Từ Túy Loan vào Cờ gánh đấu máy rồi quay lại. Từ Hội An kéo bản đồ ở 200%, chơi Ô ăn quan với bạn, quay về đúng tâm và mức phóng. Chưa thẩm âm qua loa thật. TypeScript, 87/87 kiểm thử, lint, build và kiểm tra khoảng trắng đều đạt. Lượt chỉnh P12 chỉ chạy cục bộ.

## Sau P12 · Nghe hướng dẫn, năm trò mới và rối nước

- `src/components/GuideVoice.tsx` dùng chung `src/hooks/use-voice.ts` với bản đồ. Nút loa trên thẻ trong kho và trang gợi ý, trong bảng luật và mô phỏng. Có 29 trò, 10 trò trên máy, 24 trò ngoài đời, 5 trò có cả hai. Tệp `public/huong-dan/<id>.mp3` đọc hướng dẫn gốc, `san-<id>.mp3` đọc phiên bản trên màn hình của 5 trò mới. Tổng 34 tệp, khoảng 3 MB. Kết xuất như giọng nhân vật nhí P12. Sửa lời thì kết xuất lại tệp tương ứng. Mỗi lần chỉ tải một giọng khi nhấn, tự dừng khi ẩn trang hoặc đổi trò.
- `src/lib/folk-games.ts` giữ biến thể ngoài đời qua `asOutdoor`, trên máy qua `asScreen`. Luật ở `src/lib/yard-games.ts`. Các trang `src/routes/{ban-bi,nhay-lo-co,rong-ran-len-may,danh-quay,nem-con}.tsx` dùng `src/components/YardGame.tsx`, ba hiệp, hai người chung thiết bị hoặc đấu máy. Dùng `createMatch` khi kết thúc lượt. Nhật ký phân biệt mở mô phỏng với chơi trên máy, giữ huy hiệu 5 trò. “Ném gù” được hiểu theo trò ném còn có sẵn.
- `src/components/WaterTheatre.tsx` và `folk-art.tsx` có ba tích rối, gõ trống và chọn màn. `src/components/SiteNav.tsx` điều khiển giai điệu ngũ cung tự soạn trong `src/lib/sound.ts`. Bật nhạc bằng thao tác chủ động, lưu `teu-flute`, giảm khi chơi và đọc, dừng khi tab ẩn.
- Đã thử 34 tệp trên Chrome, xác nhận chuyển lời đọc không chồng tiếng. Kiểm tra cả 5 trò qua lượt người và máy, trọn 6 lượt hai người trên màn hình 390 px và chơi lại. Mỗi ván đủ 6 sự kiện với 6 ID. Đã kiểm tra màn rối tự chuyển, gõ trống, bật và lưu nhạc. Chưa thẩm âm trên loa thật. 98/98 bài kiểm thử, TypeScript, ESLint, build và kiểm tra khoảng trắng đạt.
- Sites công khai v10, mã kho demo `e78fffc`, đã xuất bản thành công tại [Sân đình tuổi thơ](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site). Giữ các tùy chỉnh Sites và phiên bản cũ của ba trang ván P03, thêm bản đồ, kho, nhạc, rối và trò mới. `pack-site.mjs` chỉ nhận MP3 trong hai thư mục giọng và hỗ trợ HTTP Range. Chrome đã mở rối nước, nghe Bắn bi (206), vào chế độ máy và đếm 29 nút nghe ở kho trên link thật. Khi vừa chuyển bản có hai yêu cầu JS trả 404, kiểm tra lại cả hai đã 200 và luồng trình duyệt chạy được. Không đẩy GitHub main.

## Sau P12 · Trưa hè và hội rối

- `VillageView` trong `src/components/folk-art.tsx` và `src/styles.css` vẽ sân chuyền bóng ở kho, diều trên ao sen ở gợi ý, đèn lồng và đom đóm cho ChatScreen tại /app và cửa sổ nổi. Các cảnh tôn trọng chế độ giảm chuyển động. Không đổi nền trang chủ.
- `src/components/SoundToggle.tsx` mở từ nút loa trên SiteNav và trong WaterTheatre. `src/lib/sound.ts` lưu ba mức nhạc, hiệu ứng và giọng trong `teu-volumes-v1`, mặc định 55, 60, 90%. Giữ hai khóa bật tắt cũ. `src/hooks/use-voice.ts` cập nhật cả lời đang phát. Nhạc “Trưa hè” tự soạn, ngũ cung, sáo thấp và bè ngân, lọc 830 Hz, vang nhẹ, mỗi vòng khoảng 44 giây.
- `YardShot` rút đường ngắm Bắn bi còn 33% và Ném còn còn sáu điểm phía trước. `TopArt` nhận tiến độ từ `YardGame`, quay mặt và vân thân theo cùng góc, chậm dần trong 1,65–3,1 giây. Không đổi luật, điểm hay lượt. `WaterTheatre` tách lời dẫn khỏi khung, bốn cá múa cùng Tễu, thêm hai rồng ở tích cuối. Gõ trống để cả nhóm hưởng ứng.
- Chrome đã thử trò với máy, chơi lại, giảm chuyển động và 10 điểm ở Đánh quay hai người. Đo khe 12 px giữa sân khấu và lời trên 360, 844, 1320 px, màn ngang thấp cuộn trong hộp. Thử đổi mức âm khi đang đọc, tắt tiếng, tải lại và mở nút loa trong màn rối. Đo tín hiệu nhạc Web Audio, chưa nghe trực tiếp qua loa. 99/99 kiểm thử gồm `src/test/sound.test.ts`, TypeScript, lint, build, diff --check đạt. Còn cảnh báo localStorage của Node và kích thước gói lúc dựng.
- Đã xuất bản [Sites v11](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site) từ kho demo `2729450`. Ngay khi chuyển bản, trình duyệt nhận HTML cũ và bốn tệp cũ trả 404. Thử lại trực tiếp URL gốc và URL có tham số phiên bản đều tải được bản mới. Chrome 390 px xác nhận 10 ô trò, ba cảnh nền, 2 rồng, 4 cá, lời cách sân khấu 12 px, ba thanh âm lượng và Đánh quay chuyển lượt. Giữ cấu hình demo, không đẩy GitHub main.

## Sửa lỗi tắt nhạc nền

- Bỏ nút nhạc riêng ở `SiteNav` và nút sáo ở `WaterTheatre`. Trong cả hai màn hình, mở biểu tượng loa rồi chọn “Tắt nhạc” trong `SoundToggle` để tắt riêng nhạc. Giữ nguyên mức âm của hiệu ứng và giọng kể.
- `src/lib/sound.ts` ngắt đầu ra nhạc, hủy bộ hẹn giờ và toàn bộ nốt đang phát hoặc đã lên lịch khi tắt, kéo nhạc về 0 hoặc ẩn trang. Đồng bộ thay đổi qua sự kiện storage giữa các tab cùng nguồn. Khóa lưu giữ nguyên.
- Chrome đã tái hiện tab đầu còn phát khi tab thứ hai tắt nhạc. Kiểm tra lại sau sửa, cả hai tab đều đo được tín hiệu 0, nhạc tắt sau khi đổi trang và tải lại, thay đổi âm lượng và gõ trống trong rối nước vẫn hoạt động. 101/101 kiểm thử gồm hai trường hợp mới trong `src/test/sound.test.ts`. TypeScript, lint, build và diff --check đạt.
- Đã xuất bản [Sites v12](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site), mã kho demo `89a84eb`. Trên link thật, đo lại hai tab sau khi tắt ở một tab, cả hai về 0 và nhạc vẫn tắt khi gõ trống. Không đẩy GitHub main.

## Sân chơi so le và nhạc hội rối

- `src/routes/index.tsx`, `src/styles.css` và `src/components/folk-art.tsx` xếp 10 trò so le, giữ thứ tự bàn phím và đường dẫn. `WaveBand` cao 20 px để đủ nét sóng, thêm cảnh đình, Tễu, chuồn chuồn, sen và cá. “Chọn trò cho cả lớp” đặt bộ lọc `nguoi=11+` có sẵn trên trang gợi ý.
- `src/lib/sound.ts` soạn “Hội trên mặt nước” riêng cho ba tích, mỗi tích 9,5 giây. `WaterTheatre.tsx` đổi nhạc theo tích. Trong `SoundToggle.tsx` nút loa ở sân khấu có bật/tắt nhạc rối riêng (`teu-theatre-music`, mặc định bật khi mở màn, tôn trọng tắt âm chung và âm lượng). “Phát nhạc nền khi đóng màn” dùng `teu-flute`. Nhạc nền dừng suốt lúc xem, kể cả khi tạm dừng. Khi tiếp tục, đoạn nhạc của tích hiện tại phát lại từ đầu.
- Đã đo bố cục trên Chrome từ 320–1920 px, thử bộ lọc cho lớp (12 trò). Kiểm tra tín hiệu Web Audio cho ba tích, chuyển màn, tạm dừng, tắt nhạc, đóng màn và xem lại. Không phát chồng hai bản nhạc, chưa thẩm âm trên loa thật. 102/102 kiểm thử, TypeScript, lint, build và diff --check đạt. Còn các cảnh báo Node localStorage và kích thước gói.
- Đã xuất bản [Sites v13](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site) từ kho demo `930ab97`. Đã đồng bộ cả phản hồi P03 trong Ô ăn quan, Cờ gánh và Câu đố, giữ các tùy chỉnh riêng của Sites. Trên link công khai đã kiểm tra 10 trò, hai dải sóng, bộ lọc cho lớp và tín hiệu nhạc khi mở màn và tạm dừng.
