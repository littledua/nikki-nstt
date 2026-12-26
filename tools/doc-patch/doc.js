/* Đọc các ảnh trong đợt patch mới nhất rồi mở bảng kết quả. Chạy: node doc.js [--doc-lai] [--dot 2026-12-26]
   Trang chỉ mở trên máy này (127.0.0.1), không gửi ảnh đi đâu. Ảnh đã đọc rồi thì không đọc lại, trừ khi có --doc-lai. */
var fs = require('fs'), path = require('path'), http = require('http'), C = require('./chung.js'), B = require('./bao-cao.js');
var LOAI = ['tu-do', 'chi-tiet', 'cach-nhan', 'bo', 'diem'], i = process.argv.indexOf('--dot'), lai = process.argv.indexOf('--doc-lai') > 0, dot = i > 0 ? process.argv[i + 1] : C.cacDot().pop();
var KIEU = { js: 'text/javascript', json: 'application/json', html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
var TRANG = '<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><title>Đọc ảnh patch</title><body style="font:18px system-ui;max-width:640px;margin:15vh auto;text-align:center"><h1>Đọc ảnh patch</h1><p id="tt">Đang mở…</p><p style="color:#777">Đừng đóng trang này khi đang đọc.</p><script src="/cau-hinh.js"></script><script src="/doc-anh.js"></script><script src="/doc-man.js"></script><script>docHet().catch(function (e) { document.getElementById("tt").textContent = "Bị lỗi: " + e.message; })</script>';
function anhMoi(t, cu) { return [].concat.apply([], LOAI.map(function (l) { var d = path.join(t, 'anh', l); return fs.existsSync(d) ? fs.readdirSync(d).filter(function (f) { return /\.(png|jpe?g|webp)$/i.test(f); }).sort().map(function (f) { return { loai: l, file: 'anh/' + l + '/' + f }; }) : []; })).filter(function (a) { return cu.daDoc.indexOf(a.file) < 0; }); }
/* Hình kèm trong kết quả (data:) → lưu thành file trong đợt, trả về đường dẫn */
function luuHinh(t, ten, x) { var m = /^data:image\/(webp|jpeg);base64,([\w+\/=]+)$/.exec(x || ''); if (!m) return null; var f = ten + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]); C.ghi(path.join(t, f), Buffer.from(m[2], 'base64')); return f; }
function mayChu(dot, lai) {
  var t = path.join(C.DOT, dot), trong = { the: [], dem: [], chiTiet: [], cachNhan: [], bo: [], diem: [], loi: [], daDoc: [] }, cu = lai ? trong : C.docJson(path.join(t, 'doc.json'), trong);
  return http.createServer(async function (q, s) {
    function tra(ma, kieu, x) { s.writeHead(ma, { 'Content-Type': kieu, 'Cache-Control': 'no-store' }); s.end(x); }
    try {
      if (!/^(127\.0\.0\.1|localhost):\d+$/.test(q.headers.host || '')) return tra(403, 'text/plain', ''); /* chỉ máy này */
      var u = decodeURIComponent(q.url.split('?')[0]).slice(1), duoi = KIEU[u.split('.').pop().toLowerCase()];
      if (q.method === 'POST' && u === 'luu' && q.headers['content-type'] === 'application/json') {
        var ds = []; for await (var c of q) ds.push(c); var moi = JSON.parse(Buffer.concat(ds)), n = Date.now().toString(36);
        moi.the.concat(moi.chiTiet).forEach(function (x, k) { x.icon = luuHinh(t, 'icon/' + n + '-' + k, x.icon); x.hinh = luuHinh(t, 'hinh/' + n + '-' + k, x.hinh); });
        /* lỗi của ảnh chưa đọc được thì thay bằng lỗi lần này, khỏi lặp */
        cu.loi = cu.loi.filter(function (l) { return cu.daDoc.some(function (f) { return l.indexOf(f + ':') === 0; }); });
        var gop = {}; Object.keys(trong).forEach(function (k) { gop[k] = (cu[k] || []).concat(moi[k] || []); }); C.ghi(path.join(t, 'doc.json'), JSON.stringify(gop)); cu = gop; await B.lam(dot);
        return tra(200, KIEU.json, JSON.stringify({ trang: '/dot/' + dot + '/duyet.html' }));
      }
      if (q.method !== 'GET') return tra(405, 'text/plain', '');
      if (!u) return tra(200, KIEU.html, TRANG);
      if (u === 'viec') return tra(200, KIEU.json, JSON.stringify({ dot: dot, anh: anhMoi(t, cu) }));
      if (u === 'cau-hinh.js' || u === 'doc-man.js') return tra(200, KIEU.js, fs.readFileSync(u === 'cau-hinh.js' && process.env.DOC_PATCH_CAU_HINH || path.join(__dirname, u)));
      if (u.indexOf('dot/') === 0) { var f = path.resolve(C.NHA, u); return f.indexOf(C.DOT + path.sep) === 0 && duoi && fs.existsSync(f) ? tra(200, duoi, fs.readFileSync(f)) : tra(404, 'text/plain', ''); }
      if (/^(doc-anh\.js|du-lieu\.json|hon\.json|img\/\d+\.webp)$/.test(u)) { var x = await C.fileWeb(u); return x ? tra(200, duoi, x) : tra(404, 'text/plain', ''); }
      tra(404, 'text/plain', '');
    } catch (e) { console.log('LỖI: ' + e.message); tra(500, KIEU.json, JSON.stringify({ loi: e.message })); }
  });
}
module.exports = { mayChu: mayChu };
if (require.main === module) {
  if (!dot || !/^[\w-]+$/.test(dot)) { console.log('Chưa có đợt nào. Chụp ảnh trước (chup.js) hoặc bỏ ảnh vào dot/<ngày>/anh/.'); process.exitCode = 1; }
  else mayChu(dot, lai).on('error', function (e) { console.log(e.code === 'EADDRINUSE' ? 'Đang có một cửa sổ đọc ảnh khác, đóng nó rồi chạy lại.' : 'LỖI: ' + e.message); process.exitCode = 1; }).listen(C.CH.cong, '127.0.0.1', function () { var u = 'http://127.0.0.1:' + C.CH.cong + '/'; console.log('Đợt ' + dot + ': đang đọc ảnh ở ' + u + '\nXem xong thì đóng cửa sổ này.'); B.mo(u); });
}
