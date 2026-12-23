# Chú Tễu AI · Sân đình tuổi thơ

[Chơi thử trên bản công khai](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site) · [Kho trò chơi](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site/kho-tro-choi) · [Hỏi Chú Tễu](https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site/app)

Cùng tìm hiểu 29 trò chơi dân gian Việt Nam qua tranh minh họa, hoạt ảnh và ví dụ từng bước.

- Chơi Ô ăn quan, Cờ gánh, Câu đố dân gian, Oẳn tù tì và Tập tầm vông ngay trên trình duyệt. Hai người chơi chung thiết bị hoặc một người đấu với máy.
- Xem cách tổ chức 24 trò ngoài đời. Lọc theo nhóm tuổi, số người, địa điểm, vận động và dụng cụ. Tìm không dấu hoặc quay chọn trò trong nhóm phù hợp.
- Mở sổ tay để xem sáu huy hiệu, các trò yêu thích và những trò vừa thử. Với Ô ăn quan và Cờ gánh, chọn độ khó, xem gợi ý, đi lại hoặc mở lại ván theo từng chế độ.
- Chạm bong bóng Chú Tễu để hỏi ngay trong ván. Kéo bong bóng hoặc đầu cửa sổ để di chuyển, dùng phím mũi tên khi chọn bong bóng và nhấn Esc để thu gọn. Trên điện thoại, lúc chơi hãy tìm biểu tượng chat ở góc trên trái nếu chưa di chuyển. Mở thẻ “Hỏi chú Tễu” ở trang chủ để trò chuyện trên trang đầy đủ.
- Trong ván Cờ gánh và Ô ăn quan, lúc bạn gửi câu hỏi, ứng dụng gửi lịch sử nước đi, chế độ chơi, ô đang chọn, trạng thái hoạt ảnh và hướng bàn đến máy chủ. Máy chủ dựng lại bàn theo luật và cung cấp kết quả phân tích cho Chú Tễu. Cờ gánh xét tối đa 4 lượt. Ô ăn quan so sánh chênh lệch điểm sau nước đáp bất lợi nhất, kể cả phí rải lại và điểm cuối ván. Khi có nhiều lựa chọn ngang nhau, ưu tiên nước ghi được nhiều điểm ngay. Nút **Chỉ nước tốt trên bàn** đánh dấu gợi ý theo thế cờ mới nhất.
- Chú Tễu nhận biết tên trò đang mở khi gửi câu hỏi. Vị trí bong bóng được lưu trên thiết bị. Hội thoại khách chỉ giữ trong bộ nhớ khi điều hướng trong ứng dụng và mất khi tải lại trang. Nếu dịch vụ AI không sẵn sàng, chế độ khách có thể tra luật và gợi ý từ kho có sẵn. Thử hỏi “20 bạn trong lớp, 15 phút, không cần dụng cụ thì chơi gì?”

Sổ tay và ván đang chơi lưu trong `localStorage` của trình duyệt hiện tại. Người dùng chung trình duyệt sẽ thấy cùng dữ liệu. Xóa dữ liệu trang sẽ xóa các mục này.

## Chạy trên máy

Cài Node.js 22.12 trở lên và Bun 1.3. Dự án dùng React, TypeScript, TanStack Start, Vite và Supabase.

1. Chạy `bun install --frozen-lockfile`.
2. Tạo `.env` từ cấu hình của dự án Lovable. Trình duyệt cần `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY`. Máy chủ đọc `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` để tải câu đố và xác thực. Cấu hình `LOVABLE_API_KEY` trong môi trường máy chủ để gọi mô hình qua Lovable AI Gateway.
3. Chạy `node --env-file=.env node_modules/vite/bin/vite.js dev` rồi mở địa chỉ Vite in ra.

Chỉ dùng khóa công khai cho biến có tiền tố `VITE_`. Giữ bí mật máy chủ ngoài mã nguồn và Git.

## Kiểm tra trước khi phát hành

```sh
bun run lint
bunx tsc --noEmit
bun run test
bun run build
```

Luật chơi và tính điểm nằm trong `src/lib`. Các trang trong `src/routes` hiển thị từng bước từ luật chơi. Tranh SVG nằm ở `src/components/folk-art.tsx`, âm thanh ở `src/lib/sound.ts`. Xem [quy ước dự án](AGENTS.md) trước khi sửa mã do Lovable quản lý.

## Phát hành và nội dung tiếp theo

Nhánh `main` đồng bộ với Lovable. Bản Sites công khai được phát hành riêng cho khách và ẩn lối vào phần đăng nhập giáo viên. Khi có tài khoản giáo viên được phân quyền, cần kiểm tra luồng quản trị và lịch sử trò chuyện sau đăng nhập. Phần giải thích từng đáp án câu đố còn cần nội dung do giáo viên biên soạn.
