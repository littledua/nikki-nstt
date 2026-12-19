# Ghi chú đã chốt — Nikki Diary

File này ghi lại những gì chủ web đã chốt, kết quả đo / kiểm và việc đang chờ.
Mỗi lần làm xong một việc hoặc chủ web chốt điều gì mới thì cập nhật ở đây (mới nhất ở trên mỗi mục).

## Quy ước làm việc
- Tính năng mới / đổi giao diện lớn: rà soát → kế hoạch → minh họa → chờ duyệt rồi mới code (xem `CLAUDE.md`).
- Làm trên nhánh thử trước, chủ web nói **"đẩy"** mới đưa lên web (nhánh `main`). Sửa lỗi nhỏ, sửa dữ liệu rõ ràng thì làm và đẩy luôn.
- Đổi công thức / hệ số tính điểm: **luôn hỏi trước**, không tự đổi.
- Sai số chủ web chấp nhận: **1%** so với điểm trong game.
- Ảnh món đồ: chụp từ game, không ghi nguồn Drive. Không ghi tên trang tham khảo bên ngoài lên web.
- Che ID tài khoản / tên người dùng trong ảnh đăng lên web.

## Giao diện (đã lên web)
- **08/12/2026 — Sự kiện:** Lịch sử chọn **Đi đến: Năm ▾ Tháng ▾** (kiểu bộ lọc Facebook), chỉ mở tháng đang chọn, tháng khác thu gọn bấm mới xổ ra. Điện thoại: thẻ sự kiện gọn (nhãn nhỏ 1 hàng, bỏ "Đã kết thúc", ngày 1 dòng). Trang quản trị Lịch làm cùng kiểu: 3 ô Tìm / Mọi loại ▾ / Đủ-thiếu ▾, Đi đến Năm ▾ Tháng ▾, Chọn nhiều mới hiện ô tick, mỗi dòng Sửa + ⋯. Tab quản trị **Sắp ra mắt** đồng bộ cùng kiểu nhưng **không lọc theo năm/tháng** (bà dặn), hiện hết theo tháng (ô nhóm: Sắp ra mắt / Đã qua ngày dự kiến / Đang ẩn; ⋯ = Chuyển sang lịch). **Quy tắc: các mục liên quan (người chơi + quản trị, Lịch + Sắp ra mắt) luôn làm đồng bộ cùng kiểu.**
- **08/12/2026 — Tích KC:** ô chọn mốc để dành chọn được từng bộ trên máy tính.
- **06/12/2026 — Tủ đồ, Kho đồ:**
  - Tủ đồ dùng chung tab với Kho đồ: **Tìm món / Tìm theo bộ / Hồn đom đóm**. Tủ đồ chỉ hiện món, bộ (có ≥1 món) và hồn mình có.
  - File tủ đồ `clothes_date` **có cả hồn** (mã 880xxx): khung Nhập tủ đồ đếm số hồn; Phối đồ từ tủ thì chọn hồn mạnh nhất **trong tủ**.
  - Hướng dẫn lấy file tủ đồ tách thành **trang riêng** (`#huong-dan`), có nút quay lại.
- **06/12/2026 — Kho đồ:** tab **Hồn đom đóm** tra cứu 164 hồn (ảnh, số tim, thuộc tính). Chưa hiện điểm hồn.
- **06/12/2026 — Phối đồ:** món tên tiếng Trung (đồ chưa về bản Việt) **tạm ẩn khỏi xếp hạng / gợi ý**, món tiếng Việt lên thay. Về VN có tên Việt thì tự xếp lại.
- **01/12/2026 — Kho đồ:** Tìm món (dòng to, bấm cả dòng để thêm/bỏ) · Tìm theo bộ (chỉ nút **+ Cả bộ**, bấm bộ mở trang riêng có nút quay lại).
- **01/12/2026 — Điện thoại:** menu thành **thanh tab dưới đáy**; nút nổi góc phải gộp **Phòng chat + Góp ý**.
- **01/12/2026 — Phối đồ:** kết quả dạng **thẻ lưới** (máy tính 4 cột, điện thoại 2 cột), nút **Tủ đồ của bạn / Toàn bộ đồ**, nền ảnh trơn, ô điểm ghi "Đồ chính + Trang sức × hệ số".
- **Khu Thi Đấu:** **ĐÃ MỞ lại** cho mọi người 19/12/2026 (bà nói "Mở KTĐ"; `KTD_DONG = false`). Trước khi mở kiểm: top 1 khớp game 578/578 ô (17 ải, mọi ô đồ + hồn), 17 chủ đề không lỗi trang/tràn ngang. Mô tả web: "Gợi ý phối đồ điểm cao cho Khu Thi Đấu, Ải hội". Muốn đóng lại: đổi `KTD_DONG = true`. Thông báo "Khu Thi Đấu đã mở trở lại…" (bà dặn 19/12): hiện 1 lần mỗi máy (LS `nstt.tbKtd`), tới hết 31/12/2026, không hiện ở chế độ admin; nút "Báo sai sót" mở form góp ý có sẵn chữ "Khu Thi Đấu: ". Điện thoại: khung báo (.gybao) nâng lên trên thanh menu dưới.

