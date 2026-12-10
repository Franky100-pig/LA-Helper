"""Build a self-contained static preview of LA Helper.

The real engine (core/*.py, SymPy) is bundled and executed in the browser via
Pyodide, so the deployed static page behaves identically to the local server.

Run:  python tools/build_preview.py
Out:  ../la-preview/  (index.html, app.js, la-bridge.js, core_bundle.js)
      同源引擎目录 ../la-preview/pyodide/ 由 tools/fetch_pyodide.py 预先填充。
"""
import json
import os
import pathlib
import re
import hashlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
# Default: a sibling dir so local previews never touch the repo. CI overrides
# this to build inside the repo (e.g. `public/`) so the Pages artifact can pick
# it up.
OUT_DEFAULT = ROOT.parent / "la-preview"
OUT = pathlib.Path(os.environ.get("LA_PREVIEW_OUT", OUT_DEFAULT))
# 引擎来源，按优先级：
#   1. "./pyodide/" 同源最小运行时（tools/fetch_pyodide.py 预先放进部署目录，
#      ~20MB：wasm + stdlib + sympy/mpmath wheel）。同源 = 与页面自身一样可靠，
#      这是对「大陆访问 jsDelivr 经常全挂、引擎加载不出来」的根治。
#   2. jsDelivr 三个域名兜底 —— 同一份内容的独立 CDN，主域名 cdn.jsdelivr.net
#      在大陆时好时坏，最糟的故障形态是「挂起不报错」——同步 <script> 悬着，
#      onerror 永远不来，排在它后面的脚本全部跟着卡死（用户只看到「加载中」）。
#      所以由 BRIDGE 动态加载并逐源限时切换；这三个都镜像完整 dist（含 sympy
#      wheel，已用 pyodide-lock.json 的 file_name 逐一核对过 200）。
PYODIDE_MIRRORS = [
    "./pyodide/",
    "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/",
    "https://fastly.jsdelivr.net/pyodide/v0.26.2/full/",
    "https://gcore.jsdelivr.net/pyodide/v0.26.2/full/",
]


def _content_version(web_app_js, core, ai_help_js="", i18n_js="", notes_js="",
                     notes_page_js="", examples_js="", pages_html="", progress_js="",
                     desmos_js="", favicon_bytes=b""):
    """Short hash of the bundled JS so the cache-bust query changes whenever the
    shipped code changes (a git hash would lag one commit behind the build).

    i18n.js / notes.js / notes-page.js / examples.js must be part of the hash:
    they carry every user-facing string and the example matrices, so a
    wording-only or data-only change has to bust the cache too.

    pages_html 同理：三个页面的 CSS 是内联在 HTML 里的，只改样式时 JS 哈希不会变，
    ?v 就骗过了缓存，用户看到的还是旧样式 —— 所以把页面源码也计入哈希。

    desmos_js：讲义里的交互式 Desmos 图形加载器，只在 notes.html 用到；
    它一旦改动也要换 ?v，否则重新部署后浏览器仍用旧的 desmos.js。

    favicon_bytes：站点图标（favicon.ico）也计入哈希 —— 换图标时若不换 ?v，
    浏览器会一直用缓存里的旧图标。
    """
    blob = (json.dumps(core, ensure_ascii=False) + BRIDGE + web_app_js
            + ai_help_js + i18n_js + notes_js + notes_page_js + examples_js
            + pages_html + progress_js + desmos_js
            + hashlib.sha1(favicon_bytes).hexdigest())
    return hashlib.sha1(blob.encode("utf-8")).hexdigest()[:8]


def bundle_core():
    """Collect core modules with relative imports rewritten to flat ones.

    The rewrite is indentation-aware: a relative import inside a function body
    (e.g. engine.dispatch's lazy `from . import expr`) must be flattened too,
    otherwise the bundled module raises ImportError in the browser.
    """
    files = {}
    for p in sorted((ROOT / "core").glob("*.py")):
        if p.name == "__init__.py":
            continue
        src = p.read_text(encoding="utf-8")
        # `from .mod import x` -> `from mod import x`, keeping any indent.
        src = re.sub(r"^(\s*)from \.(\w+) import", r"\1from \2 import", src,
                     flags=re.M)
        # `from . import mod` -> `import mod`, keeping any indent.
        src = re.sub(r"^(\s*)from \. import", r"\1import", src, flags=re.M)
        files[p.name] = src
    return files


