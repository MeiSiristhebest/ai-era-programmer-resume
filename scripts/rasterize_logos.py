"""把体积过大的校徽矢量转成 192px 透明 PNG，原件移入 resources/logos/_vector/。

为什么需要：
    人大、清华这类校徽的矢量里包含大量描边文字路径，单个 100KB 上下；
    45 个微标的内联缓存里有 54% 的体积来自 9 张校徽。而简历里这些标
    实际只按 16px 高渲染（打印约 4.2mm），192px 相当于约 1150 dpi，
    肉眼与打印都看不出差别，缓存却能小一半。

规则：
    1. 只处理「超过阈值」的 SVG，小文件保持矢量；
    2. 原文移动到 _vector/ 保留，随时可重新以更高分辨率出图；
    3. 生成的 PNG 透明底、等高 192，保持原始宽高比；
    4. 跑完必须执行 build_logo_cache.py 与 tests。

用法：
    python3 scripts/rasterize_logos.py --threshold 25000 --height 192
"""
from __future__ import annotations

import argparse
import re
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "resources" / "logos"
VECTOR_KEEP = LOGO / "_vector"


def svg_size(src: str) -> tuple[float, float]:
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', src)
    if not m:
        m = re.search(r'viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"', src)
    return float(m.group(1)), float(m.group(2))


def rasterize(pg, svg_path: Path, height: int) -> Path:
    src = svg_path.read_text(encoding="utf-8-sig")
    src = src[src.index("<svg"):]
    w_u, h_u = svg_size(src)
    inner = src[src.index(">") + 1: src.rindex("</svg>")]
    height = int(height)
    width = max(1, round(height * w_u / h_u))
    html = (
        '<body style="margin:0;background:transparent">'
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w_u} {h_u}" '
        f'width="{width}" height="{height}">{inner}</svg></body>'
    )
    pg.set_viewport_size({"width": width, "height": height})
    pg.set_content(html)
    pg.wait_for_timeout(120)
    out = svg_path.with_suffix(".png")
    pg.screenshot(
        path=str(out),
        omit_background=True,
        clip={"x": 0, "y": 0, "width": width, "height": height},
    )
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="大体积校徽矢量转透明 PNG")
    ap.add_argument("--threshold", type=int, default=25000, help="超过该字节数的 SVG 才会被转换")
    ap.add_argument("--height", type=int, default=192, help="输出 PNG 高度（px）")
    args = ap.parse_args()

    targets = sorted(
        p for p in LOGO.glob("*.svg") if p.stat().st_size > args.threshold
    )
    if not targets:
        print("没有超过阈值的 SVG，无需转换")
        return 0

    VECTOR_KEEP.mkdir(exist_ok=True)
    saved_before = sum(p.stat().st_size for p in targets)

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/local/bin/chromium")
        pg = browser.new_page()
        for svg in targets:
            png = rasterize(pg, svg, args.height)
            shutil.move(str(svg), VECTOR_KEEP / svg.name)
            print(f"  {svg.name}: {svg.stat().st_size if svg.exists() else 0} → {png.stat().st_size} bytes")
        browser.close()

    saved_after = sum(p.with_suffix(".png").stat().st_size for p in VECTOR_KEEP.glob("*.svg"))
    print(f"矢量原件已移入 {VECTOR_KEEP.relative_to(ROOT)}，别忘了改 icons.js 的 logo_url 后缀并重建缓存。")
    print(f"体积：{saved_before // 1024} KB → {saved_after // 1024} KB（阈值 {args.threshold} B，高度 {args.height}px）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())