## Tính điểm
### Công thức đang chạy trên web
- Điểm món = Σ (điểm bậc × hệ số chủ đề) × hệ số ô × 0,332 (+ tag). Thuộc tính ngược phía = 0.
- Điểm bậc: C 94 · B 131,5 · A 165 · S 210 · SS 270 · SSS 330.
- Hệ số ô: Tóc 1 · Đầm 4 · Áo khoác 0,4 · Áo 2 · Quần 2 · **Vớ 0,6 · Phụ kiện chân 0,59 · Giày 0,81** (chốt 02/12) · Trang điểm 0,2 · Trang sức 0,4.
- Trang sức: tổng điểm trang sức × hệ số theo số món (23 món → ×0,4).
- **Hồn:** 0,4 × điểm thuộc tính theo chủ đề + thưởng theo tim (2 tim 450 · 3 tim 850 · 4 tim 1.225 · 5 tim 1.500); tính vào đồ chính, không bị trừ như trang sức. Kiểm 7 khu + Chuyến Du Xuân: lệch TB ~2%.
- Tag Khu Thi Đấu: +5.000 × hệ số ô mỗi tag.
- **Ải hội:** 140 ải theo bản VN (20 chặng × 7), trọng số và điểm tag thật từng ải; món có tag được cộng (điểm tag ÷ 2) × hệ số ô.

### Số thật thuộc tính (ĐÃ ĐẨY LÊN WEB 13/12/2026)
- Bậc chữ chỉ là khoảng → không thể đạt 1% bằng công thức chung (đã thử bảng hạng riêng từng loại đồ: vẫn ~4%).
- `tools/cap-nhat-so-that.py`: đọc file điểm đo top 20 (ải hội + khu thi đấu), giải ngược **số thật từng thuộc tính** của món và tag của món, ghi vào cột 5 của món trong `du-lieu.json`.
  - Chạy: `python3 tools/cap-nhat-so-that.py <file top20 ải hội> <file top20 khu thi đấu> --ghi`
- Kết quả 06/12/2026: **16.171 món** có số thật, **16.135 món khớp mọi điểm đo trong 1%**. 97 hồn có số thật (khớp 0,1%).
- Kiểm chéo bằng ảnh KTĐ: lệch TB 3,3% → **0,3%**. Tổng tủ đồ chủ web: Tiệc Ven Biển +0,1%, Phòng Hòa Nhạc +0,5%.
- File chặng chính (419 ải) chưa dùng được vì thiếu hệ số từng ải.
- **06/12/2026 — thử đọc thẳng file game (Nox, máy chủ web):** bảng đồ nằm trong `files/patch/1.0.0/lua/staticdata/clothes_data*.lua` nhưng bị mã hóa riêng của game (khóa ghép trong `libcocos2dcpp.so`). **Dừng, không phá lớp mã hóa của game.** Hướng cập nhật đồ mới: chạy lại `tools/cap-nhat-so-that.py` với file điểm đo top 20 mỗi patch.

## Dữ liệu
- 08/12/2026 (áp dụng **mọi sự kiện**): sự kiện trong Lịch có mô tả hoặc bộ riêng thì trang chi tiết lấy thông tin Lịch, không lấy mô tả bản Trung của dòng dự đoán. Dòng dự đoán đã đưa vào Lịch (Lịch mang mã của nó, kể cả khi đổi tên) tự ẩn khỏi Sắp ra mắt / Đang mở.
- 08/12/2026: **Sương Tuyết Biệt Ly** về bản VNG là event Đóng gói thường (12/12–18/12/2026, 7 ngày), không phải NVĐB → bỏ gắn "thuộc" Hành Trình Thời Gian, bỏ chữ NVĐB trong tên và mô tả.
- 03/12/2026: dự đoán theo bản Trung ghi rõ "Thời gian (bản Trung)". NVĐB về VN trước mà không gắn bộ nào thì chuyển thành event thường đúng loại.
- 03/12/2026: Tích KC hiện 2 mức **ngày đầu – ngày cuối**, thêm được sự kiện đang mở.
- 02/12/2026: khôi phục ảnh bộ / khung / bộ phụ của Big Mùa Đông 2026 - Mộng Ảnh Ngát Hương.
- 01/12/2026: cập nhật đánh giá 3.547 món + 136 món chuyển ô Vớ ↔ Phụ kiện chân theo file thuộc tính; thêm 250 món mới.

