/* Kiểm phần giải số thật bằng ĐIỂM ĐO TRONG GAME (top 20 mỗi ô của khu thi đấu, bản du-lieu.json ngày 13/12/2026 còn lưu trong git).
   Đây là con số thật của game, nhưng do người khác ghi thành file, không phải máy đọc từ ảnh. Chạy: node tools/doc-patch/thu/do-diem-that.js */
var fs = require('fs'), path = require('path'), goc = path.join(__dirname, '../../..'), TD = require(goc + '/tinh-diem.js'), G = require('../giai-so-that.js');
var cu = JSON.parse(require('child_process').execFileSync('git', ['show', 'f3fd1cb69:du-lieu.json'], { cwd: goc, maxBuffer: 1e8 }));
var d = JSON.parse(fs.readFileSync(goc + '/du-lieu.json')), kb = G.khoangBac(d), cd = G.chuDe(d, JSON.parse(fs.readFileSync(goc + '/ai-hoi.json'))), K = {}, mon = {}, cua = {}, tong = 0, chia5 = 0;
cd.forEach(function (t) { K[t.ten] = t; }); d.mon.forEach(function (m) { mon[m[0]] = m; });
cu.khu_thi_dau.forEach(function (c) { var t = K['KTĐ ' + c.ten]; if (!t || t.tag.length) return; for (var m in c.do) if (mon[m]) { tong++; if (c.do[m] % 5 === 0) chia5++; (cua[m] = cua[m] || []).push({ t: t, so: c.do[m] }); } });
console.log('Điểm đo: ' + tong + ', chia hết cho 5: ' + chia5);
function q(a) { a.sort(function (x, y) { return x - y; }); return [0.5, 0.9, 0.99, 1].map(function (p) { return (a[Math.floor(p * (a.length - 1))] * 100).toFixed(2) + '%'; }).join(' / '); }
var soMon = 0, lan = 0, dung = 0, lech = [], khop = 0, khopDung = 0, dungHet = 0;
for (var m in cua) { if (cua[m].length < 6) continue; soMon++;
  var x = mon[m], o = d.o[x[2]], k = G.heSo(TD, d, o), c = G.cot(x[3]);
  cua[m].forEach(function (an) { /* giấu 1 chủ đề, giải từ 5 chủ đề khác, rồi đoán điểm ở chủ đề bị giấu */
    var con = cua[m].filter(function (e) { return e !== an; }), chon = G.chonChuDe(x[3], k, 5, con.map(function (e) { return e.t; }), cd, kb), kq = G.giai(x[3], k, con.filter(function (e) { return chon.indexOf(e.t) >= 0; }), kb);
    var e = Math.abs(c.reduce(function (s, i, j) { return s + an.t.w[i] * kq.so[j]; }, 0) * k - an.so) / an.so; lan++; lech.push(e); if (e <= 0.01) dung++; if (e < 0.0015) dungHet++; if (kq.khop) { khop++; if (e < 0.0015) khopDung++; }
  }); }
console.log(soMon + ' món có từ 6 chủ đề đo; ' + lan + ' lần giấu 1 chủ đề rồi đoán lại từ 5 chủ đề có sẵn (không được chọn chủ đề tốt nhất)');
console.log('Đoán đúng trong 1%: ' + (dung / lan * 100).toFixed(1) + '% · gần như trùng khít (<0,15%): ' + (dungHet / lan * 100).toFixed(1) + '% · lệch giữa / 90% / 99% / tệ nhất: ' + q(lech));
console.log('Tool báo "khớp" (số nguyên, 1 đáp án): ' + khop + ' lần, trong đó đoán gần như trùng khít ' + khopDung + ' (' + (khopDung / khop * 100).toFixed(1) + '%)');
