#!/usr/bin/env python3
"""重建本地微标资源的两份派生产物。

产物：
1. resources/js/logos-cache.js      —— 把 resources/logos/ 下的矢量与位图全部内联，
                                       保证断网、沙箱 iframe、PDF 打印时 100% 呈现；
2. resources/js/logos-manifest.js   —— 文件清单（审计页使用），避免手工维护列表漂移。

用法：
    python scripts/build_logo_cache.py            # 重新生成
    python scripts/build_logo_cache.py --check    # 只校验产物是否与磁盘一致（CI / 单测用）

新增机构微标的标准动作：
    1) 把 .svg / .png 放进 resources/logos/
    2) 在 resources/icons.js 的 BRAND_MATRICES 增加一条
    3) 运行本脚本
"""

from __future__ import annotations

import argparse
import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOGO_DIR = ROOT / "resources" / "logos"
CACHE_FILE = ROOT / "resources" / "js" / "logos-cache.js"
MANIFEST_FILE = ROOT / "resources" / "js" / "logos-manifest.js"

# 审计页展示用的中文说明；未登记的条目自动回退为「本地矢量 / 本地位图」
DESCRIPTIONS = {
    "alibaba.svg": "阿里巴巴 Alibaba 官方矢量标",
    "alipay.svg": "支付宝 Alipay 官方矢量标",
    "baidu.svg": "百度 Baidu 官方矢量标",
    "bilibili.svg": "哔哩哔哩 Bilibili 官方矢量标",
    "bupt.svg": "北京邮电大学官方校徽",
    "bytedance.svg": "字节跳动 ByteDance 官方矢量标",
    "cuhk.svg": "香港中文大学官方校徽",
    "deepseek.svg": "DeepSeek 深度求索官方矢量标",
    "dianping.svg": "大众点评官方矢量标",
    "didi.svg": "滴滴 DiDi 官方矢量标",
    "dji.svg": "大疆 DJI 官方矢量标",
    "dongchedi.svg": "懂车帝官方矢量标",
    "eleme.svg": "饿了么 Ele.me 官方矢量标",
    "fdu.svg": "复旦大学官方校徽",
    "google.svg": "Google 谷歌官方矢量标",
    "hit.svg": "哈尔滨工业大学官方校徽",
    "huawei.svg": "华为 Huawei 官方矢量标",
    "hust.svg": "华中科技大学官方校徽",
    "jd.svg": "京东 JD 官方矢量标",
    "kuaishou.svg": "快手 Kuaishou 官方矢量标",
    "meituan.svg": "美团 Meituan 官方矢量标",
    "microsoft.svg": "微软 Microsoft 官方矢量标",
    "nju.svg": "南京大学官方校徽",
    "pku.svg": "北京大学官方校徽",
    "ruc.svg": "中国人民大学官方校徽",
    "shanghaitech.svg": "上海科技大学官方校徽",
    "sjtu.svg": "上海交通大学官方校徽",
    "sysu.svg": "中山大学官方校徽",
    "szu.svg": "深圳大学官方校徽",
    "tencent.svg": "腾讯官方矢量标（QQ 企鹅标）",
    "tencentcloud.svg": "腾讯云 Tencent Cloud 官方矢量标",
    "thu.svg": "清华大学官方校徽",
    "tmall.svg": "天猫 Tmall 官方矢量标",
    "tongji.svg": "同济大学官方校徽",
    "uestc.svg": "电子科技大学官方校徽",
    "ustc.svg": "中国科学技术大学官方校徽",
    "wechat.svg": "微信 WeChat 官方矢量标",
    "whu.svg": "武汉大学官方校徽",
    "xianyu.svg": "闲鱼 Xianyu 官方矢量标",
    "xiaohongshu.svg": "小红书 Xiaohongshu 官方矢量标",
    "xiaomi.svg": "小米 Xiaomi 官方矢量标",
    "xjtu.svg": "西安交通大学官方校徽",
    "xmu.svg": "厦门大学官方校徽",
    "zhihu.svg": "知乎 Zhihu 官方矢量标",
    "zju.svg": "浙江大学官方校徽",
}

CACHE_HEADER = """/**
 * 本地微标内联缓存 —— 由 scripts/build_logo_cache.py 自动生成，请勿手工编辑。
 *
 * 作用：把 resources/logos/ 下的全部资产转成可直接塞进 DOM 的字符串，
 *      彻底摆脱网络请求、跨域与相对路径问题，保证工作台预览与 PDF 打印完全一致。
 */
"""

MANIFEST_HEADER = """/**
 * 本地微标文件清单 —— 由 scripts/build_logo_cache.py 自动生成，请勿手工编辑。
 */
"""


def human_size(num_bytes: int) -> str:
    if num_bytes < 1024:
        return f"{num_bytes} B"
    if num_bytes < 1024 * 1024:
        return f"{num_bytes / 1024:.1f} KB"
    return f"{num_bytes / (1024 * 1024):.1f} MB"


