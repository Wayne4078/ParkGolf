#!/usr/bin/env python3
"""새 코스 홀 데이터 만들기(v89에 새로 둠 — 6~11코스 때 쓴 스크립트는 컨테이너가 바뀌며 없어져, 그 홀들의 모양을 재서 같은 규칙으로 다시 짬).
규칙(해돋이 언덕·눈꽃 마을 홀에서 잰 값): 핀 y=98(핀 3개: 가운데·왼쪽 -26/+12·오른쪽 +24/-6), 그린 rx58 ry44 cy104,
티 y ≈ 100 + 6.72×거리(m), 페어웨이 반폭 50~60, 위 끝은 그린을 감싸는 둥근 머리, 아래 끝은 티 밑 둥근 꼬리,
옆 홀(near)은 같은 모양을 x ±274(100m 넘으면 ±278), y −12로 옮긴 것, 장식 나무(deco)·산책로(paths)·사람·표지판·벤치·물웅덩이·낙엽은 밖.
장애물: 모래(sand 8점)·물(water 10점)·코스 안 나무(trees) — 한쪽으로 비켜 두어 지나갈 길을 남김. 봇(tools/course_bot.js)으로 전 홀 들어가는지 꼭 확인.
쓰는 법: python3 tools/make_course.py SEED "파/거리,파/거리,…" "홀 이름1|홀 이름2|…" → 한 줄 JSON(배열)"""
import sys, json, math, random

seed, spec, names = int(sys.argv[1]), sys.argv[2], sys.argv[3].split('|')
R = random.Random(seed)
K = 6.72


def oval(cx, cy, rx, ry, n):
    return [[round(cx + rx * math.cos(2 * math.pi * i / n)), round(cy + ry * math.sin(2 * math.pi * i / n))] for i in range(n)]


def inside(poly, x, y):
    c = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]; xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi:
            c = not c
        j = i
    return c


holes = []
for idx, s in enumerate(spec.split(',')):
    par, m = map(int, s.split('/'))
    gx = R.choice([150, 160, 170, 175, 180, 185, 190, 195, 205, 210, 215])
    tx = R.choice([100, 120, 150, 160, 170, 180, 200, 220, 230, 240]) if m > 55 else R.choice([150, 160, 170, 180, 190, 200, 210])
    ty = round(100 + K * m)
    # 가운데 선: 티→그린 사이를 부드러운 S자로(긴 홀일수록 크게)
    amp = min(70, 10 + m * 0.45) * R.choice([-1, 1])
    ph = R.uniform(0.6, 1.4)
    ys = list(range(ty, 112, -26))
    if ys[-1] > 140:
        ys.append(126)

    def cxat(y):
        t = (ty - y) / (ty - 104)  # 0 티 → 1 그린
        base = tx + (gx - tx) * (t * t * (3 - 2 * t))
        return base + amp * math.sin(math.pi * t * ph) * (1 - t) ** 0.7 * min(1, t * 3 + 0.2)

    hw = lambda y: R.uniform(50, 60) + (8 if y < 190 else 0)
    right, left = [], []
    for y in ys:
        c, w = cxat(y), hw(y)
        right.append([round(c + w), y]); left.append([round(c - w), y + R.randint(-2, 2)])
    head = [[gx + 59, 79], [gx + 34, 61], [gx, 54], [gx - 34, 61], [gx - 59, 79]]
    # 머리 쪽 이음: 그린 옆은 그린보다 넓게
    right = [p if p[1] > 140 else [max(p[0], gx + 64), p[1]] for p in right]
    left = [p if p[1] > 140 else [min(p[0], gx - 64), p[1]] for p in left]
    tail = [[tx - 38, ty + 23], [tx - 22, ty + 40], [tx, ty + 46], [tx + 22, ty + 40], [tx + 38, ty + 23]]
    poly = right + head + left[::-1] + tail
    d = 278 if m > 100 else 274
    near = [[[x - d, y - 12] for x, y in poly], [[x + d, y - 12] for x, y in poly]]
    h = {'n': idx + 1, 'par': par, 'name': names[idx], 'poly': poly, 'tee': [tx, ty],
         'pins': [[gx, 98], [gx - 26, 110], [gx + 24, 92]], 'green': {'cx': gx, 'cy': 104, 'rx': 58, 'ry': 44}}
    span = ty - 104
    # 장애물 — 페어웨이 가운데 선에서 한쪽으로 비켜, 그린·티와 떨어지게
    kinds = []
    if m >= 60:
        kinds += R.sample(['sand', 'water', 'trees'], 2 if m < 110 else 3)
    else:
        kinds += [R.choice(['sand', 'trees', 'sand'])]
    for kd in kinds:
        y = round(ty - span * R.uniform(0.35, 0.72)) if kd != 'sand' or m >= 60 else round(ty - span * R.uniform(0.55, 0.7))
        side = R.choice([-1, 1]); c = cxat(y)
        if kd == 'sand':
            rx = 44 if m >= 60 else 26
            h.setdefault('sand', []).append(oval(round(c + side * 16), y, rx, 20 if m >= 60 else 15, 8))
        elif kd == 'water':
            h.setdefault('water', []).append(oval(round(c + side * 58), y, 37, 20, 10))
        else:
            h.setdefault('trees', []).append([round(c + side * 24), y, R.choice([12, 13, 14])])
    h['field'] = True
    h['near'] = near
    deco = []
    tries = 0
    while len(deco) < max(10, m // 4) and tries < 4000:
        tries += 1
        x, y = R.randint(-300, 650), R.randint(90, ty + 20)
        if any(inside(p, x, y) or inside(p, x + 20, y) or inside(p, x - 20, y) or inside(p, x, y + 20) or inside(p, x, y - 20) for p in [poly] + near):
            continue
        if any(math.hypot(x - a, y - b) < 40 for a, b, _, _ in deco):
            continue
        deco.append([x, y, R.choice([18, 21, 24, 27]), R.random() < 0.18])
    h['deco'] = sorted(deco, key=lambda q: -q[1])
    py = sorted(R.sample(range(150, max(200, ty - 60)), 2), reverse=True)
    h['paths'] = [[[-420 + R.randint(-20, 20), y], [780, y + 80], [780, y + 96], [-420, y + 16]] for y in py]
    pyp = [round(ty - span * f) for f in (0.3, 0.6)]
    h['people'] = [[round(cxat(pyp[0])) - d, pyp[0]], [round(cxat(pyp[1])) + d, pyp[1] - 120 if pyp[1] - 120 > 120 else pyp[1]],
                   [round(cxat(pyp[0])) + d, pyp[0] + 40], [round(cxat(pyp[1])) - d, pyp[1]]]
    sx = 90 if tx < 180 else -90
    h['props'] = [['sign', tx + sx, ty + 30], ['bench', tx - sx, ty + 16]]
    my = round(ty - span * 0.5); h['puddles'] = [[round(cxat(my)) + R.randint(-15, 15), my, 14]]
    ly = round(ty - span * 0.62); h['leaves'] = [[round(cxat(ly)) + R.randint(-15, 15), ly, 16]]
    h['m'] = m
    holes.append(h)
print(json.dumps(holes, ensure_ascii=False, separators=(',', ':')))
