/* Đọc ảnh chụp màn hình game, chạy trong trình duyệt (trang do doc.js mở). Thẻ Tủ đồ dùng lại doc-anh.js của web; chữ đọc bằng Tesseract.js như web.
   Các màn khác đọc theo vùng trong cau-hinh.js; vùng chưa chỉnh thì bỏ qua và ghi rõ, không đoán. */
var DocMan = (function () {
  var CH = CAU_HINH, MAY = null;
  function may() {
    return MAY = MAY || new Promise(function (ok, loi) { if (window.Tesseract) return ok(); var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js'; s.onload = ok; s.onerror = function () { loi(new Error('Chưa tải được bộ đọc chữ, xem lại mạng')); }; document.head.appendChild(s); }).then(function () { return Tesseract.createWorker('vie'); });
  }
  function khung(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mo(blob) { return createImageBitmap(blob); }
  function vung(anh, v, doc) { var x = v[0] * anh.width, y = (v[1] + (doc || 0)) * anh.height, w = Math.round(v[2] * anh.width), h = Math.round(v[3] * anh.height), c = khung(w, h); c.getContext('2d').drawImage(anh, x, y, w, h, 0, 0, w, h); return c; }
  /* Chữ đen nền trắng, phóng cho đủ to. den = chỉ còn 2 màu: cách đọc thứ hai để kiểm chéo */
  function ro(c, den) {
    var k = Math.max(1, Math.min(4, 72 / c.height)), to = khung(Math.round(c.width * k) + 40, Math.round(c.height * k) + 40), g = to.getContext('2d', { willReadFrequently: true }), t, d, i, n = [], thap, cao;
    if (c.height > 90 && c.width < 900) { k = 2; to.width = c.width * 2 + 40; to.height = c.height * 2 + 40; }
    g.imageSmoothingQuality = 'high'; g.drawImage(c, 20, 20, to.width - 40, to.height - 40); t = g.getImageData(20, 20, to.width - 40, to.height - 40); d = t.data;
    for (i = 0; i < d.length; i += 4) n.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11);
    var xep = n.slice().sort(function (a, b) { return a - b; }), nen = xep[xep.length >> 1]; thap = xep[Math.floor(xep.length * .01)]; cao = xep[Math.floor(xep.length * .99)]; var nguoc = nen - thap < cao - nen; /* nền là màu nhiều nhất; chữ sáng hơn nền thì đảo màu */
    n.forEach(function (v, j) { v = Math.max(0, Math.min(1, nguoc ? (cao - v) / (cao - nen || 1) : (v - thap) / (nen - thap || 1))); if (den) v = v > .5 ? 1 : 0; d[j * 4] = d[j * 4 + 1] = d[j * 4 + 2] = v * 255; d[j * 4 + 3] = 255; });
    g.fillStyle = '#fff'; g.fillRect(0, 0, to.width, to.height); g.putImageData(t, 20, 20); return to;
  }
  /* Đọc 1 vùng 2 cách; hai lần ra khác nhau thì báo nghi. chi = chỉ gồm các ký tự này; nhieu = nhiều dòng */
  async function chu(anh, v, tuy, doc) {
    if (!v) return { chu: null }; tuy = tuy || {}; var w = await may(), c = vung(anh, v, doc), kq = [];
    await w.setParameters({ tessedit_pageseg_mode: tuy.nhieu ? '6' : '7', tessedit_char_whitelist: tuy.chi || '' });
    for (var i = 0; i < 2; i++) { var r = await w.recognize(ro(c, i)); kq.push({ t: r.data.text.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join(tuy.nhieu ? '\n' : ' '), tin: r.data.confidence }); }
    var tot = kq[0].t && kq[0].tin >= kq[1].tin || !kq[1].t ? kq[0] : kq[1];
    return { chu: tot.t, nghi: !tot.t ? 'không đọc được' : kq[0].t !== kq[1].t ? 'hai lần đọc ra khác nhau: "' + kq[0].t + '" / "' + kq[1].t + '"' : tot.tin < 60 ? 'chữ mờ' : null };
  }
  async function so(anh, v, doc) { var r = await chu(anh, v, { chi: '0123456789/.,' }, doc); if (r.chu) r.chu = r.chu.replace(/[.,\s]/g, ''); return r; }
  /* Bậc: màu chữ (nếu đã chỉnh) là chính, đọc chữ để kiểm chéo */
  async function bac(anh, v) {
    var c = vung(anh, v), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, t = [0, 0, 0], n = 0, r = await chu(anh, v, { chi: 'ABCS' }), doc = /^(C|B|A|S{1,3})$/.test((r.chu || '').replace(/\s/g, '')) ? r.chu.replace(/\s/g, '') : null;
    for (var i = 0; i < d.length; i += 4) { var ma = Math.max(d[i], d[i + 1], d[i + 2]); if (ma - Math.min(d[i], d[i + 1], d[i + 2]) > 70) { for (var j = 0; j < 3; j++) t[j] += d[i + j]; n++; } }
    var mau = Object.keys(CH.mauBac).filter(function (b) { return CH.mauBac[b]; }).map(function (b) { return { b: { X: 'SS', Z: 'SSS' }[b] || b, l: n < 12 ? 999 : Math.hypot(t[0] / n - CH.mauBac[b][0], t[1] / n - CH.mauBac[b][1], t[2] / n - CH.mauBac[b][2]) }; }).sort(function (p, q) { return p.l - q.l; });
    var m = mau[0] && mau[0].l < 45 && (!mau[1] || mau[1].l > mau[0].l * 1.5) ? mau[0].b : null;
    return { bac: m || doc, nghi: !m && !doc ? 'không đọc được' : m && doc && m !== doc ? 'màu ra ' + m + ' mà chữ ra ' + doc : !m ? 'chỉ đọc bằng chữ, màu chưa chỉnh hoặc là màu lạ' : null };
  }
  function goi(nghi, ten, r) { if (r.nghi) nghi.push(ten + ': ' + r.nghi); return r.chu || null; }
  function thieuVung(ten) { throw new Error('màn "' + ten + '" chưa chỉnh vị trí trong cau-hinh.js (chờ ảnh mẫu), chưa đọc'); }

  var DOC = {
    'chi-tiet': async function (anh) {
      var V = CH.man.chiTiet, n = [], kq = { nghi: n }; if (!V.ten) thieuVung('chi tiết món');
      kq.ten = goi(n, 'tên', await chu(anh, V.ten)); kq.so = goi(n, 'số', await so(anh, V.so)); kq.o = goi(n, 'loại đồ', await chu(anh, V.o)); kq.nguon = goi(n, 'cách nhận', await chu(anh, V.nguon, { nhieu: 1 })); kq.thuocTinh = [];
      for (var i = 0; i < V.thuocTinh.length; i++) { var t = V.thuocTinh[i], b = await bac(anh, t.bac); kq.thuocTinh.push({ nhan: (await chu(anh, t.nhan)).chu, bac: b.bac, nghi: b.nghi }); }
      if (V.icon) { var c = vung(anh, V.icon), r = tachNen(c.getContext('2d').getImageData(0, 0, c.width, c.height)); if (r.icon) kq.icon = r.icon.toDataURL('image/webp', .9); if (r.nghi) n.push(r.nghi); }
      return { chiTiet: [kq] };
    },
    'cach-nhan': async function (anh) {
      var V = CH.man.cachNhan, n = [], kq = { nghi: n }; if (!V.ten || !V.nguon) thieuVung('cách nhận');
      kq.ten = goi(n, 'tên', await chu(anh, V.ten)); kq.so = goi(n, 'số', await so(anh, V.so)); kq.nguon = goi(n, 'cách nhận', await chu(anh, V.nguon, { nhieu: 1 }));
      var b = goi(n, 'bộ', await chu(anh, V.bo)); if (b) kq.bo = b.split(/\s*[·•]\s*|\s+[-–—.*]\s+/).pop(); /* dòng "vương quốc · tên bộ"; dấu · hay bị đọc thành - */ return { cachNhan: [kq] };
    },
    bo: async function (anh) {
      var V = CH.man.bo, n = [], kq = { nghi: n, mon: [] }, m; if (!V.ten) thieuVung('bộ');
      kq.ten = goi(n, 'tên bộ', await chu(anh, V.ten)); kq.nguon = goi(n, 'cách nhận', await chu(anh, V.nguon, { nhieu: 1 }));
      m = /^(\d+)\/(\d+)$/.exec(goi(n, 'số món', await so(anh, V.dem)) || ''); if (m && +m[1] <= +m[2]) { kq.co = +m[1]; kq.tong = +m[2]; } else if (V.dem) n.push('số món đọc không ra dạng đã có/tổng');
      if (V.mon) for (var h = 0; h < V.hang; h++) for (var c = 0; c < V.cot; c++) { var r = await chu(anh, [V.mon[0] + c * V.buocX, V.mon[1] + h * V.buocY, V.mon[2], V.mon[3]], { nhieu: 1 }); if (r.chu && r.chu.replace(/[^\p{L}]/gu, '').length > 2) { kq.mon.push(r.chu.replace(/\n/g, ' ')); if (r.nghi) n.push('món "' + r.chu + '": ' + r.nghi); } }
      return { bo: [kq] };
    },
    diem: async function (anh) {
      var V = CH.man.diem, kq = { dong: [] }; if (!V.ten || !V.so || !V.chuDe) thieuVung('điểm');
      kq.chuDe = (await chu(anh, V.chuDe)).chu;
      for (var i = 0; i < V.hang; i++) { var t = await chu(anh, V.ten, 0, i * V.buocY); if (!t.chu || t.chu.replace(/[^\p{L}]/gu, '').length < 3) continue; var s = await so(anh, V.so, i * V.buocY); kq.dong.push({ ten: t.chu, so: /^\d+$/.test(s.chu || '') ? +s.chu : null, nghi: s.nghi }); }
      return { diem: [kq] };
    },
    'tu-do': async function (anh, blob, kho) {
      var kq = await DocAnh.doc(blob), ra = { the: [], dem: [], loi: [] }, ds; if (kq.loi) throw new Error(kq.loi); if (kq.pd) throw new Error('đây là màn Phối đồ, cần màn Tủ đồ');
      ds = await DocAnh.mon(kq); if (kq.tab >= 0 && kq.tab !== 9) ds = await DocAnh.traThe(kq, ds, kho);
      if (kq.tab < 0) throw new Error('không nhận ra đang ở mục nào của Tủ đồ'); if (kq.sot) ra.loi.push('còn ' + kq.sot + ' thẻ không đọc được số');
      var a = DocAnh._.ve(anh, 1284, Math.round(anh.height * 1284 / anh.width)), a2 = DocAnh._.chinhKhung(anh, a); if (a2 && (DocAnh._.timThe(a2).length || DocAnh._.timThe(a2, true).length)) a = a2; /* cùng khung hình mà DocAnh đã dùng */
      kq.the.forEach(function (t, j) {
        var m = ds[j] || {}, r = { tab: kq.tab, so: t.so, ten: t.chu || (m.ma && kho[m.ma] ? kho[m.ma].ten : ''), ma: m.ma || null, chac: !!m.chac, hinh: t.hinh }; ra.the.push(r); if (r.ma && r.chac) return;
        var c = CH.icon, x = t.x + c.x, y = t.y + c.y; if (y + c.canh > a.height) return; /* món mới hoặc chưa chắc: cắt icon */
        var k = tachNen(catAnh(a, x, y, c.canh)); if (k.icon) r.icon = k.icon.toDataURL('image/webp', .9); if (k.nghi) r.nghi = [k.nghi];
      });
      if (CH.man.tuDo.dem) { var d = /^\d+\/(\d+)$/.exec((await so(anh, CH.man.tuDo.dem)).chu || ''); if (d) ra.dem.push({ tab: kq.tab, tong: +d[1] }); }
      return ra;
    }
  };

  function catAnh(a, x, y, c) { var g = khung(c, c).getContext('2d'); g.putImageData(a, -x, -y); return g.getImageData(0, 0, c, c); }
  /* Cắt hình món ra khỏi nền thẻ → khung 128×128, hình cao/rộng nhất 116 như icon của web.
     Nền: tô loang từ mép vào, dừng ở viền trắng quanh hình. Tim: mảng đỏ/vàng cỡ trái tim ở phần dưới. */
  function tachNen(o) {
    var W = o.width, H = o.height, d = o.data, N = W * H, C = CH.icon, i, x, y, j, k, ngan = [], nen = new Uint8Array(N), nghi = null, mep = [[], [], []];
    for (x = 0; x < W; x++) [x, (H - 1) * W + x].forEach(function (p) { ngan.push(p); }); for (y = 0; y < H; y++) [y * W, y * W + W - 1].forEach(function (p) { ngan.push(p); });
    ngan.forEach(function (p) { for (var k = 0; k < 3; k++) mep[k].push(d[p * 4 + k]); }); mep = mep.map(function (m) { return m.sort(function (a, b) { return a - b; })[m.length >> 1]; });
    var trang = Math.hypot(255 - mep[0], 255 - mep[1], 255 - mep[2]), muc = Math.min(C.nen, trang * .35); if (trang < 15) nghi = 'nền thẻ gần như trắng, icon cắt có thể lem';
    function laTim(p) { var r = d[p * 4], g = d[p * 4 + 1], b = d[p * 4 + 2]; return r > 200 && (g < 135 && b < 150 && r - g > 80 || g > 160 && b < 125); }
    /* mảng tim */
    var da = new Uint8Array(N), tim = new Uint8Array(N);
    for (i = Math.floor(H * C.timTu) * W; i < N; i++) if (!da[i] && laTim(i)) {
      da[i] = 1; var m = loang([i], da, laTim), xs = m.map(function (p) { return p % W; }), ys = m.map(function (p) { return p / W | 0; }), xa = Math.min.apply(null, xs), xb = Math.max.apply(null, xs), ya = Math.min.apply(null, ys), yb = Math.max.apply(null, ys);
      var w = xb - xa + 1, h = yb - ya + 1; if (h >= C.timCo[0] && h <= C.timCo[1] && w >= h * .8 && w <= h * 1.4 * 6 && m.length > w * h * .45 && ya > H * C.timTu * .95) m.forEach(function (p) { for (var j = -3; j <= 3; j++) for (var k = -3; k <= 3; k++) { var u = p % W + k, v = (p / W | 0) + j; if (u >= 0 && u < W && v >= 0 && v < H) tim[v * W + u] = 1; } });
    }
    ngan.forEach(function (p) { nen[p] = 1; });
    function lech(z) { return Math.hypot(d[z * 4] - mep[0], d[z * 4 + 1] - mep[1], d[z * 4 + 2] - mep[2]); }
    function loang(bat, dau, duoc) { var ds = bat; for (var q = 0; q < ds.length; q++) { x = ds[q] % W; y = ds[q] / W | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var u = x + e[0], v = y + e[1], z = v * W + u; if (u >= 0 && u < W && v >= 0 && v < H && !dau[z] && duoc(z)) { dau[z] = 1; ds.push(z); } }); } return ds; }
    loang(ngan, nen, function (z) { return tim[z] || lech(z) <= muc; });
    /* nền lọt trong vòng kín (dây chuyền, quai túi): mảng đủ to và đúng y màu nền */
    var xem = nen.slice(); for (i = 0; i < N; i++) if (!xem[i] && lech(i) <= muc * .6) { xem[i] = 1; var lo = loang([i], xem, function (z) { return lech(z) <= muc * .6; }); if (lo.length >= 60) lo.forEach(function (z) { nen[z] = 1; }); }
    /* tim: xóa hết; còn hình sát ngay cạnh tim nghĩa là tim đè lên hình → báo */
    var de = 0; for (i = 0; i < N; i++) if (tim[i]) nen[i] = 1; for (i = W; i < N - W; i++) if (!nen[i] && (tim[i - 1] || tim[i + 1] || tim[i - W] || tim[i + W])) de++;
    /* làm mượt mép: điểm nào có đa số 9 ô quanh nó là nền thì là nền, và ngược lại */
    var cu = nen.slice(); for (i = W + 1; i < N - W - 1; i++) if (!tim[i]) { var sn = 0; for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) sn += cu[i + j * W + k]; nen[i] = +(sn > 4); }
    /* bỏ mảng vụn */
    var mang = [], thuoc = new Int32Array(N); for (i = 0; i < N; i++) if (!nen[i] && !thuoc[i]) { var s = [i]; thuoc[i] = mang.length + 1; for (q = 0; q < s.length; q++) { x = s[q] % W; y = s[q] / W | 0; for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) { var u = x + k, v = y + j, z = v * W + u; if (u >= 0 && u < W && v >= 0 && v < H && !nen[z] && !thuoc[z]) { thuoc[z] = thuoc[i]; s.push(z); } } } mang.push(s.length); }
    var lon = Math.max.apply(null, mang.concat(0)); if (lon < 150) return { nghi: 'không tách được hình món khỏi nền' };
    var x1 = W, x2 = 0, y1 = H, y2 = 0; for (i = 0; i < N; i++) { if (nen[i] || mang[thuoc[i] - 1] < Math.max(40, lon * .02)) { d[i * 4 + 3] = 0; continue; } x = i % W; y = i / W | 0; x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
    if (de > 3) nghi = 'tim đè lên hình, icon bị khuyết chỗ đó'; if (x1 <= 1 || y1 <= 1 || x2 >= W - 2 || y2 >= H - 2) nghi = nghi || 'hình chạm mép khung cắt';
    var c = khung(W, H), r = khung(128, 128), g = r.getContext('2d'), rw = x2 - x1 + 1, rh = y2 - y1 + 1, tl = 116 / Math.max(rw, rh); c.getContext('2d').putImageData(o, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, x1, y1, rw, rh, 64 - rw * tl / 2, 64 - rh * tl / 2, rw * tl, rh * tl);
    return { icon: r, nghi: nghi };
  }
  return { DOC: DOC, mo: mo, tachNen: tachNen, chu: chu };
})();