def compact_svg(text: str) -> str:
    """内联缓存专用的无损瘦身：去注释、压缩标签间空白。

    注意：**不要**对路径坐标做小数位截断。SVG 允许 `1.004.995` 这种
    省略分隔符的写法，截断后两个数字会粘成一个（`1.995`），图形直接毁掉。
    这点字节不值得冒风险。
    """
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    text = re.sub(r">\s+<", "><", text)
    return text.strip()


def encode_bitmap(path: Path) -> str:
    """位图 → base64，过程中做调色板压缩。

    校徽、App 图标这类图基本是 2~6 色的平涂，48 色足够还原；
    压完单张从 20~40KB 掉到 3~8KB，内联缓存因此能小一半以上。
    平滑渐变多的图（如天猫红底）会自动回退到 128 色再比一次大小。
    """
    raw = path.read_bytes()
    best = raw
    try:
        from io import BytesIO

        from PIL import Image

        im = Image.open(BytesIO(raw))
        im.load()
        rgba = im.convert("RGBA")
        for colors in (48, 128):
            buf = BytesIO()
            rgba.quantize(colors=colors, method=Image.FASTOCTREE).save(buf, format="PNG", optimize=True)
            data = buf.getvalue()
            if len(data) < len(best):
                best = data
            if len(data) < len(raw) * 0.5:
                break
    except Exception:
        best = raw
    suffix = path.suffix.lower().lstrip(".")
    mime = "image/jpeg" if suffix in {"jpg", "jpeg"} else f"image/{suffix}"
    return f"data:{mime};base64,{base64.b64encode(best).decode('ascii')}"


def build_cache() -> str:
    entries: dict[str, str] = {}
    for path in sorted(LOGO_DIR.iterdir()):
        if not path.is_file():
            continue
        suffix = path.suffix.lower()
        key = f"/logos/{path.name}"
        if suffix == ".svg":
            text = path.read_text(encoding="utf-8-sig").strip()
            # 去掉 XML 声明 / DOCTYPE：内联进 DOM 时它们是非法标记，
            # 也会让「以 <svg 开头」的判断失效，从而被误当成图片 URL。
            text = re.sub(r"^<\?xml[^>]*\?>\s*", "", text)
            text = re.sub(r"^<!DOCTYPE[^>]*>\s*", "", text, flags=re.IGNORECASE)
            entries[key] = compact_svg(text)
        elif suffix in {".png", ".jpg", ".jpeg", ".webp"}:
            entries[key] = encode_bitmap(path)
    body = json.dumps(entries, ensure_ascii=False, indent=2)
    return f"{CACHE_HEADER}window.OFFICIAL_LOCAL_LOGO_CACHE = {body};\n"


ICONS_FILE = ROOT / "resources" / "icons.js"


def brand_source_map() -> dict[str, str]:
    """从 icons.js 派生「文件名 → 机构名 · 来源档位」。

    描述必须如实反映 source 字段（官网矢量 / 百科校徽图 / 本地校徽…），
    不能在清单里统一写成「官方」——那是骗人的。
    """
    if not ICONS_FILE.exists():
        return {}
    mapping: dict[str, str] = {}
    for line in ICONS_FILE.read_text(encoding="utf-8").splitlines():
        url = re.search(r"logo_url:\s*'/logos/([^']+)'", line)
        name = re.search(r"name:\s*'([^']+)'", line)
        src = re.search(r"source:\s*'([^']*)'", line)
        if url and name:
            label = name.group(1)
            if src and src.group(1):
                label = f"{label} · {src.group(1)}"
            mapping[url.group(1)] = label
    return mapping


def build_manifest() -> str:
    derived = brand_source_map()
    items = []
    for path in sorted(LOGO_DIR.iterdir()):
        if not path.is_file():
            continue
        suffix = path.suffix.lower().lstrip(".")
        items.append(
            {
                "name": path.name,
                "desc": derived.get(path.name)
                or DESCRIPTIONS.get(path.name)
                or ("本地矢量资产" if suffix == "svg" else "本地位图资产"),
                "size": human_size(path.stat().st_size),
                "type": suffix,
            }
        )
    body = json.dumps(items, ensure_ascii=False, indent=2)
    return f"{MANIFEST_HEADER}window.LOCAL_FILES_MANIFEST = {body};\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="重建本地微标内联缓存与清单")
    parser.add_argument("--check", action="store_true", help="只校验产物是否与磁盘一致")
    args = parser.parse_args()

    if not LOGO_DIR.is_dir():
        print(f"[ERROR] 找不到微标目录：{LOGO_DIR}", file=sys.stderr)
        return 2

    targets = [(CACHE_FILE, build_cache()), (MANIFEST_FILE, build_manifest())]

    if args.check:
        stale = [path.name for path, content in targets if not path.exists() or path.read_text(encoding="utf-8") != content]
        if stale:
            print("[STALE] 以下产物需要重新生成： " + ", ".join(stale), file=sys.stderr)
            print("        运行 python scripts/build_logo_cache.py", file=sys.stderr)
            return 1
        print("[OK] 微标缓存与磁盘资产一致")
        return 0

    for path, content in targets:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        print(f"[WRITE] {path.relative_to(ROOT)}  ({human_size(len(content.encode('utf-8')))})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())