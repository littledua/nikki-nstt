/* Đọc ảnh chụp tủ đồ trong game (Nhập tủ đồ › Ảnh chụp). Chạy trên máy người dùng; chỉ gửi ảnh cắt tên của món đọc chưa rõ cho AI đọc lại, và ảnh cắt của món khi bấm Báo admin.
   Mỗi thẻ có số thứ tự; mã món = gốc của tab + số (Tóc 004 → 10004). Tab được nhận bằng cách so hình thẻ với icon của web.
   Màn Phối đồ (1 cột, có tim và tên, không có mã): đọc tên món bằng Tesseract.js rồi tra tên trong kho. */
/* Trang mở từ trước (chưa có tab Video) hay báo nhầm "web chưa có": tải lại 1 lần để lấy bản mới, vẫn cũ thì ngừng đọc chứ không báo nhầm */
if (document.getElementById('naAnh') && !document.getElementById('naVid')) {
  if (!sessionStorage.getItem('naTaiLai')) { sessionStorage.setItem('naTaiLai', '1'); alert('Web vừa có bản mới. Trang sẽ tải lại, bạn chọn ảnh lại giúp mình nhé!'); location.reload(); }
  throw new Error('trang cũ');
}
var DocAnh = (function () {
  var RONG = 1284, COT = [219, 750], TAM = 459, BUOC = 308.3, NHO_NHAT = 540; /* mọi ảnh đưa về ngang 1284 rồi đọc theo tỉ lệ 2 cột thẻ */
  var TAB = [['Tóc', [10000]], ['Đầm', [20000]], ['Khoác', [30000]], ['Áo', [40000]], ['Quần', [50000]], ['Vớ', [60000]], ['Giày', [70000]], ['T.Sức', [80000, 180000, 170000]], ['Mặt', [90000]], ['Hồn Đom Đóm', [880000]]];
  var MAU = ['668beghgda8669dfhgggggb87ciihedfijfb9ekgca9aeihebgke8666bfihdgjc66669ejiehic66669djjfhib66668cijghib66668cijgiib66668biifijc66668ciiehkc66669dhhdhkd7666aehgbgle8666bghe9ekhc878digc7ciigcbcgjea69dhkjjjigb7679dhhihfc86 8.4',
    '77789bdfffed9aabdfhjjhgfdddeghjkkiggefffgikkkihgcccdegijjigg7778acgiiigg55568bfhihgg55568bfhihgg55568bfhihgg55568bfhihgg55568bfhihgg55568bfhihgg55568bfhihgg55568bfhihgg55568bfhihgg55568bfhihgg55568behihgf55568adghgff 4.3',
    '67adghihfc868beghhgghgd9afjjgedegjicdiifb99achjfehfb76679gkhbdb86666agkh89876668cikg6766668bgjjd666679cfiifa6668behihea7679cfhigda7669dhjheb87668dhigda76666bgkhc8766666eijfb8888887gkjgdcccccbahmmlkkjkkjifeiiiiiiiiihf 8.0',
    '67beghgec9768cfhhgffffc9bgihfdcehjhbeihda88aejjcdgd97668djjd9a87667agjib66668acfjjf95668cgjllhc85568bfikkie966668bdgikid6666689bejkf99766667agkhefb765569fkhhje96667agjhfjgc8679dikfchigcbcehjid9eikkkklkhd97aeghhhhfd97 7.9',
    '6666679cgfa8666668chjhb866667afklib86667adgjljc86669dffhljc8668bffdekjc867begeacjjc879egeb9cjjc89cggb88cjjc8cgge977cjjc8fjhebabfkkebhljhffgimlifgjihhhhjmmjgdffffffillif9bbbbbcfkkfc7777778cjjc96666667cjjc86666667biib8 8.0',
    '7cghgggggfb59fihfffffea5bgifcccccb95cggc87777765dggc99987655fhgfeeeca755hijhghhhfc85hkkigghjkhc6fhgeccdgjkg9bba8778bflib87765557dkjd77655556bkjeba765556ckjegea75568dkjcjifa668chlh9ijiebbdhjie7cgjjkkllje958beghhhgd975 7.9',
    '458bfgigd86458dffffgfea57biifcbdgjd5afhe9878bfb6dhfb77778a86eidbabba9765fjedefffda75glihihhjjgb5hmkifeegjke7hmje888aelgahmhc5446bkhcglfa5445ajhdgkfa54449jhdejgb5555akhcchie7668dlg99ejhb99cgke67agiiihiifa557cgijiifa74 8.5',
    'iiiiiiiiijigihihiiiijllifffffffhjmlhbbbbbbcgjkid888889chjhea77778aejjea877779dhkic877778bhkifa877789cjmgc977778bflle9877779dhljc877777agkjhb877778biliea877789dkmgb977778aelmf9877778cglld8777779diljc8777779eikic877777 7.8',
    '3469cefdb85458cedddeedb78cggdbacfhfaafge9768cgicbgge8557bgic9ehga769ehhb7bgifdcfihe858fjjjijkhc76agjjihijhd89fihecbdgihbcjhe9768chjdelgb64457ejfflf953336djgflf954346djgekhd85469fjebhhgc99aehic7bfhiiiijhd857beghhhgd96 8.0',
    '459dgiigd9647beggfffgeb8agihdbbdgigadkhd9768chjdfmfa64469gkegmf854458fkfflfa6446aglgekhc7558dilhbhihdbbdhklg8chjihghiklf68cfgggffikf568abccaafje798777779fjd9da85447bgicaffc756aegf9afhgbabehfb77bgiiijjhc7557befggfd854 8.0'].map(function (s) { var p = s.split(' '), v = p[0].split('').map(function (c) { return parseInt(c, 36) / 5 - 2.5; }); v.push(+p[1]); return v; }); /* mẫu 10 chữ số 12×18, lấy từ ảnh chụp thật */
  var DUNG = 0.65, NGHI = 0.5; /* điểm khớp icon: đúng tab ~0,85; sai tab ≤0,4 */

  function mo(nguon) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i.naturalWidth ? i : null); }; i.onerror = function () { ok(null); }; if (/^https:/.test(nguon)) i.crossOrigin = 'anonymous'; i.src = nguon; }); }
  function ve(anh, w, h, nen) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true }); if (nen) { g.fillStyle = nen; g.fillRect(0, 0, w, h); } g.imageSmoothingQuality = 'high'; g.drawImage(anh, 0, 0, w, h); return g.getImageData(0, 0, w, h); }

  /* Ảnh cắt vuông của 1 món (188×188 JPEG, ~5 KB) để gửi kèm khi báo admin */
  function cat(a, x, y, c) {
    var g = document.createElement('canvas'), n = document.createElement('canvas'); g.width = g.height = c; n.width = n.height = 188;
    g.getContext('2d').putImageData(a, -x, -y); var t = n.getContext('2d'); t.fillStyle = '#fff'; t.fillRect(0, 0, 188, 188); t.imageSmoothingQuality = 'high'; t.drawImage(g, 0, 0, 188, 188); return n.toDataURL('image/jpeg', .75);
  }
  /* Vùng tên món giữ nguyên màu, để nhờ AI đọc lại khi máy đọc chưa rõ */
  function vungTen(a, x, y, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(a, -x, -y); return c; }
  /* Thanh tên của thẻ: đoạn dọc toàn màu kem ở mép trái thanh, trước con số */
  function timThe(a, ngoai) { /* ngoai: kiểu thẻ có số nằm ngoài khung tên, thanh bắt đầu trễ hơn và bên trái là nền xám; khung màu kem hay trắng tùy máy, dò sát đầu khung vì tên dài bắt đầu từ khoảng 190 */
    var W = a.width, H = a.height, d = a.data, ds = [], lui = ngoai ? 165 : 19, rong = ngoai ? 30 : 18;
    COT.forEach(function (x0) {
      var dau = -1;
      for (var y = 0; y <= H; y++) {
        var n = 0;
        if (y < H) for (var x = x0 + lui; x < x0 + lui + rong; x++) { var p = (y * W + x) * 4, r = d[p], b = d[p + 2]; if (ngoai ? r > 248 && d[p + 1] > 240 && r - b >= -6 && r - b <= 30 : r > 230 && d[p + 1] > 228 && r - b >= -6 && r - b <= 34) n++; }
        if (n >= 12) { if (dau < 0) dau = y; } else if (dau >= 0) { if (y - dau > 25 && y - dau < 75) ds.push({ x: x0, y: Math.round((y + dau) / 2) }); dau = -1; }
      }
    });
    /* các hàng thẻ cách đều BUOC: giữ nhịp có nhiều thanh nhất, bỏ mảng nền trông giống thanh */
    var tot = []; ds.forEach(function (g) { var c = ds.filter(function (t) { var e = (t.y - g.y) / BUOC; return Math.abs(e - Math.round(e)) * BUOC < 9; }); if (c.length > tot.length) tot = c; });
    return tot.sort(function (p, q) { return Math.round(p.y / 128) - Math.round(q.y / 128) || p.x - q.x; });
  }
  /* Các chữ số trong thanh: vùng chữ xám liền nhau, cao đều; gặp khoảng trống lớn (trước tên món) thì dừng */
  function chuSo(a, t) {
    var NG = 175; /* sáng hơn mức này là nền */
    var w = 88, h = 48, x0 = t.x + 22, y0 = t.y - 24, s = new Float32Array(w * h), da = new Uint8Array(w * h), kq = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var p = ((y0 + y) * a.width + x0 + x) * 4; s[y * w + x] = y0 + y < 0 || y0 + y >= a.height ? 255 : (a.data[p] + a.data[p + 1] + a.data[p + 2]) / 3; }
    for (var i = 0; i < w * h; i++) {
      if (da[i] || s[i] >= NG) continue;
      var ngan = [i], xa = w, xb = 0, ya = h, yb = 0; da[i] = 1;
      while (ngan.length) {
        var k = ngan.pop(), kx = k % w, ky = (k - kx) / w; xa = Math.min(xa, kx); xb = Math.max(xb, kx); ya = Math.min(ya, ky); yb = Math.max(yb, ky);
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var nx = kx + dx, ny = ky + dy, m = ny * w + nx; if (nx >= 0 && nx < w && ny >= 0 && ny < h && !da[m] && s[m] < NG) { da[m] = 1; ngan.push(m); } }
      }
      var cw = xb - xa + 1, ch = yb - ya + 1; 
      if (ch < 13 || ch > 22 || cw > 66) continue;
      /* ảnh mờ, chữ số dính nhau (cách đều 13px): cắt ở cột nhạt nhất gần ranh giới */
      var sc = cw > 15 ? Math.round((cw + 3) / 13) : 1, cat = [xa];
      for (var q = 1; q < sc; q++) {
        var g = xa + q * cw / sc, tot = 0, max = -1;
        for (var u = Math.round(g) - 3; u <= Math.round(g) + 3; u++) { var sang = 0; for (var z = ya; z <= yb; z++) sang += s[z * w + u]; if (sang > max) { max = sang; tot = u; } }
        cat.push(tot);
      }
      cat.push(xb + 1);
      for (q = 0; q < sc; q++) { /* ôm sát từng chữ số */
        var l1 = w, l2 = 0, t1 = h, t2 = 0;
        for (z = ya; z <= yb; z++) for (u = cat[q]; u < cat[q + 1]; u++) if (s[z * w + u] < NG) { l1 = Math.min(l1, u); l2 = Math.max(l2, u); t1 = Math.min(t1, z); t2 = Math.max(t2, z); }
        if (l2 >= l1) kq.push({ x: l1, y: t1, w: l2 - l1 + 1, h: t2 - t1 + 1 });
      }
    }
    kq.sort(function (p, q) { return p.x - q.x; });
    for (var j = 1; j < kq.length; j++) if (kq[j].x - kq[j - 1].x + (kq[j].w - kq[j - 1].w) / 2 > 17) { kq.length = j; break; } /* số cách đều 13px; xa hơn là chữ đầu của tên dài */
    if (kq.length) t.het = Math.min(100, 22 + kq[kq.length - 1].x + kq[kq.length - 1].w + 4); /* tên bắt đầu sau số */
    return kq.map(function (o) { /* co về 12×18 rồi chuẩn hóa; số 217 là tỉ lệ ngang/cao (phân biệt số 1) */
      var v = [], tb = 0, l = 0;
      for (var r = 0; r < 18; r++) for (var c = 0; c < 12; c++) {
        var fx = Math.max(0, Math.min(o.w - 1, (c + .5) * o.w / 12 - .5)), fy = Math.max(0, Math.min(o.h - 1, (r + .5) * o.h / 18 - .5)), ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy;
        var L = function (X, Y) { return 255 - s[(o.y + Math.min(Y, o.h - 1)) * w + o.x + Math.min(X, o.w - 1)]; };
        v.push((L(ix, iy) * (1 - ax) + L(ix + 1, iy) * ax) * (1 - ay) + (L(ix, iy + 1) * (1 - ax) + L(ix + 1, iy + 1) * ax) * ay);
      }
      v.forEach(function (q) { tb += q / 216; }); v.forEach(function (q) { l += (q - tb) * (q - tb) / 216; }); l = Math.sqrt(l) || 1;
      v = v.map(function (q) { return (q - tb) / l; }); v.push(o.w / o.h * 12); return v;
    });
  }
  function docSo(a, t) {
    var ds = chuSo(a, t); if (ds.length < 3 || ds.length > 5) return null; /* null = không ra số; 0 = số 000 (vd 32000) */
    return +ds.map(function (v) {
      var tot = 0, min = 1e9, e6; MAU.forEach(function (m, so) { var e = 0; for (var i = 0; i < 217; i++) e += (m[i] - v[i]) * (m[i] - v[i]); if (so === 6) e6 = e; if (e < min) { min = e; tot = so; } });
      if (tot === 8 && e6 < min * 1.6) { var ho = 0; for (var r = 3; r < 6; r++) for (var c = 1; c < 4; c++) ho += (v[r * 12 + c + 7] - v[r * 12 + c]) / 9; if (ho < -.25) tot = 6; } /* giống 6 gần bằng 8 mà nửa trên hở bên phải là số 6 */
      return tot;
    }).join('');
  }
  /* Vân hình 16×13 (bỏ phần dưới có tim), tương quan 1 = giống hệt */
  function van(a, x0, y0, c) {
    var v = [], tb = 0, l = 0;
    for (var r = 0; r < 13; r++) for (var k = 0; k < 16; k++) for (var m = 0; m < 3; m++) {
      var t = 0, n = 0, yb = Math.round(y0 + (r + 1) * c / 16), xb = Math.round(x0 + (k + 1) * c / 16);
      for (var y = Math.max(0, Math.round(y0 + r * c / 16)); y < yb && y < a.height; y += 2) for (var x = Math.round(x0 + k * c / 16); x < xb; x += 2) { t += a.data[(y * a.width + x) * 4 + m]; n++; }
      v.push(n ? t / n : 232);
    }
    v.forEach(function (q) { tb += q / v.length; }); v = v.map(function (q) { return q - tb; }); v.forEach(function (q) { l += q * q; }); l = Math.sqrt(l) || 1;
    return Float32Array.from(v, function (q) { return q / l; });
  }
  var ICON = {};
  function icon(ma) { return ICON[ma] || (ICON[ma] = mo((window.nhaAnh ? nhaAnh(ma) : '') + 'img/' + ma + '.webp').then(function (i) { return i && van(ve(i, 128, 128, '#e8e8e8'), 0, 0, 128); })); }
  function vanThe(a, t) { var ds = [];[134, 142, 150].forEach(function (c) { [-6, 0, 6].forEach(function (x) { [-6, 0, 6].forEach(function (y) { ds.push(van(a, t.x + 25 + x, t.y + 58 + y, c)); }); }); }); return ds; }
  /* điểm khớp của thẻ với mã món; null = web chưa có icon món đó hoặc hình thẻ bị cắt */
  function khop(t, ma) { return t.van ? icon(ma).then(function (v) { return v && Math.max.apply(null, t.van.map(function (q) { var s = 0; for (var i = 0; i < v.length; i++) s += q[i] * v[i]; return s; })); }) : Promise.resolve(null); }
  /* mã khớp nhất của thẻ trong các gốc cho trước */
  function maTot(t, goc) { return Promise.all(goc.map(function (g) { return khop(t, g + t.so); })).then(function (d) { var k = 0; d.forEach(function (x, i) { if (x != null && (d[k] == null || x > d[k])) k = i; }); return { ma: goc[k] + t.so, diem: d[k] }; }); }
  function thuTab(the, k) { return Promise.all(the.map(function (t) { return maTot(t, TAB[k][1]); })).then(function (r) { r = r.filter(function (x) { return x.diem != null; }); return { k: k, diem: r.length ? r.reduce(function (s, x) { return s + x.diem; }, 0) / r.length : 0 }; }); }

  /* Mục của ảnh → số thứ tự trong TAB, -1 = không rõ. Đọc chữ ở ô "Tóc 1279/3651" trên cùng (tab nhô ra bên trái hay lẫn với nền trời trắng) */
  function tenMuc(a, y) { var n = document.createElement('canvas'), c = document.createElement('canvas'); n.width = 130; n.height = 56; n.getContext('2d').putImageData(a, -200, -y); c.width = 300; c.height = 152; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 152); g.imageSmoothingQuality = 'high'; g.drawImage(n, 20, 20, 260, 112); return c; }
  var YMUC = [180, 160, 200, 140, 220, 120, 240, 100, 80, 60, 40, 20, 0, 260, 280, 300]; /* chỗ tìm ô mục; máy khác hoặc ảnh cắt mép trên thì lệch, trúng chỗ nào lần sau thử chỗ đó trước */
  function mucAnh(a) {
    return may().then(function (w) { return YMUC.slice().reduce(function (p, y) { return p.then(function (n) { return n >= 0 ? n : w.recognize(tenMuc(a, y)).then(function (r) { var q = khoa(r.data.text), k = q === 'hon' ? 9 : TAB.findIndex(function (t) { return khoa(t[0]) === q; }); if (k >= 0) YMUC.unshift(YMUC.splice(YMUC.indexOf(y), 1)[0]); return k; }); }); }, Promise.resolve(-1)); }).catch(function () { return -1; });
  }

  /* Đầu thanh tên luôn có viền hồng; đa số thẻ không thấy viền = đang đọc lệch khung */
  function lechKhung(a, the) { return the.filter(function (t) { for (var x = t.x - 8; x < t.x + 7; x++) if (a.data[(t.y * a.width + x) * 4] < 246) return true; }).length * 2 < the.length; }
  /* Máy khác tỉ lệ hoặc ảnh cắt hai bên: hai thanh tên cạnh nhau rộng bằng nhau, tâm cách nhau 531 → biết độ phóng và độ lệch, vẽ lại cho khớp COT; null = đã khớp sẵn hoặc không dò được */
  function chinhKhung(i, a) {
    var W = a.width, d = a.data, cap = [];
    for (var y = 0; y < a.height; y += 2) {
      var ds = [], dau = -1;
      for (var x = 0; x <= W; x++) {
        var p = (y * W + x) * 4, l = d[p] - d[p + 2];
        if (x < W && d[p] > 248 && d[p + 1] > 240 && l >= 3 && l <= 30) { if (dau < 0) dau = x; }
        else if (dau >= 0) { if (x - dau > 200) ds.push([(x + dau) / 2, x - dau]); dau = -1; }
      }
      ds.forEach(function (t, k) { ds.slice(k + 1).forEach(function (u) { var g = u[0] - t[0]; if (Math.abs(u[1] - t[1]) < 9 && t[1] > g * .6 && t[1] < g * .92) cap.push([g, t[0]]); }); });
    }
    var tot = []; cap.forEach(function (c) { var n = cap.filter(function (e) { return Math.abs(e[0] - c[0]) < 5 && Math.abs(e[1] - c[1]) < 7; }); if (n.length > tot.length) tot = n; });
    if (tot.length < 6) return null;
    function tb(k) { return tot.reduce(function (t, c) { return t + c[k]; }, 0) / tot.length; }
    var s = tb(0) / 531, lech = TAM - tb(1) / s;
    if (Math.abs(s - 1) < .012 && Math.abs(tb(1) - TAM) < 7) return null;
    var c = document.createElement('canvas'), h = Math.round(a.height / s), v; c.width = RONG; c.height = h; v = c.getContext('2d', { willReadFrequently: true });
    v.fillStyle = '#fff'; v.fillRect(0, 0, RONG, h); v.imageSmoothingQuality = 'high'; v.drawImage(i, lech, 0, W / s, h);
    return v.getImageData(0, 0, RONG, h);
  }

  /* Đọc 1 ảnh → { loi } hoặc { tab, the: [{ so, van }] }; tabDoan = tab của ảnh trước, thử trước cho nhanh */
  function doc(f, tabDoan) {
    var u = URL.createObjectURL(f);
    return mo(u).then(function (i) {
      URL.revokeObjectURL(u);
      if (!i) return { loi: 'Không mở được ảnh' };
      if (i.naturalWidth > i.naturalHeight) return { loi: 'Cần ảnh chụp màn hình dọc' };
      if (i.naturalWidth < NHO_NHAT) return { loi: 'Ảnh quá nhỏ (ngang ' + i.naturalWidth + 'px), bạn chọn ảnh gốc trong máy nhé, ảnh tải từ tin nhắn hay bị thu nhỏ' };
      var a = ve(i, RONG, Math.round(i.naturalHeight * RONG / i.naturalWidth));
      function thu(kieu) { var ds = timThe(a, kieu); ds.forEach(function (t) { t.so = docSo(a, t); });
        if (kieu) ds.slice().forEach(function (t) { /* tên dài tràn khỏi khung nên không thấy thanh: suy từ thẻ cùng hàng */ var o = { x: COT[0] + COT[1] - t.x, y: t.y }; if (!ds.some(function (e) { return e.x === o.x && Math.abs(e.y - o.y) < 40; }) && (o.so = docSo(a, o)) != null) ds.push(o); });
        return ds; }
      function dep(ds) { return ds.filter(function (t) { return t.so != null && t.so < 1000; }).length; }
      function doThe() { var ds = thu(), ngoai; if (dep(ds) < 6 && dep(ngoai = thu(true)) > dep(ds)) ds = ngoai; the = ds.filter(function (t) { return t.so != null; }); sot = ds.length - the.length; return the; }
      function manPd(tim) { return { pd: true, tab: -1, the: tim.map(function (y) { var t = anhTen(a, y); t.hinh = cat(a, 908, y - 271, 376); t.goc = vungTen(a, 908, y + 16, 376, 95); return t; }) }; }
      var goc = a, tim = timTim(a), the, sot; if (tim.length > 1 && doThe().length < 6) return manPd(tim); /* cột tim bên phải là của màn Phối đồ: xét trước, kẻo nền phòng thay đồ bị tưởng là thẻ tủ đồ; nhưng đã đọc được số trên 6 thẻ thì chắc chắn là Tủ đồ (nhãn cam của thẻ nằm đúng cột tim) */
      a = chinhKhung(i, a) || a; the = doThe(); if (!the.length) { a = goc; the = doThe(); }
      if (the.length && lechKhung(a, the)) return { loi: 'Ảnh bị cắt hai bên, bạn chụp nguyên màn hình nhé' };
      if (!the.length) return tim.length ? manPd(tim) : { loi: 'Không thấy thẻ món nào' };
      the.forEach(function (t) { t.hinh = cat(a, t.x, t.y - 45, 300); t.anh = anhThe(a, t); t.goc = vungTen(a, t.x, t.y - 30, 490, 60); t.van = t.y + 58 + 135 <= a.height ? vanThe(a, t) : null; });
      var mau = the.filter(function (t) { return t.van; }).slice(0, 3); /* 3 thẻ đủ nhận tab, đỡ tải icon */
      return mucAnh(a).then(function (k) { return k >= 0 ? { k: k, diem: 1 } : tabDoan != null ? thuTab(mau, tabDoan) : { diem: 0 }; }).then(function (r) {
        return r.diem >= DUNG ? r : Promise.all(TAB.map(function (_, k) { return thuTab(mau, k); })).then(function (ds) { return ds.sort(function (p, q) { return q.diem - p.diem; })[0]; });
      }).then(function (r) { return { tab: r.diem >= DUNG ? r.k : -1, the: the, sot: sot }; });
    });
  }
  /* Chữ tên trên thanh của thẻ, phóng 2 lần cho dễ đọc */
  function anhThe(a, t) {
    var l = t.het || 100, w = 480 - l, h = 44, c = document.createElement('canvas'), to = document.createElement('canvas'), g = c.getContext('2d'), o = g.createImageData(w, h); c.width = w; c.height = h;
    for (var i = 0; i < w * h; i++) { var p = ((t.y - 22 + (i / w | 0)) * a.width + t.x + l + i % w) * 4, s = (a.data[p] + a.data[p + 1] + a.data[p + 2]) / 3; o.data[i * 4] = o.data[i * 4 + 1] = o.data[i * 4 + 2] = Math.max(0, Math.min(1, (s - 100) / 90)) * 255; o.data[i * 4 + 3] = 255; }
    /* nút nổi của điện thoại đè lên đầu phải thanh tên: xóa mảng tối dính mép phải, kẻo bị đọc thành chữ ("Gió Đông" → "GóĐôngtr XS") */
    var cho = []; for (var y = 0; y < h; y++) cho.push(y * w + w - 1);
    while (cho.length) { var q = cho.pop(); if (o.data[q * 4] > 235) continue; o.data[q * 4] = o.data[q * 4 + 1] = o.data[q * 4 + 2] = 255; if (q % w) cho.push(q - 1); if (q % w < w - 1) cho.push(q + 1); if (q >= w) cho.push(q - w); if (q < w * h - w) cho.push(q + w); }
    g.putImageData(o, 0, 0); to.width = w * 2 + 40; to.height = h * 2 + 40; g = to.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, to.width, to.height); g.imageSmoothingQuality = 'high'; g.drawImage(c, 20, 20, w * 2, h * 2); return to;
  }
  /* Nhận món theo TÊN trên thẻ, không tin riêng con số: game chỉ hiện 3 số cuối (mã 72792 hiện 792), hình các món lại giống nhau.
     Tên khớp + trùng 3 số cuối mới là chắc; trùng hẳn tên mà số lệch 1 chữ số (máy đọc nhầm số) cũng chắc, tên gần khớp thì để người chơi xem lại; lệch nhiều hơn thì để người chơi xem lại. Tên đọc rõ mà không khớp: ma = 0, cac = [] để báo admin; ro = đọc tên rõ */
  function so8(x) { return ('00' + x % 1000).slice(-3).replace(/[69]/g, '8'); } /* 6, 8, 9 máy hay đọc lẫn nhau (bà dặn 24/12/2026): coi như một */
  function lech(x, y) { x = so8(x); y = so8(y); return (x[0] !== y[0]) + (x[1] !== y[1]) + (x[2] !== y[2]); } /* số chữ số khác nhau trong 3 số cuối */
  var LOAI = ['Tóc', 'Đầm', 'Áo khoác', 'Áo', 'Quần', 'Phụ kiện chân', 'Giày']; /* vài món mã nhóm khác nhưng game xếp theo loại (85735 nằm trong tab Vớ) */
  function traThe(kq, ds, kho) {
    function cua(k) { return Object.keys(kho).filter(function (ma) { return TAB[k][1].some(function (g) { return +ma >= g && +ma < g + 10000; }) || !!kho[ma].o && kho[ma].o === LOAI[k]; }).map(function (ma) { return { khoa: khoa(kho[ma].ten), m: kho[ma] }; }).filter(function (x) { return x.khoa; }); }
    /* số thẻ khớp hẳn tên + số trong 1 mục */
    function khop(ten) { return kq.the.filter(function (t) { var q = khoa(t.chu); return ten.some(function (x) { return x.khoa === q && x.m.ma % 1000 === t.so % 1000; }); }).length; }
    return may().then(function (w) { return kq.the.reduce(function (p, t) { return p.then(function () { return t.chu != null ? 0 : w.recognize(t.anh).then(function (r) { t.chu = r.data.text.replace(/\s+/g, ' ').trim(); t.ro = r.data.confidence >= 70; }); }); }, Promise.resolve()); }).then(function () {
      /* mục đoán bằng hình có thể sai (ảnh bị cắt mất ô mục): tên + số khớp mục khác nhiều hơn hẳn thì theo mục đó */
      var ten = cua(kq.tab), n = khop(ten), dung = kq.tab;
      if (n * 2 < kq.the.length) TAB.forEach(function (_, k) { var v = k === kq.tab ? [] : cua(k), c = khop(v); if (c > (n ? n + 1 : 0)) { n = c; dung = k; ten = v; } });
      if (dung !== kq.tab) { kq.tab = dung; return mon(kq).then(function (d) { ds = d; return ten; }); }
      return ten;
    }).then(function (ten) { var cho = []; ds.forEach(function (m, i) { var t = kq.the[i];
      var q = khoa(t.chu), gan = { diem: 0 }, tr = traTen(q, ten), dai;
      function cut(x) { return q.length > 7 && x.khoa.indexOf(q) === 0; } /* tên dài bị thẻ cắt đuôi */
      ten.forEach(function (x) { if (!lech(x.m.ma, t.so)) { var d = Math.max(giong(q, x.khoa), cut(x) ? .8 : 0, t.cat ? giong(q, x.khoa.slice(0, q.length)) * (q.length > 3 ? .8 : .7) : 0) - (x.m.ma % 1000 === t.so % 1000 ? 0 : .05); if (d > gan.diem) gan = { diem: d, ma: x.m.ma }; } });
      m.chu = t.chu; m.ro = t.ro;
      if (gan.diem >= .6) { m.ma = gan.ma; m.chac = gan.diem >= .75; }
      else if (tr.diem >= .8 && tr.ds.length === 1 && lech(tr.ds[0].ma, t.so) < (tr.diem < .9 ? 1 : 2)) { m.ma = tr.ds[0].ma; m.chac = tr.diem === 1 || tr.diem >= .9 && !lech(m.ma, t.so); }
      else if (tr.diem < 1 && (dai = ten.filter(function (x) { return cut(x) && lech(x.m.ma, t.so) < 2; })).length === 1) { m.ma = dai[0].m.ma; m.chac = !lech(m.ma, t.so); }
      else if (t.ro && !t.cat && q.length > 3 && tr.diem < .999) { m.chac = false; m.ma = gopTen(q, t.so, ten); if (!m.ma) { m.cac = []; return; } }
      else { m.chac = false; if (tr.diem >= .75) m.ma = tr.ds[0].ma; else { /* không đọc được tên: trong các món thật cùng số cuối, lấy món giống hình nhất */
        var cung = ten.filter(function (x) { return x.m.ma % (t.so < 1000 ? 1000 : 10000) === t.so; }).map(function (x) { return x.m.ma - t.so; }); if (cung.length) cho.push(maTot(t, cung).then(function (r) { m.ma = r.ma; m.cac = [r.ma]; }));
      } }
      m.cac = [m.ma];
    }); return Promise.all(cho).then(function () { /* ảnh màn Tìm lẫn nhiều loại đồ: tên không khớp hẳn trong mục thì tìm món trùng hẳn tên + số ở mọi mục */
      var het; ds.forEach(function (m, i) {
        var t = kq.the[i], q = khoa(t.chu), o; if (q.length < 4 || m.ma && kho[m.ma] && khoa(kho[m.ma].ten) === q) return;
        het = het || Object.keys(kho).map(function (ma) { return { khoa: khoa(kho[ma].ten), ma: +ma }; });
        o = het.filter(function (x) { return x.khoa === q && x.ma % 1000 === t.so % 1000; }); if (o.length === 1) { m.ma = o[0].ma; m.chac = true; m.cac = [m.ma]; }
      }); return ds; }); });
  }
  /* Các món của ảnh theo tab đã chọn: [{ ma, chac }]; món web chưa có icon thì tin con số, trừ T.Sức (số có nhiều cách ra mã) */
  function mon(kq) { return kq.tab < 0 ? Promise.resolve([]) : Promise.all(kq.the.map(function (t) { return maTot(t, TAB[kq.tab][1]).then(function (r) { return { ma: r.ma, cac: TAB[kq.tab][1].map(function (g) { return g + t.so; }), chac: r.diem == null ? TAB[kq.tab][1].length === 1 : r.diem >= NGHI }; }); })); }

  /* ---------- Màn Phối đồ trong game (bà duyệt 24/12/2026) ---------- */
  var TIM_X = 1091, TIM_R = 28.4, HANG = 411.3; /* tâm hàng tim, bề ngang 1 tim, khoảng cách 2 món (ảnh ngang 1284) */
  /* Hàng 1–6 tim đỏ/vàng canh giữa cột món; trả về tâm dọc của các hàng còn thấy trọn tên */
  function timTim(a) {
    var d = a.data, W = a.width, ds = [], dau = -1;
    function tim(x, y) { /* ô 7×7 giữa trái tim có đúng màu tim không */
      var n = 0; for (var j = -3; j <= 3; j++) for (var i = -3; i <= 3; i++) { var p = ((y + j) * W + Math.round(x) + i) * 4, r = d[p], g = d[p + 1], b = d[p + 2]; if (r > 210 && ((g < 125 && b < 130) || (g > 160 && b < 115))) n++; }
      return n > 40;
    }
    function hang(y) { for (var n = 1; n <= 6; n++) { var x0 = TIM_X - (n - 1) / 2 * TIM_R, k = 0; while (k < n && tim(x0 + k * TIM_R, y)) k++; if (k === n && !tim(x0 - TIM_R, y) && !tim(x0 + n * TIM_R, y)) return true; } return false; }
    for (var y = 200; y <= a.height - 105; y++) { if (y < a.height - 105 && hang(y)) { if (dau < 0) dau = y; } else if (dau >= 0) { if (y - dau > 2 && y - dau < 26) ds.push(Math.round((y + dau) / 2)); dau = -1; } }
    var tot = []; ds.forEach(function (g) { var c = ds.filter(function (t) { var e = (t - g) / HANG; return Math.abs(e - Math.round(e)) * HANG < 10; }); if (c.length > tot.length) tot = c; });
    return tot;
  }
  /* Cắt tên dưới hàng tim: chỉ giữ màu chữ của game, nền thành trắng (nền tối gần màu chữ thì siết mức tách theo màu nền từng ô 47 cột); che = có nút nổi đè lên tên */
  function anhTen(a, y) {
    var w = 376, h = 83, c = document.createElement('canvas'), g, o, che = 0, lien = 0;
    c.width = w; c.height = h; g = c.getContext('2d'); o = g.createImageData(w, h);
    function giua(tu, den, k) { var m = []; for (var x = tu; x < den; x++) for (var j = 0; j < h; j += 2) { var p = ((y + 22 + j) * a.width + 908 + x) * 4; m.push(k < 3 ? a.data[p + k] : a.data[p] + a.data[p + 1] + a.data[p + 2]); } return m.sort(function (p, q) { return p - q; })[m.length >> 1]; }
    var N, xa, den = Math.min(370, giua(0, w, 3) * .65);
    for (var x = 0; x < w; x++) {
      var toi = 0; if (x % 47 === 0) { N = [0, 1, 2].map(function (k) { return giua(x, x + 47, k); }); xa = Math.hypot(N[0] - 126, N[1] - 97, N[2] - 95); }
      for (var j = 0; j < h; j++) {
        var p = ((y + 22 + j) * a.width + 908 + x) * 4, q = (j * w + x) * 4, r = a.data[p], l = a.data[p + 1], b = a.data[p + 2];
        if (r + l + b < den) toi++;
        o.data[q] = o.data[q + 1] = o.data[q + 2] = Math.max(0, Math.min(1, (Math.hypot(r - 126, l - 97, b - 95) - Math.min(25, xa * 0.25)) / Math.min(60, xa * 0.5))) * 255; o.data[q + 3] = 255;
      }
      lien = toi > h * .6 ? lien + 1 : 0; if (lien > 7) che = 1;
    }
    g.putImageData(o, 0, 0);
    var to = document.createElement('canvas'); to.width = w * 2 + 40; to.height = h * 2 + 40; g = to.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, to.width, to.height); g.imageSmoothingQuality = 'high'; g.drawImage(c, 20, 20, w * 2, h * 2);
    return { anh: to, che: !!che };
  }
  var MAY = null;
  function may() { /* bộ đọc chữ ~2,5 MB, chỉ tải khi gặp ảnh màn Phối đồ */
    return MAY = MAY || new Promise(function (ok, loi) { if (window.Tesseract) return ok(); var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js'; s.onload = ok; s.onerror = loi; document.head.appendChild(s); })
      .then(function () { return Tesseract.createWorker('vie'); }).then(function (w) { return w.setParameters({ tessedit_pageseg_mode: '6' }).then(function () { return w; }); }).catch(function (e) { MAY = null; throw e; });
  }
  function xong() { if (MAY) MAY.then(function (w) { w.terminate(); }); MAY = null; }
  function khoa(t) { return t.toLowerCase().replace(/[đð]/g, 'd').normalize('NFD').replace(/[^a-z0-9]/g, '').replace(/([a-z])\1+/g, '$1'); } /* máy hay đọc lặp chữ: Môộc = Mộc */
  function giong(a, b) { /* 1 = giống hệt, trừ dần theo số chữ khác */
    if (a === b) return 1; var n = b.length, t = [], i, j; if (Math.abs(a.length - n) > 6) return 0;
    for (j = 0; j <= n; j++) t[j] = j;
    for (i = 1; i <= a.length; i++) { var cheo = t[0]; t[0] = i; for (j = 1; j <= n; j++) { var k = t[j]; t[j] = Math.min(t[j] + 1, t[j - 1] + 1, cheo + (a[i - 1] === b[j - 1] ? 0 : 1)); cheo = k; } }
    return 1 - t[n] / Math.max(a.length, n);
  }
  /* Tên gần nhất trong danh sách [{ khoa, m }] → { diem, chac, ds: các món cùng tên đó } */
  function traTen(q, ds) {
    var tot = 0, nhi = 0, k = '';
    ds.forEach(function (x) { if (x.khoa === k) return; var s = giong(q, x.khoa); if (s > tot) { nhi = tot; tot = s; k = x.khoa; } else if (s > nhi) nhi = s; });
    /* tên chỉ hơn kém phần đuôi (vd "-Đỏ") có thể là món khác màu: không coi là chắc */
    return { diem: tot, chac: tot === 1 || (tot >= .9 && tot - nhi >= .1 && q.indexOf(k) && k.indexOf(q)), ds: ds.filter(function (x) { return x.khoa === k; }).map(function (x) { return x.m; }) };
  }
  /* Tên và số đều đọc lệch chút ("8oot Cao Nơ" số 207 = Boot Cao Nơ 201): chấm gộp, mỗi chữ số lệch trừ .12; phải hơn hẳn tên đứng nhì mới gợi ý (đo 25/12/2026: đúng 25/46 ca báo nhầm, không sai ca nào) */
  function gopTen(q, so, ds) {
    var tot = 0, nhi = 0, x0 = {}; ds.forEach(function (x) { var d = giong(q, x.khoa) - .12 * lech(x.m.ma, so); if (d > tot) { if (x.khoa !== x0.khoa) nhi = tot; tot = d; x0 = x; } else if (d > nhi && x.khoa !== x0.khoa) nhi = d; });
    return tot >= .5 && tot - nhi >= .15 ? x0.m.ma : 0;
  }
  /* Tên kèm chữ rác ("È Nàng Loli ws"): bỏ dần cụm 1-2 chữ ở hai đầu, chỉ nhận khi phần còn lại đúng hệt 1 tên, luôn để xem lại */
  function boRac(chu, ds) {
    var t = chu.split(/\s+/).map(khoa), i, j, r;
    for (i = 0; i < t.length && (!i || t[i - 1].length < 3); i++) for (j = t.length; j > i && (j === t.length || t[j].length < 3); j--) { r = khoa(t.slice(i, j).join('')); if (r.length > 4 && (r = traTen(r, ds)).diem === 1) return { diem: 1, chac: false, ds: r.ds }; }
    return { diem: 0 };
  }
  /* Các món của ảnh màn Phối đồ: cả ảnh cùng 1 loại đồ nên lấy loại có nhiều tên khớp nhất, rồi tra lại trong loại đó. kq.o = loại đồ, kq.sot = số tên không đọc được, kq.la = các tên đó [{ chu, che, hinh }] */
  function monPd(kq, kho) {
    var ds = Object.keys(kho).map(function (k) { return { khoa: khoa(kho[k].ten), m: kho[k] }; }).filter(function (x) { return x.khoa; });
    return may().then(function (w) { return kq.the.reduce(function (p, t) { return p.then(function () { return t.ai ? 0 : w.recognize(t.anh).then(function (r) { t.chu = r.data.text.trim(); }); }).then(function () { t.q = khoa(t.chu); }); }, Promise.resolve()); }).then(function () {
      var phieu = {}, ra = [], khac; kq.sot = 0; kq.la = [];
      kq.the.forEach(function (t) { var r = traTen(t.q, ds), o = {}; if (r.chac) { r.ds.forEach(function (m) { o[m.o] = 1; }); Object.keys(o).forEach(function (k) { phieu[k] = (phieu[k] || 0) + 1 / Object.keys(o).length; }); } });
      kq.o = Object.keys(phieu).sort(function (a, b) { return phieu[b] - phieu[a]; })[0];
      var cung = kq.o ? ds.filter(function (x) { return x.m.o === kq.o; }) : ds;
      kq.the.forEach(function (t) {
        var r = traTen(t.q, cung); if (r.diem < 1 && t.q.length > 4 && (khac = ds.filter(function (x) { return x.khoa === t.q; })).length) r = { diem: 1, chac: true, ds: khac.map(function (x) { return x.m; }) }; /* màn mở theo bộ: 1 ảnh lẫn nhiều loại đồ */
        if (r.diem < .75) r = boRac(t.chu, cung); if (!r.diem) { kq.sot++; kq.la.push({ chu: t.chu.replace(/\s+/g, ' '), che: !!t.che || t.ai !== 2, hinh: t.hinh }); return; }
        t.xong = r.chac && !t.che; r.ds.forEach(function (m) { ra.push({ ma: m.ma, chac: !!r.chac && !!kq.o && !t.che && r.ds.length === 1 }); });
      });
      return ra;
    });
  }
  /* Các thẻ còn chưa chắc sau khi máy đọc; mỗi thẻ chỉ nhờ AI 1 lần */
  function chuaRo(kq, ds) { return kq.the.filter(function (t, i) { return !t.ai && !(kq.pd ? t.xong : ds[i] && ds[i].ma && ds[i].chac); }); }
  /* AI trả { ten, so } cho thẻ t: ghi vào để tra kho lại. Tên bị nút che (che) vẫn để người chơi tự tick; tên có "…" (cat) là chỉ thấy phần đầu, ghép cùng số ra món */
  function nhanAi(t, r) { t.ai = 1; if (!r || !khoa(r.ten)) return false; t.ai = 2; /* 2 = AI đọc ra tên */ t.chu = r.ten; t.ro = true; t.cat = /(…|\.\.\.)\s*$/.test(r.ten); if (t.cat) t.che = true; if (r.so) t.so = +r.so; return true; }
  return { chuaRo: chuaRo, nhanAi: nhanAi, monPd: monPd, traThe: traThe, xong: xong, TAB: TAB.map(function (t) { return t[0]; }), doc: doc, mon: mon, _: { ve: ve, mo: mo, timThe: timThe, chuSo: chuSo, mucAnh: mucAnh, chinhKhung: chinhKhung } };
})();
