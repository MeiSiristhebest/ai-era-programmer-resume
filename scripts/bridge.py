"""
Resume Workbench Bridge — 极简本地同步服务
零外部依赖，仅使用 Python 标准库。

功能：
  1. 托管 workbench.html 和 resume.json（静态文件服务）
  2. 监听 resume.json 外部变更，通过 SSE 推送给浏览器（自动抑制自写回声）
  3. 接收本地同源浏览器 POST 保存，原子写回 resume.json
  4. 首次启动从 resume.example.json 复制出脱敏示例；resume.json 被 .gitignore
     忽略，用户填入的真实联系方式不会进入版本库
"""

import argparse
import hashlib
import http.server
import json
import mimetypes
import os
import re
import sys
import tempfile
import threading
import time
import urllib.parse
import webbrowser
from pathlib import Path

# Windows GBK 终端编码兼容
if sys.platform.startswith("win"):
    try:
        for _stream in (sys.stdout, sys.stderr):
            _reconf = getattr(_stream, "reconfigure", None)
            if callable(_reconf):
                _reconf(encoding="utf-8", errors="replace")
    except Exception:
        pass

DEFAULT_PORT = 3456
MAX_SAVE_BYTES = 10 * 1024 * 1024
LOCAL_ORIGIN_RE = re.compile(r"^https?://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$", re.IGNORECASE)

# ── 全局状态与并发锁 ──
state_lock = threading.Lock()
last_mtime = 0
last_content_hash = ""
# 版本文件内容哈希（供 _handle_save 与 file_watcher 共享，用于回声消除）
version_hashes: dict[str, str] = {}
sse_clients: list = []
sse_lock = threading.Lock()


VERSION_NAME_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,40}\.json$")
# 仓库只提交脱敏示例；用户自己的 resume.json 由 .gitignore 忽略，绝不进版本库
EXAMPLE_NAME = "resume.example.json"


def find_example_file(resume_path: Path) -> Path | None:
    """按「主简历所在目录 → 内置 resources」的顺序找脱敏示例文件（只读用途）"""
    candidate = resume_path.with_name(EXAMPLE_NAME)
    if candidate.exists() and candidate.is_file():
        return candidate
    builtin = Path(__file__).resolve().parent.parent / "resources" / EXAMPLE_NAME
    if builtin.exists() and builtin.is_file():
        return builtin
    return None


def ensure_resume_file(base_dir: Path) -> Path:
    """
    首次启动引导：主简历不存在时，从脱敏示例复制一份作为本地主简历。

    这样 clone 下来即可开箱使用（有示例数据可渲染、可保存），而 resume.json
    被 .gitignore 忽略，用户随后填入的真实姓名/电话/邮箱永远不会进入仓库。
    示例文件本身只作为复制源，绝不作为写入目标。
    """
    resume_path = get_resume_path(base_dir)
    if resume_path.exists():
        return resume_path
    example = find_example_file(resume_path)
    if example is not None:
        try:
            atomic_write_bytes(resume_path, example.read_bytes())
            print(f"  * 首次启动：已由 {example.name} 生成 {resume_path.name}（脱敏示例，可整份替换）")
        except OSError as e:
            print(f"  [WARN] 无法生成主简历文件: {e}")
    return resume_path


def get_versions_dir(base_dir: Path) -> Path:
    """多版本目录固定跟随 resume.json 所在目录，避免与工程其它目录混用"""
    return get_resume_path(base_dir).parent / "versions"


def resolve_target(base_dir: Path, name: str | None) -> Path | None:
    """
    把 ?file= 解析成真实路径。
    - 不允许绝对路径、.. 回溯：只接受 versions/ 下的 <slug>.json 或根 resume.json
    - 返回 None 表示非法请求，调用方按 403 处理
    """
    base = get_resume_path(base_dir)
    if not name or name == "resume.json":
        return base
    if not name.startswith("versions/") or name.count("/") != 1:
        return None
    stem = name.split("/", 1)[1]
    if not VERSION_NAME_RE.match(stem):
        return None
    return base.parent / "versions" / stem


