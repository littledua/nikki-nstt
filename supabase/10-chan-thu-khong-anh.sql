-- Chặn thư "Đồ mới" kiểu cũ (không ảnh, không ID) từ các trang web mở từ trước 15h 24/12/2026.
-- Góp ý thường vẫn gửi được. Chạy lại nhiều lần không sao. Gỡ: drop trigger chan_thu_khong_anh on public.feedback;
create or replace function public.chan_thu_khong_anh() returns trigger language plpgsql as $$
begin raise exception 'Trang web cu, hay tai lai trang'; end $$;
drop trigger if exists chan_thu_khong_anh on public.feedback;
create trigger chan_thu_khong_anh before insert on public.feedback for each row
  when (new.message like '🆕 Đồ mới: web chưa có%') execute function public.chan_thu_khong_anh();
