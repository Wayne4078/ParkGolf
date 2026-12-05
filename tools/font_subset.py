#!/usr/bin/env python3
"""게임 글꼴 다시 뽑기(v89에 새로 둠 — 옛 스크립트는 컨테이너가 바뀌며 없어짐).
fontsource 조각 글꼴에서 게임에 쓰는 글자만 남겨 fonts/*.woff2 와 fonts/ko.css 를 다시 만든다.
글자 = 지금 ko.css에 있던 글자 ∪ index.html ∪ kit/*.js (글자를 잃지 않게 합집합).
쓰는 법: (scratch에 npm i @fontsource/noto-sans-kr @fontsource/black-han-sans @fontsource/noto-serif-kr)
  python3 tools/font_subset.py <node_modules/@fontsource 경로>
태국어(th.css)는 건드리지 않음."""
import re, sys, os, glob, subprocess, tempfile

FS = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'fonts')
FACES = [('Noto Sans KR', 'noto-sans-kr', ['500', '700', '800']),
         ('Noto Serif KR', 'noto-serif-kr', ['700', '900']),
         ('Black Han Sans', 'black-han-sans', ['400'])]


def rng(s):
    out = set()
    for u in s.split(','):
        u = u.strip()
        if not u:
            continue
        u = u[2:]
        if '-' in u:
            a, b = u.split('-')
            out.update(range(int(a, 16), int(b, 16) + 1))
        else:
            out.add(int(u, 16))
    return out


old = open(os.path.join(FONTS, 'ko.css'), encoding='utf-8').read()
chars = set()
for m in re.finditer(r"unicode-range:([^;}]*)", old):
    chars |= rng(m.group(1))
for p in [os.path.join(ROOT, 'index.html')] + glob.glob(os.path.join(ROOT, 'kit', '*.js')):
    chars |= {ord(c) for c in open(p, encoding='utf-8').read() if ord(c) >= 0x20}
chars |= set(range(0x20, 0x7f))

css = []
for fam, slug, weights in FACES:
    for w in weights:
        src = open(os.path.join(FS, slug, f'{w}.css'), encoding='utf-8').read()
        for blk in re.findall(r'@font-face\s*{([^}]*)}', src):
            if "font-style: normal" not in blk:
                continue
            f = re.search(r"url\(\./files/([^)]*\.woff2)\)", blk).group(1)
            ur = rng(re.search(r'unicode-range:\s*([^;]*);', blk).group(1))
            use = sorted(chars & ur)
            if not use:
                continue
            m = re.match(rf'{slug}-(.+)-{w}-normal\.woff2', f)
            part = m.group(1)
            out = f'{slug}-{part}-{w}.woff2'
            with tempfile.NamedTemporaryFile('w', delete=False) as t:
                t.write(','.join('U+%x' % c for c in use))
            subprocess.run(['pyftsubset', os.path.join(FS, slug, 'files', f), f'--unicodes-file={t.name}',
                            '--flavor=woff2', f'--output-file={os.path.join(FONTS, out)}', '--layout-features=*'], check=True)
            os.unlink(t.name)
            css.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-display:swap;font-weight:{w};src:url({out}) format('woff2');unicode-range:{','.join('U+%x' % c for c in use)};}}")
open(os.path.join(FONTS, 'ko.css'), 'w', encoding='utf-8').write('\n'.join(css) + '\n')
print('faces', len(css), 'chars', len(chars))