def list_versions(base_dir: Path) -> list[dict]:
    """扫描磁盘上的版本，读 meta 里的展示名与语言；不维护任何手写清单"""
    items = []
    base = get_resume_path(base_dir)

    def read_meta(path: Path, rel: str):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            data = {}
        meta = data.get("meta") or {}
        return {
            "file": rel,
            "label": meta.get("label") or path.stem,
            "language": meta.get("language") or "zh",
            "target": (data.get("basics") or {}).get("target_position") or "",
            "updated": int(path.stat().st_mtime),
        }

    if base.exists():
        items.append(read_meta(base, "resume.json"))
    else:
        # 主简历尚未生成（如全新 clone 且未走启动引导）：仍以示例的 meta 列出「主版本」
        example = find_example_file(base)
        if example is not None:
            items.append(read_meta(example, "resume.json"))
    vdir = get_versions_dir(base_dir)
    if vdir.is_dir():
        for f in sorted(vdir.glob("*.json")):
            if VERSION_NAME_RE.match(f.name):
                items.append(read_meta(f, f"versions/{f.name}"))
    return items


def get_resume_path(base_dir: Path) -> Path:
    """
    定位 resume.json 路径（完全零硬编码，通用目录发现算法）：
    1. 优先使用 base_dir 直属的 resume.json（如用户传参 --dir 指定的目录）；
    2. 若不存在，在 base_dir 的直接子目录中通用检索（自动跳过 .git、node_modules 等工程保留目录）；
    3. 若仍不存在，向上一级父目录探测；
    4. 都找不到则返回 base_dir/resume.json 这个待生成路径，由 ensure_resume_file
       从 resources/resume.example.json 复制出脱敏示例（不把示例文件当写入目标）。
    绝不硬编码任何特化业务目录名。
    """
    if base_dir.is_file() and base_dir.name == "resume.json" and base_dir.exists():
        return base_dir

    direct = base_dir / "resume.json"
    if direct.exists():
        return direct

    # 通用直接子目录探测（完全通用，无任何特定名称写死）
    ignored_names = {".git", ".agents", ".vscode", ".idea", "node_modules", "dist", "build", "__pycache__"}
    try:
        if base_dir.is_dir():
            for child in sorted(base_dir.iterdir()):
                if child.is_dir() and child.name not in ignored_names and not child.name.startswith("."):
                    candidate = child / "resume.json"
                    if candidate.exists() and candidate.is_file():
                        return candidate
    except (OSError, PermissionError):
        pass

    # 向上逐级回溯探测父目录（类似 git/npm 向上寻找根配置）
    for parent in base_dir.resolve().parents:
        parent_candidate = parent / "resume.json"
        if parent_candidate.exists() and parent_candidate.is_file():
            return parent_candidate
        # 避免跨出 Git 仓库或顶层根目录
        if (parent / ".git").exists():
            break

    # 返回待生成路径；示例文件由 ensure_resume_file 负责复制，绝不作为写入目标
    return direct


def compute_bytes_hash(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def get_workbench_source() -> Path:
    script_dir = Path(__file__).resolve().parent
    candidate = script_dir.parent / "resources" / "workbench.html"
    if candidate.exists():
        return candidate
    return script_dir / "workbench.html"


def atomic_write_bytes(target_path: Path, data: bytes) -> None:
    """使用临时文件 + os.replace 实现原子落盘，防止并发或中断损坏 JSON"""
    target_path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=".resume_", suffix=".tmp", dir=str(target_path.parent))
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_name, target_path)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


