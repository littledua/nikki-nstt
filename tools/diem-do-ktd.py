"""Ghi điểm đo top 20 từng ô của Khu Thi Đấu vào du-lieu.json (khu_thi_dau[i].do / .san).
Web lấy đúng điểm này cho món có trong danh sách; món ngoài danh sách luôn xếp dưới món cuối (bà chốt 13/12/2026).
Chạy: python3 tools/diem-do-ktd.py <file top20 khu thi đấu>"""
import json, re, sys, collections
d = json.load(open('du-lieu.json', encoding='utf-8')); O = d['o']
BAC = {'C': 94, 'B': 131.5, 'A': 165, 'S': 210, 'X': 270, 'Z': 330}
TEN_O = {'Khoác': 'Áo khoác', 'Mặt': 'Trang điểm'}
M = collections.defaultdict(list)
for m in d['mon']: M[(m[1], m[2])].append(m)
KTD = {c['ten']: c for c in d['khu_thi_dau']}
def uoc(m, w):  # để xếp món trùng tên: món mạnh hơn nhận điểm cao hơn
    if len(m) > 4 and isinstance(m[4], list):
        q = iter(m[4]); return sum(next(q) * w[i] for i, ch in enumerate(m[3]) if ch != '.')
    return sum(BAC.get(ch, 0) * w[i] for i, ch in enumerate(m[3])) * (m[4] if len(m) > 4 else 1)
c = o = None; ds = collections.defaultdict(lambda: collections.defaultdict(list)); thieu = 0
for l in open(sys.argv[1], encoding='utf-8-sig'):
    t = re.search(r'Ải \d+: (.*?) ===', l)
    if t: c = KTD.get(t.group(1).strip()); continue
    t = re.match(r'\[(.+?)\]', l.strip())
    if t: o = TEN_O.get(t.group(1).strip(), t.group(1).strip()); continue
    t = re.match(r'#\d+ (.+) \+([\d.,]+)$', l.strip())
    if t and c and o in O: ds[c['ten']][o].append((t.group(1).strip(), int(t.group(2).replace('.', '').replace(',', ''))))
for ten, cac_o in ds.items():
    c = KTD[ten]; do, san = {}, {}
    for o, L in cac_o.items():
        oi = O.index(o); dung = collections.defaultdict(list)
        for tm, s in L: dung[tm].append(s)
        for tm, ss in dung.items():
            cand = sorted(M.get((tm, oi), []), key=lambda m: -uoc(m, c['w']))
            if not cand: thieu += 1
            for m, s in zip(cand, sorted(ss, reverse=True)): do[str(m[0])] = s
        if len(L) >= 20: san[o] = min(s for _, s in L)
    c['do'], c['san'] = do, san
    print(ten, ': món', len(do), '· ô đủ top 20', len(san))
print('Tên trong danh sách mà web chưa có món:', thieu)
open('du-lieu.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n')