def build_index(html, ver=""):
    # 引擎就绪前禁用「计算」按钮。用正则匹配属性，避免文案进了 i18n 之后
    # 这里的字符串替换悄悄失效（按钮现在是 data-i18n 的）。
    html = re.sub(
        r'<button id="compute"([^>]*)>',
        r'<button id="compute"\1 disabled>',
        html,
        count=1,
    )
    # 预热远程镜像域名的 DNS+TLS：最终用哪个由运行时的探活决定，几个都先握手
    # 也不浪费——没选中的连接很快被浏览器回收。同源 "./pyodide/" 不需要。
    preconnect = "\n".join(
        f'  <link rel="preconnect" href="{m.split("/pyodide/")[0]}" crossorigin>'
        for m in PYODIDE_MIRRORS if m.startswith("http")
    )
    html = html.replace("<head>", "<head>\n" + preconnect, 1)
    # 给本地脚本加 ?v=... 版本号，强制浏览器在重新部署后拉取最新 JS，
    # 避免旧 la-bridge.js（带 bug 的桥）被长期缓存导致页面显示 undefined。
    q = f"?v={ver}" if ver else ""
    # 站点图标也带版本戳：换 favicon 后浏览器会重新拉取而不是用旧缓存。
    html = html.replace('<link rel="icon" href="favicon.ico">',
                        f'<link rel="icon" href="favicon.ico{q}">')
    # 主页只留 i18n.js + examples.js：讲义（notes.js）已搬到独立的 notes.html。
    # pyodide.js 不再写死成 <script> 标签（挂起会卡死后面所有脚本），
    # 由 la-bridge.js 动态加载并可在镜像间切换。
    html = html.replace(
        '<script src="i18n.js"></script>', f'<script src="i18n.js{q}"></script>')
    html = html.replace(
        '<script src="examples.js"></script>', f'<script src="examples.js{q}"></script>')
    html = html.replace(
        '<script src="progress.js"></script>', f'<script src="progress.js{q}"></script>')
    html = html.replace(
        "<script src=\"app.js\"></script>",
        '<p id="engineStatus" class="hint" data-i18n="engine.loading">'
        '正在加载计算引擎（首次约需十几秒，之后秒回）…</p>\n'
        '<div id="engineProgress" class="engine-progress" hidden>\n'
        '  <div class="engine-progress-track"><div id="engineProgressBar"></div></div>\n'
        '  <span id="engineProgressPct" class="engine-progress-pct"></span>\n'
        '</div>\n'
        f'<script src="core_bundle.js{q}"></script>\n'
        f'<script src="la-bridge.js{q}"></script>\n'
        f'<script src="app.js{q}"></script>',
    )
    return html


def build_app_js(js):
    # 1. engine-not-ready guard. Both entry points (the operation dropdown and
    #    the expression box) funnel through request(), so one guard covers both.
    js = js.replace(
        "async function request(payload) {",
        "async function request(payload) {\n"
        "  if (!window.LA || !window.LA.ready) {\n"
        "    resultCard.innerHTML = \"<div class='muted-line'>\" + tr(\"engine.busy\") + \"</div>\";\n"
        "    return undefined;\n"
        "  }",
        1,
    )
    # 2. replace the HTTP fetch with the in-browser engine call. Same request
    #    envelope, so op-requests and expr-requests both work unchanged.
    js = re.sub(
        r"const resp = await fetch\(\"/api/compute\", \{.*?\}\);\s*"
        r"const res = await resp\.json\(\);",
        "const res = await window.LA.dispatch(payload);",
        js,
        count=1,
        flags=re.S,
    )
    return js


