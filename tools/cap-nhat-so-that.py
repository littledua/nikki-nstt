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
KHOANG = {'C': (40, 120), 'B': (105, 155), 'A': (140, 196), 'S': (180, 250), 'X': (230, 320), 'Z': (290, 600)}
CO = {'Tóc': 1, 'Đầm': 4, 'Áo khoác': 0.4, 'Áo': 2, 'Quần': 2, 'Vớ': 0.6, 'Phụ kiện chân': 0.59, 'Giày': 0.81, 'Trang điểm': 0.2}  # phải khớp tinh-diem.js
CO_TS, HE_SO = 0.4, 0.332
TEN_O = {'Khoác': 'Áo khoác', 'Mặt': 'Trang điểm'}
TEN_PC = {'Lộng lẫy': 'Quý phái'}


CHIA_TEN = '--chia-trung-ten' in sys.argv  # chỉ bật khi không có file có mã món (dễ đảo số giữa 2 món trùng tên)


def main():
    if len(sys.argv) < 2: print(__doc__); return
    ghi = '--ghi' in sys.argv
    d = json.load(open('du-lieu.json', encoding='utf-8')); O, PC = d['o'], d['pc']
    J = json.load(open('ai-hoi.json', encoding='utf-8')); TAG_AI = {a['ma']: a.get('tag', []) for a in J['ai']}
    TM = {k: set(v['mon']) for k, v in J['tag'].items()}
    M = collections.defaultdict(list)
    for m in d['mon']: M[(m[1], m[2])].append(m)
    MON = {m[0]: m for m in d['mon']}; M_O = collections.defaultdict(list)
    for m in d['mon']: M_O[m[2]].append(m)
    diem = collections.defaultdict(list); bo_qua = collections.Counter(); cho = collections.defaultdict(list); tu_chia = set(); DS = {}  # DS: (ải, ô) → [hệ số, tag, điểm các món trong top, mã các món có tên trong top]
    KTD = {c['ten']: c for c in d['khu_thi_dau']}

    def them(ten, loai, w, tags, s):
        loai = TEN_O.get(loai, loai)
        if loai not in O: bo_qua['không phải món đồ (' + loai + ')'] += 1; return
        cand = M.get((ten, O.index(loai)), [])
        ds = DS.setdefault((id(w), O.index(loai)), [w, tags, [], set()]); ds[2].append(s); ds[3].update(m[0] for m in cand)
        if not cand: bo_qua['web chưa có món'] += 1; return
        if len(cand) == 1: diem[cand[0][0]].append((w, tags, s)); return
        if not CHIA_TEN: bo_qua['trùng tên (bỏ qua, file không có mã)'] += 1; return
        cho[(ten, O.index(loai))].append((w, tags, s))  # trùng tên cùng ô: gom lại, chia khi hết ải

    def chia():  # món trùng tên cùng ô trong 1 ải: điểm cao nhất → món có bậc mạnh nhất (bậc bằng nhau thì theo mã), lần lượt
        for k, L in cho.items():
            cand = sorted(M[k], key=lambda m: (-sum(BAC.get(ch, 0) * L[0][0][i] for i, ch in enumerate(m[3])), m[0]))
            for m, x in zip(cand, sorted(L, key=lambda x: -x[2])): diem[m[0]].append(x); tu_chia.add(m[0])
            bo_qua['trùng tên (đã chia theo thứ hạng)'] += len(L)
        cho.clear()

    for f in [x for x in sys.argv[1:] if not x.startswith('--')]:
        ma = w = None; tags = []; loai = None
        for l in open(f, encoding='utf-8-sig'):
            if l.startswith('==='): chia()
            mc = re.match(r'CHẶNG \d+ - ẢI (\S+):', l.strip())
            if mc:  # file Hội Stylist có mã món: "CHẶNG 1 - ẢI 1-1: Tên (g1001)" rồi "#1 Tên (id 14071): 3.049"
                ma = mc.group(1); a = next((x for x in J['ai'] if x['ma'] == ma), None)
                w = a['w'] if a and a.get('w') else None; tags = [(t[0], t[1]) for t in TAG_AI.get(ma, [])]; continue
            mi = re.match(r'#\d+ .* \(id (\d+)\): ([\d.]+)$', l.strip())
            if mi:
                lo = TEN_O.get(loai, loai)
                if w is not None and lo in O:
                    ds = DS.setdefault((id(w), O.index(lo)), [w, tags, [], set()]); ds[2].append(float(mi.group(2).replace('.', ''))); ds[3].add(int(mi.group(1)))
                if w is not None and int(mi.group(1)) in MON: diem[int(mi.group(1))].append((w, tags, float(mi.group(2).replace('.', ''))))
                elif w is not None: bo_qua['web chưa có món (theo mã)'] += 1
                continue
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
        chia()
    DS_O = collections.defaultdict(list)
    for (_, o), v in DS.items(): DS_O[o].append(v)
    kq, tag_them = {}, collections.defaultdict(set)
    DOI = [1, 0, 3, 2, 5, 4, 7, 6, 9, 8]; doi_chu = {}  # cặp thuộc tính đối nhau
    for mid, L in diem.items():
        m = MON[mid]; co = CO.get(O[m[2]], CO_TS) if m[2] < d['so_do_chinh'] else CO_TS
        def xu_ly(chu):
            cols = [i for i, ch in enumerate(chu) if ch != '.']
            X = np.array([[w[i] * co * HE_SO for i in cols] for w, _, _ in L]); y = np.array([s for *_, s in L])
            v0 = np.array([BAC[chu[i]] for i in cols], float); v = v0.copy()
            lo = [KHOANG[chu[i]][0] for i in cols]; hi = [KHOANG[chu[i]][1] for i in cols]
            # tag là thuộc tính của MÓN (có hay không), giống nhau ở mọi ải: chọn tập tag của món cho khớp nhất
            cac_tag = sorted({t[0] for _, tags, _ in L for t in tags})
            co_tag = {t for t in cac_tag if mid in TM.get(t, set())}

            # ải đủ top 20 mà món KHÔNG có tên trong danh sách → điểm ở ải đó phải dưới món #20
            vang = [(np.array([w[i] * co * HE_SO for i in cols]), sum(t[1] / 2 * co for t in tags if mid in TM.get(t[0], set())), min(Ls))
                    for (w, tags, Ls, co_ten) in DS_O.get(m[2], []) if len(Ls) >= 20 and mid not in co_ten]

            def giai(tap):
                off = np.array([sum(t[1] for t in tags if t[0] in tap) / 2 * co for _, tags, _ in L])
                use = [j for j in range(len(L)) if X[j].any()]
                vv = v0.copy()
                if use:
                    A = X[use]; lam = 1e-3 * np.mean(np.sum(A * A, axis=1)) ** 0.5; them_A, them_y = [], []
                    sai = lambda v: float(np.max(np.abs(X[use] @ v + off[use] - y[use]) / y[use]))
                    for k in range(4):
                        v1 = lsq_linear(np.vstack([A, lam * np.eye(len(cols))] + them_A), np.concatenate([y[use] - off[use], lam * v0] + them_y), bounds=(lo, hi)).x
                        if k and sai(v1) > max(0.01, sai(vv)): break  # điều kiện "dưới món #20" làm lệch điểm đo → bỏ, giữ nghiệm trước
                        vv = v1
                        vi = [(x, tg, sn) for x, tg, sn in vang if x @ vv + tg > sn]
                        if not vi: break
                        for x, tg, sn in vi: them_A.append(x[None, :] * 3); them_y.append(np.array([(sn - tg) * 0.995 * 3]))
                return vv, off, float(np.max(np.abs(X @ vv + off - y) / y))
            v, off, loi = giai(co_tag)
            for _ in range(6):  # bật / tắt từng tag nếu làm lệch giảm rõ
                doi = False
                for t in cac_tag:
                    tap = co_tag ^ {t}; v2, off2, loi2 = giai(tap)
                    if loi2 < loi * 0.9 and loi > 0.01:  # bỏ / thêm từng tag nếu lệch giảm (nhiều tag sai thì giảm dần)
                        co_tag, v, off, loi, doi = tap, v2, off2, loi2, True
                if not doi: break
            if loi > 0.01 and len(cac_tag) <= 8:  # vẫn lệch: thử mọi tổ hợp tag (đổi 2 tag một lúc, vd danh sách cũ ghi nhầm tag)
                for r in range(len(cac_tag) + 1):
                    for tap in itertools.combinations(cac_tag, r):
                        v2, off2, loi2 = giai(set(tap))
                        if loi2 < loi: co_tag, v, off, loi = set(tap), v2, off2, loi2
            return v, off, loi, co_tag, X, y
        v, off, loi, co_tag, X, y = xu_ly(m[3])
        if loi > 0.01:  # vẫn lệch: thử đảo phe 1–2 thuộc tính (dữ liệu ghi nhầm vd Trong sáng ↔ Gợi cảm)
            cac = [i for i, ch in enumerate(m[3]) if ch != '.' and m[3][DOI[i]] == '.']
            for r in (1, 2):
                for bo in itertools.combinations(cac, r):
                    c2 = list(m[3])
                    for i in bo: c2[DOI[i]], c2[i] = c2[i], '.'
                    c2 = ''.join(c2); kq2 = xu_ly(c2)
                    if kq2[2] < loi * 0.5 and kq2[2] <= 0.01: v, off, loi, co_tag, X, y = kq2; doi_chu[mid] = c2
                if mid in doi_chu: break
        e = np.abs(X @ v + off - y) / y
        kq[mid] = (v, len(L), float(e.max()))
        if e.max() <= 0.01 and mid not in tu_chia:  # món trùng tên: chỉ lấy số, không suy tag (dễ gán nhầm)
            for t in co_tag:
                if mid not in TM.get(t, set()): tag_them[t].add(mid)
    ha = {}  # món chưa có số thật: hệ số hạ (vì không lọt top 20 dù bậc ước tính đáng lẽ lọt)
    for (_, o), (w, tags, L, co_ten) in DS.items():
        if len(L) < 20: continue  # chỉ dùng ô đủ top 20 (tag tính theo danh sách tag hiện có)
        san = min(L); co = CO.get(O[o], CO_TS) if o < d['so_do_chinh'] else CO_TS
        for m in M_O[o]:
            if m[0] in co_ten or m[0] in diem or re.search('[\u3400-\u9fff]', m[1]): continue  # món có điểm đo thì không hạ
            uoc = sum(BAC.get(ch, 0) * w[i] for i, ch in enumerate(m[3])) * co * HE_SO
            tg = sum(t[1] / 2 * co for t in tags if m[0] in TM.get(t[0], set()))
            if uoc + tg > san and uoc > 0: ha[m[0]] = min(ha.get(m[0], 1), max(0.05, (san - tg) / uoc * 0.995)); continue
            if uoc > san: ha[m[0]] = min(ha.get(m[0], 1), san / uoc * 0.995)
    print('Món chưa có số thật bị hạ vì không lọt top 20:', len(ha))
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
    print('Món đổi phe thuộc tính (dữ liệu ghi nhầm):', len(doi_chu))
    for m in d['mon']:
        if m[0] in doi_chu: m[3] = doi_chu[m[0]]
        if m[0] in diem and len(m) > 4 and not isinstance(m[4], list): m.pop(4)  # bỏ hệ số hạ cũ của món có điểm đo
        if m[0] in ha and not (len(m) > 4 and isinstance(m[4], list)):
            if len(m) > 4: m[4] = round(ha[m[0]], 3)
            else: m.append(round(ha[m[0]], 3))
    for k, v in tag_them.items():
        if k in J['tag']: J['tag'][k]['mon'] = sorted(set(J['tag'][k]['mon']) | v)
    open('du-lieu.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n')
    open('ai-hoi.json', 'w', encoding='utf-8').write(json.dumps(J, ensure_ascii=False, separators=(',', ':')))
    print('Đã ghi du-lieu.json và ai-hoi.json')


main()
