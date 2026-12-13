"""Ghi điểm đo top 20 từng ô của Hội Stylist (file có mã món, điểm đã gồm tag) vào ai-hoi.json (ai[i].do / .san).
Web lấy đúng điểm này cho món trong danh sách; món ngoài danh sách luôn xếp dưới món #20 (giống Khu Thi Đấu, bà chốt 13/12/2026).
Chạy: python3 tools/diem-do-hoi.py <file Hoi-Stylist-top20-diem-tag.txt>"""
import json, re, sys, collections
J = json.load(open('ai-hoi.json', encoding='utf-8')); d = json.load(open('du-lieu.json', encoding='utf-8'))
O = d['o']; MON = {m[0] for m in d['mon']}; AI = {a['ma']: a for a in J['ai']}
TEN_O = {'Khoác': 'Áo khoác', 'Mặt': 'Trang điểm'}
ai = o = None; ds = collections.defaultdict(lambda: collections.defaultdict(list))
for l in open(sys.argv[1], encoding='utf-8-sig'):
    m = re.match(r'CHẶNG \d+ - ẢI (\S+):', l.strip())
    if m: ai = m.group(1); continue
    m = re.match(r'\[(.+?)\]', l.strip())
    if m: o = TEN_O.get(m.group(1).strip(), m.group(1).strip()); continue
    m = re.match(r'#\d+ .* \(id (\d+)\): ([\d.]+)$', l.strip())
    if m and ai in AI and o in O: ds[ai][o].append((int(m.group(1)), int(m.group(2).replace('.', ''))))
for ma, cac_o in ds.items():
    do, san = {}, {}
    for o, L in cac_o.items():
        for i, s in L:
            if i in MON: do[str(i)] = s
        if len(L) >= 20: san[o] = min(s for _, s in L)
    AI[ma]['do'], AI[ma]['san'] = do, san
print('Ải có điểm đo:', len(ds), '· món:', sum(len(a.get('do', {})) for a in J['ai']))
open('ai-hoi.json', 'w', encoding='utf-8').write(json.dumps(J, ensure_ascii=False, separators=(',', ':')))
