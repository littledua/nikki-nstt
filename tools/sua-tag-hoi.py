"""Sửa tag từng MÓN theo file top 20 Hội Stylist có mã món và điểm đã gồm tag.
Mỗi món trong danh sách: điểm đo − điểm thuộc tính = phần tag → biết món có tag nào của ải đó.
Chạy: python3 tools/sua-tag-hoi.py <file Hoi-Stylist-top20-diem-tag.txt> [--ghi]"""
import json, re, sys, itertools, collections
F = sys.argv[1]; ghi = '--ghi' in sys.argv
d = json.load(open('du-lieu.json', encoding='utf-8')); J = json.load(open('ai-hoi.json', encoding='utf-8'))
O = d['o']; BAC = {'C': 94, 'B': 131.5, 'A': 165, 'S': 210, 'X': 270, 'Z': 330}
CO = {'Tóc': 1, 'Đầm': 4, 'Áo khoác': 0.4, 'Áo': 2, 'Quần': 2, 'Vớ': 0.6, 'Phụ kiện chân': 0.59, 'Giày': 0.81, 'Trang điểm': 0.2}
MON = {m[0]: m for m in d['mon']}; AI = {a['ma']: a for a in J['ai']}
TM = {k: set(v['mon']) for k, v in J['tag'].items()}
def goc(m, w):
    so = m[4] if len(m) > 4 and isinstance(m[4], list) else None; q = 0; g = 0
    for i, ch in enumerate(m[3]):
        if ch == '.': continue
        v = so[q] if so else BAC[ch] * (m[4] if len(m) > 4 and not isinstance(m[4], list) else 1); q += 1; g += v * w[i]
    co = 0.4 if m[2] >= d['so_do_chinh'] else CO.get(O[m[2]], 1)
    return g * co * 0.332, co
ai = None; bang = collections.defaultdict(lambda: collections.defaultdict(list))  # (mã món, tag) → [có?] theo từng ải
dem = collections.Counter(); lech = []; mo = []  # mo: món mà nhiều tập tag cùng khớp (tag bằng điểm nhau)
for l in open(F, encoding='utf-8-sig'):
    m = re.match(r'CHẶNG \d+ - ẢI (\S+):', l.strip())
    if m: ai = AI.get(m.group(1)); continue
    m = re.match(r'#\d+ .* \(id (\d+)\): ([\d.]+)$', l.strip())
    if not (m and ai): continue
    mon = MON.get(int(m.group(1)))
    if not mon: dem['web chưa có món'] += 1; continue
    s = int(m.group(2).replace('.', '')); g, co = goc(mon, ai['w']); tags = ai.get('tag', [])
    ung = []  # các tập tag khớp được; tag bằng điểm nhau thì không phân biệt → ưu tiên tập ít đổi so với web
    for r in range(len(tags) + 1):
        for tap in itertools.combinations(tags, r):
            ung.append((abs(g + sum(t[1] / 2 * co for t in tap) - s) / s, {t[0] for t in tap}))
    emin = min(u[0] for u in ung); cu = {t[0] for t in tags if mon[0] in TM.get(t[0], set())}
    tot = min((u for u in ung if u[0] <= emin + 0.002), key=lambda u: (len(u[1] ^ cu), u[0]))
    hop = [u for u in ung if u[0] <= emin + 0.002]
    if len({frozenset(u[1]) for u in hop}) > 1: mo.append((mon[0], [t[0] for t in tags], hop)); continue
    if tot[0] > 0.015: dem['không khớp được (thuộc tính lệch)'] += 1; lech.append((ai['ma'], mon[1], round(g), s)); continue
    for t in tags: bang[mon[0]][t[0]].append(t[0] in tot[1])
def biet(ma, t):  # bằng chứng từ ải khác: True / False / None
    L = bang.get(ma, {}).get(t, [])
    return True if L and all(L) else False if L and not any(L) else None
for ma, cac, hop in mo:  # chọn tập khớp với bằng chứng ải khác; còn hòa thì giữ gần web nhất
    cu = {t for t in cac if ma in TM.get(t, set())}
    hop = [u for u in hop if all(biet(ma, t) is None or biet(ma, t) == (t in u[1]) for t in cac)] or hop
    u = min(hop, key=lambda u: (len(u[1] ^ cu), u[0]))
    for t in cac:
        if biet(ma, t) is None: bang[ma][t].append(t in u[1])
    dem['tag bằng điểm (đã chọn theo ải khác / gần web nhất)'] += 1
them = collections.defaultdict(set); bo = collections.defaultdict(set)
for ma, tt in bang.items():
    for t, L in tt.items():
        if all(L) and ma not in TM.get(t, set()): them[t].add(ma)
        if not any(L) and ma in TM.get(t, set()): bo[t].add(ma)
print('Món trong danh sách:', len(bang), dict(dem))
print('Thêm tag:', sum(len(v) for v in them.values()), {J['tag'][k]['ten']: len(v) for k, v in them.items()})
print('Bỏ tag:', sum(len(v) for v in bo.values()), {J['tag'][k]['ten']: len(v) for k, v in bo.items()})
for x in lech[:10]: print('  lệch:', x)
if ghi:
    for t in J['tag']: J['tag'][t]['mon'] = sorted((TM[t] | them[t]) - bo[t])
    open('ai-hoi.json', 'w', encoding='utf-8').write(json.dumps(J, ensure_ascii=False, separators=(',', ':')))
    print('Đã ghi ai-hoi.json')
