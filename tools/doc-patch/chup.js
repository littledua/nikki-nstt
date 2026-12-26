/* Chụp màn hình Nox qua ADB vào đợt patch hiện tại. Chỉ CHỤP; mặc định bấm Enter mới chụp.
   Chạy: node chup.js                          bấm Enter để chụp, 1–5 đổi loại màn, m = mở đợt mới, q = xong
         node chup.js --tu-lat chi-tiet 30     tự lật và chụp nhiều nhất 30 màn; bấm phím bất kỳ là dừng.
   Tự lật chỉ chạm các vị trí xem / kế tiếp / quay lại / cuộn trong cau-hinh.js › lat, và chỉ khi ảnh vừa chụp đúng là màn đó. */
var fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process'), C = require('./chung.js'), CH = C.CH;
var LOAI = [['tu-do', 'Tủ đồ (nhiều thẻ món)'], ['chi-tiet', 'Chi tiết 1 món'], ['cach-nhan', 'Cách nhận'], ['bo', 'Bộ'], ['diem', 'Điểm từng món sau khi chấm']];
var MAY = null, ADB = null;

function timAdb() {
  if (CH.adb.duongDan) return CH.adb.duongDan; var ds = [];
  ['C:', 'D:', 'E:'].forEach(function (o) { ['Program Files', 'Program Files (x86)'].forEach(function (p) { ['nox_adb.exe', 'adb.exe'].forEach(function (f) { ds.push(o + '\\' + p + '\\Nox\\bin\\' + f); }); }); });
  var f = ds.find(function (x) { return fs.existsSync(x); }); if (!f) throw new Error('Không tìm thấy nox_adb.exe. Ghi đường dẫn vào cau-hinh.js › adb › duongDan'); return f;
}
function adb(tham, may) { return cp.execFileSync(ADB, (may === false ? [] : ['-s', MAY]).concat(tham), { maxBuffer: 1e8, timeout: 20000, stdio: ['ignore', 'pipe', 'pipe'] }); }
function noi() {
  ADB = timAdb(); function ds() { return String(adb(['devices'], false)).split('\n').map(function (l) { return l.trim().split(/\s+/); }).filter(function (l) { return l[1] === 'device'; }).map(function (l) { return l[0]; }); }
  var d = ds(); for (var i = 0; !d.length && i < CH.adb.may.length; i++) { try { adb(['connect', CH.adb.may[i]], false); } catch (e) { /* cổng này không có máy, thử cổng kế */ } d = ds(); }
  if (!d.length) throw new Error('Chưa thấy Nox. Mở Nox, vào game rồi chạy lại.'); if (d.length > 1) console.log('Có ' + d.length + ' máy, dùng ' + d[0]); MAY = d[0];
}
function laPng(b) { return b.length > 100 && b.readUInt32BE(0) === 0x89504e47 && b.toString('latin1', b.length - 8, b.length - 4) === 'IEND'; }
function chup() {
  var b; try { b = adb(['exec-out', 'screencap', '-p']); } catch (e) { b = Buffer.alloc(0); }
  if (!laPng(b)) { /* adb cũ: chụp ra file tạm trong Nox rồi kéo về */ var t = '/sdcard/doc-patch-tam.png', f = path.join(C.NHA, 'tam.png'); adb(['shell', 'screencap', '-p', t]); adb(['pull', t, f]); adb(['shell', 'rm', t]); b = fs.readFileSync(f); fs.unlinkSync(f); }
  if (!laPng(b)) throw new Error('Nox không trả về ảnh chụp'); return b;
}
var DEM = 0;
function luu(dot, loai, b) { var t = new Date(), f = path.join(C.DOT, dot, 'anh', loai, t.toTimeString().slice(0, 8).replace(/:/g, '') + '-' + String(++DEM).padStart(3, '0') + '.png'); C.ghi(f, b); return path.basename(f); }

