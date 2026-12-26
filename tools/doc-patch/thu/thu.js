/* Bài thử phần so patch, so dữ liệu và chụp (Nox GIẢ). Chạy: node tools/doc-patch/thu/thu.js
   Dữ liệu web chỉ đọc; mọi thứ ghi ra thư mục tạm rồi xóa. */
var fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
var tam = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'doc-patch-')); process.env.DOC_PATCH_THU_MUC = tam; process.env.DOC_PATCH_KHONG_MO = '1';
var C = require('../chung.js'), P = require('../so-patch.js'), S = require('../so-sanh.js'), B = require('../bao-cao.js'), CH = C.CH, hong = 0, tong = 0, log = console.log;
function kt(ten, dat, them) { tong++; if (!dat) hong++; log((dat ? 'Đạt       ' : 'CHƯA ĐẠT  ') + ten + (dat || them === undefined ? '' : '  → ' + JSON.stringify(them))); }
function im(f) { console.log = function () {}; return Promise.resolve(f()).finally(function () { console.log = log; }); }
async function loi(f) { try { await f(); return ''; } catch (e) { return e.message; } }

(async function () {
  var w = await C.web(), truocThu = fs.readFileSync(path.join(__dirname, '../../../du-lieu.json'));
  /* ===== 1. So tên file patch (danh sách bịa) ===== */
  log('\n— So tên file patch (danh sách bịa) —');
  var maWeb = w.d.mon.filter(function (m) { return m[2] === 0; }).slice(0, 40).map(function (m) { return m[0]; }), web1 = w.d.mon.find(function (m) { return m[2] === 1 && maWeb.indexOf(m[0]) < 0; })[0];
  var goc = maWeb.map(function (m) { return ['res/icon/clothes/' + m + '.png', 1000 + m % 97]; }).concat([['lua/staticdata/clothes_data1.lua', 5000], ['lua/staticdata/suit_data.lua', 700], ['res/bg/bg_10203.png', 9], ['res/bg/khung.png', 9], ['res/bg/nen.png', 9], ['sound/a b 12345.mp3', 77]]);
  var kieu = {
    'đường dẫn tương đối, dấu /': goc.map(function (x) { return x[0]; }), 'đủ ổ đĩa, dấu \\': goc.map(function (x) { return 'C:\\Users\\Ten Ba\\Nox share\\patch\\' + x[0].replace(/\//g, '\\'); }),
    'tab + cỡ ở cuối': goc.map(function (x) { return x[0] + '\t' + x[1]; }), 'cỡ ở đầu': goc.map(function (x) { return x[1] + '  ' + x[0]; }), 'CSV có ngoặc': ['"FullName","Length"'].concat(goc.map(function (x) { return '"D:\\patch\\' + x[0].replace(/\//g, '\\') + '","' + x[1] + '"'; })),
    'bảng PowerShell': ['FullName                    Length', '--------                    ------'].concat(goc.map(function (x) { return ('D:\\patch\\' + x[0].replace(/\//g, '\\')).padEnd(60) + String(x[1]).padStart(9); })), 'có cả dòng thư mục': ['res', 'res/icon', 'res/icon/clothes'].concat(goc.map(function (x) { return x[0]; }))
  }, moi = new Map(goc.filter(function (x) { return x[0].indexOf(maWeb[0]) < 0; }).map(function (x) { return [x[0], { co: x[0].indexOf('clothes_data1') > 0 ? 5120 : x[1], ngay: 1 }]; }));
  ['14999', '189999', String(web1)].forEach(function (m) { moi.set('res/icon/clothes/' + m + '.png', { co: 5, ngay: 1 }); }); moi.set('res/bg/bg_20777.png', { co: 5, ngay: 1 }); moi.set('sound/nhac-moi.mp3', { co: 5, ngay: 1 });
  Object.keys(kieu).forEach(function (k) {
    var cu = P.docDanhSach(Buffer.from('\ufeff' + kieu[k].join('\r\n'))), r = P.soSanh(cu, moi, w, '');
    kt('đọc kiểu "' + k + '": đủ ' + goc.length + ' file, ra đúng 3 mã mới, 1 file bớt', cu.size === goc.length && r.ma.map(function (m) { return m.ma; }).join() === [web1, 14999, 189999].sort(function (a, b) { return a - b; }).join() && r.bot.length === 1, { cu: cu.size, ma: r.ma, bot: r.bot });
  });
  kt('đọc file UTF-16 (PowerShell >)', P.docDanhSach(Buffer.from('\ufeff' + kieu['bảng PowerShell'].join('\r\n'), 'utf16le')).size === goc.length);
  var r = P.soSanh(P.docDanhSach(Buffer.from(kieu['tab + cỡ ở cuối'].join('\n'))), moi, w, ''), r0 = P.soSanh(P.docDanhSach(Buffer.from(kieu['có cả dòng thư mục'].join('\n'))), moi, w, '');
  function m(x) { return r.ma.find(function (y) { return y.ma === x; }) || {}; }
  kt('mã mới: đoán đúng ô (14999 Tóc, 189999 Phụ kiện), ghi web chưa có', m(14999).o === 'Tóc' && m(189999).o === 'Phụ kiện' && !m(14999).web, r.ma);
  kt('mã web đã có: ghi là đã có', m(web1).web === true); kt('file bị bớt', r.bot.length === 1 && r.bot[0].indexOf(maWeb[0]) > 0, r.bot);
  kt('bảng dữ liệu đổi cỡ: đúng 1 (clothes_data1.lua)', r.bang.length === 1 && /clothes_data1/.test(r.bang[0].ten), r.bang); kt('mốc không ghi cỡ: chỉ báo thêm/bớt, không báo bảng đổi', !r0.coCo && !r0.bang.length);
  kt('file không phải món (nhạc) không ra mã; hình nền có số thì để riêng "chưa rõ"', r.ma.length === 3 && r.chuaRo.length === 1 && r.chuaRo[0].ma === 20777, r.chuaRo);
  /* chạy thật trên thư mục giả: mốc → liệt kê → so → theo dõi */
  var tp = path.join(tam, 'patch-gia'), hen = []; function bo(f, chu) { C.ghi(path.join(tp, f), chu); } goc.forEach(function (x) { bo(x[0], 'x'); }); CH.patch.mocBanDau = 'ten-file-patch.txt';
  C.ghi(path.join(tam, 'ten-file-patch.txt'), kieu['đủ ổ đĩa, dấu \\'].join('\r\n'));
 
  await im(function () { return P.xuLy(P.lietKe(tp)); }); kt('lần đầu giống mốc: lưu bản có cỡ, không báo có patch', fs.readdirSync(path.join(tam, 'patch-luu')).length === 1 && !C.cacDot().length);
  var luot = 0, bao = [], so = [];
  await im(function () { return P.theoDoi(function () { var d = P.lietKe(tp); so.push(d.size); return d; }, async function (ms) { hen.push(ms); luot++; if (luot === 1) bo('res/icon/clothes/14999.png', 'x'); if (luot === 2) bo('res/icon/clothes/14998.png', 'xx'); if (luot === 3) bo('lua/staticdata/clothes_data1.lua', 'dài hơn'); await new Promise(function (ok) { setTimeout(ok, 5); }); }, function (k) { bao.push({ k: k, luot: luot }); }, function () { return luot > 8; }); });
  kt('theo dõi: còn đang tải thì chờ, đứng yên mới báo, báo đúng 1 lần', bao.length === 1 && bao[0].luot === 4 && bao[0].k.ma.length === 2 && bao[0].k.bang.length === 1, { bao: bao, so: so });
  kt('theo dõi: lưu thêm đúng 1 bản liệt kê và có duyet.html', fs.readdirSync(path.join(tam, 'patch-luu')).length === 2 && fs.existsSync(path.join(tam, 'dot', C.homNay(), 'duyet.html')));
  var ma = fs.readFileSync(path.join(__dirname, '../so-patch.js'), 'utf8').split('function lietKe')[1].split('\nfunction ')[0]; kt('liệt kê chỉ dùng readdir + stat, không mở file', !/readFile|open|createRead/.test(ma));
  kt('chọn nhầm thư mục khác hẳn: báo lỗi, không lưu làm mốc', /gần như không trùng/.test(await loi(function () { return P.xuLy(new Map([['a/b.png', { co: 1 }], ['a/c.png', { co: 1 }]])); })) && fs.readdirSync(path.join(tam, 'patch-luu')).length === 2);

  /* ===== 2. So với web + lần đọc trước (cài sẵn thay đổi vào bản sao) ===== */
  log('\n— So với web và lần đọc trước (dữ liệu máy đọc là GIẢ) —');
  var d = w.d, M = new Map(d.mon.map(function (x) { return [x[0], x]; })), tenDem = {}; d.mon.forEach(function (x) { var k = S.khoa(x[1]); tenDem[k] = (tenDem[k] || 0) + 1; });
  var boTen = {}; d.bo.forEach(function (b) { boTen[S.khoa(b[0])] = (boTen[S.khoa(b[0])] || 0) + 1; });
  var tot = d.bo.filter(function (b) { return boTen[S.khoa(b[0])] === 1 && b[1].length > 1 && d.cach_nhan[b[1][0]] && b[1].every(function (i) { return M.has(i) && tenDem[S.khoa(M.get(i)[1])] === 1 && !d.che_mau[i] && !d.cach_mon[i]; }); });
  function theo(chu) { return tot.find(function (b) { return d.cach_nhan[b[1][0]] === chu; }); }
  var bHoi = theo('Đảo Huyền Bí'), bVe = tot.filter(function (b) { return d.cach_nhan[b[1][0]] === 'Chế bản vẽ' && b[1].length > 5; }), bDoi = bVe[0], bThem = bVe[1], bYen = bVe[2], bXa = bVe[3]; function ten(i) { return M.get(i)[1]; }
  function cn(i, nguon, bo) { return { file: 'x.png', ten: ten(i), so: String(i % 1000).padStart(3, '0'), nguon: nguon, bo: bo }; }
  /* đợt trước */
  var doc1 = { cachNhan: [cn(bHoi[1][0], 'Gói nạp trên đảo'), cn(bDoi[1][0], 'Chế tạo từ bản vẽ'), cn(bYen[1][0], 'Chế tạo từ bản vẽ')], bo: [{ file: 'b.png', ten: bThem[0], co: 1, tong: bThem[1].length, mon: [] }, { file: 'b.png', ten: bXa[0], co: 1, tong: bXa[1].length }], dem: [{ tab: 0, tong: 3651 }] };
  var k1 = JSON.parse(JSON.stringify(S.xuLy(doc1, w, [], [], '2026-12-20', CH)));
  /* đợt này, có cài thay đổi */
  var bac = [['Đơn giản', 'S'], ['Thanh lịch', 'SS'], ['Dễ thương', 'A'], ['Trong sáng', 'A'], ['Mát mẻ', 'B']].map(function (x) { return { nhan: x[0], bac: x[1] }; }), cu5 = bYen[1][1], G = require('../giai-so-that.js'), cd = G.chuDe(d, w.ai), so5 = [240, 270, 170, 165, 130].map(function (v) { return Math.round(v * .332); });
  var doc2 = {
    chiTiet: [{ file: 'm.png', ten: 'Tóc Thử Nghiệm Mới', so: '999', o: 'Tóc', thuocTinh: bac, nghi: [] }, { file: 'm2.png', ten: ten(cu5), so: String(cu5 % 1000), thuocTinh: M.get(cu5)[3].split('').map(function (c, i) { return c === '.' ? null : { nhan: d.pc[i], bac: { X: 'SS', Z: 'SSS' }[c] || c }; }).filter(Boolean) }],
    cachNhan: [cn(bHoi[1][0], 'Gói nạp trên đảo'), cn(bDoi[1][0], 'Mua ở cửa hàng, 500 kim cương'), cn(bHoi[1][1], 'Gói nạp trên đảo'), { file: 'm.png', ten: 'Tóc Thử Nghiệm Mới', so: '999', bo: 'Vương Quốc Thử · Bộ Hoàn Toàn Mới Tinh'.split(' · ')[1], nguon: 'Sự kiện Thử' }],
    bo: [{ file: 'b1.png', ten: 'Bộ Hoàn Toàn Mới Tinh', co: 0, tong: 9, mon: ['Tóc Thử Nghiệm Mới', 'Giày Thử Nghiệm Mới'] }, { file: 'b2.png', ten: bThem[0], co: 3, tong: bThem[1].length + 1, mon: [ten(bThem[1][0]), ten(bThem[1][1]), 'Vòng Thử Nghiệm Mới'] }],
    dem: [{ tab: 0, tong: 3653 }], diem: cd.filter(function (c) { return /^KTĐ/.test(c.ten) && !c.tag.length; }).slice(0, 12).map(function (c) { return { file: 'd.png', chuDe: c.ten.slice(4), dong: [{ ten: 'Tóc Thử Nghiệm Mới', so: [1, 2, 5, 7, 9].reduce(function (s, i, j) { return s + c.w[i] * so5[j]; }, 0) }] }; })
  }, patch = [{ luc: 'x', soVoi: 'y', tongMoi: 1, them: [], bot: [], bang: [], coCo: true, ma: [{ ma: 14999, o: 'Tóc', web: false }, { ma: 189999, o: 'Phụ kiện', web: false }], chuaRo: [] }];
  var k2 = S.xuLy(doc2, w, [k1], patch, '2026-12-26', CH); function mon(t) { return k2.mon.find(function (x) { return x.ten === t || x.ma === t; }) || {}; } function bo2(t) { return k2.bo.find(function (x) { return x.ten === t; }) || {}; }
  var tm = mon('Tóc Thử Nghiệm Mới'), nm = function (x) { return (mon(x).nguon || {}).loai; };
  kt('món mới: nhận ra là mới, đúng ô, đúng bậc .SX..A.A.B, mã 14999 lấy theo patch', !tm.trenWeb && tm.ma === 14999 && tm.o === 'Tóc' && tm.bac === '.SX..A.A.B', tm);
  kt('món mới: giải số thật từ điểm khớp', tm.khop && tm.soThat.every(function (v, i) { return Math.abs(v * .332 - so5[i]) < .1; }), { so: tm.soThat, nghi: tm.nghi });
  kt('bộ mới', bo2('Bộ Hoàn Toàn Mới Tinh').loai === 'moi' && bo2('Bộ Hoàn Toàn Mới Tinh').mon.length === 2, bo2('Bộ Hoàn Toàn Mới Tinh'));
  kt('bộ cũ thêm món: báo đúng 1 món thêm, món chưa thấy ghi là chưa đọc', bo2(bThem[0]).loai === 'themMon' && bo2(bThem[0]).them.length === 1 && bo2(bThem[0]).chuaDoc === bThem[1].length - 2, bo2(bThem[0]));
  kt('cách nhận đổi so với lần trước', nm(bDoi[1][0]) === 'doi', mon(bDoi[1][0]).nguon);
  kt('chỉ khác chữ với web (Đảo Huyền Bí / Gói nạp trên đảo, lần trước cũng vậy): KHÔNG báo đổi', nm(bHoi[1][0]) === 'khacWeb', mon(bHoi[1][0]).nguon);
  kt('khác chữ với web mà chưa đọc lần nào: "khác web, cần xem", không báo đổi', nm(bHoi[1][1]) === 'khacWeb' && mon(bHoi[1][1]).nguon.truoc === null, mon(bHoi[1][1]).nguon);
  kt('món web chưa có cách nhận / món mới: "web chưa có"', nm('Tóc Thử Nghiệm Mới') === 'webChuaCo');
  kt('món cũ đọc lại giống hệt: không báo gì', mon(cu5).trenWeb && !mon(cu5).khac.length && !mon(cu5).nghi.length, mon(cu5));
  kt('món và bộ không đọc lần này: không có trong kết quả, tính vào "chưa đọc"', !mon(bYen[1][0]).ma && !bo2(bXa[0]).ten && k2.phu.monDoc === 4 && k2.phu.boDoc === 1, k2.phu);
  kt('số món đầu mục: Tóc 3651 → 3653', k2.dem[0].truoc === 3651 && k2.dem[0].tong === 3653); kt('mã patch đã thấy trên màn hình được gạch khỏi danh sách cần tra', k2.canTra.map(function (c) { return c.thay; }).join() === 'true,false', k2.canTra);
  kt('máy đọc lệch 1 chữ: báo đổi kèm "có thể do đọc lệch"; đổi số chặng: báo đổi hẳn', S.giongNguon('Mua shop vàng', 'Mua shop vang') === 1 && S.giongNguon('Quay lầu', 'Quay lâuu') === 0.5 && S.giongNguon('Rơi ở chặng 3-12', 'Rơi ở chặng 3-11') === 0);
  var h = B.trang(JSON.parse(JSON.stringify(k2))), h2 = B.trang(S.xuLy({ chiTiet: [{ file: 'a', ten: '<img src=x onerror=alert(1)>', so: '1' }] }, w, [], [], 'x', CH));
  kt('trang duyệt: phần patch đứng đầu, có "CHƯA ĐỌC", có nhãn chưa chắc đã ra mắt', h.indexOf('1. Có gì trong patch') < h.indexOf('3. Món mới') && /CHƯA ĐỌC/.test(h) && /chưa chắc đã ra mắt/.test(h)); kt('trang duyệt: chữ lạ từ ảnh không chạy thành mã', h2.indexOf('<img src=x') < 0);
  if (process.env.GIU_TRANG) fs.writeFileSync(process.env.GIU_TRANG, h);

  /* ===== 3. Chụp với Nox giả ===== */
  log('\n— Chụp màn hình (adb GIẢ, chưa thử Nox thật) —');
  function png(w0, h0, mau) { function k(t, d) { var b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; } var i = Buffer.alloc(13); i.writeUInt32BE(w0); i.writeUInt32BE(h0, 4); i[8] = 8; i[9] = 6; var r = Buffer.alloc((w0 * 4 + 1) * h0); for (var y = 0; y < h0; y++) for (var x = 0; x < w0; x++) r.set(mau(x, y).concat(255), y * (w0 * 4 + 1) + 1 + x * 4); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), k('IHDR', i), k('IDAT', zlib.deflateSync(r)), k('IEND', Buffer.alloc(0))]); }
  var gia = path.join(tam, 'adb-gia'), tt = path.join(tam, 'tt.json'); function man(x) { fs.writeFileSync(tt, JSON.stringify(Object.assign({ man: 'ds', i: 0, log: [], het: 99, mua: -1, cu: false }, x))); } function xem() { return JSON.parse(fs.readFileSync(tt)); }
  for (var i = 0; i < 12; i++) ['ds', 'ct', 'mua'].forEach(function (t, j) { fs.writeFileSync(path.join(tam, t + i + '.png'), png(90, 160, function (x, y) { return y > 150 ? [i * 20, 0, x] : [[250, 200, 220], [200, 220, 250], [20, 20, 20]][j]; })); });
  fs.writeFileSync(gia, '#!' + process.execPath + '\n(' + function (tam) {
    var fs = require('fs'), t = JSON.parse(fs.readFileSync(tam + '/tt.json')), a = process.argv.slice(2); if (a[0] === 'devices') { console.log('List of devices attached\n' + (t.noi ? '127.0.0.1:62001\tdevice' : '')); } else if (a[0] === 'connect') { t.noi = a[1] === '127.0.0.1:62001'; } else { a = a.slice(2); t.log.push(a.join(' '));
      if (a[0] === 'exec-out') { if (t.cu) process.stdout.write('error: unknown'); else process.stdout.write(fs.readFileSync(tam + '/' + t.man + t.i % 12 + '.png')); } if (a[0] === 'pull') fs.copyFileSync(tam + '/' + t.man + t.i % 12 + '.png', a[2]);
      if (a[2] === 'tap') { var x = +a[3], y = +a[4]; if (t.man === 'ds' && y < 80) t.man = 'ct'; else if (t.man === 'ct' && x > 70) { t.i = Math.min(t.i + 1, t.het); if (t.i === t.mua) t.man = 'mua'; } else if (t.man === 'ct' && x < 20) { t.man = 'ds'; t.i++; } else t.log.push('CHẠM LẠ'); } } fs.writeFileSync(tam + '/tt.json', JSON.stringify(t)); } + ')(' + JSON.stringify(tam) + ')\n', { mode: 0o755 });
  var A = require('../chup.js'), khong = function () { return false; }, dot = '2026-01-01', dem = function (l) { var f = path.join(tam, 'dot', dot, 'anh', l); return fs.existsSync(f) ? fs.readdirSync(f).length : 0; }, chamMay = function () { return xem().log.filter(function (l) { return /input/.test(l); }); };
  function dau(m) { return [[.2, .2], [.5, .5], [.8, .3]].map(function (p) { return { x: p[0], y: p[1], mau: m }; }); } CH.adb.duongDan = gia; CH.lat.choMs = 5;
  man({}); A.noi(); kt('tự nối cổng Nox và chụp được PNG', A.laPng(A.chup())); man({ noi: true, cu: true }); kt('adb cũ không có exec-out: chụp qua file tạm', A.laPng(A.chup()) && /shell rm \/sdcard\/doc-patch-tam.png/.test(xem().log.join('|')));
  man({ noi: true }); kt('vị trí chưa chỉnh: từ chối tự lật, không chạm gì', /chưa chỉnh/.test(await loi(function () { return A.tuLat(dot, 'chi-tiet', 5, khong); })) && !chamMay().length);
  CH.lat.khung = [90, 160]; CH.lat['chi-tiet'] = { keTiep: [.9, .5], dauHieu: dau([200, 220, 250]) };
  kt('không ghi số tối đa: từ chối', /tối đa/.test(await loi(function () { return A.tuLat(dot, 'chi-tiet', undefined, khong); })));
  man({ noi: true, man: 'ct' }); await im(function () { return A.tuLat(dot, 'chi-tiet', 4, khong); }); kt('kế tiếp: đúng 4 ảnh, 3 lần chạm, đúng chỗ', dem('chi-tiet') === 4 && chamMay().join() === 'shell input tap 81 80,shell input tap 81 80,shell input tap 81 80', chamMay());
  man({ noi: true, man: 'ct', het: 2 }); var n = await im(function () { return A.tuLat(dot, 'chi-tiet', 50, khong); }); kt('hết danh sách thì tự dừng', chamMay().length === 3, chamMay());
  man({ noi: true, man: 'ct', mua: 2 }); var l = await loi(function () { return im(function () { return A.tuLat(dot, 'chi-tiet', 50, khong); }); }); kt('hiện bảng lạ (mua hàng): dừng ngay, không chạm vào bảng đó', /Không đúng màn/.test(l) && chamMay().length === 2 && xem().log.indexOf('CHẠM LẠ') < 0, { l: l, c: chamMay() });
  man({ noi: true, man: 'ct' }); var bam = false; setTimeout(function () { bam = true; }, 400); await im(function () { return A.tuLat(dot, 'chi-tiet', 200, function () { return bam; }); }); kt('phím dừng', chamMay().length < 30 && chamMay().length > 0, chamMay().length);
  CH.lat.bo = { xem: [[.2, .2], [.5, .2]], quayLai: [.1, .9], cuon: null, dauHieu: dau([200, 220, 250]), dauHieuDanhSach: dau([250, 200, 220]) }; man({ noi: true }); await im(function () { return A.tuLat(dot, 'bo', 9, khong); }); kt('xem từng ô rồi quay lại: 2 ảnh, về lại danh sách', dem('bo') === 2 && xem().man === 'ds' && xem().log.indexOf('CHẠM LẠ') < 0, xem().log);
  CH.lat.khung = [160, 90]; man({ noi: true, man: 'ct' }); kt('Nox khác tỉ lệ: dừng, không chạm', /khác tỉ lệ/.test(await loi(function () { return A.tuLat(dot, 'chi-tiet', 5, khong); })) && !chamMay().length);
  CH.lat.khung = null; man({ noi: true, man: 'ct' });
  var ch2 = path.join(tam, 'ch.js'); fs.writeFileSync(ch2, 'var c=require(' + JSON.stringify(path.join(__dirname, '../cau-hinh.js')) + ');c.adb.duongDan=' + JSON.stringify(gia) + ';module.exports=c;');
  var ra = cp.spawnSync(process.execPath, [path.join(__dirname, '../chup.js')], { input: '2\n\n\n5\n\nq\n', env: Object.assign({}, process.env, { DOC_PATCH_CAU_HINH: ch2 }) }).stdout.toString(), dn = C.cacDot().pop(), dir = path.join(tam, 'dot', dn, 'anh');
  kt('bấm Enter: 2 ảnh chi tiết + 1 ảnh điểm, không có lần chạm nào', fs.readdirSync(path.join(dir, 'chi-tiet')).length === 2 && fs.readdirSync(path.join(dir, 'diem')).length === 1 && !chamMay().length, ra);
  kt('dữ liệu web không bị đổi', truocThu.equals(fs.readFileSync(path.join(__dirname, '../../../du-lieu.json'))));
})().catch(function (e) { console.log = log; hong++; log('CHƯA ĐẠT  bài thử bị lỗi: ' + e.stack); }).finally(function () { if (!process.env.GIU) fs.rmSync(tam, { recursive: true, force: true }); log('\n' + (hong ? 'CHƯA ĐẠT ' + hong + '/' + tong : 'ĐẠT ' + tong + '/' + tong)); process.exitCode = hong ? 1 : 0; });
