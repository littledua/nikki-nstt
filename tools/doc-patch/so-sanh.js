/* So những gì ĐỌC ĐƯỢC trên màn hình với dữ liệu web và với các đợt đọc trước. Không sửa dữ liệu web.
   Nguyên tắc: cái gì không đọc thì là "chưa đọc", không bao giờ ghi "không đổi". */
var G = require('./giai-so-that.js'), P = require('./so-patch.js');
var TAB = [['Tóc', [10000]], ['Đầm', [20000]], ['Áo khoác', [30000]], ['Áo', [40000]], ['Quần', [50000]], ['Vớ', [60000]], ['Giày', [70000]], ['Trang sức', [80000, 180000, 170000]], ['Trang điểm', [90000]], ['Hồn đom đóm', [880000]]]; /* thứ tự như doc-anh.js */
function khoa(t) { return String(t || '').toLowerCase().replace(/[đð]/g, 'd').normalize('NFD').replace(/[^a-z0-9]/g, ''); }
function giong(a, b) { /* 1 = giống hệt, trừ dần theo số chữ khác */
  if (a === b) return 1; var n = b.length, t = [], i, j; if (Math.abs(a.length - n) > 8) return 0; for (j = 0; j <= n; j++) t[j] = j;
  for (i = 1; i <= a.length; i++) { var c = t[0]; t[0] = i; for (j = 1; j <= n; j++) { var k = t[j]; t[j] = Math.min(t[j] + 1, t[j - 1] + 1, c + (a[i - 1] === b[j - 1] ? 0 : 1)); c = k; } }
  return 1 - t[n] / Math.max(a.length, n);
}
function chuan(w) { /* bảng tra nhanh từ dữ liệu web */
  var d = w.d, W = { d: d, w: w, mon: new Map(), ten: new Map(), bo: new Map(), boCua: new Map(), oMa: P.oTheoMa(d), lich: '|' };
  d.mon.forEach(function (m) { W.mon.set(m[0], { ma: m[0], ten: m[1], o: d.o[m[2]], bac: m[3], so: m[4] }); });
  w.hon.forEach(function (h) { W.mon.set(h[0], { ma: h[0], ten: h[1], o: 'Hồn đom đóm', bac: h[3], so: h[4] }); });
  W.mon.forEach(function (m) { m.khoa = khoa(m.ten); (W.ten.get(m.khoa) || W.ten.set(m.khoa, []).get(m.khoa)).push(m); });
  d.bo.forEach(function (b) { var k = khoa(b[0]), x = { ten: b[0], mon: b[1] }; (W.bo.get(k) || W.bo.set(k, []).get(k)).push(x); b[1].forEach(function (ma) { (W.boCua.get(ma) || W.boCua.set(ma, []).get(ma)).push(x); }); });
  w.suKien.split('\n').forEach(function (l) { if (l[0] !== '#') W.lich += (l.split('|')[4] || '').split(',').map(khoa).join('|') + '|'; });
  return W;
}
/* Cách nhận web đang ghi (cùng thứ tự với index.html › cnChu): chế màu → nguồn riêng của món → nguồn của bộ (ghi theo mã món đầu bộ) → nguồn của món lẻ */
function nguonBo(W, b) { return W.d.cach_nhan[b.mon[0]] || (W.lich.indexOf('|' + khoa(b.ten) + '|') >= 0 ? null : ''); } /* null = web tự suy từ lịch sự kiện */
function nguonMon(W, ma) {
  var goc = W.mon.get((W.d.che_mau || {})[ma]), bo = W.boCua.get(ma); if (goc) return 'Chế màu từ món ' + goc.ten; if (W.d.cach_mon[ma]) return W.d.cach_mon[ma];
  if (!bo) return W.d.cach_nhan[ma] || ''; var n = bo.map(function (b) { return nguonBo(W, b); }); return n.filter(Boolean)[0] || (n.indexOf(null) >= 0 ? null : W.d.cach_nhan[ma] || '');
}
/* Hai câu cách nhận có là một không: 1 = là một, 0,5 = chữ gần giống (có thể máy đọc lệch), 0 = khác. Số trong câu (chặng, giá) phải trùng hẳn */
function giongNguon(a, b) {
  function so(x) { return (x.match(/\d+/g) || []).slice().sort().join(); }
  function mieng(x) { return x.split(/ · |\n/).map(khoa).filter(Boolean).sort().join(''); }
  if (so(a) !== so(b)) return 0; var g = Math.max(giong(mieng(a), mieng(b)), giong(khoa(a), khoa(b))); return g >= 0.95 ? 1 : g >= 0.75 ? 0.5 : 0;
}
/* Xếp loại cách nhận vừa đọc. truoc = { nguon, dot } của lần đọc gần nhất (nếu có), web = chữ web đang ghi ('' = chưa có, null = web lấy theo lịch sự kiện) */
function xepNguon(doc, truoc, web) {
  if (!doc) return null; var kq = { doc: doc, web: web, truoc: truoc ? truoc.nguon : null, dotTruoc: truoc ? truoc.dot : null }, t = truoc ? giongNguon(doc, truoc.nguon) : null;
  if (t != null && t < 1) { kq.loai = 'doi'; if (t) kq.nghi = 'chỉ khác vài chữ so với lần trước, có thể do máy đọc lệch'; return kq; }
  kq.loai = web === '' ? 'webChuaCo' : web && giongNguon(doc, web) === 1 ? 'khop' : 'khacWeb'; return kq;
}
function so3(x) { return x == null || x === '' ? null : +x % 1000; }
/* Tìm món web theo tên + số trên màn hình (số là 3 số cuối, hoặc cả mã nếu từ 5 chữ số) */
function timMon(W, ten, so, tab) {
  var k = khoa(ten), s = so3(so), day = so != null && String(so).length >= 5 ? +so : null; if (!k) return null;
  function hop(m) { return (day == null || m.ma === day) && (s == null || m.ma % 1000 === s) && (tab == null || TAB[tab][1].some(function (g) { return m.ma >= g && m.ma < g + 10000; })); }
  var cung = W.ten.get(k) || [], c = cung.filter(hop); if (c.length) return { m: c[0], nghi: c.length > 1 ? 'có ' + c.length + ' món trùng tên: ' + c.map(function (m) { return m.ma; }).join(', ') : null };
  if (s != null) { var gan = null; W.mon.forEach(function (m) { if (!hop(m)) return; var g = giong(k, m.khoa); if (g >= 0.8 && (!gan || g > gan.g)) gan = { g: g, m: m }; }); if (gan) return { m: gan.m, nghi: 'tên đọc ra "' + ten + '", gần giống món web' }; }
  else if (!cung.length) { var gn = null; W.ten.forEach(function (v, q) { var g = giong(k, q); if (g >= 0.9 && (!gn || g > gn.g)) gn = { g: g, m: v[0] }; }); if (gn) return { m: gn.m, nghi: 'tên đọc ra "' + ten + '", gần giống món web' }; }
  if (cung.length && s != null) return { moi: true, nghi: 'trùng tên với món web ' + cung.map(function (m) { return m.ma; }).join(', ') + ' nhưng khác số: món mới trùng tên, hoặc số đọc nhầm' };
  return { moi: true };
}
/* Kết quả các đợt trước, đợt sau đè đợt trước: mỗi món / bộ giữ lần đọc gần nhất CÓ đọc mục đó */
function gopTruoc(cacKq) {
  var T = { mon: {}, bo: {}, dem: {} };
  cacKq.forEach(function (k) {
    k.mon.forEach(function (m) { [m.ma && 'm' + m.ma, 'k' + khoa(m.ten) + '|' + m.so3].forEach(function (q) { if (!q) return; var x = T.mon[q] = T.mon[q] || { dau: k.dot }; if (m.nguon) { x.nguon = m.nguon.doc; x.dot = k.dot; } }); });
    k.bo.forEach(function (b) { var x = T.bo[khoa(b.ten)] = T.bo[khoa(b.ten)] || {}; if (b.nguon) { x.nguon = b.nguon.doc; x.dot = k.dot; } if (b.tong) { x.tong = b.tong; x.dotTong = k.dot; } });
    k.dem.forEach(function (e) { T.dem[e.tab] = { tong: e.tong, dot: k.dot }; });
  });
  return T;
}

