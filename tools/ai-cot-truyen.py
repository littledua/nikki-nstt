#!/usr/bin/env python3
"""Dựng ai-cot-truyen.json (Phối đồ › Ải cốt truyện) từ bảng số liệu của 奇迹暖暖傲娇攻略组. Chỉ đọc file như văn bản, không chạy code của họ.
Chạy: python3 tools/ai-cot-truyen.py <thư mục data của kho nguồn>
Đơn vị web = số nguồn × 15; điểm tag = hệ số × tổng trọng số × 15 (khớp 140/140 ải hội, 141/141 tag, 26/12/2026)."""
import collections, json, re, sys
Q3_TOI = 5  # bản Việt mới mở tới Q3 chặng 5; game mở thêm thì tăng số này rồi chạy lại
R = sys.argv[1].rstrip('/') + '/'
t = open(R + 'levels.js', encoding='utf8').read(); f = open(R + 'flist.js', encoding='utf8').read()
D = json.load(open('du-lieu.json', encoding='utf8')); M = {m[0]: m for m in D['mon']}; O = D['o']
TAG = json.load(open('tag-mon.json', encoding='utf8'))['tag']; NHAN = json.load(open('cot-truyen.json', encoding='utf8'))['nhan']
TEN_TAG = dict(zip('运动系 泳装 哥特风 欧式古典 洛丽塔 中式古典 女仆装 航海风 中式现代 沐浴 和风 中性风 侠客联盟 动物系 冬装 婚纱 波西米亚 民国服饰 轻熟风 乐队风 森女系列 防晒 童话系 晚礼服 睡衣 居家服 旗袍 军装 未来系 英伦 民族风 医务使者 潮酷风 舞者 学院系'.split(),
    'Spo Swi Got Eur Lol Chi Mai Sai Mod Sho Kim Uni Swo Ani Win Wed Boh Rep Chic Mus Vin Sun Fai Eve Paj Hom Che Arm Fut Bri Tra Par Str Dan Pre'.split()))
# Tag không có ở trên (雨季装备 兔女郎 围裙 碎花 异域风 女神系 大小姐): không trùng tag nào bà đã nhập (so danh sách món 26/12/2026) → chỉ giữ số điểm, không tự đặt tên
TEN_O = {'连衣裙': 'Đầm', '上装': 'Áo', '下装': 'Quần', '发型': 'Tóc', '鞋子': 'Giày', '外套': 'Áo khoác', '饰品-头饰·发饰': 'Phụ kiện tóc', '饰品-手持·左': 'Tay trái', '饰品-手持·右': 'Tay phải',
         '饰品-手持·双': 'Hai tay', '袜子-袜子': 'Vớ', '袜子-袜套': 'Phụ kiện chân', '饰品-头饰·发卡': 'Kẹp tóc', '饰品-耳饰': 'Hoa tai', '饰品-腰饰': 'Dây lưng', '饰品-头饰·头纱': 'Khăn trùm đầu'}
THEM = {'II-15-6': [12924]}  # Ban Mai Đô Thị: món game bắt chế ở chính ải này, nguồn ghi sót
khoi = t[t.index('var levelsRaw'):].split('\n}', 1)[0]
L = {a: [float(x) for x in b.split(',') if x.strip()] for a, b in re.findall(r"['\"]([^'\"]+)['\"]\s*:\s*\[([-\d., ]+)\]", khoi)}
bn = t[t.index('levelBonus = {'):t.index('var addSkillsInfo')]
CB = {k: re.findall(r"addBonusInfo\('F',\s*([\d.]+),\s*'([^']+)'\)", b) for k, b in re.findall(r"^\s*'([^']+)'\s*:\s*\[(.*)", bn, re.M)}
kh = re.split(r'\n?"((?:关卡|联盟|竞技场|活动)[^"]*)"\s*:\s*\{', f); F = {kh[i][4:]: kh[i + 1] for i in range(1, len(kh), 2) if kh[i].startswith('关卡')}
la = lambda i: O[M[i][2]]
ra = []; bo = collections.Counter(); THIEU = set()
for k, v in L.items():
    q = 3 if k.startswith('III-') else 2 if k.startswith('II-') else 1
    ai = re.sub(r'^I+-', '', k); ch, so = ai.split('-', 1)
    if q == 3 and int(ch) > Q3_TOI: bo['chưa mở'] += 1; continue
    p = re.fullmatch(r'支?(\d+)(?:-(\d))?', so); ten = ch + '-' + ('.' if '支' in so else '') + p[1] + (' lượt ' + p[2] if p[2] else '')
    w = [0] * 10
    for x, (duong, am) in zip(v, ((1, 0), (5, 4), (3, 2), (7, 6), (9, 8))): w[duong if x > 0 else am] = round(abs(x) * 15)
    a = {'ma': f'{q}-{ch}-{so}'.replace('支', '.'), 'so': ten, 'w': w}
    for he, g in CB.get(k, []):
        d = round(float(he) * sum(map(abs, v)) * 15, -1)
        a.setdefault('tag', []).append([TEN_TAG[g], int(d)]) if g in TEN_TAG else a.setdefault('tagLa', []).append(int(d))
    x = F.get(k, '')
    cam = sorted({int(i) for i in re.findall(r'"(\d+)"\s*:\s*"F"', x) if int(i) in M}); ty = re.search(r'"?type"?\s*:\s*\[([^\]]*)', x)
    if ty:
        o = [TEN_O[y] for y in re.findall(r'"([^"]+)"', ty[1])]; tg = re.search(r'"?tag"?\s*:\s*\[([^\]]*)', x)
        mac = {int(i) for i in re.findall(r'"(\d+)"\s*:\s*"A"', x)} | set(THEM.get(k, []))
        for y in re.findall(r'"([^"]+)"', tg[1]) if tg else []: mac |= {i for i in TAG[TEN_TAG[y]]['mon'] if i in M and la(i) in o}
        thieu = sorted(i for i in mac if i not in M); THIEU.update(thieu); mac = sorted(i for i in mac if i in M)
        assert all(la(i) in o for i in mac), (k, o, [(i, la(i)) for i in mac if la(i) not in o])
        a['chi'] = {'o': o, 'mon': mac, **({'thieu': len(thieu)} if thieu else {})}; cam = [i for i in cam if la(i) not in o]
    if cam: a['f'] = cam
    ra.append(a)
chuong = {}
for a in ra: c = a['ma'].rsplit('-', 1)[0] if not re.search(r'-\d+-\d+-\d$', a['ma']) else '-'.join(a['ma'].split('-')[:2]); chuong.setdefault(c, NHAN.get(c) or 'Q.%s Chặng %s' % tuple(c.split('-')))
json.dump({'nguon': 'Trọng số, tag và danh sách điểm F: 奇迹暖暖傲娇攻略组 (bản Trung); tên chặng theo bản Việt.', 'chuong': chuong, 'ai': ra}, open('ai-cot-truyen.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(ra), 'ải,', len(chuong), 'chặng; có tag', sum('tag' in a or 'tagLa' in a for a in ra), '; có F', sum('f' in a for a in ra), '; bắt buộc', sum('chi' in a for a in ra), dict(bo), '; món được mặc mà web chưa có:', len(THIEU), sorted(THIEU))