BRIDGE = """\
"use strict";
// Boots CPython + SymPy (Pyodide/WASM) and exposes window.LA.dispatch().
window.LA = { ready: false, error: null, dispatch: null };

// Service Worker：把同源 /pyodide/* 缓存下来，二次访问（含离线）秒开。
// 只在 https / localhost 注册；测试沙箱没有 navigator.serviceWorker，自动跳过。
try {
  if (typeof navigator !== "undefined" && navigator.serviceWorker &&
      typeof location !== "undefined" &&
      (location.protocol === "https:" || location.hostname === "localhost" ||
       location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
} catch (e) { /* 老浏览器 / 沙箱：没有 SW 就退回 HTTP 缓存 */ }

// ---- 引擎加载进度条 --------------------------------------------------------
// 首访要下 ~20MB（wasm + stdlib + wheel）。manifest.json 由 fetch_pyodide.py
// 生成（total 是精确字节数）；已收字节数从 performance resource 里统计
// /pyodide/ 的请求。SW 命中缓存时 size 记 0，进度直接跳满 —— 本来就是秒开。
let progressStarted = false;
function startEngineProgress() {
  if (progressStarted || typeof performance === "undefined" ||
      !performance.getEntriesByType || typeof setInterval !== "function") return;
  progressStarted = true;
  let total = 21000000;   // manifest 拉不到时的兜底值
  try {
    fetch("pyodide/manifest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => { if (m && m.total > 0) total = m.total; })
      .catch(() => {});
  } catch (e) { /* 沙箱里没有 fetch：用兜底值 */ }

  const bar = document.getElementById("engineProgressBar");
  const pct = document.getElementById("engineProgressPct");
  const box = document.getElementById("engineProgress");
  if (!bar || !pct || !box) return;
  const timer = setInterval(() => {
    let loaded = 0;
    for (const e of performance.getEntriesByType("resource")) {
      if (String(e.name).indexOf("/pyodide/") !== -1) {
        loaded += (e.transferSize || e.encodedBodySize || e.decodedBodySize || 0);
      }
    }
    const p = Math.min(100, Math.round((loaded / total) * 100));
    bar.style.width = p + "%";
    pct.textContent = (loaded / 1048576).toFixed(1) + " / " +
      (total / 1048576).toFixed(1) + " MB";
    box.hidden = false;
    if (window.LA.ready || window.LA.error) {
      clearInterval(timer);
      setTimeout(() => { box.hidden = true; }, 800);
    }
  }, 300);
}

// The whole request envelope (op *or* expr) crosses into Python as JSON, so the
// browser runs exactly the same dispatch() the local server runs.
function laDispatch(req) {
  return `_la_dispatch(${JSON.stringify(JSON.stringify(req))})`;
}

// 由 build_preview.py 注入（PYODIDE_MIRRORS）。首位 "./pyodide/" 是同源最小
// 运行时（tools/fetch_pyodide.py 放进部署目录的 ~20MB）；jsDelivr 三源只兜底。
const PYODIDE_SOURCES = __PYODIDE_SOURCES__;

function laStatus(msg) {
  const el = document.getElementById("engineStatus");
  if (el) el.textContent = msg;
}
function laT(key, vars) {
  return (window.LA_I18N && window.LA_I18N.t) ? window.LA_I18N.t(key, vars) : key;
}

// 相对源（"./pyodide/"）解析成绝对 URL；状态文案里非 http 源显示「本站」。
function resolveSrc(base) {
  try {
    return new URL(base, document.baseURI || window.location.href).href;
  } catch (e) {
    return base;
  }
}
function srcLabel(base) {
  return /^https?:/i.test(base) ? new URL(base).host : laT("engine.local");
}

// 上次成功的远程源下次优先试（只认清单内的，防被篡改的 localStorage 引去野站）。
// 同源永远排第一：它和页面自身一样可靠，不该被一次 CDN 成功的记忆挤到后面。
function savedSource() {
  try {
    return window.localStorage ? localStorage.getItem("la-pyodide-src") : null;
  } catch (e) {
    return null;
  }
}
function rememberSource(base) {
  try {
    if (window.localStorage && /^https?:/i.test(base)) {
      localStorage.setItem("la-pyodide-src", base);
    }
  } catch (e) { /* 无痕模式等，忽略 */ }
}
function orderedSources() {
  const local = PYODIDE_SOURCES.filter((s) => !/^https?:/i.test(s));
  const remote = PYODIDE_SOURCES.filter((s) => /^https?:/i.test(s));
  const saved = savedSource();
  const i = remote.indexOf(saved);
  if (i > 0) {
    remote.splice(i, 1);
    remote.unshift(saved);
  }
  return local.concat(remote);
}

// Load one script; resolve false on error *or* timeout — never hang, never reject.
// 超时是关键：CDN 挂起时不触发 onerror，只能靠限时放弃并换下一个源。
// （LA_BOOT_TIMEOUT_MS 只给 vm 测试把超时调短用，生产走默认 10s。）
const SRC_TIMEOUT_MS =
  Number((typeof window !== "undefined" && window.LA_BOOT_TIMEOUT_MS) || 10000);

function loadScript(url) {
  return new Promise((resolve) => {
    let done = false;
    const s = document.createElement("script");
    s.src = url;
    const finish = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), SRC_TIMEOUT_MS);
    s.onload = () => finish(true);
    s.onerror = () => finish(false);
    document.head.appendChild(s);
  });
}

// 给慢阶段兜底：loadPyodide / loadPackage 内部的 fetch 没有超时，一旦悬死就永远
// 轮不到换源。限时要宽（wasm ~10MB、sympy ~6MB，弱网也要给足），只防「彻底挂死」。
function withTimeout(promise, ms, tag) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("timeout after " + ms + "ms: " + tag)), ms)),
  ]);
}

// 全部源失败后给个重试按钮 —— 让用户刷新整页是最糟的重试方式（又得重下一切）。
function showRetry() {
  const el = document.getElementById("engineStatus");
  if (!el || document.getElementById("engineRetry")) return;
  const b = document.createElement("button");
  b.id = "engineRetry";
  b.type = "button";
  b.className = "btn-retry-engine";
  b.textContent = laT("engine.retry");
  b.onclick = () => {
    el.textContent = laT("engine.loading");
    window.LA.error = null;
    window.LA._bootPromise = boot();
  };
  el.appendChild(b);
}

let bootPromise = null;
function boot() {
  if (bootPromise) return bootPromise;
  bootPromise = (async () => {
    startEngineProgress();
    const btn = document.getElementById("compute");
    let loader = null;   // loadPyodide —— 任一源把 pyodide.js 送到了就有
    let lastErr = null;
    let pyodide = null;
    let winBase = null;

    for (const base of orderedSources()) {
      const src = resolveSrc(base);
      if (!loader) {
        laStatus(laT("engine.trying", { host: srcLabel(base) }));
        if (!(await loadScript(src + "pyodide.js")) ||
            typeof window.loadPyodide !== "function") {
          lastErr = "script failed: " + base;
          continue;
        }
        loader = window.loadPyodide;
      }
      try {
        pyodide = await withTimeout(loader({ indexURL: src }), 120000, base);
        laStatus(laT("engine.sympy"));
        await withTimeout(pyodide.loadPackage("sympy"), 120000, "sympy");
        winBase = base;
        break;   // 该源两阶段全部成功
      } catch (err) {
        lastErr = err;
        pyodide = null;
        // loader 保留：各源的 pyodide.js 是同一份，换个 indexURL 重开实例即可，
        // 不必再下载一次脚本。
      }
    }

    if (!pyodide) {
      window.LA.error = String(lastErr);
      laStatus(laT("engine.allfail", { err: String(lastErr) }));
      showRetry();
      return;
    }
    rememberSource(winBase);

    try {
      const FS = pyodide.FS;
      try { FS.mkdir("/la"); } catch (e) { /* exists */ }
      for (const [name, src] of Object.entries(window.LA_CORE_FILES)) {
        FS.writeFile("/la/" + name, src);
      }
      pyodide.runPython(
        'import sys, json\\n' +
        'if "/la" not in sys.path:\\n' +
        '    sys.path.insert(0, "/la")\\n' +
        'import engine\\n' +
        'import format_math\\n' +
        'def _la_dispatch(req_json):\\n' +
        '    return json.dumps(engine.dispatch(json.loads(req_json)), ensure_ascii=False)\\n'
      );
      window.LA.dispatch = (req) => JSON.parse(pyodide.runPython(laDispatch(req)));
      window.LA.pyodide = pyodide;
      window.LA.ready = true;
      // 图片导入：浏览器把 Gemini 返回的原始文本交给共享 Python 解析器
      // （与桌面端 core.photo.parse_matrix_response 同一份实现，保证两端一致）。
      window.LA.parsePhoto = (rawText, lang) => {
        // 空回复不在这里短路：Python 侧 photo.parse_matrix_response 已经有
        // 一模一样的判断（而且现在会按语言给出对应文案）。原先 JS 里又抄了一份
        // 硬编码中文，两份迟早会漂 —— 删掉这份，让 Python 当唯一出处。
        const pyLines = [
          "import json",
          "import photo",
          "import i18n",
          // 图片导入不经过 engine.dispatch，语言得在这里单独设一次
          "i18n.set_lang(" + JSON.stringify(lang || "zh") + ")",
          "try:",
          "    _m = photo.parse_matrix_response(" + JSON.stringify(JSON.stringify(rawText)) + ")",
          '    _out = {"ok": True, "matrix": _m}',
          "except photo.PhotoError as _e:",
          '    _out = {"ok": False, "error": str(_e), "raw": _e.raw}',
          // 结尾必须是表达式（runPython 只返回最后一个表达式的值，赋值会得到 undefined）
          "json.dumps(_out, ensure_ascii=False)",
        ];
        const py = pyLines.join("\\n");
        return JSON.parse(pyodide.runPython(py));
      };
      // 提示词也单一来源：网页端不再自带一份，直接向 Python 要，避免两端措辞漂移。
      window.LA.photoPrompt = () => pyodide.runPython("import photo; photo.build_prompt()");
      // 公式美化也单一来源：网页端把精确值字符串交给 Python 排版（竖式分数 / √ /
      // 小数），与桌面端 core.format_math 同一份实现，保证两端一致。
      window.LA.mathHtml = (s) => {
        // Pyodide runPython 只返回最后一个“表达式”的值（return_mode="last_expr"），
        // 最后一行若是赋值语句会得到 undefined——所以结尾必须是表达式 `_h`。
        const pyLines = [
          "import format_math",
          "try:",
          "    _h = format_math.to_html(" + JSON.stringify(s ?? "") + ")",
          "except Exception as _e:",
          '    _h = format_math._escape(str(_e))',
          "_h",
        ];
        return pyodide.runPython(pyLines.join("\\n"));
      };
      window.LA.stepHtml = (s) => {
        // 同样必须以表达式结尾（runPython 只返回最后一个表达式的值），并兜底异常，
        // 保证任何情况下都返回字符串、绝不返回 undefined。
        const pyLines = [
          "import format_math",
          "try:",
          "    _h = format_math.step_html(" + JSON.stringify(s ?? "") + ")",
          "except Exception as _e:",
          '    _h = format_math._escape(str(_e))',
          "_h",
        ];
        return pyodide.runPython(pyLines.join("\\n"));
      };
      // 状态文案走 i18n（i18n.js 在 <head> 里先于本文件加载）
      laStatus(laT("engine.ready"));
      if (btn) btn.disabled = false;
    } catch (err) {
      window.LA.error = String(err);
      laStatus(laT("engine.fail") + err);
      showRetry();
    }
  })();
  // 结束后清掉去重句柄：下一次调用（重试按钮）真重跑，而不是拿旧 promise。
  bootPromise.then(() => { bootPromise = null; }, () => { bootPromise = null; });
  return bootPromise;
}
window.LA.retry = boot;
// 脚本的完成值 = boot 的 promise（vm 测试靠它 await 整个换源流程）。
window.LA._bootPromise = boot();
""".replace("__PYODIDE_SOURCES__", json.dumps(PYODIDE_MIRRORS))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    core = bundle_core()
    web = ROOT / "web"
    web_app_js = (web / "app.js").read_text(encoding="utf-8")
    ai_help_js = (web / "ai-help.js").read_text(encoding="utf-8") if (web / "ai-help.js").exists() else ""

    def _read(name):
        f = web / name
        return f.read_text(encoding="utf-8") if f.exists() else ""

    i18n_js = _read("i18n.js")
    notes_js = _read("notes.js")
    notes_page_js = _read("notes-page.js")
    examples_js = _read("examples.js")
    progress_js = _read("progress.js")
    desmos_js = _read("desmos.js") + _read("desmos-config.js")
    # 三个页面的内联样式也算进版本号：只改 CSS 时也要换 ?v，否则缓存会挡住更新
    # study-guide.html 是讲义末篇「期末复习自查」的入口页（2MB 单文件、内联
    # MathJax）。它自己没有脚本引用要靠 ?v bust，但入口链接写在 notes.js 里、
    # 页面内容也会更新，所以计入源码哈希，改它时整站版本戳一起变。
    pages_html = "".join(_read(n) for n in (
        "index.html", "notes.html", "ai-help.html", "study-guide.html"))
    favicon_bytes = (web / "favicon.ico").read_bytes() if (web / "favicon.ico").exists() else b""
    ver = _content_version(web_app_js, core, ai_help_js, i18n_js, notes_js, notes_page_js,
                           examples_js, pages_html, progress_js, desmos_js, favicon_bytes)
    (OUT / "core_bundle.js").write_text(
        "window.LA_CORE_FILES = " + json.dumps(core, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    (OUT / "index.html").write_text(
        build_index((web / "index.html").read_text(encoding="utf-8"), ver),
        encoding="utf-8",
    )
    (OUT / "app.js").write_text(
        build_app_js((web / "app.js").read_text(encoding="utf-8")),
        encoding="utf-8",
    )
    (OUT / "la-bridge.js").write_text(BRIDGE, encoding="utf-8")
    # 双语字典、示例、讲义与学习进度：主页和 AI Help 页都要用，原样复制（版本由 ?v 统一兜住）
    for name, src in (("i18n.js", i18n_js), ("notes.js", notes_js),
                      ("examples.js", examples_js), ("progress.js", progress_js)):
        if src:
            (OUT / name).write_text(src, encoding="utf-8")
    # 独立子页（AI Help / 讲义）：都不依赖 Pyodide 引擎，单独复制；
    # 脚本引用同样加 ?v 缓存 bust，保证重新部署后浏览器不会用旧脚本。
    q = f"?v={ver}" if ver else ""

    def _bust(html_text, scripts):
        for name in scripts:
            html_text = html_text.replace(
                f'<script src="{name}"></script>', f'<script src="{name}{q}"></script>')
        html_text = html_text.replace('<link rel="icon" href="favicon.ico">',
                                      f'<link rel="icon" href="favicon.ico{q}">')
        return html_text

    for page, scripts in (
        ("ai-help.html", ("i18n.js", "ai-help.js")),
        ("notes.html", ("i18n.js", "progress.js", "notes.js", "notes-page.js",
                        "desmos-config.js", "desmos.js")),
    ):
        if (web / page).exists():
            (OUT / page).write_text(
                _bust((web / page).read_text(encoding="utf-8"), scripts),
                encoding="utf-8",
            )
    for js in ("ai-help.js", "notes-page.js", "desmos.js", "desmos-config.js"):
        if (web / js).exists():
            (OUT / js).write_text((web / js).read_text(encoding="utf-8"), encoding="utf-8")
    # 期末复习自查表：MathJax 已内联、零外部脚本，原样复制即可（?v 由 notes.js
    # 里的入口链接承载，整站版本戳已把本页源码计入）。
    for solo in ("study-guide.html", "mock-exam.html"):
        if (web / solo).exists():
            sg = (web / solo).read_text(encoding="utf-8")
            sg = sg.replace('<link rel="icon" href="favicon.ico">',
                            f'<link rel="icon" href="favicon.ico{q}">')
            (OUT / solo).write_text(sg, encoding="utf-8")
    # 站点图标：原样复制，四个页面都用 ?v 引用它
    if (web / "favicon.ico").exists():
        (OUT / "favicon.ico").write_bytes((web / "favicon.ico").read_bytes())
    # 拓展讲义的附件（Hill 密码 / Markov 链原始 Project PDF）：原样复制，讲义里直接链接。
    for pdf in ("project1-cryptography.pdf", "project2-markov-chains.pdf"):
        if (web / pdf).exists():
            (OUT / pdf).write_bytes((web / pdf).read_bytes())
    # Service Worker：缓存同源 /pyodide/*，二次访问（含离线）秒开。
    # SW 的更新走浏览器自身机制（字节相同不会重新激活），不需要 ?v。
    if (web / "sw.js").exists():
        (OUT / "sw.js").write_text((web / "sw.js").read_text(encoding="utf-8"), encoding="utf-8")
    # 关掉 GitHub Pages 的 Jekyll 处理（否则以下划线开头的文件会被忽略，
    # 且 Jekyll 可能改写内容）。纯静态站不需要它。
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    print("built ->", OUT)
    print("core modules:", ", ".join(core))
    if not (OUT / "pyodide" / "pyodide.js").exists():
        print("warning: pyodide/ 未找到 —— 同源引擎不可用，只会走 CDN 兜底源。"
              "先跑 `python tools/fetch_pyodide.py` 再构建/部署。")


if __name__ == "__main__":
    main()