class BridgeHandler(http.server.BaseHTTPRequestHandler):
    @property
    def base_dir(self) -> Path:
        return getattr(self.server, "base_dir", Path("."))

    def log_message(self, format, *args):
        pass

    def _get_allowed_origin(self):
        origin = self.headers.get("Origin")
        if not origin:
            return None
        if LOCAL_ORIGIN_RE.match(origin):
            return origin
        return False  # 非本地来源显式拒绝

    def _send_cors_headers(self, allowed_origin):
        if allowed_origin:
            self.send_header("Access-Control-Allow-Origin", allowed_origin)
            self.send_header("Vary", "Origin")

    def do_OPTIONS(self):
        origin = self._get_allowed_origin()
        if origin is False:
            self.send_error(403, "Cross-origin access denied")
            return
        self.send_response(200)
        self._send_cors_headers(origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        origin = self._get_allowed_origin()
        if origin is False:
            self.send_error(403, "Cross-origin access denied")
            return

        path = self.path.split("?")[0]
        if path == "/" or path == "/index.html":
            self._serve_workbench()
        elif path == "/resume.json":
            self._serve_json(origin)
        elif path == "/versions":
            self._serve_versions(origin)
        elif path == "/events":
            self._serve_sse(origin)
        else:
            self._serve_static(path, origin)

    def do_POST(self):
        origin = self._get_allowed_origin()
        if origin is False:
            self.send_error(403, "Cross-origin write denied")
            return

        if self.path.split("?")[0] == "/save":
            self._handle_save(origin)
        else:
            self.send_error(404)

    def _serve_static(self, rel_path: str, origin):
        import urllib.parse
        clean_path = urllib.parse.unquote(rel_path.lstrip("/"))
        script_dir = Path(__file__).resolve().parent
        resources_dir = (script_dir.parent / "resources").resolve()
        target = (resources_dir / clean_path).resolve()

        in_resources = False
        try:
            target.relative_to(resources_dir)
            if target.exists() and target.is_file():
                in_resources = True
        except ValueError:
            pass

        if not in_resources:
            base_dir = self.base_dir.resolve()
            target = (base_dir / clean_path).resolve()
            try:
                target.relative_to(base_dir)
            except ValueError:
                self.send_error(403)
                return

        if not target.exists() or not target.is_file():
            self.send_error(404)
            return

        ct, _ = mimetypes.guess_type(str(target))
        if not ct:
            ct = "application/octet-stream"
        elif ct.startswith("text/") or ct in ("application/javascript", "application/json"):
            ct += "; charset=utf-8"

        content = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", ct)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self._send_cors_headers(origin)
        self.end_headers()
        self.wfile.write(content)

    def _serve_workbench(self):
        src = get_workbench_source()
        if not src.exists():
            self.send_error(500, f"workbench.html not found at {src}")
            return
        content = src.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def _serve_json(self, origin):
        qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = (qs.get("file") or [""])[0]
        resume_path = resolve_target(self.base_dir, name)
        if resume_path is None:
            self.send_error(403, "version path not allowed")
            return
        if not resume_path.exists():
            # 主简历尚未生成：只读回退到脱敏示例，保证前端不会拿到空白画布。
            # 仅替换本次读取源；resolve_target 的写入目标不受影响，示例文件永不被写。
            if name and name != "resume.json":
                self.send_error(404, "version file not found")
                return
            example = find_example_file(resume_path)
            if example is None:
                self.send_error(404, "resume.json not found")
                return
            resume_path = example
        content = resume_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self._send_cors_headers(origin)
        self.end_headers()
        self.wfile.write(content)

    def _serve_versions(self, origin):
        payload = json.dumps(list_versions(self.base_dir), ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self._send_cors_headers(origin)
        self.end_headers()
        self.wfile.write(payload)

    def _serve_sse(self, origin):
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "keep-alive")
        self._send_cors_headers(origin)
        self.end_headers()

        with sse_lock:
            sse_clients.append(self.wfile)

        try:
            self.wfile.write(b": connected\n\n")
            self.wfile.flush()
            while True:
                time.sleep(30)
                self.wfile.write(b": heartbeat\n\n")
                self.wfile.flush()
        except Exception:
            pass
        finally:
            with sse_lock:
                if self.wfile in sse_clients:
                    sse_clients.remove(self.wfile)

    def _handle_save(self, origin):
        global last_mtime, last_content_hash
        try:
            length = int(self.headers.get("Content-Length", 0))
        except ValueError:
            self.send_error(400, "Invalid Content-Length")
            return

        if length <= 0 or length > MAX_SAVE_BYTES:
            self.send_response(400)
            self._send_cors_headers(origin)
            self.end_headers()
            self.wfile.write(b"Invalid Content-Length or payload exceeds 10MB limit")
            return

        body = self.rfile.read(length)
        try:
            data = json.loads(body)
        except json.JSONDecodeError as e:
            self.send_response(400)
            self._send_cors_headers(origin)
            self.end_headers()
            self.wfile.write(f"Invalid JSON: {e}".encode("utf-8"))
            return

        formatted = (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
        qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = (qs.get("file") or [""])[0]
        resume_path = resolve_target(self.base_dir, name)
        if resume_path is None:
            self.send_response(403)
            self._send_cors_headers(origin)
            self.end_headers()
            self.wfile.write(b"version path not allowed")
            return
        resume_path.parent.mkdir(parents=True, exist_ok=True)

        with state_lock:
            atomic_write_bytes(resume_path, formatted)
            new_hash = compute_bytes_hash(formatted)
            if name and name != "resume.json":
                # 版本文件：只记录到版本哈希表，不碰主简历的追踪状态
                version_hashes[str(resume_path)] = new_hash
            else:
                last_content_hash = new_hash
                try:
                    last_mtime = resume_path.stat().st_mtime_ns
                except OSError:
                    pass

        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self._send_cors_headers(origin)
        self.end_headers()
        self.wfile.write(b"saved")


def notify_sse_clients():
    msg = b"event: update\ndata: changed\n\n"
    with sse_lock:
        dead = []
        for client in sse_clients:
            try:
                client.write(msg)
                client.flush()
            except Exception:
                dead.append(client)
        for d in dead:
            sse_clients.remove(d)


def file_watcher(base_dir: Path, interval: float = 0.4):
    """仅当磁盘文件内容哈希相对上次写入发生真实变化时才推送 SSE，彻底消除回声"""
    global last_mtime, last_content_hash
    resume_path = get_resume_path(base_dir)
    version_stamps: dict[str, int] = {}

    while True:
        time.sleep(interval)
        try:
            # 多版本文件：任一 version 被外部改动也推送热更新
            vdir = get_versions_dir(base_dir)
            if vdir.is_dir():
                for f in sorted(vdir.glob("*.json")):
                    try:
                        stamp = f.stat().st_mtime_ns
                    except OSError:
                        continue
                    prev = version_stamps.get(str(f))
                    version_stamps[str(f)] = stamp
                    if prev is not None and prev != stamp:
                        # 与主 resume.json 一致：内容哈希未变则视为自身保存的回声，不推送
                        try:
                            content_hash = compute_bytes_hash(f.read_bytes())
                        except OSError:
                            continue
                        key = str(f)
                        if version_hashes.get(key) == content_hash:
                            continue
                        version_hashes[key] = content_hash
                        notify_sse_clients()

            if not resume_path.exists():
                continue
            mtime_ns = resume_path.stat().st_mtime_ns
            with state_lock:
                if mtime_ns == last_mtime:
                    continue
                content = resume_path.read_bytes()
                new_hash = compute_bytes_hash(content)
                last_mtime = mtime_ns
                if new_hash == last_content_hash:
                    continue
                last_content_hash = new_hash
            notify_sse_clients()
        except Exception:
            pass


class BridgeServer(http.server.ThreadingHTTPServer):
    """带 base_dir 属性的 HTTP 服务（供 BridgeHandler 读取简历目录）"""

    daemon_threads = True
    allow_reuse_address = True
    base_dir: Path = Path(".")


def main():
    parser = argparse.ArgumentParser(description="Resume Workbench Bridge")
    parser.add_argument("--host", default="127.0.0.1", help="绑定主机地址（默认 127.0.0.1）")
    parser.add_argument("--dir", default=".", help="简历目录（包含 resume.json 或 resume.example.json 的目录）")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"端口号（默认 {DEFAULT_PORT}）")
    parser.add_argument("--no-open", action="store_true", help="不自动打开浏览器")
    args = parser.parse_args()

    base_dir = Path(args.dir).resolve()
    if not base_dir.exists():
        print(f"[ERROR] 目录不存在: {base_dir}")
        sys.exit(1)

    global last_mtime, last_content_hash
    resume_path = ensure_resume_file(base_dir)
    if resume_path.exists():
        raw = resume_path.read_bytes()
        last_mtime = resume_path.stat().st_mtime_ns
        last_content_hash = compute_bytes_hash(raw)

    watcher = threading.Thread(target=file_watcher, args=(base_dir,), daemon=True)
    watcher.start()

    # 端口被占时自动向后找空位（最多试 10 个），不要把用户挡在门外
    server: BridgeServer | None = None
    port = args.port
    for offset in range(10):
        port = args.port + offset
        try:
            server = BridgeServer((args.host, port), BridgeHandler)
            break
        except OSError:
            if offset == 9:
                print(f"[ERROR] {args.port}~{args.port + 9} 全部被占用，用 --port 指定其它端口")
                sys.exit(1)
            print(f"  * 端口 {port} 被占用，尝试 {port + 1}")
    if server is None:
        print("[ERROR] 无法创建 HTTP 服务")
        sys.exit(1)
    if port != args.port:
        print(f"  * 实际监听端口: {port}（原 {args.port} 被占用）")
    server.daemon_threads = True
    server.base_dir = base_dir
    url = f"http://localhost:{port}" if args.host == "127.0.0.1" else f"http://{args.host}:{port}"

    print("")
    print("  [CV] 简历工作台已启动")
    print(f"  * 简历目录: {base_dir}")
    print(f"  * 预览地址: {url}")
    print("  * 按 Ctrl+C 停止")
    print("")

    if not args.no_open:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
        server.shutdown()


if __name__ == "__main__":
    main()