## Đang chờ
- ~~Đẩy phần số thật tính điểm~~: đã đẩy 13/12/2026.
- **Đồ chưa về bản Việt (12 bộ):** Ước Nguyện Hư Không, Tiếng Vọng Hư Vô, Ánh Sáng Pha Lê, Lưu Ly Huy Hoàng, Hồi Kết Huyết Nguyệt, Khế Ước Đỏ Thẫm, Tiệc Trà Thỏ Đen, Bình Minh Sương Giá, Lông Vũ Đuổi Gió, Nhà Hát Kỳ Ảo, Kỳ Ngộ Ngày Xuân, Thanh Âm Sóng Biển → chờ file thuộc tính mới.
- 18/12: góp ý thiếu đồ (Khoảnh Khắc Hoàn Mỹ, Dâu Ngọt Mộng Mơ, giày Lời Hẹn Kẹo Ngọt, bộ SN năm nay) → bà chọn "thêm tên trước". Đã thêm 13 món có mã trong file ải hội (bậc '..........'): 14748 Dâu Ngọt Mộng Mơ (Tóc), 24160 Mộng Ngọt Phủ Đường (Đầm), 73986 Hẹn Ước Lãng Mạn (Giày), 91148 Khoảnh Khắc Hoàn Mỹ (Trang điểm), 189190–189198 (Bạn Thân Vui Vẻ, Susu Họp Mặt, Thiên Thần Mèo Ngọt, Đại Tiệc Ngọt Lành, Ấn Tượng Kem, Mật Ngọt Tình Yêu, Tiệc Hương Thơm, Lời Thề Trọn Tâm, Ước Nguyện Lung Linh). Món chưa có thuộc tính: tamAn (không gợi ý phối), thẻ ghi "Chưa có thuộc tính", vẫn thêm vào tủ được. Chưa gắn bộ (chưa biết tên bộ). Giày "Lời Hẹn Kẹo Ngọt" không có trong file nào → cần bà xác nhận tên/mã. → Bà: "trong file top 20 có thì thêm thuộc tính đi" → đã giải từ file ải hội (điểm đã gồm tag: (điểm tag ÷ 2) × hệ số ô), thử mọi tổ hợp thuộc tính + tag, ràng buộc chỉ số 90–340 và ải vắng mặt phải dưới món hạng 20. Cả 13 món: Quý phái/Năng động/Dễ thương/Trong sáng/Giữ ấm + tag Lolita (Susu Họp Mặt, Thiên Thần Mèo Ngọt thêm tag Động vật) → nhiều khả năng cùng 1 bộ. Đã ghi bậc + số vào du-lieu.json, tag vào ai-hoi.json và tag-mon.json. Kiểm bằng code web: 45/45 lần xuất hiện khớp game ±1% (lệch lớn nhất 0,9%). Độ chắc: 9 món có 3–7 ải; 4 món chỉ 1 ải (Dâu Ngọt Mộng Mơ, Mộng Ngọt Phủ Đường, Hẹn Ước Lãng Mạn, Ấn Tượng Kem) là ƯỚC TÍNH (cả 5 thuộc tính ~S), cần file/ảnh để chắc.
- 19/12: bà gửi zip bộ **Mộng Ngọt Phủ Đường** (13 món + 2 món thưởng hoàn thành bộ: Dâu Ngọt Mộng Mơ, đầm Mộng Ngọt Phủ Đường) kèm bậc + ảnh. Thay bậc tự giải bằng bậc trong file (12 món lệch so với bản tự giải), chỉ số giải lại trong khoảng từng bậc → 46/46 lần xuất hiện khớp game (lệch lớn nhất 0,17%). Thêm món 24159 Cổ Tích Hương Dịu (Đầm, chưa có chỉ số đo, chưa gắn tag vì không lọt top ải nào). Thêm bộ 13 món (không gồm 2 món thưởng). Ảnh: icon 128×128 vào img/, ảnh lớn 360×360 vào anh/ (15 món). Giày Hẹn Ước Lãng Mạn: Trong sáng **S** (bà chốt; zip lẻ ghi SS là sai, không dùng).
- 19/12: giày "Lời Hẹn Kẹo Ngọt" người chơi báo = **Ước Hẹn Kẹo Ngọt** (bộ Mộng Ngọt Lấp Lánh), web đã có sẵn → xong. Tủ đồ chỉ hiện bộ có ≥1 món trong file đã nhập (đúng thiết kế); bà chốt **để như cũ**, không thêm gợi ý "có thêm bộ trong Kho đồ".
- Món lệch nhiều cần kiểm bậc trong game: Bài Ca Tình Bạn (−7%).
- 16 hồn chưa có trong file hồn (Gửi Gắm Nỗi Nhớ, Bức Màn Truy Tầm, Tim Đèn Sáng Mãi…).
- SP / kỹ năng Ải hội chưa tính.
- ~~Mở lại Khu Thi Đấu~~: đã mở 19/12/2026.

