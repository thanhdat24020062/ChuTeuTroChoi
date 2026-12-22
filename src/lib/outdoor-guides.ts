export type Formation =
  | "pair"
  | "circle"
  | "line"
  | "race"
  | "teams"
  | "river"
  | "target"
  | "solo"
  | "chase"
  | "snake"
  | "hop"
  | "kite"
  | "rope";

// One simple variation for organising each game, in the order prepare, play, finish.
export const outdoorGuides: Record<string, [Formation, string, string, string]> = {
  "oan-tu-ti": [
    "pair",
    "Đứng đối diện nhau, giấu tay sau lưng.",
    "Cùng hô “Oẳn tù tì” rồi đồng thời ra búa, kéo hoặc bao.",
    "Búa thắng kéo, kéo thắng bao, bao thắng búa. Nếu hòa thì ra lại.",
  ],
  "choi-chuyen": [
    "solo",
    "Ngồi trên nền phẳng, đặt 10 que chuyền cạnh một quả bóng nhỏ.",
    "Tung bóng, nhặt một que rồi bắt bóng. Ở bàn tiếp theo, mỗi lần nhặt hai que.",
    "Nếu làm rơi bóng hoặc nhặt sai số que thì nhường lượt. Thi xem ai qua được nhiều bàn hơn.",
  ],
  "tap-tam-vong": [
    "pair",
    "Hai bạn ngồi đối diện. Một bạn giấu mảnh giấy trong một bàn tay.",
    "Nắm hai tay, xoay theo nhịp bài Tập tầm vông rồi đưa cả hai tay ra.",
    "Bạn kia chọn một tay. Mở tay để kiểm tra rồi đổi vai.",
  ],
  "keo-cua-lua-xe": [
    "pair",
    "Ngồi đối diện, hai bạn nắm tay nhau.",
    "Đọc bài Kéo cưa lừa xẻ, lần lượt nghiêng nhẹ về trước và sau như đang kéo cưa.",
    "Hết bài thì dừng, đổi người kéo trước cho lượt sau.",
  ],
  "lon-cau-vong": [
    "pair",
    "Đứng đối diện, nắm tay nhau và để khoảng trống hai bên.",
    "Vừa hát Lộn cầu vồng vừa đung đưa tay. Cuối bài giơ tay và cùng xoay người để quay lưng vào nhau.",
    "Hát lần nữa rồi xoay trở về vị trí ban đầu.",
  ],
  "chi-chi-chanh-chanh": [
    "circle",
    "Một bạn xòe bàn tay, các bạn khác đặt đầu ngón trỏ lên lòng bàn tay ấy.",
    "Đọc bài Chi chi chành chành. Đến tiếng cuối, bạn xòe tay khép lại, các bạn kia rút tay.",
    "Ai bị giữ ngón tay sẽ xòe tay ở lượt sau.",
  ],
  "nu-na-nu-nong": [
    "line",
    "Ngồi cạnh nhau, duỗi chân về phía trước.",
    "Một bạn đọc bài Nu na nu nống, mỗi tiếng chạm nhẹ vào một chân theo thứ tự.",
    "Chân trúng tiếng cuối được co lại. Ai co được cả hai chân trước thì thắng.",
  ],
  "chim-bay-co-bay": [
    "line",
    "Quản trò đứng trước hàng người chơi, mỗi bạn cách nhau một sải tay.",
    "Nghe hô tên vật bay được thì giơ tay làm cánh. Nếu vật không bay được, hãy đứng yên.",
    "Ai làm nhầm sẽ làm quản trò ở lượt kế tiếp.",
  ],
  "tron-tim": [
    "chase",
    "Chọn nơi chơi, giới hạn chỗ trốn và một điểm hẹn.",
    "Một bạn nhắm mắt đếm đến 20 ở điểm hẹn để các bạn khác đi trốn, rồi đi tìm.",
    "Khi tìm thấy ai, gọi tên bạn ấy. Cả nhóm về điểm hẹn rồi đổi người tìm.",
  ],
  "nhay-lo-co": [
    "hop",
    "Vẽ các ô đánh số trên sân và chuẩn bị một túi vải nhỏ.",
    "Ném túi vào ô đầu, nhảy qua ô đó rồi đi hết dãy. Khi quay lại, nhặt túi lên.",
    "Giẫm vạch hoặc ném lệch thì nhường lượt. Ai qua đủ các ô trước sẽ thắng.",
  ],
  "ban-bi": [
    "target",
    "Vẽ vòng tròn trên nền đất, đặt bi đích vào trong và kẻ vạch bắn.",
    "Lần lượt búng viên bi của mình từ sau vạch để đẩy bi đích ra ngoài vòng.",
    "Mỗi viên ra ngoài được 1 điểm. Hết bi trong vòng, ai nhiều điểm hơn thắng.",
  ],
  "danh-quay": [
    "target",
    "Vẽ một vòng trên nền đất, quấn dây quanh con quay. Các bạn chờ ngoài khu vực thả.",
    "Từng bạn thả con quay xuống vòng và kéo dây để quay tít.",
    "So thời gian quay của từng lượt. Con quay trụ lâu nhất thắng.",
  ],
  "nhay-day": [
    "rope",
    "Chọn dây vừa tầm. Một bạn tự quay dây hoặc hai bạn cầm hai đầu dây dài.",
    "Nhảy khi dây sắp chạm chân. Đếm số lần nhảy liên tục.",
    "Khi vướng dây, đổi người. Thi xem ai nhảy được nhiều lần hơn.",
  ],
  "da-cau": [
    "circle",
    "Chuẩn bị quả cầu. Nếu chơi nhóm, đứng thành vòng và chừa khoảng trống.",
    "Dùng chân tâng cầu lên hoặc chuyền cho bạn, cố giữ cầu trên không.",
    "Đếm số lần cả nhóm chạm cầu trước khi rơi và thử phá kỷ lục của mình.",
  ],
  "rong-ran-len-may": [
    "snake",
    "Một bạn là thầy thuốc, các bạn còn lại nối hàng, bạn đầu làm đầu rồng.",
    "Đọc bài Rồng rắn lên mây. Sau màn đối đáp, thầy thuốc chạy vòng để chạm bạn cuối.",
    "Đầu rồng che cho đuôi. Khi đuôi bị chạm hoặc hàng bị đứt, các bạn đổi vai.",
  ],
  "dung-dang-dung-de": [
    "line",
    "Nắm tay thành hàng, vẽ các vòng trên sân, mỗi bạn một vòng.",
    "Cùng đi và hát Dung dăng dung dẻ. Nghe “ngồi xệp xuống đây” thì tìm vòng trống để ngồi.",
    "Khi mọi người đã vào vòng, đổi hướng đi rồi hát lại.",
  ],
  "bit-mat-bat-de": [
    "circle",
    "Dọn khoảng trống, đứng thành vòng. Chọn một bạn bịt mắt và một bạn làm dê.",
    "Dê vỗ tay trong vòng. Bạn bịt mắt đi chậm theo tiếng vỗ để chạm dê.",
    "Khi chạm được dê, tháo khăn và đổi vai.",
  ],
  "ca-sau-len-bo": [
    "river",
    "Kẻ hai vạch làm bờ. Một bạn làm cá sấu đứng ở giữa.",
    "Các bạn đi từ bờ này sang bờ kia. Cá sấu chỉ được chạm người đang ở dưới nước.",
    "Ai bị chạm thì đổi vai làm cá sấu.",
  ],
  "tha-dia-ba-ba": [
    "river",
    "Kẻ hai vạch làm sông, đọc bài Thả đỉa ba ba để chọn bạn làm đỉa.",
    "Các bạn tìm cách qua sông. Đỉa đi trong lòng sông để chạm người đang qua.",
    "Bạn bị chạm sẽ thay đỉa trong lượt kế.",
  ],
  "meo-duoi-chuot": [
    "circle",
    "Hai bạn đóng vai mèo và chuột. Các bạn khác nắm tay giơ cao làm hang.",
    "Chuột chạy qua các hang, mèo đuổi theo đúng đường chuột đã đi.",
    "Mèo chạm được chuột thì dừng, chọn hai bạn khác vào chơi.",
  ],
  "keo-co": [
    "teams",
    "Chia hai đội cân sức, buộc khăn ở giữa dây và đặt khăn trên vạch giữa sân.",
    "Hai đội cầm hai đầu dây. Khi có hiệu lệnh, cả đội cùng kéo nhịp nhàng về phía mình.",
    "Đội kéo được khăn qua vạch đích bên mình thắng hiệp.",
  ],
  "cuop-co": [
    "teams",
    "Đặt cờ ở giữa sân. Hai đội đứng sau hai vạch, đánh số từng người theo cặp.",
    "Nghe gọi số, hai bạn mang số đó chạy lên lấy cờ rồi quay về đội mình.",
    "Mang cờ về đích được 1 điểm. Nếu bị bạn kia chạm khi đang cầm cờ, đội kia được điểm.",
  ],
  "nhay-bao-bo": [
    "race",
    "Kẻ vạch xuất phát và đích, mỗi bạn đứng trong một bao, hai tay giữ miệng bao.",
    "Nghe hiệu lệnh, bật nhảy bằng hai chân trong làn của mình.",
    "Ai đưa cả hai chân qua đích trước khi vẫn ở trong bao thì thắng.",
  ],
  "tha-dieu": [
    "kite",
    "Chọn bãi rộng thoáng, xa đường dây điện. Kiểm tra khung và dây diều.",
    "Đứng quay lưng về hướng gió thổi tới, nâng diều lên rồi từ từ thả dây khi diều đón gió.",
    "Giữ cho diều bay ổn định. Khi kết thúc, cuộn dây từ từ để hạ diều.",
  ],
  "di-ca-kheo": [
    "race",
    "Chuẩn bị cà kheo thấp, chọn đoạn đường phẳng và nhờ người lớn hỗ trợ.",
    "Đứng lên bậc, giữ thăng bằng rồi bước từng chân cùng với cây cà kheo bên đó.",
    "Cố đi đến đích mà không chạm chân xuống đất. Đổi lượt cho bạn tiếp theo.",
  ],
  "nem-con": [
    "target",
    "Chuẩn bị quả còn bằng vải, dựng vòng đích và kẻ vạch ném.",
    "Từng bạn đứng sau vạch, cầm dây quả còn, lấy đà rồi ném qua vòng.",
    "Mỗi lần qua vòng được 1 điểm. Sau số lượt bằng nhau, ai nhiều điểm hơn thắng.",
  ],
};
