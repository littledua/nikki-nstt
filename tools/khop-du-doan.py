#!/usr/bin/env python3
"""Khớp bộ ở du-doan.txt / su-kien.txt với bộ trong Kho đồ bằng HÌNH POSTER, rồi đổi tên tạm thành tên Việt.
Chạy mỗi khi thêm bộ mới hoặc poster mới:  python3 tools/khop-du-doan.py [thư mục web] [--sua]
Không có --sua thì chỉ in danh sách. Cùng poster thì giống >= 0,99; khác poster thì dưới 0,8 (đo 26/12/2026), nên lấy ngưỡng 0,97."""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

D = next((a for a in sys.argv[1:] if a[0] != '-'), '.')
FILE = (('du-doan.txt', 7, 'dd/'), ('su-kien.txt', 13, 'ev/'))


def vec(anh, y, z=1):
    im = Image.open(os.path.join(D, anh)).convert('RGB'); w, h = im.size; s = int(min(w, h) * z); l, t = (w - s) // 2, int((h - s) * y)
    a = np.asarray(im.crop((l, t, l + s, t + s)).resize((24, 24)), float).ravel(); a -= a.mean()
    return a / (np.linalg.norm(a) + 1e-9)


def kho(p): return [vec(p, y) for y in (0, .5, 1)]
def moi(p): return [vec(p, y, z) for z in (1, .92) for y in (0, .25, .5, .75, 1)]


def main():
    d = json.load(open(os.path.join(D, 'du-lieu.json'), encoding='utf8')); ten = {b[0] for b in d['bo']}; co = lambda p: os.path.exists(os.path.join(D, p)) and os.path.getsize(os.path.join(D, p))
    K = [(b[0], d['anh_bo_san'].get(str(b[1][0])) or 'dd/bo-%d.webp' % b[1][0]) for b in d['bo']]; K = [k for k in K if co(k[1])]
    txt = {f: open(os.path.join(D, f), encoding='utf8').read().split('\n') for f, _, _ in FILE}; viec = []
    for f, c, thu in FILE:
        for i, l in enumerate(txt[f]):
            cot = l.split('|')
            if l[:1] == '#' or len(cot) <= c: continue
            for z in cot[c].split(';;'):
                p = [q.strip() for q in z.split('^')]
                if len(p) > 3 and p[3] and p[1] not in ten and not p[0].startswith('Khung') and co(thu + p[3]): viec.append((f, i, p[1], p[3], thu + p[3]))
    with ProcessPoolExecutor() as ex:
        A = np.array(list(ex.map(kho, [k[1] for k in K], chunksize=40))).reshape(-1, 1728); Q = list(ex.map(moi, [v[4] for v in viec], chunksize=8))
    n = 0
    for (f, i, cu, anh, _), q in zip(viec, Q):
        s = (np.array(q) @ A.T).max(0).reshape(-1, 3).max(1); j = int(s.argmax())
        if s[j] < .97: continue
        n += 1; m = K[j][0]; print('%s dòng %d: %s → %s (%.3f)' % (f, i + 1, cu or '(chưa có tên)', m, s[j]))
        if '--sua' not in sys.argv: continue
        l = txt[f][i]
        if not cu: l = l.replace('^^^' + anh, '^' + m + '^^' + anh)
        elif cu.lower().startswith('chiến lệnh'): l = l.replace('^' + cu + '^^' + anh, '^' + m + '^' + cu + '^' + anh)  # "Chiến lệnh 18 tệ" là cách lấy, không phải tên
        else: l = l.replace(cu, m)
        assert l != txt[f][i], (f, i + 1, cu); txt[f][i] = l
    if '--sua' in sys.argv:
        for f in txt: open(os.path.join(D, f), 'w', encoding='utf8').write('\n'.join(txt[f]))
    print(n, 'bộ khớp /', len(viec), 'bộ chưa có trong Kho đồ')


if __name__ == '__main__': main()
