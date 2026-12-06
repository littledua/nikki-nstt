"""Cập nhật SỐ THẬT thuộc tính của từng món từ file điểm đo (top 20 mỗi ô của các ải hội).

Vì sao cần: dữ liệu bậc (A, S, SS…) chỉ là khoảng; trong game mỗi thuộc tính là một con số.
Tool giải ngược con số đó từ điểm từng món ở nhiều ải (mỗi ải hệ số khác nhau), rồi ghi vào du-lieu.json
(cột thứ 5 của món: danh sách số theo đúng thứ tự các thuộc tính có bậc). Web dùng số này thay cho bậc.

Chạy (cần python3 + numpy + scipy):
    python3 tools/cap-nhat-so-that.py <file top20 ải hội> [<file top20 khu thi đấu> …] [--ghi]
File top20: định dạng "=== ẢI 1-1 | tên | id | hệ số: … ===" rồi các dòng
    Ô | Nhóm phụ kiện | Hạng | Tên món | Loại | Số tim | Thuộc tính | Điểm gốc
Không có --ghi thì chỉ báo cáo, không sửa file.
Tag từng ải lấy trong ai-hoi.json; món được cộng tag mà danh sách tag chưa có thì tool tự bổ sung."""
import json, re, sys, itertools, collections
import numpy as np
from scipy.optimize import lsq_linear

BAC = {'C': 94, 'B': 131.5, 'A': 165, 'S': 210, 'X': 270, 'Z': 330}
KHOANG = {'C': (50, 113), 'B': (113, 148), 'A': (148, 188), 'S': (188, 240), 'X': (240, 300), 'Z': (300, 420)}
CO = {'Tóc': 1, 'Đầm': 4, 'Áo khoác': 0.4, 'Áo': 2, 'Quần': 2, 'Vớ': 0.6, 'Phụ kiện chân': 0.59, 'Giày': 0.81, 'Trang điểm': 0.2}  # phải khớp tinh-diem.js
CO_TS, HE_SO = 0.4, 0.332
TEN_O = {'Khoác': 'Áo khoác', 'Mặt': 'Trang điểm'}
TEN_PC = {'Lộng lẫy': 'Quý phái'}


