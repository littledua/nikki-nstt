/* nikki-diary.pages.dev: máy chủ của Nikki Diary trên Cloudflare (Pages + D1). Bảng ở bang.sql.
   Đợt 1 (24/12/2026): báo đồ mới. Trang web vẫn ở GitHub Pages, mở địa chỉ này thì chuyển sang đó. */
const WEB = 'https://littledua.github.io/nikki-nstt/', NGUON = ['https://littledua.github.io', 'https://nikki-diary.pages.dev'];
const SB = 'https://yxlrhuzkgdigoacowsee.supabase.co', SB_KEY = 'sb_publishable_mUagOfOiaQ2AeIYJ3XVIqQ_fYmBXtX1'; /* khóa công khai, giống trong index.html */
const MOI_NGAY = 90, CA_NGAY = 5000, UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, ANH = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
const khoa = t => t.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[^a-z0-9]/g, '');
const chu = (t, n) => typeof t === 'string' ? t.replace(/[\s\u0000-\u001f]+/g, ' ').trim().slice(0, n) : '';
class Loi extends Error { constructor(ma, t) { super(t); this.ma = ma; } }

async function docThan(req, max) {
  const t = await req.text(); if (t.length > max) throw new Loi(413, 'qua_lon');
  try { const j = JSON.parse(t); if (j && typeof j === 'object') return j; } catch (e) {} throw new Loi(400, 'sai_dang');
}
async function maNguoi(req, env) {
  const { v } = await env.DB.prepare("select v from cau_hinh where k='muoi'").first(), ngay = new Date().toISOString().slice(0, 10);
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v + ngay + (req.headers.get('CF-Connecting-IP') || '')));
  return [...new Uint8Array(b)].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
}
/* Quyền admin: hỏi lại Supabase bằng phiên đăng nhập của trang quản trị */
async function phaiAdmin(req) {
  const t = req.headers.get('Authorization') || ''; if (!/^Bearer \S+$/.test(t)) throw new Loi(401, 'chua_dang_nhap');
  const r = await fetch(SB + '/rest/v1/rpc/is_admin', { method: 'POST', headers: { apikey: SB_KEY, Authorization: t, 'Content-Type': 'application/json' }, body: '{}' });
  if (!r.ok || await r.json() !== true) throw new Loi(403, 'khong_co_quyen');
}

async function bao(req, env) {
  const j = await docThan(req, 700000), luc = Date.now();
  if (!UUID.test(j.ma) || !Array.isArray(j.mon) || !j.mon.length || j.mon.length > 30) throw new Loi(400, 'sai_dang');
  const mon = j.mon.map(m => ({ ten: chu(m && m.ten, 60), noi: chu(m && m.noi, 40), anh: m && typeof m.anh === 'string' && m.anh.length <= 20000 && ANH.test(m.anh) ? m.anh : '' }));
  if (mon.some(m => !khoa(m.ten) || !m.noi)) throw new Loi(400, 'sai_dang');
  const ai = await maNguoi(req, env), nguoi = chu(j.nguoi, 40), dau = luc - luc % 864e5;
  const d = await env.DB.prepare('select (select count(*) from do_moi_bao where ai=?1) a, (select count(*) from do_moi_bao where luc>=?2) b').bind(ai, dau).first();
  if (d.a + mon.length > MOI_NGAY || d.b + mon.length > CA_NGAY) throw new Loi(429, 'nhieu_qua');
  await env.DB.batch(mon.flatMap(m => { const k = khoa(m.noi) + '|' + khoa(m.ten); return [
    env.DB.prepare("insert into do_moi (khoa,ten,noi,anh,tao,luc) values (?1,?2,?3,?4,?5,?5) on conflict(khoa) do update set luc=?5, anh=case when do_moi.anh='' then excluded.anh else do_moi.anh end").bind(k, m.ten, m.noi, m.anh, luc),
    env.DB.prepare('insert or ignore into do_moi_bao (ma,khoa,ai,luc,nguoi) values (?1,?2,?3,?4,?5)').bind(j.ma, k, ai, luc, nguoi)]; }));
  return { ok: true };
}
async function traLoi(url, env) { /* máy người báo hỏi: món nào của tôi đã được thêm */
  const ds = (url.searchParams.get('ma') || '').split(',').filter(x => UUID.test(x)).slice(0, 20); if (!ds.length) return [];
  return (await env.DB.prepare('select b.ma, d.ten, d.mon from do_moi_bao b join do_moi d on d.khoa=b.khoa where d.tt=1 and b.ma in (' + ds.map(() => '?').join() + ')').bind(...ds).all()).results;
}
async function dsAdmin(env) {
  return (await env.DB.prepare('select d.*, (select count(distinct ma) from do_moi_bao b where b.khoa=d.khoa) lan, (select group_concat(distinct trim(nguoi || \' (NK-\' || upper(substr(ma,1,5)) || \')\')) from do_moi_bao b where b.khoa=d.khoa) ai_bao from do_moi d order by d.tt=0 desc, lan desc, d.luc desc limit 300').all()).results;
}
async function suaAdmin(req, env) {
  const j = await docThan(req, 2000); if (typeof j.khoa !== 'string' || ![0, 1, 2].includes(j.tt) || !(j.mon == null || Number.isInteger(j.mon) && j.mon >= 0 && j.mon < 1e6)) throw new Loi(400, 'sai_dang');
  await env.DB.prepare('update do_moi set tt=?2, mon=?3 where khoa=?1').bind(j.khoa, j.tt, j.mon || null).run(); return { ok: true };
}

