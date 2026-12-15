"""
AI 时代现代化程序员简历 — 全路径高覆盖率零 Mock 测试套件
Path-Coverage Test Suite (90%+ Code Paths Tested with Real Node.js Executions & Python Standard Lib)
"""
import hashlib
import http.client
import http.server
import json
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))
from scripts import bridge


def run_node_json(js_expr: str):
    """通过 Node.js 执行真实 JS 表达式并解析 JSON 输出，零 Mock 保证运行环境与浏览器纯函数同构"""
    if not shutil.which("node"):
        raise unittest.SkipTest("Node.js 未安装，跳过真实 JS 模块测试")
    proc = subprocess.run(
        ["node", "-e", js_expr],
        cwd=str(BASE_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout.strip())


# ══════════════════════════════════════════════════════════════════════
# 1. 设计系统与色彩几何引擎测试 (Design Tokens & Color Engine)
# ══════════════════════════════════════════════════════════════════════
class TestTokensAndColorEngine(unittest.TestCase):
    def test_geometry_tokens_and_proportions(self):
        res = run_node_json(
            "const t = require('./resources/js/tokens.js');"
            "console.log(JSON.stringify({"
            "  w: t.geometry.a4BaseWidthPx,"
            "  h: t.geometry.a4BaseHeightPx,"
            "  ratio: (t.geometry.a4BaseHeightPx / t.geometry.a4BaseWidthPx).toFixed(4)"
            "}));"
        )
        self.assertEqual(res["w"], 794)
        self.assertEqual(res["h"], 1123)
        self.assertEqual(res["ratio"], "1.4144")

    def test_derive_color_tokens_hex_and_light_tints(self):
        res = run_node_json(
            "const t = require('./resources/js/tokens.js');"
            "console.log(JSON.stringify({"
            "  c1: t.deriveColorTokens('#1e40af'),"
            "  c2: t.deriveColorTokens('#0d9488'),"
            "  c_fallback: t.deriveColorTokens('invalid-color')"
            "}));"
        )
        c1 = res["c1"]
        self.assertEqual(c1["brandHex"], "#1e40af")
        self.assertIn("rgba(30, 64, 175", c1["brandLight"])
        self.assertEqual(c1["brandHover"], "rgba(30, 64, 175, 0.92)")

        c2 = res["c2"]
        self.assertEqual(c2["brandHex"], "#0d9488")
        self.assertIn("rgba(13, 148, 136", c2["brandLight"])

        # 异常输入优雅回退至官方默认经典蓝
        self.assertEqual(res["c_fallback"]["brandHex"], "#1e40af")


# ══════════════════════════════════════════════════════════════════════
# 2. 空间检测雷达与自适应单页引擎测试 (Layout Solver & OnePage)
# ══════════════════════════════════════════════════════════════════════
class TestLayoutSolverAndOnePage(unittest.TestCase):
    def test_calculate_fill_radar_all_status_boundaries(self):
        res = run_node_json(
            "const s = require('./resources/js/core/layout-solver.js');"
            "console.log(JSON.stringify({"
            "  empty: s.calculateFillRadar(0, 1123),"
            "  sparse: s.calculateFillRadar(600, 1123),"
            "  optimal_low: s.calculateFillRadar(990, 1123),"
            "  optimal_high: s.calculateFillRadar(1123, 1123),"
            "  overflow: s.calculateFillRadar(1200, 1123)"
            "}));"
        )
        self.assertEqual(res["empty"]["status"], "loose")
        self.assertEqual(res["empty"]["percentage"], 0)

        self.assertEqual(res["sparse"]["status"], "loose")
        self.assertLess(res["sparse"]["percentage"], 88)

        self.assertEqual(res["optimal_low"]["status"], "optimal")
        self.assertEqual(res["optimal_high"]["status"], "optimal")
        self.assertEqual(res["optimal_high"]["percentage"], 100)
        self.assertEqual(res["optimal_high"]["overflowPx"], 0)

        self.assertEqual(res["overflow"]["status"], "overflow")
        self.assertEqual(res["overflow"]["overflowPx"], 77)

    def test_evaluate_layout_convergence_progression(self):
        res = run_node_json(
            "const s = require('./resources/js/core/layout-solver.js');"
            "const t = require('./resources/js/tokens.js');"
            "console.log(JSON.stringify({"
            "  no_overflow: s.evaluateLayoutConvergence(1050, 1123, t.autoOnePageSteps),"
            "  slight_overflow: s.evaluateLayoutConvergence(1150, 1123, t.autoOnePageSteps),"
            "  severe_overflow: s.evaluateLayoutConvergence(1380, 1123, t.autoOnePageSteps)"
            "}));"
        )
        self.assertFalse(res["no_overflow"]["isOverflow"])
        self.assertEqual(res["no_overflow"]["recommendedStepIndex"], 0)

        self.assertTrue(res["slight_overflow"]["isOverflow"])
        self.assertGreaterEqual(res["slight_overflow"]["recommendedStepIndex"], 1)

        self.assertTrue(res["severe_overflow"]["isOverflow"])
        self.assertGreaterEqual(res["severe_overflow"]["recommendedStepIndex"], 2)


# ══════════════════════════════════════════════════════════════════════
# 3. 智能排版规范与专有名词纠错引擎测试 (Typography Linter)
# ══════════════════════════════════════════════════════════════════════
class TestTypographyLinter(unittest.TestCase):
    def test_tech_terms_and_cjk_pangu_spacing(self):
        res = run_node_json(
            "const l = require('./resources/js/core/typography-linter.js');"
            "const src = '深入理解golang的channel与goroutine，使用springboot和mysql处理高并发，基于vue3与k8s进行容器化部署';"
            "console.log(JSON.stringify(l.lintTypography(src)));"
        )
        formatted = res["formatted"]
        self.assertIn("Go", formatted)
        self.assertIn("Spring Boot", formatted)
        self.assertIn("MySQL", formatted)
        self.assertIn("Vue 3", formatted)
        self.assertIn("K8s", formatted)
        # 盘古空格：中英文与数字之间必须有且仅有 1 个半角空格
        self.assertIn("理解 Go 的", formatted)
        self.assertIn("基于 Vue 3 与", formatted)

    def test_code_blocks_and_links_protection(self):
        res = run_node_json(
            "const l = require('./resources/js/core/typography-linter.js');"
            "const src = '调用 `redis.get(key)` 接口，项目开源于 https://github.com/my-org/api.git，联系邮箱 test@domain.com';"
            "console.log(JSON.stringify(l.lintTypography(src)));"
        )
        formatted = res["formatted"]
        self.assertIn("`redis.get(key)`", formatted, "行内代码块内部严禁被插入空格或篡改")
        self.assertIn("https://github.com/my-org/api.git", formatted, "URL 链接严禁被断开或插入空格")
        self.assertIn("test@domain.com", formatted, "电子邮箱地址严禁被破坏")

    def test_strict_idempotence(self):
        res = run_node_json(
            "const l = require('./resources/js/core/typography-linter.js');"
            "const src = '使用 redis 5.0，qps 达到 5000+，通过 kafka 削峰';"
            "const r1 = l.lintTypography(src).formatted;"
            "const r2 = l.lintTypography(r1).formatted;"
            "const r3 = l.lintTypography(r2).formatted;"
            "console.log(JSON.stringify({r1, r2, r3, eq: r1 === r2 && r2 === r3}));"
        )
        self.assertTrue(res["eq"], "TypographyLinter 多次运行必须满足数学级幂等性")


# ══════════════════════════════════════════════════════════════════════
# 4. 照片上传、格式过滤与防 XSS 注入安全引擎测试 (Avatar & Image Engine)
# ══════════════════════════════════════════════════════════════════════
class TestAvatarAndImageEngine(unittest.TestCase):
    def test_sanitize_url_allowlist_coverage(self):
        res = run_node_json(
            "const m = require('./resources/js/modals.js');"
            "console.log(JSON.stringify({"
            "  http: m.sanitizeUrl('http://127.0.0.1:3456/photo.png'),"
            "  https: m.sanitizeUrl('https://example.com/avatar.jpg'),"
            "  data_jpeg: m.sanitizeUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='),"
            "  data_svg: m.sanitizeUrl('data:image/svg+xml;utf8,<svg></svg>'),"
            "  rel_simple: m.sanitizeUrl('photo.png'),"
            "  rel_dir: m.sanitizeUrl('assets/photo.jpeg'),"
            "  rel_cn_dir: m.sanitizeUrl('找工简历/assets/photo.jpeg'),"
            "  rel_win_slash: m.sanitizeUrl('找工简历\\\\assets\\\\photo.jpeg'),"
            "  dot_slash: m.sanitizeUrl('./assets/photo.jpg'),"
            "  root_slash: m.sanitizeUrl('/logos/tencent.png')"
            "}));"
        )
        self.assertEqual(res["http"], "http://127.0.0.1:3456/photo.png")
        self.assertEqual(res["https"], "https://example.com/avatar.jpg")
        self.assertTrue(res["data_jpeg"].startswith("data:image/jpeg;base64,"))
        self.assertTrue(res["data_svg"].startswith("data:image/svg+xml;"))
        self.assertEqual(res["rel_simple"], "photo.png")
        self.assertEqual(res["rel_dir"], "assets/photo.jpeg")
        self.assertEqual(res["rel_cn_dir"], "找工简历/assets/photo.jpeg")
        self.assertEqual(res["rel_win_slash"], "找工简历\\assets\\photo.jpeg")
        self.assertEqual(res["dot_slash"], "./assets/photo.jpg")
        self.assertEqual(res["root_slash"], "/logos/tencent.png")

    def test_sanitize_url_xss_denylist(self):
        res = run_node_json(
            "const m = require('./resources/js/modals.js');"
            "console.log(JSON.stringify({"
            "  js_alert: m.sanitizeUrl('javascript:alert(1)'),"
            "  js_spaces: m.sanitizeUrl('   javascript:alert(1)'),"
            "  vbscript: m.sanitizeUrl('vbscript:msgbox(1)'),"
            "  data_html: m.sanitizeUrl('data:text/html;<script>alert(1)</script>'),"
            "  exe_file: m.sanitizeUrl('malicious.exe'),"
            "  empty: m.sanitizeUrl(''),"
            "  null_val: m.sanitizeUrl(null)"
            "}));"
        )
        self.assertEqual(res["js_alert"], "")
        self.assertEqual(res["js_spaces"], "")
        self.assertEqual(res["vbscript"], "")
        self.assertEqual(res["data_html"], "")
        self.assertEqual(res["exe_file"], "")
        self.assertEqual(res["empty"], "")
        self.assertEqual(res["null_val"], "")

    def test_sanitize_svg_script_stripping(self):
        res = run_node_json(
            "const m = require('./resources/js/modals.js');"
            "const dirty = '<svg viewBox=\"0 0 24 24\" onload=\"alert(1)\"><script>evil()</script><path d=\"M1 1\"/><a href=\"javascript:evil()\">link</a></svg>';"
            "console.log(JSON.stringify({clean: m.sanitizeSvg(dirty)}));"
        )
        clean = res["clean"]
        self.assertNotIn("<script>", clean)
        self.assertNotIn("onload", clean)
        self.assertNotIn("javascript:", clean)
        self.assertIn('<path d="M1 1"/>', clean)

    def test_render_avatar_html_ui_and_size_states(self):
        res = run_node_json(
            "const c = require('./resources/js/canvas.js');"
            "const b_hidden = { show_avatar: false, avatar: 'assets/photo.jpeg' };"
            "const b_photo_1inch = { show_avatar: true, avatar: 'assets/photo.jpeg', avatar_size: '1inch', avatar_position: 'right' };"
            "const b_photo_2inch = { show_avatar: true, avatar: 'assets/photo.jpeg', avatar_size: '2inch', avatar_position: 'left' };"
            "const b_placeholder = { show_avatar: true, avatar: '', avatar_size: 'small-1inch', avatar_position: 'right' };"
            "console.log(JSON.stringify({"
            "  hidden: c.renderAvatarHtml(b_hidden),"
            "  photo_1inch: c.renderAvatarHtml(b_photo_1inch),"
            "  photo_2inch: c.renderAvatarHtml(b_photo_2inch, 'left'),"
            "  placeholder: c.renderAvatarHtml(b_placeholder)"
            "}));"
        )
        # 1. 隐藏状态返回空字符串
        self.assertEqual(res["hidden"], "")

        # 2. 正常照片渲染
        self.assertIn("has-photo", res["photo_1inch"])
        self.assertIn("size-1inch", res["photo_1inch"])
        self.assertIn("r-avatar-right", res["photo_1inch"])
        self.assertIn('src="assets/photo.jpeg"', res["photo_1inch"])

        # 3. 2寸照与左对齐渲染
        self.assertIn("has-photo", res["photo_2inch"])
        self.assertIn("size-2inch", res["photo_2inch"])
        self.assertIn("r-avatar-left", res["photo_2inch"])

        # 4. 占位符渲染 (包含尺寸说明与寸照规格)
        self.assertIn("r-avatar-placeholder", res["placeholder"])
        self.assertIn("size-small-1inch", res["placeholder"])
        self.assertIn("小1寸", res["placeholder"])
        self.assertIn("22×32mm", res["placeholder"])

    def test_avatar_upload_trigger_contract_and_clean_architecture(self):
        """核心验证：彻底杜绝隐藏 label 包裹 input 导致的点击无响应，必须使用显式 onclick=triggerAvatarUpload()"""
        with open(BASE_DIR / "resources/workbench.html", "r", encoding="utf-8") as f:
            workbench_html = f.read()
        with open(BASE_DIR / "resources/js/editor.js", "r", encoding="utf-8") as f:
            editor_js = f.read()
        with open(BASE_DIR / "resources/js/canvas.js", "r", encoding="utf-8") as f:
            canvas_js = f.read()
        with open(BASE_DIR / "resources/css/canvas.css", "r", encoding="utf-8") as f:
            canvas_css = f.read()
        with open(BASE_DIR / "resources/css/editor.css", "r", encoding="utf-8") as f:
            editor_css = f.read()

        # 1. 验证 workbench.html 中全局独立上传通道就绪
        self.assertIn('id="globalAvatarInput"', workbench_html)
        self.assertIn('onchange="handleDirectAvatarUpload(this)"', workbench_html)

        # 2. 验证 editor.js 中按钮与预览框均直接绑定 triggerAvatarUpload()，且无内部隐藏 input 污染
        self.assertIn('id="btnTriggerAvatarUpload"', editor_js)
        self.assertIn('onclick="triggerAvatarUpload()"', editor_js)
        self.assertIn('id="avatarPreviewBox"', editor_js)
        self.assertNotIn('<label class="avatar-preview-box"', editor_js)
        self.assertNotIn('<label class="btn btn-sm btn-primary"', editor_js)

        # 3. 验证 canvas.js 中头像容器为 div 且绑定 triggerAvatarUpload()
        self.assertIn('<div class="r-avatar-box', canvas_js)
        self.assertNotIn('<label class="r-avatar-box', canvas_js)

        # 4. 验证 canvas.css 中 hover tip 拥有 pointer-events: none，防止截断点击
        self.assertIn('.r-avatar-hover-tip', canvas_css)
        self.assertIn('pointer-events: none;', canvas_css)

        # 5. 验证 editor.css 中 sub-sec-title 对齐方式为 flex-start，防止图标与文字被极端两端推开
        self.assertIn('.sub-sec-title', editor_css)
        self.assertIn('justify-content: flex-start;', editor_css)

    def test_in_page_avatar_and_confirm_modals_clean_architecture(self):
        """核心验证：免系统原生文件选择器与原生丑陋 confirm 弹窗，支持拖拽、剪贴板粘贴与精致内建确认弹窗"""
        with open(BASE_DIR / "resources/workbench.html", "r", encoding="utf-8") as f:
            workbench_html = f.read()
        with open(BASE_DIR / "resources/css/modals.css", "r", encoding="utf-8") as f:
            modals_css = f.read()
        with open(BASE_DIR / "resources/js/modals.js", "r", encoding="utf-8") as f:
            modals_js = f.read()

        # 1. 验证 workbench.html 中存在内建弹窗 #avatarUploadModal 与各真实输入区域 (零编造图片、零 Mock)
        self.assertIn('id="avatarUploadModal"', workbench_html)
        self.assertIn('id="modalAvatarDropZone"', workbench_html)
        self.assertIn('id="modalAvatarUrlInput"', workbench_html)
        self.assertIn('id="modalAvatarPreviewContainer"', workbench_html)
        self.assertIn('onclick="confirmAndApplyAvatarModal()"', workbench_html)

        # 2. 验证彻底告别原生 confirm / prompt，存在内建精致确认对话框 #customConfirmModal 与 #customPromptModal
        self.assertIn('id="customConfirmModal"', workbench_html)
        self.assertIn('id="customPromptModal"', workbench_html)
        self.assertIn('id="confirmModalOkBtn"', workbench_html)
        self.assertIn('id="confirmModalCancelBtn"', workbench_html)

        # 3. 验证 modals.css 中包含 avatar-dropzone 样式
        self.assertIn('.avatar-dropzone', modals_css)

        # 4. 验证 modals.js 中导出了 showConfirmModal 与 showPromptModal，且杜绝任何 Emoji 字符
        res = run_node_json(
            "const m = require('./resources/js/modals.js');"
            "console.log(JSON.stringify({"
            "  hasConfirmModal: typeof m.showConfirmModal === 'function',"
            "  hasPromptModal: typeof m.showPromptModal === 'function',"
            "  hasOpenAvatarModal: typeof m.openAvatarUploadModal === 'function'"
            "}));"
        )
        self.assertTrue(res["hasConfirmModal"])
        self.assertTrue(res["hasPromptModal"])
        self.assertTrue(res["hasOpenAvatarModal"])


# ══════════════════════════════════════════════════════════════════════
# 5. 图标库、实体系统与权威腾讯 QQ 企鹅矢量测试 (Icons & Entities)
# ══════════════════════════════════════════════════════════════════════
class TestIconsAndBrandEngine(unittest.TestCase):
    def test_icon_entities_integrity(self):
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "console.log(JSON.stringify({"
            "  total: l.ICON_ENTITIES.length,"
            "  categories: [...new Set(l.ICON_ENTITIES.map(e => e.cat))],"
            "  keys: l.ICON_ENTITIES.map(e => e.key)"
            "}));"
        )
        self.assertGreaterEqual(res["total"], 25)
        self.assertIn("contact", res["categories"])
        self.assertIn("china", res["categories"])
        self.assertIn("tech", res["categories"])
        self.assertIn("phone", res["keys"])
        self.assertIn("mail", res["keys"])
        self.assertIn("github", res["keys"])
        self.assertIn("wechat", res["keys"])
        self.assertIn("qq", res["keys"])
        self.assertIn("zhihu", res["keys"])

    def test_entity_lookup_functions(self):
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "console.log(JSON.stringify({"
            "  ent_phone: l.findEntityByKey('phone')?.name,"
            "  ent_qq: l.findEntityByKey('qq')?.name,"
            "  ent_by_var_qq_line: l.findEntityByIconId('qq_line')?.key,"
            "  ent_by_var_wechat_fill: l.findEntityByIconId('wechat_fill')?.key,"
            "  ent_invalid: l.findEntityByKey('non_existent')"
            "}));"
        )
        self.assertEqual(res["ent_phone"], "电话 / 手机")
        self.assertIn("QQ", res["ent_qq"])
        self.assertEqual(res["ent_by_var_qq_line"], "qq")
        self.assertEqual(res["ent_by_var_wechat_fill"], "wechat")
        self.assertIsNone(res["ent_invalid"])

    def test_authentic_qq_penguin_svg_vector(self):
        """核心验证：QQ 图标必须是腾讯官方权威企鹅矢量路径（统一 24x24，五官围巾肚皮完整，彻底杜绝无五官肉块与蓝色幽灵）"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "console.log(JSON.stringify({"
            "  qq_svg: l.getContactIconSvg('qq'),"
            "  qq_line: l.OFFICIAL_SVGS.qq_line,"
            "  qq_fill: l.OFFICIAL_SVGS.qq_fill,"
            "  qq_color: l.OFFICIAL_SVGS.qq_color"
            "}));"
        )
        qq_svg = res["qq_svg"]
        qq_fill = res["qq_fill"]
        qq_color = res["qq_color"]
        # 腾讯 ISUX 官方正版经典企鹅矢量：统一 24x24 标准视口，五官肚皮红围巾黄嘴黄足齐全
        self.assertIn('viewBox="0 0 24 24"', qq_svg, "QQ 线性图标 viewBox 必须统一为标准 0 0 24 24")
        self.assertIn('viewBox="0 0 24 24"', qq_color, "QQ 原色图标 viewBox 必须统一为标准 0 0 24 24")
        self.assertIn('viewBox="0 0 24 24"', qq_fill, "QQ 填色图标 viewBox 必须统一为标准 0 0 24 24")
        # 验证原色色彩完整性：黑背(#18191a)、白肚皮/眼白(#ffffff)、红围巾(#eb1923)、黄嘴/黄足(#faab07)
        self.assertIn("#eb1923", qq_color, "QQ 原色图标必须包含经典红围巾 #eb1923")
        self.assertIn("#faab07", qq_color, "QQ 原色图标必须包含黄嘴黄足 #faab07")
        self.assertIn("#ffffff", qq_color, "QQ 原色图标必须包含白肚皮与眼球 #ffffff")
        self.assertIn("#18191a", qq_color, "QQ 原色图标必须包含经典黑色背部 #18191a")
        self.assertNotIn("#1EBAFC", qq_color, "彻底根除旧版蓝色单色肉块 #1EBAFC")
        # 验证五官与非实心肉块：包含双眼与反相肚皮镂空
        self.assertIn("ellipse cx=", qq_color, "QQ 原色图标必须具备完整眼睛")
        self.assertIn("fill-rule=\"evenodd\"", qq_fill, "QQ 填色单色图标必须使用反相镂空保持肚皮与五官清晰可见")
        self.assertNotIn("-18.15", qq_color, "严禁残留历史非标负坐标 viewBox")
        self.assertIn("r-svg", qq_svg)

    def test_authentic_zhihu_and_wechat_svg_vectors(self):
        """核心验证：知乎与微信必须采用官方权威 24x24 正版矢量（知乎双形态分立、微信眼睛完整、官方品牌色）"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "const zhihuEnt = l.findEntityByKey('zhihu');"
            "console.log(JSON.stringify({"
            "  zhihu: l.getContactIconSvg('zhihu'),"
            "  zhihu_line: zhihuEnt.variants.find(v => v.variant === 'line')?.svg,"
            "  zhihu_fill: zhihuEnt.variants.find(v => v.variant === 'fill')?.svg,"
            "  zhihu_color: l.OFFICIAL_SVGS.zhihu_color,"
            "  wechat: l.getContactIconSvg('wechat'),"
            "  wechat_fill: l.OFFICIAL_SVGS.wechat_fill,"
            "  wechat_color: l.OFFICIAL_SVGS.wechat_color"
            "}));"
        )
        # 知乎统一 24x24，线性为单字“知”，填色为方块徽章“知”，两形态分立绝不复制
        self.assertIn('viewBox="0 0 24 24"', res["zhihu"])
        self.assertIn("M10.289", res["zhihu_line"], "知乎线性变体必须为独立单字“知”字矢量")
        self.assertIn("M5.721", res["zhihu_fill"], "知乎填色变体必须为官方徽章反白“知”字矢量")
        self.assertIn("#0084FF", res["zhihu_color"], "知乎原色必须采用官方知乎蓝 #0084FF")
        self.assertNotEqual(res["zhihu_line"], res["zhihu_fill"], "知乎线性和填色必须各具形态，严禁完全复制代码")
        # 微信统一 24x24，填色状态必须保留眼点镂空（大气泡 1.18 / 小气泡 0.885 复合圆路径）
        self.assertIn('viewBox="0 0 24 24"', res["wechat"])
        self.assertIn("1.18", res["wechat_fill"], "微信填色变体必须包含大气泡眼睛镂空，严禁黑脸无眼盲球")
        self.assertIn(".885", res["wechat_fill"], "微信填色变体必须包含小气泡眼睛镂空，严禁黑脸无眼盲球")
        self.assertIn("#07C160", res["wechat_color"], "微信原色必须采用官方品牌绿 #07C160")

    def test_quality_gate_eradicate_mock_and_fake_paths(self):
        """质量门禁验证：彻底根除伪造 Gitee、假 LeetCode 尖括号及填充缺失缺陷"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "console.log(JSON.stringify({"
            "  gitee: l.OFFICIAL_SVGS.gitee_line,"
            "  leetcode: l.OFFICIAL_SVGS.leetcode_line,"
            "  gradCap_fill: l.OFFICIAL_SVGS.gradCap_fill,"
            "  briefcase_fill: l.OFFICIAL_SVGS.briefcase_fill"
            "}));"
        )
        # Gitee 严禁使用 Google G 伪造 (M12 2C6.48 2 2...)
        self.assertNotIn("M12 2C6.48", res["gitee"], "Gitee 严禁使用 Google G 伪造路径")
        self.assertIn("M11.984", res["gitee"], "Gitee 必须为官方正版方块 G 路径")
        # LeetCode 严禁手画尖括号 (M16 8l-6 5 6 5)
        self.assertNotIn("M16 8l-6 5 6 5", res["leetcode"], "LeetCode 严禁手画假尖括号")
        self.assertIn("M13.483", res["leetcode"], "LeetCode 必须为官方正版斜括号路径")
        # 学位帽 fill 必须包含流苏描边
        self.assertIn('stroke="currentColor"', res["gradCap_fill"], "学位帽填色形态必须显式保留流苏 stroke 描边")
        # 公文包 fill 把手严禁硬编码纯白，在浅色底上必须清晰可见
        self.assertNotIn('#ffffff', res["briefcase_fill"], "公文包填色把手严禁硬编码 #ffffff 导致白底隐形")

    def test_quality_gate_100_percent_unified_24x24_viewbox(self):
        """质量门禁验证：所有通用图标（Lucide）与品牌图标（官方正版）100% 统一为 24x24 视口"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "const non24 = [];"
            "for (const [k, svg] of Object.entries(l.OFFICIAL_SVGS)) {"
            "  if (typeof svg !== 'string') continue;"
            "  const m = svg.match(/viewBox=\"([^\"]+)\"/);"
            "  if (!m || m[1] !== '0 0 24 24') {"
            "    non24.push({ key: k, viewBox: m ? m[1] : 'none' });"
            "  }"
            "}"
            "console.log(JSON.stringify(non24));"
        )
        self.assertEqual(len(res), 0, f"发现非 24x24 视口的异常图标: {res}")

    def test_contact_icon_fallback_and_passthrough(self):
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "console.log(JSON.stringify({"
            "  fallback: l.getContactIconSvg('unknown_random_string'),"
            "  raw_svg: l.getContactIconSvg('<svg id=\"custom\"><circle cx=\"5\" cy=\"5\" r=\"5\"/></svg>')"
            "}));"
        )
        # 未知图标优雅回退至 Lucide 全球地球线框
        self.assertIn("<svg", res["fallback"])
        # 原生 SVG 源码直通放行
        self.assertIn('id="custom"', res["raw_svg"])

    def test_identical_geometry_line_fill_consistency(self):
        """核心验证：同源同形几何一致性（杜绝线性与填充变形/变物/跨库错乱）"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "const out = [];"
            "for (const ent of l.ICON_ENTITIES) {"
            "  const vbs = ent.variants.filter(v => ['line', 'fill'].includes(v.variant)).map(v => {"
            "    const m = v.svg.match(/viewBox=\"([^\"]+)\"/);"
            "    return m ? m[1] : null;"
            "  });"
            "  out.push({ key: ent.key, vbs: [...new Set(vbs)] });"
            "}"
            "console.log(JSON.stringify(out));"
        )
        for item in res:
            # 每个实体内部的线性与填充变体必须 100% 共享相同 viewBox 几何规范
            self.assertLessEqual(len(item["vbs"]), 1, f"实体 {item['key']} 的线性和填充形态 viewBox 不一致: {item['vbs']}")

    def test_single_entity_per_semantic_concept(self):
        """用户核心指令测试：一个语词只对应一种图标（严禁电话拆分为两个、严禁拆分奖杯与奖章）"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "console.log(JSON.stringify({"
            "  keys: l.ICON_ENTITIES.map(e => e.key),"
            "  names: l.ICON_ENTITIES.map(e => e.name),"
            "  has_phone: l.ICON_ENTITIES.some(e => e.key === 'phone'),"
            "  has_phone_handset: l.ICON_ENTITIES.some(e => e.key === 'phone_handset'),"
            "  has_award: l.ICON_ENTITIES.some(e => e.key === 'award'),"
            "  has_medal: l.ICON_ENTITIES.some(e => e.key === 'medal'),"
            "  has_remix: l.ICON_ENTITIES.some(e => ['docker', 'golang', 'python'].includes(e.key))"
            "}));"
        )
        self.assertTrue(res["has_phone"], "必须包含唯一的标准电话/手机实体")
        self.assertFalse(res["has_phone_handset"], "严禁冗余拆分出座机/听筒实体")
        self.assertTrue(res["has_award"], "必须包含唯一的荣誉奖项实体")
        self.assertFalse(res["has_medal"], "严禁冗余拆分出独立奖章实体")
        self.assertFalse(res["has_remix"], "严禁混入不必要的 Devicon 外部库")
        self.assertEqual(len(res["keys"]), len(set(res["keys"])), "实体键名必须唯一")
        self.assertEqual(len(res["keys"]), 26, "精简优化后标准实体总数必须为精确的 26 个")

    def test_universal_icons_strictly_lucide(self):
        """用户核心指令测试：通用的图标优先且统一使用国际标准 Lucide 线性矢量"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "const universalKeys = ['phone', 'mail', 'github', 'globe', 'mapPin', 'link', 'award', 'gradCap', 'briefcase', 'sparkles', 'shield', 'zap', 'tag', 'code', 'terminal', 'folder', 'cpu'];"
            "const out = [];"
            "for (const k of universalKeys) {"
            "  const ent = l.findEntityByKey(k);"
            "  const v = ent ? ent.variants[0] : null;"
            "  out.push({"
            "    key: k,"
            "    exists: !!ent,"
            "    viewBox: v ? (v.svg.match(/viewBox=\"([^\"]+)\"/)?.[1] || '') : '',"
            "    isLine: v ? v.variant === 'line' : false"
            "  });"
            "}"
            "console.log(JSON.stringify(out));"
        )
        for item in res:
            self.assertTrue(item["exists"], f"通用实体 {item['key']} 必须存在")
            self.assertEqual(item["viewBox"], "0 0 24 24", f"通用实体 {item['key']} 必须为 Lucide 标准 0 0 24 24 视口")
            self.assertTrue(item["isLine"], f"通用实体 {item['key']} 必须为纯净极简线性变体")

    def test_lucide_phone_and_entities_fill_variants(self):
        """用户核心指令测试：Lucide 电话图标支持同源同形实底填色 (Fill) 变体，几何轮廓 100% 一致"""
        res = run_node_json(
            "const l = require('./resources/js/lucide-icons.js');"
            "const phone = l.findEntityByKey('phone');"
            "console.log(JSON.stringify({"
            "  variants: phone.variants.map(v => ({ id: v.id, variant: v.variant, name: v.name })),"
            "  line_svg: phone.variants.find(v => v.variant === 'line')?.svg,"
            "  fill_svg: phone.variants.find(v => v.variant === 'fill')?.svg"
            "}));"
        )
        self.assertEqual(len(res["variants"]), 2)
        self.assertEqual(res["variants"][0]["variant"], "line")
        self.assertEqual(res["variants"][1]["variant"], "fill")
        self.assertIn('viewBox="0 0 24 24"', res["line_svg"])
        self.assertIn('viewBox="0 0 24 24"', res["fill_svg"])
        self.assertIn('r-svg-fill', res["fill_svg"])
        self.assertIn('fill="currentColor"', res["fill_svg"])
        # 两者必须共享完全相同的听筒几何路径
        self.assertIn('M22 16.92v3', res["line_svg"])
        self.assertIn('M22 16.92v3', res["fill_svg"])


# ══════════════════════════════════════════════════════════════════════
# 6. 官方微标生态与万能官网直连解析服务测试 (OfficialLogoService)
# ══════════════════════════════════════════════════════════════════════
class TestOfficialLogoService(unittest.TestCase):
    """精选微标库：只认白名单别名、零远程依赖、资产与缓存必须一致"""

    def test_brand_library_is_curated_not_bloated(self):
        res = run_node_json(
            "const i = require('./resources/icons.js');"
            "console.log(JSON.stringify({"
            "  cat_count: i.OfficialLogoService.CATEGORIES.length,"
            "  brand_count: i.OfficialLogoService.BRAND_MATRICES.length"
            "}));"
        )
        self.assertGreaterEqual(res["cat_count"], 4)
        # 库刻意保持精简：从 151 条收缩为常用机构，超过 80 条即视为又开始膨胀
        self.assertLessEqual(res["brand_count"], 80)
        self.assertGreaterEqual(res["brand_count"], 30)

    def test_zero_remote_dependency(self):
        """任何品牌都不得指向远程 favicon / CDN，否则断网与打印必然掉图"""
        res = run_node_json(
            "const i = require('./resources/icons.js');"
            "const remote = i.OfficialLogoService.BRAND_MATRICES"
            "  .filter(b => /^https?:/i.test(b.logo_url)).map(b => b.name);"
            "console.log(JSON.stringify({ remote }));"
        )
        self.assertEqual(res["remote"], [], f"存在远程依赖的品牌：{res['remote']}")

    def test_every_asset_resolves_and_cache_is_fresh(self):
        """资产存在 + 内联缓存与磁盘一致（防止手工漏更新 logos-cache.js）"""
        proc = subprocess.run(
            [sys.executable, str(BASE_DIR / "scripts" / "build_logo_cache.py"), "--check"],
            capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)

        res = run_node_json(
            "const fs = require('fs');"
            "const i = require('./resources/icons.js');"
            "const missing = i.OfficialLogoService.BRAND_MATRICES"
            "  .filter(b => b.logo_url.startsWith('/logos/'))"
            "  .filter(b => !fs.existsSync('./resources' + b.logo_url)).map(b => b.logo_url);"
            "console.log(JSON.stringify({ missing }));"
        )
        self.assertEqual(res["missing"], [], f"引用了不存在的资产：{res['missing']}")

    def test_detect_institution_match_new_universities(self):
        res = run_node_json(
            "const i = require('./resources/icons.js');"
            "console.log(JSON.stringify({"
            "  ustc: i.OfficialLogoService.detectInstitutionMatch('中国科学技术大学 计算机学院'),"
            "  ustc_alias: i.OfficialLogoService.detectInstitutionMatch('中科大 网络空间安全学院'),"
            "  bupt: i.OfficialLogoService.detectInstitutionMatch('北京邮电大学 网络技术研究院'),"
            "  bupt_alias: i.OfficialLogoService.detectInstitutionMatch('北邮 信息与通信工程学院'),"
            "  xmu: i.OfficialLogoService.detectInstitutionMatch('厦门大学 信息学院'),"
            "  xmu_alias: i.OfficialLogoService.detectInstitutionMatch('厦大 经济学院')"
            "}));"
        )
        self.assertIn("ustc", res["ustc"]["logo_url"].lower())
        self.assertIn("ustc", res["ustc_alias"]["logo_url"].lower())
        self.assertIn("bupt", res["bupt"]["logo_url"].lower())
        self.assertIn("bupt", res["bupt_alias"]["logo_url"].lower())
        self.assertIn("xmu", res["xmu"]["logo_url"].lower())
        self.assertIn("xmu", res["xmu_alias"]["logo_url"].lower())

    def test_detect_institution_match_tech_giants(self):
        res = run_node_json(
            "const i = require('./resources/icons.js');"
            "console.log(JSON.stringify({"
            "  bytedance: i.OfficialLogoService.detectInstitutionMatch('北京字节跳动科技有限公司 基础架构研发'),"
            "  tencent_cloud: i.OfficialLogoService.detectInstitutionMatch('腾讯云 基础架构与容器研发'),"
            "  tencent: i.OfficialLogoService.detectInstitutionMatch('腾讯互娱 IEG 后端研发'),"
            "  alibaba: i.OfficialLogoService.detectInstitutionMatch('阿里巴巴集团 核心架构研发'),"
            "  meituan: i.OfficialLogoService.detectInstitutionMatch('美团 核心本地商业平台'),"
            "  didi: i.OfficialLogoService.detectInstitutionMatch('北京滴滴出行网约车核心交易平台')"
            "}));"
        )
        self.assertIn("bytedance", res["bytedance"]["logo_url"].lower())
        # 最长命中优先：腾讯云必须拿到云品牌标，而不是集团标
        self.assertIn("tencentcloud", res["tencent_cloud"]["logo_url"].lower())
        self.assertEqual(res["tencent"]["logo_url"], "/logos/tencent.png")
        self.assertIn("alibaba", res["alibaba"]["logo_url"].lower())
        self.assertIn("meituan", res["meituan"]["logo_url"].lower())
        self.assertIn("didi", res["didi"]["logo_url"].lower())

    def test_detect_institution_match_universities(self):
        res = run_node_json(
            "const i = require('./resources/icons.js');"
            "console.log(JSON.stringify({"
            "  pku: i.OfficialLogoService.detectInstitutionMatch('北京大学 计算机软件'),"
            "  thu: i.OfficialLogoService.detectInstitutionMatch('清华大学 计算机系'),"
            "  fudan: i.OfficialLogoService.detectInstitutionMatch('复旦大学 软件工程'),"
            "  shtech: i.OfficialLogoService.detectInstitutionMatch('上海科技大学 信息科学')"
            "}));"
        )
        self.assertIn("pku", res["pku"]["logo_url"].lower())
        self.assertIn("thu", res["thu"]["logo_url"].lower())
        self.assertIn("fdu", res["fudan"]["logo_url"].lower())
        self.assertIn("shanghaitech", res["shtech"]["logo_url"].lower())

    def test_no_generic_keyword_hijacking(self):
        """泛化词回归：这些真实机构/项目名一个都不能被错配到别的品牌"""
        res = run_node_json(
            "const i = require('./resources/icons.js');"
            "const cases = ['华为云计算 容器研发','京东物流 供应链系统','叠纸游戏 服务端','智谱AI 推理平台',"
            "  '西交利物浦大学 计算机','蚂蚁集团 支付网络','基于SpringCloud的电商分布式微服务','高并发短视频Feed流系统开发'];"
            "console.log(JSON.stringify({"
            "  huawei: i.OfficialLogoService.detectInstitutionMatch(cases[0]),"
            "  jd: i.OfficialLogoService.detectInstitutionMatch(cases[1]),"
            "  lilith: i.OfficialLogoService.detectInstitutionMatch(cases[2]),"
            "  zhipu: i.OfficialLogoService.detectInstitutionMatch(cases[3]),"
            "  xjtlu: i.OfficialLogoService.detectInstitutionMatch(cases[4]),"
            "  ant: i.OfficialLogoService.detectInstitutionMatch(cases[5]),"
            "  generic1: i.OfficialLogoService.detectInstitutionMatch(cases[6]),"
            "  generic2: i.OfficialLogoService.detectInstitutionMatch(cases[7])"
            "}));"
        )
        self.assertIn("huawei", res["huawei"]["logo_url"].lower(), "华为云计算不能被「云计算」劫持到京东云")
        self.assertIn("jd", res["jd"]["logo_url"].lower(), "京东物流应命中京东，而不是菜鸟")
        self.assertIsNone(res["lilith"], "叠纸游戏不能因为「游戏」命中腾讯互娱")
        self.assertIsNone(res["zhipu"], "智谱AI 不能因为「ai」命中商汤")
        self.assertIsNone(res["xjtlu"], "西交利物浦大学不能因为「西交」命中西安交通大学")
        self.assertIsNone(res["ant"], "蚂蚁集团没有独立资产时宁可不出图标")
        self.assertIsNone(res["generic1"])
        self.assertIsNone(res["generic2"])

    def test_query_resolution_only_accepts_explicit_input(self):
        """只接受用户显式给出的图片地址/精选库名称；域名不再猜 favicon"""
        res = run_node_json(
            "const i = require('./resources/icons.js');"
            "console.log(JSON.stringify({"
            "  brand: i.OfficialLogoService.resolveQueryToOfficialUrl('字节跳动'),"
            "  domain: i.OfficialLogoService.resolveQueryToOfficialUrl('feishu.cn'),"
            "  image: i.OfficialLogoService.resolveQueryToOfficialUrl('https://example.com/logo.png'),"
            "  dataUrl: i.OfficialLogoService.resolveQueryToOfficialUrl('data:image/png;base64,AAAA')"
            "}));"
        )
        self.assertEqual(res["brand"], "/logos/bytedance.svg")
        self.assertIsNone(res["domain"], "域名不应再被猜成 gstatic favicon")
        self.assertEqual(res["image"], "https://example.com/logo.png")
        self.assertTrue(res["dataUrl"].startswith("data:image/png"))

    def test_entry_icon_priority_and_no_placeholder(self):
        """用户上传优先；未命中时不占位；项目/技能/荣誉绝不套机构标"""
        res = run_node_json(
            "global.window = {};"
            "require('./resources/js/logos-cache.js');"
            "const i = require('./resources/icons.js');"
            "const html = (e, t) => i.resolveOfficialEntryIcon(e, t);"
            "console.log(JSON.stringify({"
            "  upload: html({ logo_url: 'data:image/png;base64,AAAA' }, 'experience'),"
            "  none: html({ icon_id: 'none', logo_url: '/logos/bytedance.svg' }, 'experience'),"
            "  project: html({ title: '字节跳动电商中台' }, 'projects'),"
            "  unmatched: html({ company: '某某不知名小厂' }, 'experience'),"
            "  matched: html({ company: '字节跳动' }, 'experience')"
            "}));"
        )
        self.assertIn("data:image/png", res["upload"])
        self.assertEqual(res["none"], "")
        self.assertEqual(res["project"], "")
        self.assertEqual(res["unmatched"], "")
        self.assertTrue(res["matched"].lstrip().startswith("<svg"), "命中的本地矢量应直接内联为 SVG")


# ══════════════════════════════════════════════════════════════════════
# 7. 数据契约、SSOT 规范与模板注册表测试 (Resume Contract)
# ══════════════════════════════════════════════════════════════════════
class TestResumeDataContractAndSSOT(unittest.TestCase):
    def test_default_resume_json_contract(self):
        data = json.loads((BASE_DIR / "resources" / "resume.json").read_text(encoding="utf-8"))
        self.assertIn(data["meta"]["template"], {"flagship", "classic", "banner", "sidebar", "timeline", "elegant", "pill", "swiss"})
        self.assertTrue(bool(data["basics"].get("target_position")), "basics.target_position 必须存在且非空 (SSOT)")
        valid_variants = {"solid", "outline", "plain", "accent"}
        for tag in data["basics"].get("tags", []):
            if isinstance(tag, dict) and "variant" in tag:
                self.assertIn(tag["variant"], valid_variants)
        for sec in data.get("sections", []):
            for entry in sec.get("entries", []):
                self.assertNotIn("location", entry, "禁止使用已废弃的 entry.location，请使用 entry.city")

    def test_template_registry_coverage(self):
        res = run_node_json(
            "const c = require('./resources/js/canvas.js');"
            "console.log(JSON.stringify({"
            "  templates: Object.keys(c.TEMPLATE_REGISTRY)"
            "}));"
        )
        expected = {"flagship", "classic", "banner", "sidebar", "timeline", "elegant", "pill", "swiss"}
        self.assertTrue(expected.issubset(set(res["templates"])))


# ══════════════════════════════════════════════════════════════════════
# 8. Bridge 同步服务、原子落盘与网络安全测试 (Bridge Server & IO)
# ══════════════════════════════════════════════════════════════════════
class TestBridgeServerAndAtomicIO(unittest.TestCase):
    def test_bridge_security_cors_and_traversal(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            base_dir = Path(tmpdir)
            (base_dir / "resume.json").write_text('{"meta":{"template":"flagship"},"basics":{"name":"Init"},"sections":[]}', encoding="utf-8")

            server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), bridge.BridgeHandler)
            server.base_dir = base_dir
            port = server.server_address[1]
            t = threading.Thread(target=server.serve_forever, daemon=True)
            t.start()
            try:
                # 1. 非本地 Origin 必须返回 403
                conn = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
                conn.request("GET", "/resume.json", headers={"Origin": "https://evil.example.com"})
                self.assertEqual(conn.getresponse().status, 403)
                conn.close()

                # 2. 路径穿越必须返回 403
                conn = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
                conn.request("GET", "/../scripts/bridge.py")
                self.assertEqual(conn.getresponse().status, 403)
                conn.close()

                # 3. 超过 10MB 限制必须返回 400
                conn = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
                conn.request("POST", "/save", headers={"Origin": f"http://localhost:{port}", "Content-Length": str(12 * 1024 * 1024)})
                self.assertEqual(conn.getresponse().status, 400)
                conn.close()

                # 4. 非法 JSON 必须返回 400
                conn = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
                conn.request("POST", "/save", body=b"INVALID_NOT_JSON", headers={"Origin": f"http://localhost:{port}", "Content-Type": "application/json"})
                self.assertEqual(conn.getresponse().status, 400)
                conn.close()

                # 5. 本地同源 POST /save 原子写盘并更新内容哈希
                payload = json.dumps({"meta": {"template": "flagship"}, "basics": {"name": "Updated"}, "sections": []}).encode("utf-8")
                conn = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
                conn.request("POST", "/save", body=payload, headers={"Origin": f"http://localhost:{port}", "Content-Type": "application/json"})
                resp = conn.getresponse()
                self.assertEqual(resp.status, 200)
                conn.close()

                saved = json.loads((base_dir / "resume.json").read_text(encoding="utf-8"))
                self.assertEqual(saved["basics"]["name"], "Updated")
                self.assertEqual(bridge.last_content_hash, bridge.compute_bytes_hash((base_dir / "resume.json").read_bytes()))
            finally:
                server.shutdown()
                server.server_close()

    def test_get_resume_path_universal_discovery(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            root = Path(tmpdir)
            sub = root / "custom_project_dir"
            sub.mkdir()
            resume_file = sub / "resume.json"
            resume_file.write_text('{"test": true}', encoding="utf-8")

            # 探测子目录中的简历
            found = bridge.get_resume_path(root)
            self.assertEqual(found.resolve(), resume_file.resolve())

class TestLogoVerificationLedger(unittest.TestCase):
    """官方比对台账：条数、状态分布、证据可追溯，且与资产一一对应"""

    LEDGER = BASE_DIR / "resources" / "js" / "logo-verification.js"

    def _rows(self):
        res = run_node_json(
            "const fs=require('fs');"
            "global.window = {};"
            "eval(fs.readFileSync('./resources/js/logo-verification.js','utf8'));"
            "console.log(JSON.stringify(window.LOGO_VERIFICATION));"
        )
        return res

    def test_ledger_covers_every_brand(self):
        rows = self._rows()
        brands = run_node_json(
            "const i=require('./resources/icons.js');"
            "console.log(JSON.stringify(i.OfficialLogoService.BRAND_MATRICES.map(b=>b.logo_url)));"
        )
        ledger_urls = [r[0] for r in rows]
        self.assertEqual(len(ledger_urls), len(set(ledger_urls)), "台账里存在重复条目")
        self.assertEqual(sorted(ledger_urls), sorted(brands), "台账与 icons.js 的机构清单不一致")

    def test_ledger_status_and_evidence(self):
        rows = self._rows()
        ok = [r for r in rows if r[2] == "ok"]
        for r in rows:
            self.assertIn(r[2], {"ok", "diff", "unknown", "nonoff"}, f"{r[1]} 状态非法：{r[2]}")
            self.assertTrue(r[3].strip(), f"{r[1]} 缺少证据描述")
            if r[2] == "ok":
                self.assertRegex(r[4], r"^https?://", f"{r[1]} 标了「一致」却没有可点开的来源")
        # 未核实必须为 0：库里不允许留「不知道对不对」的资产
        self.assertEqual([r[1] for r in rows if r[2] == "unknown"], [], "仍有未核实条目，要么补证要么下架")
        self.assertGreater(len(ok), len(rows) * 0.8)

    def test_audit_page_reads_local_data_only(self):
        html = (BASE_DIR / "resources" / "logo-audit.html").read_text(encoding="utf-8")
        for dep in ("js/logos-cache.js", "icons.js", "js/logo-verification.js"):
            self.assertIn(dep, html, f"自检台缺少数据依赖：{dep}")
        self.assertNotRegex(html, r"https?://(?!www\.w3\.org)", "自检台不得依赖任何远程资源")
        self.assertFalse((BASE_DIR / "resources" / "audit-gallery.html").exists(), "旧的 151 条审计页应已删除")


    def test_manifest_is_derived_and_honest(self):
        """文件清单：覆盖全部资产，且描述里的档位必须与 icons.js 的 source 一致（不许一律写「官方」）"""
        res = run_node_json(
            "const fs=require('fs');"
            "global.window={};"
            "eval(fs.readFileSync('./resources/js/logos-manifest.js','utf8'));"
            "const i=require('./resources/icons.js');"
            "const files=window.LOCAL_FILES_MANIFEST.map(f=>f.name);"
            "const dir=fs.readdirSync('./resources/logos').filter(n=>!n.startsWith('.')&&fs.statSync('./resources/logos/'+n).isFile());"
            "const bad=i.OfficialLogoService.BRAND_MATRICES.filter(b=>{"
            "  const fn=b.logo_url.replace('/logos/','');"
            "  const item=window.LOCAL_FILES_MANIFEST.find(f=>f.name===fn);"
            "  return !item || (b.source && !item.desc.includes(b.source));"
            "}).map(b=>b.name);"
            "console.log(JSON.stringify({files, dir, bad}));"
        )
        self.assertEqual(sorted(res["files"]), sorted(res["dir"]), "清单与磁盘文件不一致")
        self.assertEqual(res["bad"], [], f"清单描述未如实反映来源档位：{res['bad']}")


    def test_theme_tokens_stay_in_sync(self):
        """CSS 的 --brand 与 JS 调色板的默认主题必须是同一个色值，简历里的 theme_color 必须在调色板内"""
        css = (BASE_DIR / "resources" / "css" / "tokens.css").read_text(encoding="utf-8")
        css_brand = re.search(r"--brand:\s*(#[0-9a-fA-F]{6})", css).group(1).lower()
        res = run_node_json(
            "const t=require('./resources/js/tokens.js');"
            "const d=require('./resources/resume.json');"
            "console.log(JSON.stringify({hexes:t.palette.map(p=>p.hex.toLowerCase()),"
            "  theme:(d.meta.theme_color||'').toLowerCase()}));"
        )
        self.assertIn(css_brand, res["hexes"], "CSS --brand 不在 JS 调色板里，两边已经漂移")
        self.assertIn(res["theme"], res["hexes"], "resume.json 的 theme_color 不在调色板里")


# ══════════════════════════════════════════════════════════════════════
# 多版本 / 英文版 / 投递追踪 / 纯文本导出
# ══════════════════════════════════════════════════════════════════════
class TestVersionsTrackerAndPlainText(unittest.TestCase):
    def setUp(self):
        self.res = BASE_DIR / "resources"

    def test_english_version_is_complete(self):
        en = json.loads((self.res / "versions" / "en-general.json").read_text(encoding="utf-8"))
        self.assertEqual(en["meta"]["language"], "en")
        self.assertTrue(en["meta"].get("label"))
        titles = [s["title"] for s in en["sections"]]
        for expected in ["EDUCATION", "EXPERIENCE", "OPEN SOURCE", "PROJECTS", "SKILLS"]:
            self.assertIn(expected, titles, f"英文版缺少 {expected} 节")
        self.assertFalse(en["basics"].get("show_avatar"), "海外版默认不放照片")
        self.assertRegex(en["basics"]["name"], r"^[A-Za-z .-]+$", "英文版姓名应为拉丁字母")

    def test_bridge_version_path_whitelist(self):
        base = self.res
        self.assertEqual(bridge.resolve_target(base, None).name, "resume.json")
        self.assertEqual(bridge.resolve_target(base, "resume.json").name, "resume.json")
        self.assertEqual(bridge.resolve_target(base, "versions/en-general.json").name, "en-general.json")
        for bad in ["../resume.json", "versions/../resume.json", "versions/a/b.json",
                    "secrets.json", "versions/UPPER.json", "/etc/passwd"]:
            self.assertIsNone(bridge.resolve_target(base, bad), f"未拦截非法版本路径: {bad}")

    def test_bridge_lists_versions_with_meta(self):
        items = bridge.list_versions(self.res)
        files = [i["file"] for i in items]
        self.assertIn("resume.json", files)
        self.assertIn("versions/en-general.json", files)
        for item in items:
            self.assertTrue(item["label"], "每个版本都必须有展示名")
            self.assertIn(item["language"], ("zh", "en"))

    def test_workbench_wired_to_versions_and_tracker(self):
        html = (self.res / "workbench.html").read_text(encoding="utf-8")
        self.assertIn('id="selectVersion"', html)
        self.assertIn('id="btnSaveAsVersion"', html)
        self.assertIn('id="btnCopyPlain"', html)
        self.assertIn('href="tracker.html"', html)
        self.assertIn('src="js/versions.js"', html)
        self.assertIn('src="js/plain-text.js"', html)
        self.assertNotIn("jd-tools.js", html, "关键词匹配工具已移除，不应再被引用")
        self.assertFalse((self.res / "js" / "jd-tools.js").exists())

    def test_tracker_page_is_offline_and_complete(self):
        html = (self.res / "tracker.html").read_text(encoding="utf-8")
        self.assertIn('src="js/tracker.js"', html)
        for field in ["f-company", "f-role", "f-version", "f-stage", "f-sent", "f-next", "f-note"]:
            self.assertIn(field, html)
        self.assertNotIn("http://", html.replace("http://www.w3.org", ""), "追踪表不允许依赖远程资源")
        self.assertNotIn("https://", html, "追踪表不允许依赖远程资源")

    def test_plain_text_export_rules(self):
        res = run_node_json(
            "const pt = require('./resources/js/plain-text.js');"
            "const data = {basics:{name:'A',phone:'13800000000',"
            "contacts:[{value:'13800000000'},{value:'example@mail.com'}]},"
            "sections:[{title:'实习',visible:true,entries:[{title:'X',date:'2024.01',"
            "tags:['Go','Redis'],bullets:[{text:'**加粗** 与 [链接](http://x) 内容'}]}]},"
            "{title:'隐藏节',visible:false,entries:[{title:'Y',bullets:[{text:'不该出现'}]}]}]};"
            "console.log(JSON.stringify({text: pt.render(data)}))"
        )
        text = res["text"]
        self.assertIn("技能：Go、Redis", text, "技能标签是关键词载体，导出不能丢")
        self.assertNotIn("**", text)
        self.assertNotIn("http://x", text)
        self.assertEqual(text.count("13800000000"), 1, "联系方式必须去重")
        self.assertNotIn("不该出现", text, "隐藏节不导出")


if __name__ == "__main__":
    unittest.main()