def main():
    if len(sys.argv) < 2: print(__doc__); return
    ghi = '--ghi' in sys.argv
    d = json.load(open('du-lieu.json', encoding='utf-8')); O, PC = d['o'], d['pc']
    J = json.load(open('ai-hoi.json', encoding='utf-8')); TAG_AI = {a['ma']: a.get('tag', []) for a in J['ai']}
    TM = {k: set(v['mon']) for k, v in J['tag'].items()}
    M = collections.defaultdict(list)
    for m in d['mon']: M[(m[1], m[2])].append(m)
    MON = {m[0]: m for m in d['mon']}
    diem = collections.defaultdict(list); bo_qua = collections.Counter()
    KTD = {c['ten']: c for c in d['khu_thi_dau']}

    def them(ten, loai, w, tags, s):
        loai = TEN_O.get(loai, loai)
        if loai not in O: bo_qua['không phải món đồ (' + loai + ')'] += 1; return
        cand = M.get((ten, O.index(loai)), [])
        if len(cand) != 1: bo_qua['web chưa có món' if not cand else 'trùng tên'] += 1; return
        diem[cand[0][0]].append((w, tags, s))

    for f in [x for x in sys.argv[1:] if not x.startswith('--')]:
        ma = w = None; tags = []; loai = None
        for l in open(f, encoding='utf-8-sig'):
            if l.startswith('=== ẢI'):  # file ải hội: "=== ẢI 1-1 | … | hệ số: … ==="
                ma = l.split('|')[0].split()[-1]; w = [0] * 10
                for x in re.search(r'hệ số: ([^|]*)', l).group(1).split(','):
                    n, v = x.strip().rsplit(' x', 1); n = TEN_PC.get(n.strip(), n.strip()); w[PC.index(n)] = int(v)
                tags = [(t[0], t[1]) for t in TAG_AI.get(ma, [])]
                continue
            if l.startswith('=== Khu thi đấu'):  # file khu thi đấu: "=== Khu thi đấu > Chặng 1 > Ải 1: Tên ===" rồi "[Ô]" và "#1 Tên +điểm"
                ten = re.search(r'Ải \d+: (.*?) ===', l).group(1).strip(); c = KTD.get(ten)
                w = c['w'] if c else None; tags = [(t, 10000) for t in (c or {}).get('tag', [])]  # tag KTĐ: +5.000 × hệ số ô
                if not c: bo_qua['khu chưa có: ' + ten] += 1
                continue
            if l.startswith('==='): w = None; continue  # khu / ải chưa có hệ số (vd chặng chính) thì bỏ qua
            if w is None: continue
            m1 = re.match(r'\[(.+?)\]', l.strip())
            if m1: loai = m1.group(1).strip(); continue
            m2 = re.match(r'#\d+ (.+) \+([\d.,]+)$', l.strip())
            if m2 and loai:
                them(m2.group(1).strip(), loai, w, tags, float(m2.group(2).replace('.', '').replace(',', '.'))); continue
            c = [x.strip() for x in l.split('|')]
            if len(c) >= 8: them(c[3], c[4], w, tags, float(c[7].replace('.', '').replace(',', '.')))
    kq, tag_them = {}, collections.defaultdict(set)
    for mid, L in diem.items():
        m = MON[mid]; co = CO.get(O[m[2]], CO_TS) if m[2] < d['so_do_chinh'] else CO_TS
        cols = [i for i, ch in enumerate(m[3]) if ch != '.']
        X = np.array([[w[i] * co * HE_SO for i in cols] for w, _, _ in L]); y = np.array([s for *_, s in L])
        v0 = np.array([BAC[m[3][i]] for i in cols], float); v = v0.copy()
        lo = [KHOANG[m[3][i]][0] for i in cols]; hi = [KHOANG[m[3][i]][1] for i in cols]
        # tag là thuộc tính của MÓN (có hay không), giống nhau ở mọi ải: chọn tập tag của món cho khớp nhất
        cac_tag = sorted({t[0] for _, tags, _ in L for t in tags})
        co_tag = {t for t in cac_tag if mid in TM.get(t, set())}

        def giai(tap):
            off = np.array([sum(t[1] for t in tags if t[0] in tap) / 2 * co for _, tags, _ in L])
            use = [j for j in range(len(L)) if X[j].any()]
            vv = v0.copy()
            if use:
                A = X[use]; lam = 1e-3 * np.mean(np.sum(A * A, axis=1)) ** 0.5
                vv = lsq_linear(np.vstack([A, lam * np.eye(len(cols))]), np.concatenate([y[use] - off[use], lam * v0]), bounds=(lo, hi)).x
            return vv, off, float(np.max(np.abs(X @ vv + off - y) / y))
        v, off, loi = giai(co_tag)
        for _ in range(3):  # bật / tắt từng tag nếu làm lệch giảm rõ
            doi = False
            for t in cac_tag:
                tap = co_tag ^ {t}; v2, off2, loi2 = giai(tap)
                if loi2 < loi * 0.5 and loi > 0.01:
                    co_tag, v, off, loi, doi = tap, v2, off2, loi2, True
            if not doi: break
        if loi > 0.01 and len(cac_tag) <= 8:  # vẫn lệch: thử mọi tổ hợp tag (đổi 2 tag một lúc, vd danh sách cũ ghi nhầm tag)
            for r in range(len(cac_tag) + 1):
                for tap in itertools.combinations(cac_tag, r):
                    v2, off2, loi2 = giai(set(tap))
                    if loi2 < loi: co_tag, v, off, loi = set(tap), v2, off2, loi2
        e = np.abs(X @ v + off - y) / y
        kq[mid] = (v, len(L), float(e.max()))
        if e.max() <= 0.01:
            for t in co_tag:
                if mid not in TM.get(t, set()): tag_them[t].add(mid)
    E = np.array([k[2] for k in kq.values()])
    print('Món có điểm đo: %d (điểm: %d)' % (len(kq), sum(k[1] for k in kq.values())))
    print('Khớp mọi điểm trong 1%%: %d · trong 2%%: %d · lệch hơn 2%%: %d' % ((E <= .01).sum(), (E <= .02).sum(), (E > .02).sum()))
    print('Bỏ qua:', dict(bo_qua))
    print('Tag mới suy ra:', {k: len(v) for k, v in tag_them.items()})
    if not ghi: print('(chỉ báo cáo; thêm --ghi để ghi vào du-lieu.json và ai-hoi.json)'); return
    for m in d['mon']:
        if m[0] in kq and kq[m[0]][2] <= 0.02:
            vals = [int(round(x)) for x in kq[m[0]][0]]
            if len(m) > 4: m[4] = vals
            else: m.append(vals)
    for k, v in tag_them.items():
        if k in J['tag']: J['tag'][k]['mon'] = sorted(set(J['tag'][k]['mon']) | v)
    open('du-lieu.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n')
    open('ai-hoi.json', 'w', encoding='utf-8').write(json.dumps(J, ensure_ascii=False, separators=(',', ':')))
    print('Đã ghi du-lieu.json và ai-hoi.json')


main()