/* Góp ý người chơi gửi: web lưu ở Supabase rồi gửi thêm một bản sang đây, cùng mã nên lúc chép không bị trùng */
async function gopY(req, env) {
  const j = await docThan(req, 20000), luc = new Date().toISOString(), nd = typeof j.noi_dung === 'string' ? j.noi_dung.trim().slice(0, 3000) : '';
  if (!UUID.test(j.id) || !nd) throw new Loi(400, 'sai_dang');
  if ((await env.DB.prepare('select count(*) n from gop_y where tao>=?1').bind(luc.slice(0, 10)).first()).n >= 500) throw new Loi(429, 'nhieu_qua');
  await env.DB.prepare('insert or ignore into gop_y (id,tao,ten,noi_dung,trang) values (?1,?2,?3,?4,?5)').bind(j.id, luc, chu(j.ten, 60) || null, nd, chu(j.trang, 200)).run(); return { ok: true };
}
/* Chép thư góp ý từ Supabase sang (trang quản trị tự gửi khi admin mở) */
async function chepThu(req, env) {
  const j = await docThan(req, 2000000); if (!Array.isArray(j.thu) || j.thu.length > 200 || j.thu.some(t => !t || !UUID.test(t.id))) throw new Loi(400, 'sai_dang');
  const s = (x, n) => x == null ? null : String(x).slice(0, n);
  if (j.thu.length) await env.DB.batch(j.thu.map(t => env.DB.prepare('insert into gop_y (id,tao,ten,noi_dung,trang,da_xem,da_sua,tra_loi,da_sua_luc) values (?1,?2,?3,?4,?5,?6,?7,?8,?9) on conflict(id) do update set da_xem=?6, da_sua=?7, tra_loi=?8, da_sua_luc=?9')
    .bind(t.id, s(t.created_at, 40), s(t.name, 60), s(t.message, 4000) || '', s(t.page, 200), t.seen ? 1 : 0, t.da_sua ? 1 : 0, s(t.tra_loi, 500), s(t.da_sua_luc, 40))));
  return { ok: true, so: j.thu.length };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname, g = req.headers.get('Origin');
    if (!p.startsWith('/api/')) return Response.redirect(WEB, 302);
    const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' };
    if (NGUON.includes(g)) Object.assign(h, { 'Access-Control-Allow-Origin': g, 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Max-Age': '86400' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    const lam = { 'POST /api/do-moi': () => bao(req, env), 'GET /api/do-moi/tra-loi': () => traLoi(url, env), 'POST /api/gop-y': () => gopY(req, env),
      'GET /api/quan-tri/do-moi': () => phaiAdmin(req).then(() => dsAdmin(env)), 'POST /api/quan-tri/do-moi': () => phaiAdmin(req).then(() => suaAdmin(req, env)),
      'POST /api/quan-tri/thu': () => phaiAdmin(req).then(() => chepThu(req, env)) }[req.method + ' ' + p];
    try { if (!lam) throw new Loi(404, 'khong_co'); return new Response(JSON.stringify(await lam()), { headers: h }); }
    catch (e) { if (!(e instanceof Loi)) console.error(e); return new Response(JSON.stringify({ loi: e instanceof Loi ? e.message : 'loi_may_chu' }), { status: e.ma || 500, headers: h }); }
  }
};