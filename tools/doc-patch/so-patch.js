/* So TÊN FILE trong thư mục patch trước và sau khi game cập nhật.
   Chỉ xem danh sách (đường dẫn, cỡ, ngày sửa). KHÔNG mở, không giải mã file nào của game.
   Chạy: node so-patch.js            liệt kê 1 lần rồi so với lần trước (hoặc với mốc ten-file-patch.txt)
         node so-patch.js theo-doi   để cửa sổ mở, vài phút xem 1 lần, tải patch xong thì báo; đóng cửa sổ là ngừng */
var fs = require('fs'), path = require('path'), C = require('./chung.js');

/* Đọc danh sách tên file kiểu nào cũng được: mỗi dòng 1 đường dẫn, dấu \ hay /, có thể kèm cỡ ở đầu hoặc cuối. → Map đường dẫn → { co, ngay } */
function docDanhSach(buf) {
  var chu = buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8'), ds = new Map(); /* PowerShell hay ghi UTF-16 */
  function so(x) { return +x.replace(/[.,]/g, ''); }
  chu.replace(/^\ufeff/, '').split(/\r?\n/).forEach(function (l) {
    var m, co = null, ngay = null; l = l.trim(); if (!l || l[0] === '#') return;
    if (/^"/.test(l)) l = l.replace(/^"([^"]*)"\s*[,;]?\s*"?([\d.,]*)"?$/, '$1\t$2').trim();
    if ((m = l.match(/^(.+?)\t([\d.,]+)(?:\t(\d+))?$/))) { l = m[1]; co = so(m[2]); ngay = m[3] ? +m[3] : null; }
    else if ((m = l.match(/^(.+?)(?:\s*[,;|]\s*|\s{2,})([\d.,]*\d)$/)) || (m = l.match(/^(.+\.\w{1,8})\s+(\d+)$/))) { l = m[1]; co = so(m[2]); }
    else if ((m = l.match(/^([\d.,]*\d)(?:\s*[,;|]\s*|\s+)(.*[\\\/.].*)$/))) { l = m[2]; co = so(m[1]); }
    l = l.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, ''); if (/^[-\s]*$/.test(l) || !/[\/.]/.test(l)) return;
    ds.set(l, { co: co, ngay: ngay });
  });
  ds.forEach(function (_, k) { for (var i = k.lastIndexOf('/'); i > 0; i = k.lastIndexOf('/', i - 1)) ds.delete(k.slice(0, i)); }); /* dòng là thư mục thì bỏ */
  return ds;
}
/* Liệt kê thư mục: chỉ readdir + stat */
function lietKe(goc) {
  var ds = new Map(); if (!fs.existsSync(goc)) throw new Error('Không thấy thư mục patch: ' + goc);
  (function di(t) { fs.readdirSync(path.join(goc, t), { withFileTypes: true }).forEach(function (e) {
    var p = t ? t + '/' + e.name : e.name; if (e.isDirectory()) return di(p); if (!e.isFile()) return;
    try { var s = fs.statSync(path.join(goc, p)); ds.set(p, { co: s.size, ngay: Math.round(s.mtimeMs) }); } catch (x) { /* file vừa bị đổi tên khi đang tải: lần xem sau sẽ thấy */ }
  }); })('');
  return ds;
}
function chuDanhSach(ds) { return '# đường dẫn\tcỡ\tngày sửa\n' + Array.from(ds.keys()).sort().map(function (k) { var v = ds.get(k); return [k, v.co == null ? '' : v.co, v.ngay == null ? '' : v.ngay].join('\t').trim(); }).join('\n') + '\n'; }
/* Hai danh sách có thể ghi gốc khác nhau (C:/…/patch/1.0.0/a và 1.0.0/a): bỏ bớt thư mục đầu sao cho trùng nhiều nhất */
function canGoc(a, b) {
  function chung(ds) { var ks = Array.from(ds.keys()), p = (ks[0] || '').split('/').slice(0, -1); ks.forEach(function (k) { var q = k.split('/'), i = 0; while (i < p.length && p[i] === q[i]) i++; p.length = i; }); return p.length; }
  function bot(ds, n) { return new Map(Array.from(ds, function (e) { return [e[0].split('/').slice(n).join('/').toLowerCase(), { co: e[1].co, ngay: e[1].ngay, goc: e[0] }]; })); }
  var tot = null, na = chung(a), nb = chung(b);
  for (var i = 0; i <= na; i++) for (var j = 0; j <= nb; j++) { if (i && j) continue; var x = bot(a, i), y = bot(b, j), n = 0; x.forEach(function (_, k) { if (y.has(k)) n++; }); if (!tot || n > tot.n) tot = { n: n, a: x, b: y }; }
  if (na && nb) { var x2 = bot(a, na), y2 = bot(b, nb), n2 = 0; x2.forEach(function (_, k) { if (y2.has(k)) n2++; }); if (n2 > tot.n) tot = { n: n2, a: x2, b: y2 }; }
  return tot;
}

/* Ô đồ đoán theo dải mã (cùng cách với tools/do-moi.js ở nhánh dev) */
function oTheoMa(d) {
  var dai = {}; d.mon.forEach(function (m) { [Math.floor(m[0] / 1000), 'v' + Math.floor(m[0] / 10000)].forEach(function (k) { (dai[k] = dai[k] || new Set()).add(d.o[m[2]]); }); });
  return function (ma) { if (ma >= 880000 && ma < 890000) return 'Hồn đom đóm'; var s = dai[Math.floor(ma / 1000)] || dai['v' + Math.floor(ma / 10000)]; return !s ? null : s.size > 2 ? 'Phụ kiện' : Array.from(s).join(' / '); };
}
/* Mã món trong tên file hình. Thư mục mà đa số tên file hình là mã món mới tính là thư mục icon; mã ở nơi khác để riêng vào "chưa rõ" */
var HINH = /\.(png|jpe?g|webp|pvr|ccz|pkm|ktx|dds|astc)(\.\w+)?$/i;
function maTrong(ds, o, loc) {
  var tm = {}, icon = new Map(), khac = new Map();
  ds.forEach(function (_, k) { if (!HINH.test(k)) return; var i = k.lastIndexOf('/'), t = k.slice(0, i + 1), m = k.slice(i + 1).match(/(?:^|\D)(\d{5,6})(?!\d)/), g = tm[t] = tm[t] || { n: 0, ma: [] }; g.n++; if (m && o(+m[1])) g.ma.push(+m[1]); });
  Object.keys(tm).forEach(function (t) { var la = loc ? t.toLowerCase().indexOf(loc.toLowerCase().replace(/\\/g, '/')) >= 0 : tm[t].ma.length >= tm[t].n * 0.8; tm[t].ma.forEach(function (x) { (la ? icon : khac).set(x, t); }); });
  return { icon: icon, khac: khac };
}
function soSanh(cu, moi, w, loc) {
  var g = canGoc(cu, moi), o = oTheoMa(w.d), web = new Set(w.d.mon.map(function (m) { return m[0]; }).concat(w.hon.map(function (h) { return h[0]; }))), A = maTrong(g.a, o, loc), B = maTrong(g.b, o, loc);
  var them = [], bot = [], bang = [], ngay = 0, coCo = Array.from(g.a.values()).some(function (v) { return v.co != null; });
  g.b.forEach(function (v, k) { var c = g.a.get(k); if (!c) return them.push(v.goc); if (HINH.test(k)) return;
    if (c.co != null && v.co != null && c.co !== v.co) bang.push({ ten: v.goc, cu: c.co, moi: v.co }); else if (c.ngay && v.ngay && c.ngay !== v.ngay) ngay++; });
  g.a.forEach(function (v, k) { if (!g.b.has(k)) bot.push(v.goc); });
  function moiCo(x, y, z) { return Array.from(x.keys()).filter(function (m) { return !y.has(m) && !z.has(m); }).sort(function (p, q) { return p - q; }).map(function (m) { return { ma: m, o: o(m), web: web.has(m) }; }); }
  return { tongCu: cu.size, tongMoi: moi.size, trung: g.n, them: them, bot: bot, bang: bang, coCo: coCo, chiKhacNgay: ngay, ma: moiCo(B.icon, A.icon, A.khac), chuaRo: moiCo(B.khac, A.khac, A.icon) };
}
/* giống nhau = cùng tên và cỡ; ngày sửa bỏ qua vì chép lại thư mục là ngày đổi hết */
function giongNhau(a, b) { if (a.size !== b.size) return false; for (var e of a) { var v = b.get(e[0]); if (!v || v.co !== e[1].co) return false; } return true; }
function luuDir() { return path.join(C.NHA, 'patch-luu'); }
function lanTruoc() { /* lần liệt kê gần nhất, chưa có thì lấy mốc */
  var t = luuDir(), fs1 = fs.existsSync(t) ? fs.readdirSync(t).filter(function (x) { return /\.txt$/.test(x); }).sort() : [], f = fs1.length ? path.join(t, fs1.pop()) : path.join(C.NHA, C.CH.patch.mocBanDau);
  return fs.existsSync(f) ? { ten: path.basename(f), ds: docDanhSach(fs.readFileSync(f)) } : null;
}
/* Lưu bản liệt kê có ngày giờ, so với lần trước, ghi vào đợt hôm nay. → kết quả so, hoặc null nếu không có gì khác */
async function xuLy(ds) {
  var cu = lanTruoc(), t = new Date(), ten = C.homNay() + '_' + String(t.getHours()).padStart(2, '0') + String(t.getMinutes()).padStart(2, '0') + String(t.getSeconds()).padStart(2, '0') + '.txt';
  if (!ds.size) throw new Error('Thư mục patch trống, xem lại đường dẫn'); /* không lưu bản trống làm mốc */
  if (cu && !cu.ds.size) throw new Error('Không đọc được dòng nào trong ' + cu.ten);
  if (cu && giongNhau(cu.ds, ds)) return null;
  var kq = cu ? soSanh(cu.ds, ds, await C.web(), C.CH.patch.thuMucIcon) : null;
  if (kq && kq.trung < Math.min(cu.ds.size, ds.size) * 0.3) throw new Error('Danh sách này gần như không trùng gì với ' + cu.ten + ' (' + kq.trung + ' file trùng). Xem lại thư mục patch trong cau-hinh.js. Chưa lưu gì.');
  while (fs.existsSync(path.join(luuDir(), ten))) ten = ten.replace('.txt', 'b.txt');
  C.ghi(path.join(luuDir(), ten), chuDanhSach(ds));
  if (!kq) { console.log('Đã lưu mốc đầu tiên: ' + ds.size + ' file. Patch sau chạy lại là so được.'); return null; }
  if (!kq.them.length && !kq.bot.length && !kq.bang.length) { console.log('Không có tên file nào mới so với ' + cu.ten + '. Đã lưu bản mới có kèm cỡ file để lần sau so được bảng dữ liệu.'); return null; }
  kq.soVoi = cu.ten; kq.luc = ten.slice(0, -4);
  var f = path.join(C.DOT, C.homNay(), 'patch.json'), truoc = C.docJson(f, []); C.ghi(f, JSON.stringify(truoc.concat(kq), null, 1)); /* 1 ngày có thể có nhiều lần cập nhật: giữ hết */
  var moi = kq.ma.filter(function (m) { return !m.web; }).length;
  console.log('So với ' + cu.ten + ': thêm ' + kq.them.length + ' file, bớt ' + kq.bot.length + ' · mã món mới ' + kq.ma.length + ' (web chưa có ' + moi + ') · bảng dữ liệu đổi cỡ ' + (kq.coCo ? kq.bang.length : 'không rõ, mốc cũ không ghi cỡ'));
  console.log('Có trong patch, CHƯA CHẮC đã ra mắt ở Việt Nam.');
  await require('./bao-cao.js').lam(C.homNay());
  return kq;
}
/* Theo dõi: ds khác lần trước VÀ đứng yên qua 2 lần xem thì mới xử lý. xem(), cho(ms), bao(kq) đưa vào để thử được */
async function theoDoi(xem, cho, bao, dung) {
  var truoc = lanTruoc(), moc = truoc && truoc.ds;
  while (!dung()) {
    var a = xem();
    if (!moc || !giongNhau(moc, a)) {
      for (;;) { await cho(C.CH.patch.onDinhGiay * 1000); if (dung()) return; var b = xem(); if (giongNhau(a, b)) break; console.log('  Thư mục còn đang đổi (' + b.size + ' file), chờ tải xong…'); a = b; }
      var kq = await xuLy(a); moc = a; if (kq) bao(kq);
    }
    await cho(C.CH.patch.phut * 60000);
  }
}
module.exports = { docDanhSach: docDanhSach, lietKe: lietKe, chuDanhSach: chuDanhSach, soSanh: soSanh, oTheoMa: oTheoMa, theoDoi: theoDoi, xuLy: xuLy };
if (require.main === module) (async function () {
  var t = C.CH.patch.thuMuc; if (!t) return console.log('Chưa ghi thư mục patch trong cau-hinh.js (patch › thuMuc): bỏ qua bước so tên file.');
  if (process.argv[2] !== 'theo-doi') { if (!await xuLy(lietKe(t))) console.log('Thư mục patch: không có gì mới so với lần liệt kê trước.'); return; }
  console.log('Đang theo dõi ' + t + ', ' + C.CH.patch.phut + ' phút xem 1 lần. Đóng cửa sổ này là ngừng.');
  await theoDoi(function () { return lietKe(t); }, function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }, function () { console.log('\x07GAME VỪA CẬP NHẬT PATCH. Đang mở bảng kết quả…'); require('./bao-cao.js').mo(path.join(C.DOT, C.homNay(), 'duyet.html')); }, function () { return false; });
})().catch(function (e) { console.log('LỖI: ' + e.message); process.exitCode = 1; });
