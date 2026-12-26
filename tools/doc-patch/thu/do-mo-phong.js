/* Đo độ đúng của phần giải số thật: lấy món web ĐÃ CÓ số thật, giả làm món mới (chỉ biết bậc + điểm đã làm tròn), giải lại rồi so.
   Chạy: node tools/doc-patch/thu/do-mo-phong.js [số món = 400] */
var fs = require('fs'), path = require('path'), goc = path.join(__dirname, '../../..'), TD = require(goc + '/tinh-diem.js'), G = require('../giai-so-that.js');
var d = JSON.parse(fs.readFileSync(goc + '/du-lieu.json')), cd = G.chuDe(d, JSON.parse(fs.readFileSync(goc + '/ai-hoi.json')));
var hat = 7; function rd() { hat = (hat * 1103515245 + 12345) % 2147483648; return hat / 2147483648; }
var N = +process.argv[2] || 400, co = d.mon.filter(function (m) { return Array.isArray(m[4]) && m[4].length === 5; }), mau = [];
while (mau.length < N) mau.push(co.splice(Math.floor(rd() * co.length), 1)[0]);
var kb = G.khoangBac(d, new Set(mau.map(function (m) { return m[0]; }))), nho = {}, dung = {};
/* số thật trên web đã làm tròn: thêm phần lẻ ngẫu nhiên để không được lợi */
mau = mau.map(function (m) { return { chu: m[3], o: d.o[m[2]], k: G.heSo(TD, d, d.o[m[2]]), c: G.cot(m[3]), so: m[4].map(function (v) { return v + rd() - 0.5; }) }; });
/* cách chọn chủ đề chỉ phụ thuộc món thuộc bên nào của 5 cặp và loại ô */
function khoaNho(m, n, nhom) { return nhom === 'chung' ? 'chung' + n : [m.chu.replace(/[^.]/g, 'S'), m.k, n, nhom].join(); }
function diemThat(m, t, so) { return m.c.reduce(function (s, i, x) { return s + t.w[i] * so[x]; }, 0) * m.k; }
var nguyen = mau.map(function (m) { return Object.assign({}, m, { so: m.so.map(function (v) { return Math.round(v * m.k) / m.k; }) }); }); /* đúng kiểu game: phần của mỗi thuộc tính là số nguyên */
function chay(ten, duoc, n, tron, nhom, ds0, tag) {
  var dat = 0, tong = 0, dem = 0, soDat = 0, xau = 0, khop = 0, theo = {};
  (ds0 || mau).forEach(function (m) {
    var kh = khoaNho(m, n, nhom), ds = nho[kh] = nho[kh] || G.chonChuDe(m.chu, m.k, n, duoc, cd, kb);
    if (ten[0] === '*') ds.forEach(function (t) { dung[t.ten] = (dung[t.ten] || 0) + 1; });
    var kq = G.giai(m.chu, m.k, ds.map(function (t) { return { t: t, so: tron(diemThat(m, t, m.so)) + (tag ? t.tag.reduce(function (s, v) { return s + (rd() < 0.5 ? v * m.k / 0.332 : 0); }, 0) : 0) }; }), kb), max = 0; if (kq.khop) khop++;
    cd.forEach(function (t) { var a = diemThat(m, t, m.so); if (!a) return; if (isNaN(a) || kq.so.some(isNaN)) throw new Error('ra NaN'); var e = Math.abs(diemThat(m, t, kq.so) - a) / a; max = Math.max(max, e); tong += e; dem++; });
    if (max <= 0.01) dat++; xau = Math.max(xau, max); if (m.so.every(function (v, x) { return Math.abs(v - kq.so[x]) / v <= 0.01; })) soDat++;
    var z = theo[m.o] = theo[m.o] || [0, 0]; z[1]++; if (max <= 0.01) z[0]++;
  });
  console.log(ten.padEnd(46) + ' đúng trong 1% ở mọi chủ đề: ' + (dat / N * 100).toFixed(1).padStart(5) + '% · cả 5 số trong 1%: ' + (soDat / N * 100).toFixed(1).padStart(5) + '% · lệch TB ' + (tong / dem * 100).toFixed(2) + '% · tệ nhất ' + (xau * 100).toFixed(1) + '%' + (ds0 ? ' · tool báo khớp ' + (khop / N * 100).toFixed(1) + '%' : ''));
  return { dat: dat / N, theo: theo };
}
var tron = Math.round, hoi = cd.slice(0, 140), ktd = cd.slice(140), khong = cd.filter(function (t) { return !t.tag.length; }), chinh, t0 = Date.now();
console.log(N + ' món, ' + cd.length + ' chủ đề (ải hội ' + hoi.length + ', khu thi đấu ' + ktd.length + ', không có tag ' + khong.length + '); hệ số 5 chủ đề được chọn riêng cho từng kiểu bậc\n');
chay('Chỉ có bậc (0 chủ đề)', cd, 0, tron, 'tat');
[3, 4].forEach(function (n) { chay(n + ' chủ đề', cd, n, tron, 'tat'); });
chinh = chay('* 5 chủ đề (chính)', cd, 5, tron, 'tat');
chay('6 chủ đề', cd, 6, tron, 'tat');
console.log('\nĐúng kiểu game (phần mỗi thuộc tính là số nguyên, xem do-diem-that.js):');
[4, 5].forEach(function (n) { chay(n + ' chủ đề', cd, n, tron, 'tat', nguyen); }); chay('5 chủ đề, món có tag ngẫu nhiên', cd, 5, tron, 'tat', nguyen, true);
console.log('\nChỉ vào được một phần chủ đề (vẫn 5 chủ đề):');
chay('Chỉ ải hội', hoi, 5, tron, 'hoi'); chay('Chỉ khu thi đấu', ktd, 5, tron, 'ktd'); chay('Chỉ chủ đề không tag', khong, 5, tron, 'khong');
console.log('\nMột danh sách chủ đề DÙNG CHUNG cho mọi món (mặc nhiều món mới cùng lúc, chấm 1 lần / chủ đề):');
var bo32 = mau.map(function (m) { return m.chu; }), kNho = G.heSo(TD, d, 'Dây chuyền');
[8].forEach(function (n) { [['mọi nơi', cd], ['chỉ ải hội', hoi], ['chỉ KTĐ', ktd]].forEach(function (x) { delete nho['chung' + n]; nho['chung' + n] = G.chonChuDe(bo32, kNho, n, x[1], cd, kb); chay(n + ' chủ đề chung, ' + x[0], x[1], n, tron, 'chung', nguyen); console.log('   ' + nho['chung' + n].map(function (t) { return t.ten; }).join(' · ')); }); });
console.log('\nNếu game không làm tròn thường / công thức lệch nhẹ (5 chủ đề):');
chay('Game bỏ phần lẻ (cắt xuống)', cd, 5, Math.floor, 'tat');
[0.1, 0.3, 1].forEach(function (p) { chay('Mỗi điểm lệch ngẫu nhiên tới ±' + p + '%', cd, 5, function (v) { return Math.round(v * (1 + (rd() * 2 - 1) * p / 100)); }, 'tat'); });
/* máy đọc nhầm 1 chữ số trong 5 (hoặc 6) điểm: có cờ báo không? */
[5, 6].forEach(function (n) {
  var bat = 0, hong = 0, oan = 0; nguyen.forEach(function (m) {
    var ds = nho[khoaNho(m, n, 'tat')], dm = ds.map(function (t) { return { t: t, so: Math.round(diemThat(m, t, m.so)) }; }), v = Math.floor(rd() * n), s = String(dm[v].so).split(''), q = Math.floor(rd() * s.length);
    if (G.giai(m.chu, m.k, dm, kb).nghi.length) oan++;
    s[q] = String((+s[q] + 1 + Math.floor(rd() * (q ? 9 : 8))) % 10); dm[v].so = +s.join('');
    var kq = G.giai(m.chu, m.k, dm, kb), sai = cd.some(function (t) { var a = diemThat(m, t, m.so); return a && Math.abs(diemThat(m, t, kq.so) - a) / a > 0.01; });
    if (sai) { hong++; if (kq.nghi.length) bat++; }
  });
  console.log((n === 5 ? '\n' : '') + 'Đọc nhầm 1 chữ số, ' + n + ' chủ đề: làm hỏng kết quả ' + hong + '/' + N + ' món, trong đó có cờ báo ' + bat + ' (' + (bat / hong * 100).toFixed(1) + '%); báo oan khi đọc đúng: ' + oan + '/' + N);
});
console.log('\nTheo ô: ' + Object.keys(chinh.theo).map(function (o) { return o + ' ' + chinh.theo[o].join('/'); }).join(' · '));
var xep = Object.keys(dung).sort(function (a, b) { return dung[b] - dung[a]; });
console.log('\nChủ đề được dùng (' + xep.length + '), nhiều nhất: ' + xep.slice(0, 20).map(function (t) { return t + ' ×' + dung[t]; }).join(' · '));
console.log('Mất ' + ((Date.now() - t0) / 1000).toFixed(1) + ' giây\n' + (chinh.dat >= 0.98 ? 'ĐẠT' : 'CHƯA ĐẠT') + ': mức cần ≥98% món đúng trong 1% ở mọi chủ đề, đo được ' + (chinh.dat * 100).toFixed(1) + '%');
process.exitCode = chinh.dat >= 0.98 ? 0 : 1;