/* Chạy hết các ảnh chưa đọc của đợt rồi gửi về doc.js để so và lưu */
async function docHet() {
  var viec = await (await fetch('/viec')).json(), D = document.getElementById('tt'), doc = { the: [], dem: [], chiTiet: [], cachNhan: [], bo: [], diem: [], loi: [], daDoc: [] };
  var j = await (await fetch('/du-lieu.json')).json(), hon = (await (await fetch('/hon.json')).json()).hon, kho = {}; j.mon.forEach(function (m) { kho[m[0]] = { ma: m[0], ten: m[1], o: j.o[m[2]] }; }); hon.forEach(function (h) { kho[h[0]] = { ma: h[0], ten: h[1], o: 'Hồn' }; });
  for (var i = 0; i < viec.anh.length; i++) {
    var a = viec.anh[i]; D.textContent = 'Đang đọc ảnh ' + (i + 1) + '/' + viec.anh.length + ': ' + a.file;
    try {
      var b = await (await fetch('/dot/' + viec.dot + '/' + a.file)).blob(), kq = await DocMan.DOC[a.loai](await DocMan.mo(b), b, kho);
      Object.keys(kq).forEach(function (k) { kq[k].forEach(function (x) { if (k === 'loi') return doc.loi.push(a.file + ': ' + x); x.file = a.file; if (k !== 'the') x.cat = a.file; doc[k].push(x); }); });
      doc.daDoc.push(a.file);
    } catch (e) { doc.loi.push(a.file + ': ' + (e && e.message || 'lỗi lạ')); }
  }
  D.textContent = 'Đang so với dữ liệu web…';
  var r = await (await fetch('/luu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(doc) })).json(); if (r.loi) throw new Error(r.loi); location.href = r.trang;
}
