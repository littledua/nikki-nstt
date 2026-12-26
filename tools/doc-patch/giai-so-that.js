/* Giải 5 số thật của món từ điểm hiện trên màn hình ở vài chủ đề, và chọn chủ đề nên xem.
   Điểm = Σ(số thật × hệ số chủ đề) × hệ số ô × 0,332 (+ tag); hệ số lấy thẳng từ tinh-diem.js của web nên luôn khớp web. */
(function (goc) {
  'use strict';
  var MOI = ['C', 'B', 'A', 'S', 'X', 'Z']; /* X = SS, Z = SSS */
  /* hệ số để 1 đơn vị (số thật × hệ số chủ đề) ra điểm hiện trên màn hình */
  function heSo(TD, d, o) { var i = d.o.indexOf(o); if (i < 0) throw new Error('Không có ô "' + o + '"'); return TD.diemHienThi({ ma: 0, o: o, trangSuc: i >= d.so_do_chinh, diem: [1e9, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]) / 1e9; }
  /* Mỗi bậc thường nằm trong khoảng nào: đo từ các món web đã có số thật. boQua: mã món không được tính vào (dùng khi đo thử) */
  function khoangBac(d, boQua) {
    var g = {}, kq = {};
    d.mon.forEach(function (m) { if (!Array.isArray(m[4]) || boQua && boQua.has(m[0])) return; m[3].replace(/\./g, '').split('').forEach(function (c, i) { (g[c] = g[c] || []).push(m[4][i]); }); });
    MOI.forEach(function (c) { var v = g[c] || []; if (!v.length) return; var tb = v.reduce(function (a, b) { return a + b; }, 0) / v.length; kq[c] = { tb: tb, sd: Math.sqrt(v.reduce(function (a, b) { return a + (b - tb) * (b - tb); }, 0) / v.length), min: Math.min.apply(null, v), max: Math.max.apply(null, v) }; });
    return kq;
  }
  /* Danh sách chủ đề: ải hội (mã riêng vì có tên trùng) + khu thi đấu. tag = điểm hiển thị cộng thêm cho mỗi tag, còn nhân hệ số ô */
  function chuDe(d, ai) {
    return ai.ai.map(function (a) { return { ten: a.ma + ' ' + a.ten, w: a.w, tag: (a.tag || []).map(function (t) { return t[1] / 2; }) }; })
      .concat(d.khu_thi_dau.map(function (c) { return { ten: 'KTĐ ' + c.ten, w: c.w, tag: (c.tag || []).map(function () { return 5000; }) }; }));
  }
  function cot(chu) { var r = []; for (var i = 0; i < 10; i++) if (chu.charAt(i) !== '.') r.push(i); return r; }
  function giaiHe(A, b) { /* khử Gauss, b nhiều cột */
    var n = A.length, i, j, k, f; A = A.map(function (r, x) { return r.concat(b[x]); });
    for (i = 0; i < n; i++) { for (k = i, j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[k][i])) k = j; f = A[i]; A[i] = A[k]; A[k] = f;
      for (j = 0; j < n; j++) if (j !== i) { f = A[j][i] / A[i][i]; for (k = i; k < A[j].length; k++) A[j][k] -= f * A[i][k]; } }
    return A.map(function (r, x) { return r.slice(n).map(function (v) { return v / r[x]; }); });
  }
  /* Ma trận thông tin: khoảng của bậc (biết trước) + từng điểm đã xem. Điểm màn hình là số nguyên nên mỗi điểm lệch tới ±0,5 → độ lệch chuẩn 0,29 */
  var LAM_TRON = 0.29;
  function thongTin(chu, k, ds, kb) {
    var c = cot(chu), M = c.map(function (i, x) { return c.map(function (_, y) { return x === y ? 1 / Math.pow(kb[chu.charAt(i)].sd, 2) : 0; }); });
    ds.forEach(function (t) { c.forEach(function (i, x) { c.forEach(function (j, y) { M[x][y] += t.w[i] * t.w[j] * Math.pow(k / LAM_TRON, 2); }); }); });
    return M;
  }
  /* Chọn n chủ đề cho độ lệch dự đoán lớn nhất ở mọi chủ đề là nhỏ nhất: thêm dần từng cái tốt nhất rồi thử đổi từng cái.
     cacChu: 1 chuỗi bậc, hoặc nhiều chuỗi khi cần 1 danh sách dùng chung cho nhiều món; duoc = chủ đề người chơi vào được, moi = mọi chủ đề cần đúng */
  function chonChuDe(cacChu, k, n, duoc, moi, kb) {
    var ds = [], dau, nhom = [].concat(cacChu).map(function (chu) { return chu.replace(/[^.]/g, 'S'); }).filter(function (c, i, a) { return a.indexOf(c) === i; }).map(function (chu) { /* chỉ cần biết món thuộc bên nào của 5 cặp */
      var c = cot(chu); function rut(t) { return c.map(function (i) { return t.w[i]; }); }
      return { chu: chu, moi: moi.map(rut).filter(function (w) { return w.some(Number); }).map(function (w) { return { w: w, s: w.reduce(function (a, b) { return a + b; }, 0) * kb.S.tb }; }), duoc: duoc.map(rut) };
    });
    function nhan(V, w) { return V.map(function (r) { var s = 0; for (var i = 0; i < 5; i++) s += r[i] * w[i]; return s; }); }
    function cham(u, w) { var s = 0; for (var i = 0; i < 5; i++) s += u[i] * w[i]; return s; }
    function thu(bo) { /* chủ đề nên thêm vào bo; thêm 1 điểm thì phương sai giảm (w·Vt)² / (nhiễu + t·Vt) */
      var tong = duoc.map(function () { return 0; }), r = Math.pow(LAM_TRON / k, 2), tot = -1;
      nhom.forEach(function (g) {
        var V = giaiHe(thongTin(g.chu, k, bo.map(function (i) { return duoc[i]; }), kb), [0, 1, 2, 3, 4].map(function (x) { return [0, 1, 2, 3, 4].map(function (y) { return +(x === y); }); }));
        g.moi.forEach(function (m) { m.u = nhan(V, m.w); m.v = cham(m.u, m.w); });
        g.duoc.forEach(function (t, i) { var mau = r + cham(nhan(V, t), t), max = 0; g.moi.forEach(function (m) { var e = cham(m.u, t), v = (m.v - e * e / mau) / (m.s * m.s); if (v > max) max = v; }); tong[i] += Math.sqrt(max); });
      });
      tong.forEach(function (e, i) { if (bo.indexOf(i) < 0 && (tot < 0 || e < tong[tot])) tot = i; });
      return { i: tot, e: tong[tot] };
    }
    var it, i, doi, e = Infinity; n = Math.min(n, duoc.length);
    while (ds.length < n) { it = thu(ds); ds.push(it.i); e = it.e; }
    do { doi = false; for (i = 0; i < ds.length; i++) { it = thu(ds.filter(function (_, j) { return j !== i; })); if (it.e < e * 0.98) { ds[i] = it.i; e = it.e; doi = true; } } } while (doi);
    return ds.map(function (i) { return duoc[i]; });
  }
  /* Trong game, phần của mỗi thuộc tính (số thật × hệ số ô × 0,332) là SỐ NGUYÊN: 9.848/9.848 điểm đo ở khu thi đấu (hệ số chủ đề toàn bội của 5) đều chia hết cho 5.
     Nên làm tròn nghiệm về số nguyên rồi thử lại: khớp đúng từng điểm là chắc, không khớp là có điểm đọc nhầm hoặc nhầm bậc. */
  function tronNguyen(c, k, so, diem, y) {
    var u = so.map(function (v) { return Math.round(v * k); }), kq = [], n = Math.pow(3, c.length);
    for (var m = 0; m < n; m++) { /* từng số lệch -1, 0, +1 so với nghiệm */
      var v = u.map(function (x, i) { return x + [0, 1, -1][Math.floor(m / Math.pow(3, i)) % 3]; });
      if (diem.every(function (e, j) { return Math.abs(c.reduce(function (s, i, x) { return s + e.t.w[i] * v[x]; }, 0) - y[j]) < 0.5; })) kq.push(v);
    }
    return kq;
  }
  /* Giải. diem = [{ t: chủ đề, so: điểm trên màn hình }] → { so: 5 số, khop: khớp đúng từng điểm, nghi: [lý do] }.
     Điểm cao hơn hẳn mức của bậc mà trừ đúng điểm tag thì vừa: coi là món có tag, trừ ra trước khi giải. */
  function giai(chu, k, diem, kb) {
    var c = cot(chu), nghi = [], coO = k / 0.332; if (c.some(function (i) { return !kb[chu.charAt(i)]; })) throw new Error('Bậc lạ: ' + chu);
    diem = diem.filter(function (x) { return c.some(function (i) { return x.t.w[i]; }); });
    var y = diem.map(function (x) {
      var du = 0, tot, cong = [0]; c.forEach(function (i) { du += x.t.w[i] * kb[chu.charAt(i)].tb * k; });
      (x.t.tag || []).forEach(function (v) { cong = cong.concat(cong.map(function (e) { return e + v * coO; })); });
      tot = cong.reduce(function (a, b) { return Math.abs(x.so - b - du) < Math.abs(x.so - a - du) ? b : a; });
      if (tot) nghi.push(x.t.ten + ': đã trừ ' + Math.round(tot) + ' điểm tag');
      if (Math.abs(x.so - tot - du) > du * 0.25) nghi.push(x.t.ten + ': điểm ' + x.so + ' lệch xa bậc (cỡ ' + Math.round(du) + ')');
      return x.so - tot;
    });
    var b = c.map(function (i, x) { var p = kb[chu.charAt(i)], s = p.tb / (p.sd * p.sd); diem.forEach(function (e, j) { s += e.t.w[i] * k * y[j] / (LAM_TRON * LAM_TRON); }); return [s]; });
    var so = giaiHe(thongTin(chu, k, diem.map(function (x) { return x.t; }), kb), b).map(function (r) { return r[0]; });
    var nguyen = tronNguyen(c, k, so, diem, y), khop = diem.length >= 5 && nguyen.length === 1;
    if (nguyen.length) so = nguyen[0].map(function (u) { return u / k; });
    c.forEach(function (i, x) { var p = kb[chu.charAt(i)]; if (so[x] < p.min - 5 || so[x] > p.max + 5) nghi.push('số thật thứ ' + (x + 1) + ' = ' + Math.round(so[x]) + ' nằm ngoài khoảng của bậc (' + p.min + '–' + p.max + '): xem lại điểm hoặc bậc'); });
    if (diem.length < 5) nghi.push('mới có ' + diem.length + '/5 chủ đề, số thật chưa chắc');
    else if (!nguyen.length) nghi.push('các điểm không khớp nhau: có điểm đọc nhầm hoặc nhầm bậc');
    else if (!khop) nghi.push('có ' + nguyen.length + ' bộ số cùng khớp, xem thêm 1 chủ đề');
    return { so: so.map(function (v) { return Math.round(v * 10) / 10; }), khop: khop, nghi: nghi };
  }
  var G = { heSo: heSo, khoangBac: khoangBac, chuDe: chuDe, cot: cot, chonChuDe: chonChuDe, giai: giai };
  if (typeof module === 'undefined') { goc.GiaiSoThat = G; return; }
  module.exports = G;
})(this);