/* Màu các điểm trong ảnh PNG (8 bit, không xen dòng), để biết đang ở màn nào trước khi chạm */
function docPng(b) {
  var i = 8, w, h, n, d = []; while (i < b.length) { var l = b.readUInt32BE(i), k = b.toString('latin1', i + 4, i + 8), x = b.subarray(i + 8, i + 8 + l); if (k === 'IHDR') { w = x.readUInt32BE(0); h = x.readUInt32BE(4); n = { 2: 3, 6: 4 }[x[9]]; if (x[8] !== 8 || !n || x[12]) throw new Error('Kiểu ảnh lạ'); } else if (k === 'IDAT') d.push(x); i += 12 + l; }
  var r = zlib.inflateSync(Buffer.concat(d)), dai = w * n, a = Buffer.alloc(dai * h);
  for (var y = 0; y < h; y++) { var loc = r[y * (dai + 1)]; for (var c = 0; c < dai; c++) { var tr = c >= n ? a[y * dai + c - n] : 0, len = y ? a[(y - 1) * dai + c] : 0, ch = c >= n && y ? a[(y - 1) * dai + c - n] : 0, p = tr + len - ch, pa = Math.abs(p - tr), pb = Math.abs(p - len), pc = Math.abs(p - ch); a[y * dai + c] = r[y * (dai + 1) + 1 + c] + [0, tr, len, tr + len >> 1, pa <= pb && pa <= pc ? tr : pb <= pc ? len : ch][loc]; } }
  return { w: w, h: h, mau: function (x, y) { var q = Math.min(h - 1, Math.floor(y * h)) * dai + Math.min(w - 1, Math.floor(x * w)) * n; return [a[q], a[q + 1], a[q + 2]]; } };
}
function dungMan(anh, dau) { return dau.every(function (p) { var m = anh.mau(p.x, p.y); return Math.hypot(m[0] - p.mau[0], m[1] - p.mau[1], m[2] - p.mau[2]) < 30; }); }
function laDiem(p, n) { return Array.isArray(p) && p.length === n && p.every(function (v) { return typeof v === 'number' && v > 0 && v < 1; }); }
function duDau(d) { return Array.isArray(d) && d.length >= 3 && d.every(function (p) { return laDiem([p.x, p.y], 2) && Array.isArray(p.mau) && p.mau.length === 3; }); }
/* Chưa chỉnh đủ vị trí thì trả về lý do, không chạy */
function thieu(loai) {
  var L = CH.lat[loai]; if (!L || !CH.lat.khung) return 'chưa chỉnh vị trí cho màn này'; if (!duDau(L.dauHieu)) return 'chưa có đủ 3 điểm nhận màn';
  if (L.keTiep) return laDiem(L.keTiep, 2) ? null : 'vị trí kế tiếp sai'; if (!L.xem && L.cuon) return laDiem(L.cuon, 4) ? null : 'vị trí cuộn sai';
  if (!Array.isArray(L.xem) || !L.xem.length || !L.xem.every(function (p) { return laDiem(p, 2); }) || !laDiem(L.quayLai, 2)) return 'chưa có vị trí xem / quay lại'; if (L.cuon && !laDiem(L.cuon, 4)) return 'vị trí cuộn sai'; return duDau(L.dauHieuDanhSach) ? null : 'chưa có đủ 3 điểm nhận màn danh sách';
}
async function tuLat(dot, loai, toiDa, dung) {
  var ly = thieu(loai); if (ly) throw new Error('Không tự lật được: ' + ly + ' (cau-hinh.js › lat). Dùng cách bấm Enter nhé.');
  toiDa = Math.floor(toiDa); if (!(toiDa > 0)) throw new Error('Cần ghi số màn tối đa, vd: --tu-lat ' + loai + ' 30'); toiDa = Math.min(toiDa, CH.toiDa);
  var L = CH.lat[loai], n = 0, truoc = null, doi = function () { return new Promise(function (ok) { setTimeout(ok, CH.lat.choMs); }); };
  /* chụp tới khi đúng màn cần (tối đa 4 lần); sai màn thì dừng hẳn, không chạm gì */
  async function cho(dau) { for (var i = 0; i < 4; i++) { var b = chup(), a = docPng(b); if (Math.abs(a.w / a.h - CH.lat.khung[0] / CH.lat.khung[1]) > .01) throw new Error('Màn hình Nox khác tỉ lệ lúc chỉnh, dừng lại'); if (dungMan(a, dau)) return { b: b, a: a }; await doi(); } throw new Error('Không đúng màn đang cần (có thể có bảng khác hiện lên), đã dừng và không chạm gì thêm'); }
  /* chỗ DUY NHẤT gửi thao tác vào Nox */
  async function cham(ten, v, man) { await new Promise(setImmediate); /* cho phím dừng kịp vào */ if (dung()) return false; if (['keTiep', 'xem', 'quayLai', 'cuon'].indexOf(ten) < 0) throw new Error('Thao tác lạ'); var p = v.map(function (x, i) { return String(Math.round(x * (i % 2 ? man.a.h : man.a.w))); }); adb(ten === 'cuon' ? ['shell', 'input', 'swipe'].concat(p, '500') : ['shell', 'input', 'tap'].concat(p)); await doi(); return true; }
  function giu(m) { if (truoc && truoc.equals(m.b)) return false; truoc = m.b; n++; console.log('  ' + n + '/' + toiDa + ' ' + luu(dot, loai, m.b)); return true; }
  var m, ds, cuoi = null, tiep = L.keTiep ? ['keTiep', L.keTiep] : !L.xem ? ['cuon', L.cuon] : null;
  if (tiep) while (n < toiDa && !dung()) { m = await cho(L.dauHieu); if (!giu(m)) { console.log('Hai ảnh liền nhau giống hệt: hết danh sách.'); break; } if (n >= toiDa || !await cham(tiep[0], tiep[1], m)) break; }
  else for (;;) {
    for (var i = 0; i < L.xem.length && n < toiDa && !dung(); i++) { ds = await cho(L.dauHieuDanhSach); if (!await cham('xem', L.xem[i], ds)) break; m = await cho(L.dauHieu); giu(m); if (!await cham('quayLai', L.quayLai, m)) break; }
    if (!L.cuon || n >= toiDa || dung()) break; ds = await cho(L.dauHieuDanhSach); if (cuoi && cuoi.equals(ds.b)) { console.log('Cuộn không còn gì mới: hết danh sách.'); break; } cuoi = ds.b; if (!await cham('cuon', L.cuon, ds)) break;
  }
  return n;
}
module.exports = { tuLat: tuLat, docPng: docPng, thieu: thieu, noi: noi, chup: chup, laPng: laPng };

