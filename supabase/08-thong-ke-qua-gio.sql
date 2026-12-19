-- Sửa lỗi "canceling statement due to statement timeout" ở admin › Lượt truy cập khi chọn 30 / 90 ngày (19/12/2026).
-- Nguyên nhân: bảng page_views ngày càng nhiều dòng, khoảng 30 ngày phải đọc 60 ngày (so với kỳ trước) nên quá giới hạn 8 giây mặc định.
-- Cách sửa: cho vai trò "authenticated" (chỉ tài khoản admin đăng nhập mới dùng; người chơi dùng anon nên không đổi gì) chạy tối đa 60 giây.
-- Chạy 1 lần trong Supabase › SQL Editor (dán cả file rồi bấm Run). Chạy lại cũng không sao.
alter role authenticated set statement_timeout = '60s';
notify pgrst, 'reload config';
analyze public.page_views;
