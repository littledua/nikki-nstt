-- Cho trang quản trị chép dần sổ người chơi, chat và lượt truy cập sang Cloudflare (bà duyệt 24/12/2026).
-- Chỉ ĐỌC, không sửa hay xóa gì. Chỉ admin gọi được. KHÔNG trả PIN và mã khôi phục.
-- Chạy 1 lần trong Supabase › SQL Editor (dán cả file rồi bấm Run). Chạy lại cũng không sao.
-- Chạy xong: trang #admin › Cài đặt › Chép sang Cloudflare › Chép tiếp.

create or replace function public.chep_cf(p_bang text, p_sau text default null, p_so int default 200) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare kq jsonb; moc timestamptz;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'chỉ admin'; end if;
  if p_bang = 'dem' then
    return jsonb_build_object('so_tay', (select count(*) from public.so_tay), 'chat', (select count(*) from public.chat), 'page_views', (select count(*) from public.page_views));

  elsif p_bang = 'so_tay' then -- theo giờ sửa: lần sau chỉ chép sổ mới đổi. Mỗi lần khoảng 0,5 MB; sổ quá 1,5 MB để trống phần dữ liệu
    select jsonb_build_object('n', count(*), 'sau', (array_agg(b.sua_luc::text || '|' || b.ma order by b.sua_luc desc, b.ma desc))[1],
        'ds', coalesce(jsonb_agg(jsonb_build_object('ma', b.ma, 'du_lieu', case when b.nang < 1500000 then b.du_lieu end, 'quan_tri', b.quan_tri::int, 'tao_luc', b.tao_luc, 'sua_luc', b.sua_luc)), '[]'::jsonb)) into kq
      from (select a.*, sum(a.nang) over (order by a.sua_luc, a.ma) - a.nang as truoc
        from (select s.ma, s.du_lieu, s.quan_tri, s.tao_luc, s.sua_luc, octet_length(s.du_lieu::text) as nang from public.so_tay s
          where p_sau is null or (s.sua_luc, s.ma) > (split_part(p_sau, '|', 1)::timestamptz, split_part(p_sau, '|', 2))
          order by s.sua_luc, s.ma limit p_so) a) b
      where b.truoc = 0 or b.truoc + b.nang < 500000;

  elsif p_bang = 'chat' then
    select jsonb_build_object('n', count(*), 'sau', max(c.id)::text, 'ds', coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb),
        'cam', (select coalesce(jsonb_agg(to_jsonb(m)), '[]'::jsonb) from public.chat_cam m), 'tu', (select coalesce(jsonb_agg(t.tu), '[]'::jsonb) from public.chat_tu t)) into kq
      from (select id, ma, noi_dung, tao_luc, an::int as an, bao_cao from public.chat where id > coalesce(p_sau::bigint, 0) order by id limit p_so) c;

  elsif p_bang = 'page_views' then -- chép theo giờ, lấy trọn các lượt cùng thời điểm cuối để không sót, chừa 1 phút mới nhất
    select max(x.created_at) into moc from (select created_at from public.page_views
      where created_at > coalesce(p_sau::timestamptz, '-infinity') and created_at < now() - interval '1 minute' order by created_at limit p_so) x;
    select jsonb_build_object('n', count(*), 'sau', moc::text, 'ds', coalesce(jsonb_agg(to_jsonb(v) order by v.created_at), '[]'::jsonb)) into kq
      from (select visitor, path, loai, chi_tiet, thiet_bi, nguon, created_at from public.page_views where created_at > coalesce(p_sau::timestamptz, '-infinity') and created_at <= moc) v;
  else raise exception 'sai bảng'; end if;
  return kq;
end $$;

revoke all on function public.chep_cf(text, text, int) from public, anon;
grant execute on function public.chep_cf(text, text, int) to authenticated;
notify pgrst, 'reload schema';
