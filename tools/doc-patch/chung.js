/* Phần dùng chung: thư mục, đợt patch, dữ liệu web (chỉ đọc). */
var fs = require('fs'), path = require('path');
var NHA = process.env.DOC_PATCH_THU_MUC || __dirname; /* bài thử dùng thư mục riêng */
var CH = require(process.env.DOC_PATCH_CAU_HINH || './cau-hinh.js');
var DOT = path.join(NHA, 'dot'), GOC = path.join(__dirname, '../..'), taiCho = fs.existsSync(path.join(GOC, 'du-lieu.json'));
function homNay() { var t = new Date(); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(function (x) { return String(x).padStart(2, '0'); }).join('-'); }
function docJson(f, thay) { return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : thay; }
function ghi(f, chu) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, chu); }
function cacDot() { return fs.existsSync(DOT) ? fs.readdirSync(DOT).filter(function (x) { return /^\d{4}-\d\d-\d\d/.test(x); }).sort() : []; }
/* 1 file của web: có kho code thì lấy tại chỗ, không thì tải từ web */
async function fileWeb(ten) {
  if (taiCho) return fs.promises.readFile(path.join(GOC, ten)).catch(function () { return null; });
  var r = await fetch(CH.nguonWeb + ten).catch(function () { throw new Error('Không tải được dữ liệu web, xem lại mạng'); }); return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
}
async function web() {
  var f = await Promise.all(['du-lieu.json', 'hon.json', 'ai-hoi.json', 'su-kien.txt', 'tinh-diem.js'].map(fileWeb)), tam = path.join(GOC, 'tinh-diem.js');
  if (!taiCho) ghi(tam = path.join(NHA, 'web-tam', 'tinh-diem.js'), f[4]);
  return { d: JSON.parse(f[0]), hon: JSON.parse(f[1]).hon, ai: JSON.parse(f[2]), suKien: String(f[3] || ''), TD: require(tam) };
}
module.exports = { CH: CH, NHA: NHA, DOT: DOT, homNay: homNay, docJson: docJson, ghi: ghi, cacDot: cacDot, fileWeb: fileWeb, web: web };