- 10/12/2026: sửa lỗi form Sắp ra mắt (chọn Loại nhảy về Big Event, mất chữ; do ô lọc trùng id `fdLoai` → đổi thành `fdLocLoai`).
- 13/12/2026: góp ý của Nei: Tích KC, bấm "Xem thêm" làm thu gọn khung "Thêm sự kiện để dành" → đã sửa, khung giữ mở (commit 4d961161).
- 13/12/2026: Tường Vi Kính Hoa chuyển thành bộ chính của Big Kỷ Niệm 11 Năm - Dao Dạ Mộng Đàm (du-doan.txt). Góp ý lọc Kho đồ theo cách nhận: bà chốt KHÔNG làm.
- 13/12/2026: Tích KC đổi logic (bà chốt): sự kiện sớm nhất luôn tiêu trước; đủ thì trừ đúng số cần, thiếu thì coi như tiêu hết số đang có, sự kiện sau tích lại từ 0.
- 13/12/2026: thêm skill karpathy-guidelines vào .claude/skills (quy tắc: nghĩ trước khi code, làm gọn, sửa đúng chỗ, có cách kiểm tra). Quy tắc trong CLAUDE.md vẫn được ưu tiên.
- 13/12/2026: ĐÃ ĐẨY điểm số thật lên web (commit 2eff1c61: du-lieu.json, hon.json, ai-hoi.json, tinh-diem.js). Kiểm Noel Đoàn Viên 31 món: lệch TB 0,37% (trước 2,74%). Còn 3 món trùng tên lệch >1%: Vớ Lông Cừu 1,2%, Trăng Sao Lấp Lánh 5,1%, Giấc Mơ Ngọt Ngào 3,2% → cần xem tiếp. tools/cap-nhat-so-that.py chỉ để ở nhánh dev.
- 13/12/2026: sửa công cụ số thật (commit c42e2cfc lên web): món trùng tên cùng ô trước bị bỏ qua (1.343 điểm đo) → nay chia theo thứ hạng; nới khoảng bậc (kiểm chéo KTĐ lệch TB 0,24% → 0,23%); món chưa có số mà bậc ước cao hơn món #20 ở ải đủ top 20 thì hạ xuống (2.342 món). Kết quả: món có số thật 16.157 → 16.403; Noel Đoàn Viên khớp top 1 30/31 ô (Găng tay: Tím-Bao Tay và Mùa Hạ Ngọt Ngào bằng điểm 2.445 trong game); 17 ải KTĐ khớp top 1 426 → 465/495. Còn lệch lớn ở Phòng Hòa Nhạc, Vũ Hội Cung Đình, Công Viên Cổ Tích (nghi có tag thưởng chưa có trong dữ liệu) → xem khi mở KTĐ.
- 13/12/2026: bà chốt KTĐ lấy ĐÚNG điểm trong danh sách top 20 (tools/diem-do-ktd.py ghi khu_thi_dau[].do/.san vào du-lieu.json; tinh-diem.js dùng do, món ngoài danh sách luôn dưới món #20). Top 1 khớp 495/495 ô; Phòng Hòa Nhạc 79.144 (ảnh 79.145), Noel 67.826 (ảnh 67.827). 46 tên trong danh sách web chưa có món. Commit main f3fd1cb6.
- 13/12/2026: bà chốt Phối đồ LUÔN ĐEO ĐỦ trang sức (itTs=false), lên web commit 9080cade. Ải hội: bà chốt KHÔNG lấy đúng điểm danh sách, chỉ cần đúng trọng số/tag/cách xếp (bản ở nhánh dev 974665f8, top 1 khớp 97,7%, chờ "đẩy"). Đang chờ bà: (1) KTĐ có bỏ lấy đúng điểm danh sách không (bỏ thì top 1 465/495); (2) tag của trang sức có bị trừ theo số trang sức không (bên kia: chỉ trừ phần thuộc tính, tag cộng đủ) → cần ảnh tổng điểm trong game để kiểm.
- 13/12/2026: kiểm ải 14-1 Họp Báo Nhãn Hiệu Thể Thao (tag Vận động +7.500) với ảnh bà gửi: top 1 khớp 30/30 ô (cả web đang chạy lẫn bản dev), tổng đồ + hồn: web 77.547 / ảnh 77.532 (lệch 0,02%). Ảnh tính "Phụ kiện 50.296 × 0,4" → TAG CỦA TRANG SỨC CŨNG BỊ TRỪ như web mình (xong câu hỏi số 2). Da tính vào trang sức, Trang điểm và hồn tính vào đồ chính: giống web. Web chưa cộng điểm kỹ năng (SP).
- 13/12/2026: bà chốt BỎ QUA điểm kỹ năng (SP), web chỉ tính điểm bộ đồ.
- 13/12/2026: ĐÃ ĐẨY bản sửa Ải hội lên web (commit 089e60c4): tag từng món, số theo mã món, 4 món sửa ô; không lấy đúng điểm danh sách. Còn chờ: KTĐ có bỏ lấy đúng điểm danh sách không.
- 13/12/2026: bà chốt KTĐ "điểm giống nhưng không cần 100%, top món giữ nguyên" → GIỮ cách lấy điểm danh sách cho KTĐ (top 1 495/495). Phát hiện lỗi đang có trên web: bước hạ điểm món không lọt top 20 hạ nhầm cả món có điểm đo (vd Năm Tháng Phôi Phai ×0,735). Đã sửa ở dev (commit d41cbdf4): không hạ món có điểm đo, nới trần SSS lên 600 (có món SSS ~458), thử bỏ/thêm tag từng bước. Ải hội chỉ dùng công thức: 100% món trong 1%, top 1 4.524/4.620 (97,9%); KTĐ không dùng danh sách: 468/495. ĐÃ ĐẨY lên web 15/12/2026 (main d117fca5).
- 13/12/2026: bà yêu cầu KTĐ "khớp hết 495" → KTĐ bỏ lấy điểm danh sách (xóa khu_thi_dau[].do/.san), chỉ dùng công thức + sửa dữ liệu: top 1 khớp **495/495** (561/561 nếu tính cả 2 ải có tag Đẹp Thanh Tú/Đẹp Tuyệt Trần). Sửa: (1) tag-mon.json: thêm tag Trung cổ cho 266 món (game cộng tag, wiki thiếu), bỏ 9 tag sai (Gậy Năng Lượng, Trúc An Khang chỉ 1 tag; 7 món không có tag); game cộng tối đa 1 tag/món ở 2 ải này, công thức không đổi; (2) ai-hoi.json: 52 món đổi tag Cổ tích → Lolita (vắng mặt ở mọi ải có tag Cổ tích); (3) du-lieu.json: món có số cũ cao hơn món #20 ở ải mà nó không lọt top → giải lại số (vd Đêm Tĩnh Lặng 22653, Hướng Sinh, Thơ Bất Diệt, Ước Hẹn Tuổi Thơ, Câu Đố Trùng); 15 cặp sát điểm giải theo thứ tự danh sách (số lẻ 1 chữ số thập phân). Ải hội công thức: top 1 4.524 → 4.550/4.620 (98,5%), 99,9% món trong 1%. KTĐ từng món: lệch TB 0,08%, 99,7% trong 1%. Mã tag nội bộ (Che=Sườn xám, Got=Gothic, Eur=Âu cổ…) chỉ nằm trong file, web hiện tên tiếng Việt. ĐÃ ĐẨY lên web 15/12/2026 (main d117fca5).
- 15/12/2026: bà chốt trang trí theo mùa (trang-tri.js): tuyết rơi kèm icon. Noel (ông già Noel, kẹo gậy, tất, cây thông, hộp quà, bông tuyết, sao) từ 1/12 tới hết 26/12; Happy New Year (confetti màu, pháo hoa, ly sâm panh, sao, chữ năm mới) từ 27/12 tới hết 6/1 (bà xác nhận giữ 6/1 ngày 15/12). Giao diện sáng: tuyết đổi xanh băng nhạt có viền. Máy bật giảm chuyển động thì không hiện. Xem thử ngoài mùa: ?trangtri=noel / ?trangtri=namoi. Icon tự vẽ (ảnh mẫu bà gửi có bản quyền). ĐÃ ĐẨY (main d117fca5).
- 15/12/2026: bà chốt thêm: mỗi tab (nav.marks) có icon trang trí dán góc; bấm tab thì bung ~12 icon ngẫu nhiên tại chỗ bấm (bay tỏa, rơi mờ dần ~1 giây, tự xóa). Đổi theo mùa Noel/Năm mới cùng trang-tri.js. ĐÃ ĐẨY (main d117fca5).
- 15/12/2026: bà xin đổi mốc tích KC không cần xóa chọn lại → mỗi sự kiện để dành lấy từ dự đoán có ô "Mốc:" ngay trong dòng, đổi là tính lại + lưu luôn (ddMocs dùng chung với khung chi tiết). Đã thử: Tết 2027 Siêu Hiếm 29.500 → Bộ cuối 15.900 đổi đúng tên, số KC, lưu máy. Thêm ảnh thu nhỏ ở đầu mỗi dòng để dành: ảnh sự kiện + ảnh bộ của mốc đang chọn (bộ có giá = số KC mốc, ưu tiên bộ chính), đổi mốc thì ảnh bộ đổi theo. ĐÃ ĐẨY lên web 15/12/2026.
- 15/12/2026: admin › Lượt truy cập báo "statement timeout". Sửa supabase/07-thong-ke-chi-tiet.sql: tìm lần vào đầu của mỗi máy bằng chỉ mục (không quét cả lịch sử), thêm chỉ mục ngày cho so_tay/chat/chat_bao/feedback, analyze page_views. Tui KHÔNG vào được database web (tài khoản Supabase kết nối là dự án khác) → bà đã chạy trong SQL Editor 15/12/2026, thống kê tải lại được.
- 15/12/2026: bà báo mặc Ánh Nắng Thu (Da, 82768) thì mất Bài Ca Màu Xanh (Áo khoác, 31032). Thêm du-lieu.json › xung_dot [[mã A, mã B]] (cặp không mặc chung). Phối tự động: cả hai cùng được chọn thì thử giữ từng món, ô kia lấy món kế tiếp, giữ cách tổng cao hơn. Tự đổi tay: món chọn sau thắng, món kia gỡ ra và ô đó lấy món kế tiếp. Đã thử 3 ca phối tự động + đổi tay qua lại đều đúng. CHƯA ĐẨY. Có cặp khác thì thêm vào xung_dot.
- 15/12/2026: Phối đồ › Ải hội: ô Chặng thu nhỏ, dãy nút Ải nằm cùng hàng (điện thoại hẹp thì Ải tự xuống dòng). CHƯA ĐẨY.

## 15/12/2026 – Ải hội trên điện thoại: ô sổ xuống (ĐÃ ĐẨY 15/12)
- Màn ≤600px: Ải là ô sổ xuống giống Chặng (`#hoiAiSel`), ẩn nút. Máy tính vẫn dùng nút.
- Kiểm: 390px chọn 6-4 → hiện "Ải 6-4 · Chân Mây Hoa Gấm"; 1280px vẫn hiện nút. Đạt.

## 15/12/2026 – Tủ đồ: bấm ô đếm để lọc (ĐÃ ĐẨY)
- Bấm ô Tóc/Đầm/…/Trang sức ở khung "món trong tủ" → danh sách lọc đúng ô đó, cuộn xuống danh sách. Bấm "Hồn đom đóm" → mở tab Hồn.
- Thêm lựa chọn "Trang sức" (gộp mọi phụ kiện) vào ô lọc ô đồ.
- Kiểm (tủ mẫu): Giày 596=596, Tóc 730=730, Trang sức 2.923=2.923, không lỗi. Đạt.

## 15/12/2026 – Dây treo đầu trang (ĐÃ ĐẨY)
- Noel: vòng lá tròn xanh + nơ đỏ + quả châu đỏ + đèn màu nhấp nháy. Năm mới (27/12–6/1): dây kim tuyến vàng + sao vàng + chấm sáng nhấp nháy. Bà duyệt bản lá tròn (lá dài trông giả).
- Dây nằm ở đỉnh trang (cuộn theo trang, không cố định), cao 44px.

## 16/12/2026 – Nhạc nền Noel (đã làm sẵn trên nhánh thử 17/12, chờ duyệt)
- Tác quyền: bài nhạc có 2 lớp quyền (bản nhạc + bản thu). Web miễn phí vẫn phải xin phép nếu dùng bài/bản thu còn bảo hộ (VN: Luật SHTT, VCPMC). Không dùng: All I Want for Christmas, Last Christmas, Jingle Bell Rock, bản thu lấy từ YouTube/Spotify.
- Đề xuất: tui tự phối giai điệu đã hết bảo hộ (Jingle Bells 1857, We Wish You a Merry Christmas, Deck the Halls…) kiểu hộp nhạc → không dính bản thu của ai. Phương án phụ: nhạc Kevin MacLeod (CC BY, phải ghi tên tác giả).
- 16/12: bà KHÔNG chọn tự phối → dùng nhạc Kevin MacLeod (incompetech.com, CC BY 4.0, FAQ: dùng được, phải ghi "Tên bài – Kevin MacLeod (incompetech.com) – CC BY 4.0"). Đã gửi 6 bài nghe thử: Jingle Bells (Calm), We Wish You a Merry Christmas, Deck the Halls A, Oh Christmas Tree, Silent Night, Nouvelle Noel. Chờ bà chọn bài.
- Nút bật nhạc cạnh nút sáng/tối, mặc định TẮT (trình duyệt chặn tự phát), nhớ lựa chọn, chỉ hiện mùa Noel/Năm mới. Đã gửi nhạc mẫu Jingle Bells hộp nhạc 37s + ảnh nút.

## 17/12/2026 – Phiên tự chạy (bà vắng)
- Rà soát: 9 mục × máy tính/điện thoại không lỗi trang, không tràn ngang; 140 ải hội + KTĐ + cốt truyện không lỗi chữ; lịch 481 dòng không trùng / không ngày sai; ảnh dự đoán đủ. Tải trang <1s (máy thử).
- ĐÃ ĐẨY (7bb3e1f3): mô tả web ghi "phối đồ cho Ải hội" (KTĐ đang đóng); sitemap lastmod 2026-12-17.
- ĐÃ ĐẨY 17/12: nhạc nền mùa lễ trong trang-tri.js + thư mục nhac/ (3 bài Kevin MacLeod: Jingle Bells (Calm), We Wish You a Merry Christmas, Deck the Halls A; 96kbps, tổng ~6,3MB, chỉ tải khi bấm). Nút nốt nhạc cạnh nút sáng/tối, mặc định tắt, nhớ lựa chọn (bật lần trước → phát lại ở lần bấm đầu), ghi công ở chân trang + chữ khi rê nút. Màn ≤380px thu nút 36px; 320px vẫn rớt hàng (hiếm). Bà duyệt đẩy 17/12.
- ĐÃ ĐẨY 17/12: Phối đồ mặc định Ải hội cho người chơi khi KTĐ đang đóng (trước đó người mới vào là gặp ngay thông báo "đang điều chỉnh"). Máy chủ web (baotri/đăng nhập dua) vẫn mặc định KTĐ. Không lưu vào máy nên mở lại KTĐ là tự về như cũ.
- ĐÃ ĐẨY 17/12: thanh tab đáy điện thoại: sticker Noel thu còn 13px ở góc trên tab (trước to, đè chữ); bông tuyết sticker có viền ở giao diện sáng (trước trắng trên trắng, không thấy); máy bật giảm chuyển động thì đèn vòng lá cũng thôi nhấp nháy.
- Kiểm KTĐ với file top 20 game: top 1 khớp 502/503 ô; lệch duy nhất: hồn ải Ngọn Lửa Ngày Đông (web Thư Lam Phượng, game Kho báu chân thành) → công thức hồn, chờ bà quyết. File game viết đúng "Kho báu chân thành" chữ thường → 6 tên hồn viết thường là đúng game, không sửa.
- Báo, không tự sửa: màu chữ nhãn phong cách (pc1, pc2…) và vài chữ phụ giao diện tối dưới chuẩn tương phản 4,5; thẻ meta lạ "claude:viewport-fit-sides" trong index.html.

## 17/12/2026 – Điểm hồn ải Ngọn Lửa Ngày Đông (ĐÃ ĐẨY lên web 17/12, main a2016b24)
- Bà nói game lấy Kho báu chân thành mới chuẩn. Web tính Kho báu chân thành = 3.390, khớp ĐÚNG game (+3390) → công thức hồn không sai.
- Web chọn Thư Lam Phượng (3.416) chỉ khi bật "Toàn bộ đồ". Số thuộc tính Thư Lam Phượng khớp chính xác 7 ải nó có mặt trong file game.
- File top 20 thiếu nhiều hồn mà web tính cao (vd Thời Đại Huy Hoàng có ở Ngọn Lửa nhưng vắng ở Vận Động dù web tính 3.362 > ngưỡng 2.400) → nhiều khả năng danh sách game chỉ gồm hồn bà có lúc chụp, nên hồn vắng mặt không có nghĩa là điểm thấp. Luật "thuộc tính ngược phía" đã thử: 279 hồn có thuộc tính ngược vẫn khớp, không phải nguyên nhân.
- 17/12: bà có Thư Lam Phượng. Đã thử luật trừ điểm thuộc tính ngược phía (mức 0,5/1/2) → hồn có mặt khớp 0/279, sai; không phạt thì khớp 278/279. Đã thử phân biệt theo trọng số thuộc tính ngược (có phải trọng số lớn nhất, số thuộc tính ngược) → không tách được nhóm vắng. Chưa tìm ra luật; nhiều hồn bà có (Thời Đại Huy Hoàng, Đôi Cánh Ước Mơ…) cũng vắng ở nhiều ải dù web tính cao hơn ngưỡng xa → nghi danh sách hồn trong file không đủ.
- ĐÃ TÌM RA (ảnh Thư Lam bà gửi: kỹ năng "Lông Mềm Mại: Thanh lịch +1500"): điểm thưởng của hồn là KỸ NĂNG gắn với 1 thuộc tính, chỉ cộng khi chủ đề có thuộc tính đó. Ngọn Lửa không có Thanh lịch → Thư Lam chỉ ~1.916 → game chọn Kho báu chân thành.
- Đã suy thuộc tính kỹ năng cho 97/98 hồn bà có, từ file top 20 KTĐ + 140 ải hội (157 ải): 60 hồn chắc chắn 1 thuộc tính, 37 hồn còn vài khả năng nhưng khả năng nào cũng cho điểm như nhau ở cả 157 ải (lấy khả năng đầu nằm trong thuộc tính hồn). 66 hồn bà chưa có → chưa biết kỹ năng, giữ luật cũ (luôn cộng).
- Dữ liệu: hon.json thêm "kn": {mã hồn: chỉ số thuộc tính}. Code: tinh-diem.js diemHon bỏ thưởng nếu trongSo[kn] = 0; index.html nạp kn. Bản BAN 20261217b, tinh-diem.js?v=20261217b.
- Kiểm (chạy code thật tinh-diem.js): điểm từng hồn khớp game 3139/3140; hồn top 1 khớp 154/157, 3 ải còn lại (Hội 10-5, 11-3, 16-4) game cũng bằng điểm/chênh 1 điểm giữa Hươu Cửu Sắc và Thời Đại Huy Hoàng → coi như đạt. Hồn vắng mặt mà web tính vượt ngưỡng: luật cũ 926 chỗ → luật mới 2 chỗ. Ngọn Lửa trên web giờ ra Kho báu chân thành +3.390 = game.
- Ảnh game xác nhận đúng 2/2 hồn tui suy ra: Thư Lam Phượng = Thanh lịch +1500, Kho báu chân thành = Năng động +1500 (kỹ năng Trúc Nguyện); bậc thuộc tính trong hon.json cũng khớp ảnh.
- Ảnh Tịch Mịch: kỹ năng Đêm Sao = Trong sáng +800 (không phải 850 theo tim) → đã sửa hon.json (thuong 800, kn Trong sáng). Giờ 98/98 hồn bà có đã có kỹ năng; điểm từng hồn khớp game 3140/3140.
- Bà duyệt "Đẩy" → đã đẩy main a2016b24.
- 17/12: bà gửi kỹ năng 13 hồn 3 tim (chưa có): Kết Hợp QP, Vô Huyền Âm TS, Khế Ước Trăng Sao DT, Cung Kiên Cường MM, Gậy Hoàng Hôn TL, Lông Kim Cương TT, Nước Thu QP, Nhành Liễu TS, Nguyệt Lan TS, Sáo Ngọc TT, Vật Trong Tay TL, Nón Hoàn Hảo QP đều +800; Chìa Hoàn Vũ QP +500. Đã nhập hon.json (thuong + kn), cả 13 thuộc tính kỹ năng đều nằm trong thuộc tính hồn. Còn 53 hồn 1–2 tim chưa có kỹ năng. Ghi nhận: hồn 3 tim đo được toàn 800 (Tịch Mịch cũng 800), trong khi mặc định theo tim là 850 → nếu muốn đổi mặc định 3 tim thành 800 phải hỏi bà (đổi hệ số). Muốn chắc 66 hồn chưa có: gửi ảnh chi tiết kỹ năng hồn.
- 17/12 bà chốt mức thưởng kỹ năng theo tim: 1 tim 200, 2 tim 500, 3 tim 800 (riêng Chìa Hoàn Vũ 500). Bà chốt thêm 4 tim 1200, 5 tim 1500 → THUONG_TIM {1:200,2:500,3:800,4:1200,5:1500} (trước 50/450/850/1225/1500). Mọi hồn 4–5 tim đã có thưởng riêng đo từ game nên điểm không đổi. Ngoại lệ (bà xác nhận): Nỏ Trầm Tư 4 tim Quý phái +800 (đã sửa từ 801; trước thuộc nhóm còn vài khả năng, nay chắc chắn), Lông Vũ Cô Đơn 5 tim Quý phái +1200. Chỉ ảnh hưởng 53 hồn 1–2 tim chưa có thưởng riêng; kiểm vẫn 3140/3140. Lưu ý: vài hồn 2–3 tim có thưởng riêng giải từ số đo (vd 451, 453, 832, 852) chưa đổi vì đang khớp game.
- 17/12 bà gửi kỹ năng hồn 2 tim (theo danh sách 29 hồn, tới số 15 + Cánh Hồi Sinh), đều +500: Mộng Ngàn Năm QP, Âm Thanh Mê Hoặc TS, Cánh Hồi Sinh TL (trước đoán ĐG), Huy Chương TT, Sách Ngọt Ngào DT, Tên Trừng Phạt MM, Phép Thuật Thơ Ngây TL, Tinh Linh Cây TT, Bóng Dáng Chân Thật QP, Mèo-Gặp Gỡ TL, Tuyết Đêm QP, Khúc Dạo Đầu QP, Kẻ Sầu Muộn GC, Bùa Cá Đồng ĐG, Đậu Tương Tư TS, Lửa Hồi Ức TL. Đã nhập kn (126 hồn có kỹ năng). Cánh Hồi Sinh: bà chốt +500 → đã sửa 451→500 ; ảnh game xác nhận bậc ĐG A, TL S, DT B, TS B, GA B + Lông Mềm Mại TL +500. Chỉ số chi tiết cũ [166,211,133,133,133] bị cao (giải kèm thưởng 451) → hạ đều ~3% thành [161,205,129,129,129] → Hội 7-1 ra đúng 2.168, kiểm 3140/3140. Lưu ý: 8 hồn 2 tim khác có thưởng giải ~450 (Lạc Bước 447, Tiếng Hươu Kêu 457, Vị Ngọt 451, Dao Đen 446, Nhớ Mãi 453, Gấu Ngọc Trai 450, Thuở Thơ Ấu 453; Giấc Mơ Vô Tư 498) cũng có thể cùng lỗi này → bà duyệt "Sửa 7 hồn": đặt thưởng 500, hạ đều chỉ số theo bình phương nhỏ nhất (hệ số 0,968–0,977), lệch tối đa 15 điểm (<1%), kiểm 3140/3140. Nhận xét: hồn 2 tim có chỉ số thật ≈97% mức bậc chuẩn. Bà nhắc "500 là 500" → đã làm tròn TẤT CẢ thưởng lẻ về đúng mức theo tim (2→500, 3→800, 4→1200): Giấc Mơ Vô Tư + 29 hồn 3–4 tim (vd Tinh Vân 852, Đơn Độc 826, Hươu Thần Kỳ 1201…), chỉ số co giãn theo bình phương nhỏ nhất (hồn 3 tim từng có thưởng ~850 → chỉ số tăng ~2–4%). Lễ Nhạc Đầu giải riêng từng chỉ số → [181,233,143,151,136]. Kiểm 3140/3140, lệch lớn nhất <1%. QUY TẮC: thưởng hồn chỉ dùng số tròn đúng như game (chỉ có 200/300/500/800/1200/1500 theo bà; ngoại lệ theo hồn bà đưa), không lưu số giải lẻ. Ghi chú cũ: đổi 500 thì ải Hội 7-1 web 2.219 vs game 2.168 (giữ 451 → 2.170 khớp) → nghi chỉ số thuộc tính lưu của nó hơi lệch; chờ bà xem. Đợt 2 (số 16–29): Còi Trúc TT, Buổi Đêm GC, Lăng Kính Sao TS, Bích Tiêu Ngâm TL, Song Sinh TS, Huy Hiệu Kỳ Vọng QP, Vương Miện Màu QP, Thiên Cơ Biến TT, Băng Biển MM, Trái Tim Bất Diệt ĐG, Hàng Lang Ký Ức TL, Thơ Tường Vi QP đều +500; Chim Hót Ban Mai QP +200 (ngoại lệ). Mở Đầu Sử Thi: bà chưa thấy trong game → chưa có kỹ năng. 139 hồn có kỹ năng; còn Mở Đầu Sử Thi + 24 hồn 1 tim.

- 19/12/2026: Phối đồ › Ải hội (máy tính): hàng Chặng + Ải đưa lên cùng hàng, bên phải ô Loại ải; tên ải + thanh trọng số vẫn full ngang bên dưới. Điện thoại giữ nguyên. Đã kiểm 1280/390, 3 loại ải, không lỗi.
- 19/12/2026: Đồng bộ bố cục khung chọn cho cả 3 loại ải (máy tính): ô thứ 2 (Chủ đề KTĐ / Chặng cốt truyện / Chặng+Ải hội) nằm bên phải ô Loại ải; thanh trọng số trải ngang bên dưới. Ải cốt truyện giờ cũng dùng khổ rộng (kết quả nằm dưới thay vì bên phải). Điện thoại giữ nguyên.
- 19/12/2026: Lỡ commit 12 ảnh chụp thử (hc/hk/ht, m_h*.png) lên main khi đẩy 2 lần trên; đã xóa (43e9bc31, 7e3f19db). Bài học: script chụp thử phải ghi vào scratchpad bằng đường dẫn tuyệt đối, kiểm `git diff --stat` trước khi commit main.
- 19/12/2026: Nút lên đầu trang: khi khung thông báo (.gybao) che nút (điện thoại) thì nút tự nổi lên trên khung; đóng khung thì về chỗ cũ. Còn tồn tại sẵn: 2 nút #toTop trùng nhau trong index.html (cái thứ 2 không dùng) — đã báo bà, chưa xóa.
- 19/12/2026: **@ nhắc tên trong chat** (bà duyệt, không cần SQL): gõ @ hiện tên người vừa nhắn để chọn (↑↓ Enter/Tab, Esc đóng); nút "↩ Nhắc" dưới tin người khác; @tên tô màu, tin nhắc mình viền cam + nhãn "🔔 nhắc bạn"; đang ở mục khác + đã đăng nhập sổ thì 90 giây kiểm 1 lần → chấm đỏ ở nút Chat + khung "X vừa nhắc bạn" (Xem tin nhảy tới đúng tin). Hạn chế: chỉ báo khi đang mở web; mỗi lần xem 60 tin gần nhất; chỉ báo lời nhắc trong 3 ngày. Kiểm 30/30 đạt (1280 + 390). Đã đẩy lên web 19/12/2026.

## 19/12/2026 – Nút chép tên món ở Phối đồ (nhánh thử `claude/chep-ten-mon`, chờ đẩy)
- Người chơi (chat) xin nút chép tên ở Khu Thi Đấu / Ải hội để dán vào ô tìm trong game, đỡ gõ tay.
- Mỗi thẻ món + thẻ hồn ở kết quả phối có nút ⧉ (góc dưới phải): bấm là chép tên, hiện "Đã chép: …"; không mở/đóng thẻ.
  Trong danh sách món thay thế (bấm thẻ) mỗi dòng cũng có ⧉. Trình duyệt chặn clipboard thì chép kiểu cũ.
- Điện thoại: thẻ chừa 1 dải dưới cho nút để tên không bị ép xuống nhiều dòng. Thống kê bấm ghi "Chép tên món".
- Đã thử (iPhone + máy tính, Ải hội): 32 nút; bấm chép đúng tên vào clipboard, thẻ không bị mở; chép trong danh sách thay thế đúng tên.
