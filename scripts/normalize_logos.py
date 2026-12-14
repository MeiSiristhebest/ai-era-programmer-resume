"""统一 logos/ 下所有图标的视觉比例尺（不裁剪任何内容）。

规则：
1. 先按「白底非白像素」找到真实墨迹边界，只去掉四周多余空白；
2. 内容统一缩放成 **高度一致**（92 单位），宽度按原始比例自然展开；
3. 画布不再是正方形，而是「内容尺寸 + 2 单位留白」——这样横幅字标在 16px
   行内仍按 16px 高渲染、向右伸展，既不被压成一条线，也不需要裁掉文字。
"""
import io
import re
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path('/home/user/.doubao/agent_mode/workspace/.user_skills/ai-era-programmer-resume')
LOGO = ROOT / 'resources/logos'
TARGET_H = 92
PAD = 2
PNG_MAX = 256


def ink_bbox(pg, src_svg: str):
    m = re.search(r'viewBox="([\d\.\-\s]+)"', src_svg)
    if m:
        vb = tuple(float(x) for x in m.group(1).split())
    else:
        w = float(re.search(r'width="([\d\.]+)', src_svg).group(1))
        h = float(re.search(r'height="([\d\.]+)', src_svg).group(1))
        vb = (0, 0, w, h)
    pg.set_content(
        '<body style="margin:0;background:#fff">'
        + src_svg.replace('<svg', '<svg width="512" height="512" preserveAspectRatio="none"', 1)
        + '</body>'
    )
    pg.wait_for_timeout(60)
    im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
    mask = im.convert('L').point(lambda v: 255 if v < 245 else 0)
    bbox = mask.getbbox()
    if not bbox:
        return None, vb
    sx, sy = vb[2] / 512, vb[3] / 512
    x0, y0, x1, y1 = bbox
    return (vb[0] + x0 * sx, vb[1] + y0 * sy, (x1 - x0) * sx, (y1 - y0) * sy), vb


def normalize_svg(pg, path: Path):
    src = path.read_text(encoding='utf-8-sig')
    src = src[src.index('<svg'):]
    bbox, vb = ink_bbox(pg, src)
    if not bbox:
        print('  skip(blank)', path.name)
        return False
    cx, cy, cw, ch = bbox
    scale = TARGET_H / ch
    w, h = cw * scale, TARGET_H
    W, H = w + PAD * 2, h + PAD * 2
    head = src[: src.index('>') + 1]
    keep = ''
    for attr in ('style', 'fill', 'fill-rule', 'clip-rule'):
        mm = re.search(attr + r'="([^"]*)"', head)
        if mm:
            keep += f' {attr}="{mm.group(1)}"'
    inner = src[src.index('>') + 1: src.rindex('</svg>')]
    out = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.2f} {H:.2f}" role="img">'
        f'<svg x="{PAD}" y="{PAD}" width="{w:.2f}" height="{h:.2f}" '
        f'viewBox="{cx:.3f} {cy:.3f} {cw:.3f} {ch:.3f}" preserveAspectRatio="xMidYMid meet"{keep}>'
        f'{inner}</svg></svg>'
    )
    path.write_text(out, encoding='utf-8')
    return True


def normalize_png(path: Path):
    im = Image.open(path).convert('RGBA')
    bbox = im.getchannel('A').getbbox()
    if not bbox:
        from PIL import ImageChops
        rgb = im.convert('RGB')
        diff = ImageChops.difference(rgb, Image.new('RGB', im.size, (255, 255, 255))).convert('L')
        bbox = diff.point(lambda v: 255 if v > 8 else 0).getbbox()
        if not bbox:
            return False
    im = im.crop(bbox)
    w, h = im.size
    nw, nh = max(1, round(w * TARGET_H / h)), TARGET_H
    im = im.resize((nw, nh), Image.LANCZOS)
    W, H = nw + PAD * 2, nh + PAD * 2
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    canvas.paste(im, (PAD, PAD), im)
    k = min(1.0, PNG_MAX / max(W, H))
    if k < 1:
        canvas = canvas.resize((max(1, round(W * k)), max(1, round(H * k))), Image.LANCZOS)
    canvas.save(path)
    return True


def main():
    files = sorted([p for p in LOGO.iterdir() if p.suffix.lower() in ('.svg', '.png')])
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/local/bin/chromium')
        pg = b.new_page(viewport={'width': 512, 'height': 512})
        for f in files:
            ok = normalize_png(f) if f.suffix.lower() == '.png' else normalize_svg(pg, f)
            print(('  ok ' if ok else '  -- ') + f.name)
        b.close()


if __name__ == '__main__':
    main()