# Quy tắc làm việc với Nikki Diary

## Tính năng mới: rà soát → plan → minh họa → chờ duyệt rồi mới code

Khi được nhờ làm tính năng mới (hoặc thay đổi lớn về giao diện / dữ liệu):

1. **Rà soát:** đọc code và dữ liệu liên quan, nói rõ hiện trạng (đã có gì, thiếu gì).
2. **Plan:** đưa kế hoạch cụ thể: làm gì, chia bước nào, hạn chế gì, cần chủ web làm gì (vd chạy SQL).
3. **Minh họa:** kèm minh họa giao diện (phác thảo, ảnh hoặc trang mockup bấm thử).
4. **Chờ duyệt:** hỏi các điểm cần chốt và **chờ chủ web đồng ý rồi mới bắt đầu code**.

Sửa lỗi nhỏ, sửa chữ, chỉnh dữ liệu theo yêu cầu rõ ràng thì làm luôn, không cần qua các bước trên.

## Cách viết code (6 bước, bà chốt 13/12/2026)

1. **Làm rõ giả định:** yêu cầu chưa rõ → liệt kê các cách hiểu → hỏi lại → rồi mới làm.
2. **Thu gọn phạm vi:** code càng ngắn càng tốt (200 dòng rút được còn 50 thì rút).
3. **Chỉ sửa đúng chỗ cần:** ít thay đổi nhất có thể, mỗi dòng sửa phải có lý do cụ thể.
4. **Chỉ dọn code thừa do chính mình tạo ra:** thấy code thừa có sẵn thì báo, không tự xóa.
5. **Biến yêu cầu thành bài kiểm tra:** tạo bài thử tái hiện lỗi, có tiêu chí Đạt / Chưa đạt rõ ràng.
6. **Vòng lặp kiểm chứng:** lập kế hoạch → viết code → kiểm tra → chưa đạt thì làm lại → đạt mới đẩy lên.

## Ghi chú đã chốt

- Mọi kết quả, quyết định chủ web đã chốt, số liệu đo/kiểm và việc đang chờ: **luôn tự cập nhật vào `GHI-CHU-DA-CHOT.md`** mỗi khi làm xong một việc hoặc có điều mới được chốt (không đợi nhắc).
- Đầu mỗi phiên làm việc: đọc `GHI-CHU-DA-CHOT.md` trước.

## Khác

- Trả lời bằng tiếng Việt, xưng "tui", gọi chủ web là "bà".
