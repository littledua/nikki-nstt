/* Dò món mới sau patch từ file tủ đồ clothes_date của mình (cùng cách đọc như khung Nhập tủ đồ trên web).
   Chạy ở thư mục gốc: node tools/do-moi.js <clothes_date mới> [<clothes_date cũ>]
   In ra: mã món web chưa có (ô đồ đoán theo dải mã), món web có tên nhưng chưa có bậc; có file cũ thì in thêm mã mới vào tủ. */
var fs = require('fs'), TD = require('../tinh-diem.js');
var d = JSON.parse(fs.readFileSync('du-lieu.json', 'utf8')), hon = JSON.parse(fs.readFileSync('hon.json', 'utf8')).hon;
var mon = new Map(d.mon.map(function (m) { return [m[0], m]; })), biet = new Map(hon.map(function (h) { return [h[0], h]; }));
var DAI = {}; /* dải mã (nghìn) → các ô có trong dải */
d.mon.forEach(function (m) { var k = Math.floor(m[0] / 1000); (DAI[k] = DAI[k] || new Set()).add(m[2]); });
function o(ma) {
  if (ma >= 880000 && ma < 890000) return 'Hồn đom đóm';
  var s = DAI[Math.floor(ma / 1000)]; return !s ? 'chưa rõ' : s.size > 2 ? 'Phụ kiện' : Array.from(s).map(function (i) { return d.o[i]; }).join(' / ');
}
function doc(f) { var ds = TD.docTuDo(fs.readFileSync(f, 'latin1')); if (!ds.length) throw new Error('Không đọc được món nào trong ' + f); return ds.sort(function (a, b) { return a - b; }); }
var moi = doc(process.argv[2]), cu = process.argv[3] ? new Set(doc(process.argv[3])) : null;
var thieu = moi.filter(function (i) { return !mon.has(i) && !biet.has(i); }), chuaBac = moi.filter(function (i) { return mon.has(i) && !/[^.]/.test(mon.get(i)[3]); });
console.log('Trong tủ: ' + moi.length + ' món');
console.log('\nWeb chưa có: ' + thieu.length); thieu.forEach(function (i) { console.log('  ' + i + ' · ' + o(i)); });
console.log('\nWeb có tên, chưa có bậc: ' + chuaBac.length); chuaBac.forEach(function (i) { console.log('  ' + i + ' · ' + mon.get(i)[1]); });
if (cu) { var them = moi.filter(function (i) { return !cu.has(i); }); console.log('\nMới vào tủ so với file cũ: ' + them.length); them.forEach(function (i) { console.log('  ' + i + ' · ' + ((mon.get(i) || biet.get(i) || [0, 'web chưa có'])[1])); }); }