if (require.main === module) (async function () {
  var dot = C.cacDot().pop() || C.homNay(), i = process.argv.indexOf('--tu-lat'); noi();
  if (i > 0) {
    var loai = process.argv[i + 1], ngung = false; if (!LOAI.some(function (l) { return l[0] === loai; }) || loai === 'diem') throw new Error('Tự lật chỉ dùng cho: tu-do, chi-tiet, cach-nhan, bo');
    if (process.stdin.isTTY) process.stdin.setRawMode(true); process.stdin.on('data', function () { ngung = true; console.log('Đang dừng…'); }); console.log('Đợt ' + dot + '. Bấm phím bất kỳ để dừng.');
    console.log('Xong, chụp được ' + await tuLat(dot, loai, process.argv[i + 2], function () { return ngung; }) + ' màn.'); process.exit(0);
  }
  var k = 0, ds = LOAI.map(function (l, j) { return (j + 1) + ' = ' + l[1]; }).join('\n  ');
  console.log('Đợt đang làm: ' + dot + ' (gõ m rồi Enter nếu là patch mới)\nLoại màn:\n  ' + ds + '\nGõ số rồi Enter để đổi loại. Chỉ bấm Enter = CHỤP. Gõ q rồi Enter = xong.\n');
  var rl = require('readline').createInterface({ input: process.stdin, output: process.stdout }); function hoi() { rl.setPrompt('[' + LOAI[k][1] + '] Enter để chụp > '); rl.prompt(); } hoi();
  rl.on('line', function (l) {
    l = l.trim().toLowerCase(); if (l === 'q') return rl.close(); if (l === 'm') { dot = C.homNay(); console.log('Đợt mới: ' + dot); } else if (LOAI[+l - 1]) k = +l - 1; else if (l) console.log('Không hiểu "' + l + '"'); else try { console.log('  Đã chụp ' + luu(dot, LOAI[k][0], chup())); } catch (e) { console.log('LỖI: ' + e.message); } hoi();
  });
})().catch(function (e) { console.log('LỖI: ' + e.message); process.exit(1); });