/* doc: dữ liệu thô máy đọc từ ảnh (xem doc-man.js); w: dữ liệu web; truoc: ket-qua.json các đợt trước; patch: các lần so tên file */
function xuLy(doc, w, cacTruoc, patch, dot, CH) {
  var W = chuan(w), T = gopTruoc(cacTruoc || []), mon = [], bo = [], kq = { dot: dot, mon: mon, bo: bo, dem: [], patch: patch || [], loi: doc.loi || [] };
  var maPatch = [].concat.apply([], kq.patch.map(function (p) { return p.ma; })), kb = G.khoangBac(w.d), cd = G.chuDe(w.d, w.ai);
  /* ---- gom các màn về từng món ---- */
  function lay(ten, so, tab, them) {
    them = them || {}; var r = them.ma ? { m: W.mon.get(them.ma) } : timMon(W, ten, so, tab); if (!r) return null;
    var x = mon.find(function (y) { return r.m ? y.ma === r.m.ma && y.trenWeb : !y.trenWeb && khoa(y.ten) === khoa(ten) && (y.so3 == null || so == null || y.so3 === so3(so)); });
    if (!x) { x = r.m ? { ma: r.m.ma, ten: r.m.ten, o: r.m.o, trenWeb: true } : { ma: null, ten: ten, o: null, trenWeb: false, tab: tab }; x.nghi = []; x.khac = []; x.file = []; x.diem = {}; mon.push(x); }
    if (so3(so) != null) x.so3 = so3(so); else if (r.m) x.so3 = r.m.ma % 1000; if (so != null && String(so).length >= 5 && !x.trenWeb) x.ma = +so; if (tab != null) x.tab = tab; if (r.nghi) nghi(x, r.nghi); return x;
  }
  function nghi(x, l) { if (l && x.nghi.indexOf(l) < 0) x.nghi.push(l); }
  function nguonCua(x, q) { if (q && q.nguon) { var t = T.mon['m' + x.ma] || T.mon['k' + khoa(x.ten) + '|' + x.so3]; x.nguon = xepNguon(q.nguon, t && t.nguon ? t : null, x.trenWeb ? nguonMon(W, x.ma) : ''); nghi(x, x.nguon.nghi); } }
  function anh(x, q) { x.file.push(q.file); ['cat', 'icon', 'hinh'].forEach(function (k) { if (q[k] && !x[k]) x[k] = q[k]; }); (q.nghi || []).forEach(function (l) { nghi(x, l); }); }
  (doc.the || []).forEach(function (t) { var x = lay(t.ten, t.so, t.tab < 0 ? null : t.tab, t); if (!x) return kq.loi.push(t.file + ': có 1 thẻ không đọc được tên (số ' + t.so + ')'); anh(x, t); if (t.ma && !t.chac) nghi(x, 'máy chưa chắc đây là món này (đọc ra "' + t.ten + '"), cũng có thể là món mới'); });
  (doc.chiTiet || []).forEach(function (t) {
    var x = lay(t.ten, t.so, null); if (!x) return kq.loi.push(t.file + ': không đọc được tên món'); anh(x, t); nguonCua(x, t);
    if (t.o && !x.trenWeb) { var q = w.d.o.map(function (o) { return { o: o, g: giong(khoa(t.o), khoa(o)) }; }).sort(function (a, b) { return b.g - a.g; })[0]; if (q.g >= 0.8) x.o = q.o; else nghi(x, 'không nhận ra loại đồ "' + t.o + '"'); }
    if (!(t.thuocTinh || []).length) return; var b = ghepBac(t.thuocTinh), m = x.trenWeb && W.mon.get(x.ma); b.nghi.forEach(function (l) { nghi(x, l); }); if (!b.bac) return; x.bac = b.bac; if (m && m.bac !== b.bac) x.khac.push({ muc: 'bậc', web: m.bac, man: b.bac });
  });
  (doc.bo || []).forEach(function (t) { var b = layBo(t.ten); if (!b) return kq.loi.push(t.file + ': không đọc được tên bộ'); b.file.push(t.file); if (t.cat) b.cat = t.cat; (t.nghi || []).forEach(function (l) { nghi(b, l); }); if (t.tong) { b.co = t.co; b.tong = t.tong; } if (t.nguon) b.docNguon = t.nguon; (t.mon || []).forEach(function (n) { b.docMon.push(n); }); });
  (doc.cachNhan || []).forEach(function (t) { var x = lay(t.ten, t.so, null); if (!x) return kq.loi.push(t.file + ': không đọc được tên món'); anh(x, t); nguonCua(x, t); if (t.bo) { var b = layBo(t.bo); x.bo = b.ten; b.quaMon.push(x); if (b.file.indexOf(t.file) < 0) b.file.push(t.file); } });
  (doc.diem || []).forEach(function (t) {
    var ct = cd.map(function (c) { var ten = khoa(c.ten.replace(/^(KTĐ|\S+) /, '')); return { c: c, g: giong(khoa(t.chuDe), ten) }; }).sort(function (a, b) { return b.g - a.g || (b.c.ten.indexOf(CH.chuDeVaoDuoc) === 0) - (a.c.ten.indexOf(CH.chuDeVaoDuoc) === 0); }), hai = ct.filter(function (c) { return c.g === ct[0].g; });
    if (!t.chuDe || ct[0].g < 0.8) return kq.loi.push(t.file + ': không nhận ra chủ đề "' + (t.chuDe || '') + '"'); if (hai.length > 1) kq.loi.push(t.file + ': tên chủ đề trùng nhau (' + hai.map(function (c) { return c.c.ten; }).join(', ') + '), tạm lấy cái đầu');
    t.dong.forEach(function (r) { var k = khoa(r.ten), co = mon.filter(function (x) { return khoa(x.ten) === k; }); if (!co.length) co = mon.filter(function (x) { return giong(khoa(x.ten), k) >= 0.85; }); var x = co.length === 1 ? co[0] : lay(r.ten, null, null); if (!x) return kq.loi.push(t.file + ': có 1 dòng điểm không đọc được tên'); x.file.push(t.file); if (!r.so) return nghi(x, ct[0].c.ten + ': không đọc được điểm'); if (r.nghi) (x.nghiDiem = x.nghiDiem || []).push(ct[0].c.ten + ': ' + r.nghi); x.diem[ct[0].c.ten] = r.so; });
  });
  /* ---- từng món ---- */
  mon.forEach(function (x) {
    var t = T.mon['m' + x.ma] || T.mon['k' + khoa(x.ten) + '|' + x.so3]; if (!x.trenWeb && t) x.tuDot = t.dau;
    if (!x.trenWeb && !x.ma && x.so3 != null) { /* đoán mã: ưu tiên mã mới trong patch có cùng 3 số cuối */
      var hop = maPatch.filter(function (p) { return !p.web && p.ma % 1000 === x.so3 && (x.tab == null || TAB[x.tab][1].some(function (g) { return p.ma >= g && p.ma < g + 10000; })) && (!x.o || p.o === 'Phụ kiện' && w.d.o.indexOf(x.o) >= w.d.so_do_chinh || (p.o || '').split(' / ').indexOf(x.o) >= 0); });
      if (hop.length === 1) { x.ma = hop[0].ma; x.maTu = 'theo tên file patch'; if (!x.o && !/\/|Phụ kiện$/.test(hop[0].o)) x.o = hop[0].o; }
      else { x.maDoan = hop.length ? hop.map(function (p) { return p.ma; }) : x.tab == null ? [] : TAB[x.tab][1].map(function (g) { var max = 0, m; W.mon.forEach(function (_, ma) { if (ma >= g && ma < g + 10000 && ma > max) max = ma; }); for (m = max - max % 1000 + x.so3; m <= max; m += 1000); while (W.mon.has(m)) m += 1000; return m; }); nghi(x, 'chưa biết mã đầy đủ (màn hình chỉ hiện ' + String(x.so3).padStart(3, '0') + ')' + (x.maDoan.length ? ', có thể là ' + x.maDoan.join(' / ') : '')); }
    }
    if (!x.trenWeb && !x.o && x.tab != null && x.tab !== 7 && x.tab !== 5) x.o = TAB[x.tab][0];
    var chu = x.bac || (x.trenWeb ? W.mon.get(x.ma).bac : null), ten = Object.keys(x.diem), i = w.d.o.indexOf(x.o);
    if (ten.length && chu && chu.replace(/\./g, '').length === 5 && i >= 0) { var g = G.giai(chu, G.heSo(w.TD, w.d, x.o), ten.map(function (n) { return { t: cd.find(function (c) { return c.ten === n; }), so: x.diem[n] }; }), kb); x.soThat = g.so; x.khop = g.khop; g.nghi.forEach(function (l) { nghi(x, l); });
      var cu = x.trenWeb && W.mon.get(x.ma).so; if (g.khop && Array.isArray(cu) && g.so.some(function (v, j) { return Math.abs(v - cu[j]) / v > 0.01; })) x.khac.push({ muc: 'số thật', web: cu.join(', '), man: g.so.join(', ') }); }
    else if (ten.length) nghi(x, 'có điểm nhưng chưa đủ bậc hoặc loại đồ để giải số thật');
    if (!x.khop) (x.nghiDiem || []).forEach(function (l) { nghi(x, l); }); delete x.nghiDiem; /* mọi điểm đã khớp nhau từng đơn vị thì chữ mờ cũng không sao */
    x.file = x.file.filter(function (f, j) { return x.file.indexOf(f) === j; });
    if (!x.trenWeb) { if (!x.bac) x.thieu = (x.thieu || []).concat('thuộc tính'); if (!x.nguon) x.thieu = (x.thieu || []).concat('cách nhận'); if (!x.o) x.thieu = (x.thieu || []).concat('loại đồ'); if (ten.length < 5) x.thieu = (x.thieu || []).concat('điểm 5 chủ đề'); }
  });
  /* ---- từng bộ ---- */
  /* 5 dòng { nhan, bac, nghi } → chuỗi 10 chữ như du-lieu.json; đủ 5 dòng ở 5 cặp khác nhau mới nhận */
  function ghepBac(ds) {
    var ra = '..........'.split(''), l = [], cap = {}; ds.forEach(function (r, i) {
      var q = w.d.pc.concat(Object.keys(CH.tenKhac)).map(function (n) { return { n: CH.tenKhac[n] || n, g: giong(khoa(r.nhan), khoa(n)) }; }).sort(function (a, b) { return b.g - a.g; })[0], j = w.d.pc.indexOf(q.n), b = { SS: 'X', SSS: 'Z' }[r.bac] || r.bac;
      if (q.g < 0.7) return l.push('dòng ' + (i + 1) + ': không nhận ra thuộc tính "' + r.nhan + '"'); if (!/^[CBASXZ]$/.test(b || '')) return l.push(q.n + ': không đọc được bậc'); if (r.nghi) l.push(q.n + ': ' + r.nghi); ra[j] = b; cap[j >> 1] = 1;
    });
    if (Object.keys(cap).length === 5) return { bac: ra.join(''), nghi: l }; return { bac: null, nghi: l.concat('chưa đọc đủ 5 thuộc tính') };
  }
  function layBo(ten) {
    var k = khoa(ten); if (!k) return null; var c = W.bo.get(k), g = null; if (!c) W.bo.forEach(function (v, q) { var s = giong(k, q); if (s >= 0.85 && (!g || s > g.s)) g = { s: s, v: v }; });
    var web = c || g && g.v, x = bo.find(function (b) { return khoa(b.ten) === khoa(web ? web[0].ten : ten); }); if (x) return x;
    x = { ten: web ? web[0].ten : ten, trenWeb: !!web, web: web, nghi: [], file: [], docMon: [], quaMon: [] }; if (!c && g) nghi(x, 'tên đọc ra "' + ten + '", gần giống bộ trên web'); bo.push(x); return x;
  }
  bo.forEach(function (b) {
    var co = [], web = b.web || []; function nhan(m) { return m.ma ? 'm' + m.ma : 'k' + khoa(m.ten); }
    if (web.length > 1) { /* bộ trùng tên: lấy bộ có nhiều món khớp nhất */ web.forEach(function (q) { q.khop = b.docMon.filter(function (n) { return q.mon.some(function (ma) { return (W.mon.get(ma) || {}).khoa === khoa(n); }); }).length + b.quaMon.filter(function (x) { return q.mon.indexOf(x.ma) >= 0; }).length; }); web.sort(function (p, q) { return q.khop - p.khop; }); nghi(b, 'web có ' + web.length + ' bộ trùng tên này'); }
    var w0 = web[0];
    b.docMon.forEach(function (n) { var k = khoa(n), ma = w0 && w0.mon.find(function (i) { var m = W.mon.get(i); return m && giong(k, m.khoa) >= 0.85; }), r = ma ? { m: W.mon.get(ma) } : timMon(W, n, null), x = !ma && mon.find(function (y) { return khoa(y.ten) === k; }); if (r) co.push(x ? { ma: x.ma, ten: x.ten, moi: !x.trenWeb } : r.m ? { ma: r.m.ma, ten: r.m.ten } : { ma: null, ten: n, moi: true }); });
    b.quaMon.forEach(function (x) { co.push({ ma: x.ma, ten: x.ten, moi: !x.trenWeb }); });
    co = co.filter(function (m, i) { return co.findIndex(function (n) { return nhan(n) === nhan(m); }) === i; });
    var t = T.bo[khoa(b.ten)]; b.mon = co; b.soWeb = w0 ? w0.mon.length : null; b.tongTruoc = t && t.tong || null;
    b.them = w0 ? co.filter(function (m) { return !m.ma || w0.mon.indexOf(m.ma) < 0; }) : [];
    if (b.docNguon) { b.nguon = xepNguon(b.docNguon, t && t.nguon ? t : null, w0 ? nguonBo(W, w0) : ''); nghi(b, b.nguon.nghi); }
    b.loai = !b.trenWeb ? 'moi' : b.them.length || b.tong && b.tongTruoc && b.tong > b.tongTruoc ? 'themMon' : b.tong && b.tongTruoc && b.tong < b.tongTruoc ? 'botMon' : b.tong && b.tong !== b.soWeb && !b.tongTruoc ? 'khacSoMon' : b.tong || co.length ? 'daDoc' : 'chiTen';
    if (w0) { var vang = w0.mon.filter(function (ma) { return !co.some(function (m) { return m.ma === ma; }); }).map(function (ma) { return { ma: ma, ten: (W.mon.get(ma) || {}).ten }; }); if (b.tong && b.docMon.length && co.length >= b.tong) b.webDu = vang; else b.chuaDoc = vang.length; }
    delete b.web; delete b.docMon; delete b.docNguon; delete b.quaMon;
  });
  /* ---- số món ghi ở đầu mỗi mục Tủ đồ ---- */
  var webTab = TAB.map(function (t) { var n = 0; W.mon.forEach(function (_, ma) { if (t[1].some(function (g) { return ma >= g && ma < g + 10000; })) n++; }); return n; });
  (doc.dem || []).forEach(function (e) { if (kq.dem.some(function (x) { return x.tab === e.tab; })) return; var t = T.dem[e.tab]; kq.dem.push({ tab: e.tab, ten: TAB[e.tab][0], tong: e.tong, web: webTab[e.tab], truoc: t ? t.tong : null, dotTruoc: t ? t.dot : null, file: e.file }); });
  /* ---- mã mới trong patch đã thấy trên màn hình chưa ---- */
  kq.canTra = maPatch.filter(function (p) { return !p.web; }).map(function (p) { return { ma: p.ma, o: p.o, so: String(p.ma % 1000).padStart(3, '0'), thay: mon.some(function (x) { return x.ma === p.ma; }) }; });
  /* ---- chủ đề nên chấm cho các món mới ---- */
  var vao = cd.filter(function (c) { return c.ten.indexOf(CH.chuDeVaoDuoc) === 0; }), co5 = mon.filter(function (x) { return !x.trenWeb && !x.khop; });
  if (co5.length) { var chu = co5.map(function (x) { return x.bac; }).filter(function (b) { return b && b.replace(/\./g, '').length === 5; }); if (!chu.length) for (var i = 0; i < 32; i++) chu.push([0, 1, 2, 3, 4].map(function (j) { return i >> j & 1 ? 'S.' : '.S'; }).join('')); kq.chuDeNenCham = G.chonChuDe(chu, G.heSo(w.TD, w.d, 'Dây chuyền'), CH.soChuDe, vao, cd, kb).map(function (c) { return c.ten; }); }
  /* ---- đã đọc bao nhiêu ---- */
  var cu = mon.filter(function (x) { return x.trenWeb; });
  kq.phu = { monWeb: W.mon.size, monDoc: cu.length, monBac: cu.filter(function (x) { return x.bac; }).length, monNguon: cu.filter(function (x) { return x.nguon; }).length, boWeb: w.d.bo.length, boDoc: bo.filter(function (b) { return b.trenWeb && b.loai !== 'chiTen'; }).length, boNguon: bo.filter(function (b) { return b.trenWeb && b.nguon; }).length };
  return kq;
}
module.exports = { xuLy: xuLy, xepNguon: xepNguon, giongNguon: giongNguon, khoa: khoa, TAB: TAB };
