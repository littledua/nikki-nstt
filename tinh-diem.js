/* Nikki Diary — bộ tính điểm (viết mới).
   Điểm món dựa trên điểm chữ (C, B, A, S, SS, SSS) của 10 phong cách, quy đổi sang số ước tính.
   Bảng quy đổi bậc → số tham khảo số đo trong game của Ivan's Workshop (nikkistats, bản Trung).
   Luật trừ điểm trang sức theo Love Nikki Wiki, trang "Styling Battle" (CC BY-SA 3.0). */
(function (goc) {
  'use strict';

  // Điểm chữ → số theo số đo trong game: mỗi bậc chỉ hơn bậc dưới khoảng 20–30% (không phải gấp đôi)
  var BAC = { C: 94, B: 131.5, A: 165, S: 210, X: 270, Z: 330 }; /* X = SS, Z = SSS */

  // Cỡ từng ô so với Tóc (ước tính, chỉnh dần theo điểm đo trong game)
  /* Tỉ lệ theo số đo trong game của Ivan's Workshop (vd bậc SS: tóc ~1250, đầm ~5100, áo/quần ~2725) */
  var CO_O = {
    'Tóc': 1, 'Đầm': 4, 'Áo khoác': 0.4, 'Áo': 2, 'Quần': 2, 'Vớ': 0.6, 'Phụ kiện chân': 0.59,
    'Giày': 0.81, 'Trang điểm': 0.2 /* vớ, phụ kiện chân, giày chỉnh 01/12/2026 theo điểm từng món đo ở 8 khu thi đấu (hơn 400 món) */
  };
  var CO_TRANG_SUC = 0.4;

  // Đổi đơn vị nội bộ ra điểm hiển thị gần với điểm trong game (ước tính)
  var HE_SO_HIEN_THI = 0.332; /* khớp điểm từng món của 1 bộ 30 ô đo được (Chuyện Ngày Hè, lệch khoảng ±1–9%) */

  // Số trang sức đeo → hệ số nhân cho phần trang sức (Love Nikki Wiki)
  var TRU_TRANG_SUC = { 4: 0.95, 5: 0.9, 6: 0.825, 7: 0.75, 8: 0.7, 9: 0.65, 10: 0.6, 11: 0.55, 12: 0.51, 13: 0.475, 14: 0.45, 15: 0.425 };
  function heSoTrangSuc(soMon) {
    if (soMon <= 3) return 1;
    return TRU_TRANG_SUC[soMon] || 0.4;
  }

  /* Dựng kho món từ du-lieu.json.
     Mỗi món: { ma, ten, o (tên ô), trangSuc (true/false), diem: [10 số] } */
  function taoKho(duLieu) {
    var kho = { pc: duLieu.pc, o: duLieu.o, mon: {}, theoO: {}, khuThiDau: duLieu.khu_thi_dau, xungDot: duLieu.xung_dot || [] };
    (duLieu.khu_thi_dau || []).forEach(function (c) { if (c.do) { c.w.do = c.do; c.w.san = c.san; } });
    duLieu.mon.forEach(function (r) {
      var o = duLieu.o[r[2]];
      var diem = [];
      for (var k = 0; k < 10; k++) diem.push(BAC[r[3].charAt(k)] || 0);
      /* cột 5: số thật từng thuộc tính (tools/cap-nhat-so-that.py giải từ điểm đo), theo thứ tự các thuộc tính có bậc; có thì dùng thay cho bậc */
      if (Array.isArray(r[4])) { var q = 0; for (var j = 0; j < 10; j++) if (r[3].charAt(j) !== '.') diem[j] = r[4][q++] || diem[j]; }
      else if (r[4]) for (var j2 = 0; j2 < 10; j2++) diem[j2] *= r[4];
      var m = { ma: r[0], ten: r[1], o: o, trangSuc: r[2] >= duLieu.so_do_chinh, diem: diem, chu: r[3] };
      if (/[\u3400-\u9fff]/.test(r[1]) || !/[^.]/.test(r[3])) m.tamAn = true; /* hoặc chưa có thuộc tính (đồ mới thêm tên trước, 18/12/2026) */ /* tên tiếng Trung = đồ chưa về bản Việt: tạm không xếp hạng / gợi ý (bà dặn 06/12/2026), về VN có tên Việt thì tự xếp lại */
      kho.mon[m.ma] = m;
      (kho.theoO[o] = kho.theoO[o] || []).push(m);
    });
    return kho;
  }

  // Điểm một món với bộ trọng số (10 số, phong cách ải không cần = 0)
  /* trongSo.tagMon (không bắt buộc): { mã món: số tag ải cần mà món có } → cộng trongSo.tagDiem mỗi tag.
     tagDiem tính bằng điểm hiển thị (vd Khu Thi Đấu: +10.000), cộng thẳng, không nhân theo ô */
  /* Điểm gốc của món (chưa tính tag): dùng để hiện điểm */
  function coO(mon) { return mon.trangSuc ? CO_TRANG_SUC : (CO_O[mon.o] || 1); }
  function chamGoc(mon, trongSo) {
    var tong = 0;
    for (var k = 0; k < 10; k++) tong += mon.diem[k] * trongSo[k];
    return tong * coO(mon);
  }
  /* Điểm cộng tag của món (điểm hiển thị) = số tag × tagDiem × hệ số ô
     (đo được: mỗi tag ≈ 5.000 × hệ số ô, vd tóc +5.000, đầm +20.000, phụ kiện +2.000) */
  function diemTag(mon, trongSo) { return trongSo.tagMon && trongSo.tagMon[mon.ma] ? trongSo.tagMon[mon.ma] * (trongSo.tagDiem || 0) * coO(mon) : 0; }
  /* Điểm món = điểm thuộc tính + điểm tag (giống cách game cộng: tag nằm trong điểm từng món, phụ kiện bị trừ theo số món) */
  /* trongSo.do: điểm đo top 20 của ải (mã → điểm hiển thị) → dùng đúng điểm đó; món ngoài danh sách luôn dưới món cuối (trongSo.san theo ô) — bà chốt 13/12/2026 */
  function chamMon(mon, trongSo) {
    if (trongSo.do && trongSo.do[mon.ma] != null) return trongSo.do[mon.ma] / HE_SO_HIEN_THI;
    var v = chamGoc(mon, trongSo) + diemTag(mon, trongSo) / HE_SO_HIEN_THI, san = trongSo.san && trongSo.san[mon.o];
    return san != null ? Math.min(v, (san - 1) / HE_SO_HIEN_THI) : v;
  }

  /* Phối bộ điểm cao nhất.
     dsMa: danh sách mã món được dùng (null = toàn bộ kho)
     tuyChon.itTrangSuc: true = được bỏ bớt trang sức nếu như vậy điểm cao hơn (mặc định true) */
  function phoiBo(kho, trongSo, dsMa, tuyChon) {
    tuyChon = tuyChon || {};
    var duocDung = null;
    if (dsMa) { duocDung = {}; dsMa.forEach(function (m) { duocDung[m] = true; }); }

    // 1. Món tốt nhất của từng ô (+ danh sách xếp hạng để đổi món)
    var tot = {}, xepHang = {};
    Object.keys(kho.theoO).forEach(function (o) {
      var ds = [];
      kho.theoO[o].forEach(function (m) {
        if (m.tamAn || (duocDung && !duocDung[m.ma])) return;
        var d = chamMon(m, trongSo);
        if (d > 0) ds.push({ mon: m, diem: d });
      });
      ds.sort(function (a, b) { return b.diem - a.diem; });
      if (ds.length) { tot[o] = ds[0]; xepHang[o] = ds; }
    });

    // 1b. Cặp món không mặc chung được (du-lieu.json › xung_dot, vd Ánh Nắng Thu làm mất Bài Ca Màu Xanh — bà báo 15/12/2026):
    //     cả hai cùng được chọn thì thử giữ từng món, ô kia lấy món kế tiếp không xung đột, giữ cách tổng cao hơn
    (kho.xungDot || []).forEach(function (cap) {
      var A = kho.mon[cap[0]], B = kho.mon[cap[1]];
      if (!A || !B || !tot[A.o] || !tot[B.o] || tot[A.o].mon !== A || tot[B.o].mon !== B) return;
      function keTiep(o, tranh) { return xepHang[o].filter(function (x) { return x.mon !== tranh; })[0]; }
      var thayB = keTiep(B.o, B), thayA = keTiep(A.o, A);
      if (tot[A.o].diem + (thayB ? thayB.diem : 0) >= tot[B.o].diem + (thayA ? thayA.diem : 0)) { if (thayB) tot[B.o] = thayB; else delete tot[B.o]; }
      else { if (thayA) tot[A.o] = thayA; else delete tot[A.o]; }
    });

    // 2. Đầm hay Áo + Quần (tuyChon.damQuan: 'dam' / 'aoquan' để người chơi tự chọn); Hai tay hay Tay phải + Tay trái
    var diemDam = tot['Đầm'] ? tot['Đầm'].diem : 0, diemAQ = (tot['Áo'] ? tot['Áo'].diem : 0) + (tot['Quần'] ? tot['Quần'].diem : 0);
    if (tuyChon.damQuan === 'dam' && tot['Đầm']) { delete tot['Áo']; delete tot['Quần']; }
    else if (tuyChon.damQuan === 'aoquan' && (tot['Áo'] || tot['Quần'])) delete tot['Đầm'];
    else chonMot(tot, ['Đầm'], ['Áo', 'Quần']);
    chonMot(tot, ['Hai tay'], ['Tay phải', 'Tay trái']);

    // 3. Trang sức: xếp từ cao xuống, chọn số món cho tổng (sau khi trừ) cao nhất
    var dsTs = Object.keys(tot).filter(function (o) { return tot[o].mon.trangSuc; })
      .sort(function (a, b) { return tot[b].diem - tot[a].diem; });
    var giu = dsTs.length, tongTs = 0;
    if (tuyChon.itTrangSuc !== false) {
      var tot1 = -1, cong = 0;
      for (var n = 0; n <= dsTs.length; n++) {
        if (n > 0) cong += tot[dsTs[n - 1]].diem;
        var t = cong * heSoTrangSuc(n);
        if (t > tot1) { tot1 = t; giu = n; }
      }
    }
    dsTs.slice(giu).forEach(function (o) { delete tot[o]; });
    dsTs.slice(0, giu).forEach(function (o) { tongTs += tot[o].diem; });

    var doChinh = 0, cTag = 0; tongTs = 0;
    Object.keys(tot).forEach(function (o) { var m = tot[o].mon, g = tot[o].diem, dt = diemTag(m, trongSo); if (m.trangSuc) { tongTs += g; cTag += dt * heSoTrangSuc(giu); } else { doChinh += g; cTag += dt; } });
    var heSo = heSoTrangSuc(giu);
    return {
      tag: Math.round(cTag),        // phần điểm đến từ tag (đã nằm trong tong)
      bo: tot,                      // { tên ô: { mon, diem } }
      xepHang: xepHang,             // { tên ô: [{ mon, diem }, ...] } để đổi món
      damQuan: { dam: Math.round(diemDam * HE_SO_HIEN_THI), aoquan: Math.round(diemAQ * HE_SO_HIEN_THI), chon: tot['Đầm'] ? 'dam' : 'aoquan', tot: diemDam >= diemAQ ? 'dam' : 'aoquan' },
      soTrangSuc: giu,
      heSoTrangSuc: heSo,
      tong: Math.round((doChinh + tongTs * heSo) * HE_SO_HIEN_THI)  // điểm ước tính
    };
  }

  /* Tính lại điểm một bộ đã chọn sẵn (sau khi người dùng đổi món).
     bo: { tên ô: món }. Trả về { tong, soTrangSuc, heSoTrangSuc } */
  function chamBo(trongSo, bo) {
    var doChinh = 0, ts = 0, n = 0, tag = 0, tsTag = 0;
    Object.keys(bo).forEach(function (o) {
      var m = bo[o]; if (!m) return;
      var d = chamMon(m, trongSo), dt = diemTag(m, trongSo);
      if (m.trangSuc) { ts += d; n++; tsTag += dt; } else { doChinh += d; tag += dt; }
    });
    var heSo = heSoTrangSuc(n);
    return { tong: Math.round((doChinh + ts * heSo) * HE_SO_HIEN_THI), tag: Math.round(tag + tsTag * heSo), soTrangSuc: n, heSoTrangSuc: heSo };
  }

  // Điểm một món đổi ra thang hiển thị (để so các món với nhau)
  function diemHienThi(mon, trongSo) { return Math.round(chamMon(mon, trongSo) * HE_SO_HIEN_THI); }

  // Giữ nhóm có tổng điểm cao hơn, bỏ nhóm còn lại
  function chonMot(tot, nhomA, nhomB) {
    function cong(ds) { return ds.reduce(function (s, o) { return s + (tot[o] ? tot[o].diem : 0); }, 0); }
    var bo = cong(nhomA) >= cong(nhomB) ? nhomB : nhomA;
    bo.forEach(function (o) { delete tot[o]; });
  }

  /* Đọc file tủ đồ lấy từ máy (clothes_date…) theo định dạng file của game: base64 → RC4 → chuỗi {[mã]=…}.
     Trả về danh sách mã món. */
  function docTuDo(chuoi) {
    var nhiPhan = atob(String(chuoi).replace(/\s+/g, ''));
    var khoa = 'ELPSsYasdaKONGROO', s = [], i, j = 0, x;
    for (i = 0; i < 256; i++) s[i] = i;
    for (i = 0; i < 256; i++) {
      j = (j + s[i] + khoa.charCodeAt(i % khoa.length)) & 255;
      x = s[i]; s[i] = s[j]; s[j] = x;
    }
    var ra = '', a = 0, b = 0;
    for (var k = 0; k < nhiPhan.length; k++) {
      a = (a + 1) & 255; b = (b + s[a]) & 255;
      x = s[a]; s[a] = s[b]; s[b] = x;
      ra += String.fromCharCode(nhiPhan.charCodeAt(k) ^ s[(s[a] + s[b]) & 255]);
    }
    var gap = {}, ds = [], m, re = /\[(\d+)\]/g;
    while ((m = re.exec(ra))) if (!gap[m[1]]) { gap[m[1]] = 1; ds.push(+m[1]); }
    return ds;
  }

  /* Hồn đom đóm (đo 01/12/2026 trên 109 hồn ở 7 khu, kiểm lại ở Chuyến Du Xuân lệch TB ~2%):
     điểm = 0,4 × điểm thuộc tính theo chủ đề + thưởng theo số tim; tính vào đồ chính, không bị trừ như trang sức.
     hon: { ma, ten, tim, chu (10 chữ bậc) } → điểm hiển thị */
  var THUONG_TIM = { 1: 200, 2: 500, 3: 800, 4: 1200, 5: 1500 }; /* 1–3 tim theo kỹ năng bà xem trong game 17/12/2026 */
  function diemHon(hon, trongSo) {
    var g = 0;
    var q = 0; /* hon.so: số thật từng thuộc tính, hon.thuong: thưởng riêng (giải từ điểm đo); không có thì dùng bậc + thưởng theo tim */
    for (var k = 0; k < 10; k++) { if (hon.chu.charAt(k) === '.') continue; g += ((hon.so && hon.so[q]) || BAC[hon.chu.charAt(k)] || 0) * (trongSo[k] || 0); q++; }
    /* hon.kn: thuộc tính của kỹ năng hồn; thưởng chỉ cộng khi chủ đề có thuộc tính đó (đo từ game 17/12/2026) */
    var thuong = (hon.kn != null && !(trongSo[hon.kn] > 0)) ? 0 : (hon.thuong != null ? hon.thuong : (THUONG_TIM[hon.tim] || 0));
    return Math.round(0.4 * g * HE_SO_HIEN_THI + thuong);
  }
  var TinhDiem = { diemHon: diemHon, taoKho: taoKho, chamMon: chamMon, chamBo: chamBo, diemHienThi: diemHienThi, phoiBo: phoiBo, heSoTrangSuc: heSoTrangSuc, docTuDo: docTuDo };
  if (typeof module !== 'undefined' && module.exports) module.exports = TinhDiem;
  else goc.TinhDiem = TinhDiem;
})(this);
