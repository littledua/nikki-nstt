# Bộ đọc patch: hướng dẫn cho bà

Sau mỗi patch, tool cho biết: **món nào mới, bộ nào mới hoặc thêm món, cách nhận nào đổi**.
Tool chỉ xem **tên file** trong thư mục patch và **ảnh chụp màn hình**. Không mở, không giải mã file game, không tự sửa gì trên web.

> Hiện chưa có ảnh mẫu thật của các màn Chi tiết, Cách nhận, Bộ và Điểm nên tool **chưa đọc được 4 màn đó**, cũng chưa đọc được số tổng ở đầu mục Tủ đồ.
> Bà vẫn chụp được; sau khi chỉnh theo ảnh mẫu, tool đọc lại được các ảnh cũ. Phần so tên file và thẻ Tủ đồ không cần chờ.

## 1. Cài (một lần)

1. Cài **Node.js**: vào nodejs.org, tải bản **LTS** cho Windows, bấm Next tới hết.
2. Chép cả thư mục `doc-patch` vào máy, vd `D:\doc-patch`. Bỏ file **`ten-file-patch.txt`** (danh sách ngày 6/12) vào đó.
3. Mở `cau-hinh.js` bằng Notepad, ghi thư mục patch vào giữa hai dấu nháy, dùng dấu `/`:
   `thuMuc: 'D:/patch',`
   Để trống thì tool bỏ qua bước so tên file.

Không cần API key. Cần mạng để tải dữ liệu web và bộ đọc chữ.

## 2. Mỗi lần có patch mới

1. Cho game cập nhật xong, chép thư mục patch từ Nox ra đúng chỗ đã ghi trong `cau-hinh.js` như lần trước.
2. Mở Nox, vào game.
3. Bấm đúp **`chay.bat`**. Tool làm lần lượt:
   - **So tên file:** ra danh sách mã món mới.
   - **Chụp:** gõ `m` + Enter nếu là patch mới. Gõ số 1–5 + Enter để chọn loại màn, rồi mỗi lần bấm **Enter** là chụp 1 ảnh. Gõ `q` + Enter khi xong.
   - **Đọc ảnh:** trình duyệt tự mở, đọc xong hiện bảng kết quả.

Kết quả nằm ở `dot\<ngày>\duyet.html`, bấm đúp mở lại lúc nào cũng được. Gửi cả thư mục `dot\<ngày>` cho Claude để đưa món đã duyệt lên web.
Ảnh chụp bằng cách khác thì bỏ vào `dot\<ngày>\anh\` đúng thư mục con: `tu-do`, `chi-tiet`, `cach-nhan`, `bo`, `diem`, rồi chạy lại.

**Theo dõi patch:** bấm đúp `theo-doi-patch.bat` và để cửa sổ mở. Cứ 5 phút tool xem thư mục patch **trên máy bà** 1 lần, đợi chép xong rồi báo. Đóng cửa sổ là ngừng, không tự chạy cùng Windows.

## 3. Nên đọc những gì

Web có 31.620 món và 2.138 bộ, không quét hết mỗi patch được. Thời gian dưới đây là **ước tính**, lấy 6 giây/màn khi bấm tay và 3 giây/màn khi tự lật, chưa đo trên máy bà.

| Khi nào | Đọc gì | Số màn | Ước tính |
|---|---|---|---|
| Mỗi patch | So tên file | 0 | dưới 1 phút |
| Mỗi patch | Đầu 10 mục Tủ đồ, xem tổng số món tăng bao nhiêu | 10 | 1 phút |
| Mỗi patch | Món mới: chi tiết + cách nhận (vd 60 món) | 120 | 12 phút |
| Mỗi patch | Sự kiện, shop và các bộ đang mở | khoảng 20 | 2 phút |
| Mỗi patch | Điểm món mới ở 8 chủ đề (mặc nhiều món cùng lúc) | từ 8 | 1 phút, chưa kể lúc phối đồ và chấm |
| Vài tháng 1 lần | Quét hết 2.138 bộ | 2.138 | 1,8 giờ tự lật, 3,6 giờ bấm tay |
| Không nên | Quét hết 31.620 món | 31.620 | 26 giờ tự lật |

## 4. Đọc bảng kết quả

- **Có trong patch, chưa chắc đã ra mắt:** game có sẵn hình, chưa chắc đã mở ở Việt Nam.
- **File dữ liệu đổi cỡ:** biết có gì đó đổi, không biết đổi gì.
- **Cách nhận đổi:** khác so với **lần đọc trước**. Lần đầu dùng chưa có gì để so nên mục này trống.
- **Khác chữ với web:** web ghi theo cách gọi của bà nên chưa chắc là đổi, bà xem giúp.
- **Chưa đọc:** không biết có đổi hay không, đừng hiểu là không đổi.
- **Viền vàng ⚠:** máy đọc chưa chắc, xem ảnh kèm bên cạnh.

## 5. Ảnh mẫu cần bà gửi (chụp bằng Nox, nguyên màn hình, không cắt)

1. Chi tiết 1 món quần áo **đang có**.
2. Chi tiết 1 món **chưa có**.
3. Màn hiện **điểm từng món** sau khi chấm.
4. Màn xem 1 **bộ** (thấy tên bộ và số món đã có / tổng).
5. Màn **Cách nhận** của 1 món.

Có thêm 1 ảnh **Tủ đồ** chụp bằng Nox và món có bậc **C, SSS** thì càng tốt. Kèm **vài dòng đầu của `ten-file-patch.txt`** để kiểm cách đọc danh sách.

## 6. Tự lật (chưa dùng được)

Chờ chỉnh vị trí theo ảnh mẫu. Khi đó mở cửa sổ lệnh trong thư mục này, gõ `node chup.js --tu-lat chi-tiet 30` (tối đa 30 màn), bấm phím bất kỳ để dừng. Tool chỉ chạm vị trí xem / kế tiếp / quay lại / cuộn đã chỉnh, gặp màn lạ là dừng.

## Gặp lỗi

- **Chưa thấy Nox:** mở Nox trước rồi chạy lại. Vẫn không được thì ghi đường dẫn `nox_adb.exe` vào `cau-hinh.js`, dòng `duongDan`.
- **Gần như không trùng gì với…:** ghi nhầm thư mục patch, sửa lại; tool chưa lưu gì.
- **Đọc lại ảnh cũ sau khi chỉnh cấu hình:** `node doc.js --doc-lai`
