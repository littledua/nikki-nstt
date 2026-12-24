-- Kho D1 "nikki-diary" (Cloudflare). Đợt 1 (24/12/2026): đồ mới người chơi báo khi web chưa nhận ra món.
create table if not exists do_moi (
  khoa text primary key,                -- loại đồ|tên, bỏ dấu: cùng món thì gộp 1 dòng
  ten text not null, noi text not null,
  anh text not null default '',         -- ảnh cắt của món (JPEG, data URL)
  tt integer not null default 0,        -- 0 chưa xử lý · 1 đã thêm · 2 bỏ qua
  tao integer not null, luc integer not null,
  mon integer                           -- mã món trên web, có thì tự vào tủ người báo
);
create table if not exists do_moi_bao (
  ma text not null, khoa text not null, -- ma = mã ngẫu nhiên máy người báo giữ để nhận tin "đã thêm"
  ai text not null,                     -- băm IP + muối riêng, đổi theo ngày: chỉ để đếm và chặn gửi quá nhiều
  luc integer not null,
  nguoi text not null default '',       -- tên người báo tự điền
  tu text not null default '',          -- báo từ nhập 'anh' hay 'video' (24/12/2026); trống = báo trước khi có cột này
  primary key (ma, khoa)
);
create index if not exists do_moi_bao_khoa on do_moi_bao (khoa);
create index if not exists do_moi_bao_ai on do_moi_bao (ai);
create index if not exists do_moi_bao_luc on do_moi_bao (luc);
-- Thư góp ý chép từ Supabase (bảng feedback); giờ giữ nguyên dạng chữ ISO
create table if not exists gop_y (id text primary key, tao text not null, ten text, noi_dung text not null, trang text, da_xem integer not null default 0, da_sua integer not null default 0, tra_loi text, da_sua_luc text);
create table if not exists cau_hinh (k text primary key, v text not null);
insert or ignore into cau_hinh values ('muoi', lower(hex(randomblob(16))));
-- Bản chép từ Supabase (24/12/2026), chưa dùng cho người chơi. Không có PIN và mã khôi phục. page_views chưa có chỉ mục để đỡ tốn lượt ghi
create table if not exists so_tay (ma text primary key, du_lieu text, quan_tri integer not null default 0, tao_luc text not null, sua_luc text not null) without rowid;
create table if not exists chat (id integer primary key, ma text not null, noi_dung text not null, tao_luc text not null, an integer not null default 0, bao_cao integer not null default 0);
create table if not exists chat_cam (ma text primary key, ly_do text, luc text not null) without rowid;
create table if not exists chat_tu (tu text primary key) without rowid;
create table if not exists page_views (id integer primary key, visitor text, path text, loai text, chi_tiet text, thiet_bi text, nguon text, created_at text not null);
-- Đếm lượt nhờ AI đọc tên món trong ngày (ai = mã băm của máy, đổi mỗi ngày)
create table if not exists ai_dung (ngay text not null, ai text not null, n integer not null, primary key (ngay, ai)) without rowid;
