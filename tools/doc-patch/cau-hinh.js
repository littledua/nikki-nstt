/* MỌI chỗ cần chỉnh của bộ đọc patch nằm ở đây.
   Vị trí trên ảnh ghi theo tỉ lệ 0–1 của cả màn hình: vùng = [x, y, ngang, cao], điểm = [x, y].
   null hoặc [] = CHƯA CHỈNH (chờ ảnh mẫu thật): tool không đọc phần đó và ghi "chưa đọc được", không đoán bừa. */
(function (goc) {
  var CAU_HINH = {
    nguonWeb: 'https://littledua.github.io/nikki-nstt/', /* lấy dữ liệu web khi thư mục này nằm ngoài kho code */
    cong: 8787, /* trang đọc ảnh: http://127.0.0.1:8787 */

    /* ---- So tên file patch: chỉ liệt kê tên, cỡ, ngày sửa; không mở file nào ---- */
    patch: {
      thuMuc: '',                      /* vd 'D:/patch' : bản chép thư mục patch trên máy. Dùng dấu / */
      mocBanDau: 'ten-file-patch.txt', /* danh sách mốc 06/12, đặt cạnh file này */
      thuMucIcon: '',                  /* một phần đường dẫn thư mục icon quần áo; để trống thì tool tự nhận */
      phut: 5, onDinhGiay: 60          /* chế độ theo dõi: mấy phút xem 1 lần; danh sách đứng yên bao lâu thì coi là tải xong */
    },

    /* ---- Nox ---- */
    adb: {
      duongDan: '', /* để trống thì tự tìm nox_adb.exe */
      may: ['127.0.0.1:62001', '127.0.0.1:62025', '127.0.0.1:62026', '127.0.0.1:62027'] /* cổng thường gặp của Nox */
    },
    giay: { chupTay: 6, tuDong: 3 }, /* số giây mỗi màn, chỉ để ƯỚC TÍNH thời gian */
    toiDa: 200, /* tự lật: nhiều nhất bấy nhiêu màn mỗi lần chạy */

    /* ---- Vị trí trên từng màn ---- */
    man: {
      tuDo: { dem: null }, /* thẻ món đọc bằng doc-anh.js của web; dem = chỗ ghi "1279/3651" */
      chiTiet: { ten: null, so: null, o: null, icon: null, nguon: null, thuocTinh: [] /* 5 dòng { nhan: vùng, bac: vùng } */ },
      cachNhan: { ten: null, so: null, bo: null /* dòng "vương quốc · tên bộ" */, nguon: null },
      bo: { ten: null, dem: null /* "đã có/tổng" */, nguon: null, mon: null /* vùng TÊN của món đầu */, cot: 1, hang: 1, buocX: 0, buocY: 0 },
      diem: { chuDe: null, ten: null /* dòng đầu */, so: null, hang: 1, buocY: 0 }
    },
    mauBac: { C: null, B: null, A: null, S: null, X: null, Z: null }, /* màu [r,g,b] của chữ bậc; X = SS, Z = SSS */
    tenKhac: { 'Lộng lẫy': 'Quý phái' }, /* game gọi khác web */

    /* ---- Cắt icon từ thẻ Tủ đồ (ảnh ngang 1284, tính từ góc thẻ mà doc-anh.js tìm được) ---- */
    icon: { x: 9, y: 42, canh: 174, nen: 26, timTu: 0.72, timCo: [10, 34] }, /* nen: lệch màu tối đa còn coi là nền; timTu: tim nằm dưới mức này; timCo: cỡ tim (px) */

    /* ---- Tự lật (chỉ chạy khi gõ lệnh tự lật). Tool chỉ chạm đúng các vị trí ghi ở đây ----
       Cách 1: { keTiep: điểm, dauHieu: [...] }
       Cách 2: { xem: [các điểm], quayLai: điểm, cuon: [x1,y1,x2,y2] hoặc null, dauHieu: [...], dauHieuDanhSach: [...] }
       Cách 3 (Tủ đồ): { cuon: [x1,y1,x2,y2], dauHieu: [...] }
       dauHieu: ít nhất 3 điểm { x, y, mau: [r,g,b] } để chắc đang đứng đúng màn; sai màn là dừng, không chạm.
       khung: [ngang, cao] của ảnh lúc chỉnh; Nox khác tỉ lệ thì không chạy. */
    lat: { khung: null, choMs: 1200, 'tu-do': null, 'chi-tiet': null, 'cach-nhan': null, bo: null },

    chuDeVaoDuoc: 'KTĐ', /* chỉ gợi ý chủ đề có tên bắt đầu bằng chữ này; '' = mọi chủ đề, kể cả ải hội */
    soChuDe: 8
  };
  if (typeof module === 'undefined') goc.CAU_HINH = CAU_HINH; else module.exports = CAU_HINH;
})(this);
