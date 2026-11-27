#!/usr/bin/env python3
"""Build a single-file, offline study guide from the 37 study notes.

Reads web/notes.js (the single source of truth for all notes), extracts every
article into a compact card (lead + key formulas + bullet points), groups cards
by the TOPICS map, and inlines MathJax (tex-svg) so the result needs zero
network requests. Output: ../LA-Study-Guide.html at the workspace root.

Usage: python3 tools/build_study_guide.py
"""
import json
import pathlib
import subprocess

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
WORKSPACE = ROOT.parent
OUT = WORKSPACE / "LA-Study-Guide.html"
NOTES = ROOT / "web" / "notes.js"
# A previously built guide that already has MathJax tex-svg inlined and was
# verified to work fully offline. Reuse that payload rather than re-downloading.
MATHJAX_DONOR = WORKSPACE / "summative-review-2026-11-19.html"

# ---------------------------------------------------------------------------
# 1. Extract notes data via the standalone Node helper (require() needs a real
#    module context, so the extractor lives in its own .js file).
# ---------------------------------------------------------------------------
def extract_notes():
    raw = subprocess.run(
        ["node", str(HERE / "extract_notes.js"), str(NOTES)],
        capture_output=True, text=True, check=True,
    ).stdout
    return json.loads(raw)


# ---------------------------------------------------------------------------
# 2. Reuse the inlined MathJax payload from the verified offline guide.
# ---------------------------------------------------------------------------
def inline_mathjax():
    html = MATHJAX_DONOR.read_text(encoding="utf-8")
    start = html.find("<script>", html.find("</script>") + len("</script>"))
    end = html.find("</script>", start)
    if start < 0 or end < 0:
        raise RuntimeError("cannot locate inlined MathJax in donor HTML")
    return html[start + len("<script>"):end]


# ---------------------------------------------------------------------------
# 3. Render cards.
# ---------------------------------------------------------------------------
def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;"))


def render_card(a, idx):
    by_id = "card-" + esc(a["id"])
    math = [b for b in a["blocks"] if b["kind"] == "math"]
    uls = [b for b in a["blocks"] if b["kind"] == "ul"]
    heads = [b for b in a["blocks"] if b["kind"] == "h"]

    parts = []
    parts.append(f'<details class="card" id="{by_id}" data-idx="{idx}">')
    parts.append(f'<summary><span class="num">{idx+1:02d}</span>'
                 f'<span class="ctitle">{esc(a["title"])}</span>'
                 f'<span class="ctag">{esc(a["tag"])}</span></summary>')
    parts.append('<div class="cbody">')
    parts.append(f'<p class="lead">{esc(a["lead"])}</p>')

    if math:
        parts.append('<div class="sec-label">关键公式</div><div class="maths">')
        for b in math[:8]:  # cap per card so the guide stays scannable
            # Bare < / > in converted LaTeX (e.g. i<k) would be parsed as HTML
            # tags by the browser and break the \[...\] delimiter. HTML-escape
            # them; MathJax still reads the unescaped text via textContent.
            safe = b["value"].replace("<", "&lt;").replace(">", "&gt;")
            parts.append("\\[" + safe + "\\]")
        parts.append('</div>')

    if uls:
        bullets = []
        for u in uls:
            for li in u["value"]:
                bullets.append(li)
                if len(bullets) >= 8:
                    break
            if len(bullets) >= 8:
                break
        if bullets:
            parts.append('<div class="sec-label">要点</div><ul class="pts">')
            for li in bullets:
                # ul items are already HTML fragments (contain <b>, <a>); keep them
                parts.append(f'<li>{li}</li>')
            parts.append('</ul>')

    if heads:
        parts.append('<div class="toc-mini"><span>本节结构：</span>'
                     + " · ".join(esc(h["value"]) for h in heads[:12]) + '</div>')

    parts.append('</div></details>')
    return "\n".join(parts)


def build_html(data, mathjax):
    art_by_id = {a["id"]: a for a in data["articles"]}
    id_to_idx = {a["id"]: i for i, a in enumerate(data["articles"])}

    groups_html = []
    for g in data["topics"]:
        items = []
        for it in g["items"]:
            aid = it["id"]
            if aid and aid in art_by_id:
                items.append((aid, it["label"], art_by_id[aid]))
        if not items:
            continue
        cards = "\n".join(render_card(a, id_to_idx[aid]) for aid, _, a in items)
        groups_html.append(
            f'<section class="group" id="grp-{esc(g["group"])}">'
            f'<h2 class="gh"><span class="gh-dot"></span>{esc(g["group"])}'
            f'<span class="gcount">{len(items)} 篇</span></h2>'
            f'<div class="cards">{cards}</div></section>'
        )

    # sidebar nav
    nav = []
    for g in data["topics"]:
        cnt = sum(1 for it in g["items"] if it["id"] in art_by_id)
        if not cnt:
            continue
        nav.append(f'<a href="#grp-{esc(g["group"])}">{esc(g["group"])}'
                   f'<span>{cnt}</span></a>')

    total = len(data["articles"])

    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>线性代数 Study Guide · {total} 篇讲义速查</title>
<script>
  window.MathJax = {{
    tex: {{ inlineMath: [['\\\\(', '\\\\)'], ['$', '$']],
            displayMath: [['\\\\[', '\\\\]'], ['$$', '$$']],
            processEscapes: true }},
    svg: {{ fontCache: 'global' }},
    options: {{ skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre'] }}
  }};
</script>
<script>
{mathjax}
</script>
<style>
:root {{
  --bg:#0b0f14; --panel:#151c25; --panel2:#1b2430; --text:#e6edf3;
  --muted:#8b98a5; --border:#2a3542; --accent:#4ea1ff; --on-accent:#06121f;
  --chip:#1e2732; --shadow:0 2px 14px rgba(0,0,0,.3);
}}
:root[data-theme="light"] {{
  --bg:#ffffff; --panel:#f5f7fa; --panel2:#eef2f7; --text:#12202e;
  --muted:#5b6b7a; --border:#d5dde6; --accent:#1668d6; --on-accent:#ffffff;
  --chip:#eaf0f8; --shadow:0 2px 12px rgba(20,40,70,.08);
}}
* {{ box-sizing:border-box; }}
body {{ margin:0; background:var(--bg); color:var(--text);
  font:15px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif; }}
a {{ color:var(--accent); text-decoration:none; }}
header {{ position:sticky; top:0; z-index:20; background:var(--panel);
  border-bottom:1px solid var(--border); padding:14px 22px; }}
.hrow {{ max-width:1180px; margin:0 auto; display:flex; gap:14px; align-items:center; flex-wrap:wrap; }}
h1 {{ font-size:19px; margin:0; font-weight:700; letter-spacing:.3px; }}
.sub {{ color:var(--muted); font-size:12.5px; }}
.spacer {{ flex:1; }}
#q {{ flex:1; min-width:220px; max-width:420px; padding:9px 13px; border-radius:9px;
  border:1px solid var(--border); background:var(--bg); color:var(--text); font-size:14px; }}
#q:focus {{ outline:none; border-color:var(--accent); }}
.tbtn {{ padding:8px 13px; border-radius:9px; border:1px solid var(--border);
  background:var(--chip); color:var(--text); cursor:pointer; font-size:13px; }}
.tbtn:hover {{ border-color:var(--accent); }}
.wrap {{ max-width:1180px; margin:0 auto; padding:22px; display:grid;
  grid-template-columns:190px 1fr; gap:26px; }}
nav {{ position:sticky; top:76px; align-self:start; font-size:13px;
  display:flex; flex-direction:column; gap:2px; }}
nav a {{ display:flex; justify-content:space-between; padding:6px 10px;
  border-radius:7px; color:var(--muted); }}
nav a:hover {{ background:var(--panel2); color:var(--text); }}
nav a span {{ color:var(--muted); font-size:11px; }}
.group {{ margin-bottom:30px; }}
.gh {{ font-size:15px; margin:0 0 12px; display:flex; align-items:center; gap:9px; }}
.gh-dot {{ width:8px; height:8px; border-radius:50%; background:var(--accent); }}
.gcount {{ margin-left:auto; font-size:12px; color:var(--muted); font-weight:400; }}
.cards {{ display:flex; flex-direction:column; gap:9px; }}
.card {{ background:var(--panel); border:1px solid var(--border); border-radius:11px;
  overflow:hidden; box-shadow:var(--shadow); }}
.card[hidden] {{ display:none; }}
.card summary {{ list-style:none; cursor:pointer; padding:12px 15px;
  display:flex; gap:11px; align-items:center; }}
.card summary::-webkit-details-marker {{ display:none; }}
.card summary:hover {{ background:var(--panel2); }}
.num {{ color:var(--muted); font-variant-numeric:tabular-nums; font-size:12px; min-width:22px; }}
.ctitle {{ font-weight:600; flex:1; }}
.ctag {{ font-size:11px; color:var(--accent); background:var(--chip);
  padding:2px 9px; border-radius:20px; white-space:nowrap; }}
.cbody {{ padding:2px 16px 16px; border-top:1px solid var(--border); }}
.lead {{ color:var(--text); margin:13px 0 14px; }}
.sec-label {{ font-size:11px; letter-spacing:.5px; text-transform:uppercase;
  color:var(--muted); margin:14px 0 6px; }}
.maths {{ background:var(--panel2); border-radius:9px; padding:8px 14px;
  overflow-x:auto; }}
.maths mjx-container[display="true"] {{ margin:9px 0 !important; }}
.pts {{ margin:4px 0; padding-left:20px; }}
.pts li {{ margin:3px 0; }}
.toc-mini {{ margin-top:13px; font-size:12px; color:var(--muted); }}
.empty {{ color:var(--muted); padding:40px 10px; text-align:center; }}
footer {{ max-width:1180px; margin:0 auto; padding:8px 22px 40px;
  color:var(--muted); font-size:12px; }}
@media (max-width:760px) {{ .wrap {{ grid-template-columns:1fr; }} nav {{ display:none; }} }}
</style>
</head>
<body>
<header><div class="hrow">
  <h1>线性代数 Study Guide</h1>
  <span class="sub">{total} 篇讲义 · 离线可用</span>
  <span class="spacer"></span>
  <input id="q" type="search" placeholder="搜索知识点 / 公式 / 关键词…" autocomplete="off">
  <button class="tbtn" id="expandAll">全部展开</button>
  <button class="tbtn" id="theme">浅色</button>
</div></header>
<div class="wrap">
  <nav id="nav">{''.join(nav)}</nav>
  <main id="main">
    {''.join(groups_html)}
    <div class="empty" id="empty" hidden>没有匹配的知识点，换个关键词试试。</div>
  </main>
</div>
<footer>数据源：LA Helper 的 {total} 篇双语讲义 · 公式由 MathJax 渲染 · 单文件，零网络请求</footer>
<script>
(function(){{
  var q=document.getElementById('q'), cards=[].slice.call(document.querySelectorAll('.card')),
      groups=[].slice.call(document.querySelectorAll('.group')),
      empty=document.getElementById('empty');
  q.addEventListener('input',function(){{
    var v=q.value.trim().toLowerCase(), hits=0;
    cards.forEach(function(c){{
      var t=(c.textContent+' '+c.id).toLowerCase();
      var ok=!v||t.indexOf(v)>=0;
      c.hidden=!ok; if(ok){{hits++; if(v)c.open=true;}}
    }});
    groups.forEach(function(g){{
      var any=[].slice.call(g.querySelectorAll('.card')).some(function(c){{return !c.hidden;}});
      g.style.display=any?'':'none';
    }});
    empty.hidden=hits>0;
    if(window.MathJax&&MathJax.typesetPromise)MathJax.typesetPromise();
  }});
  document.getElementById('expandAll').addEventListener('click',function(e){{
    var open=cards.some(function(c){{return !c.open;}});
    cards.forEach(function(c){{c.open=open;}});
    e.target.textContent=open?'全部折叠':'全部展开';
  }});
  var theme=document.getElementById('theme');
  theme.addEventListener('click',function(){{
    var light=document.documentElement.getAttribute('data-theme')==='light';
    document.documentElement.setAttribute('data-theme',light?'dark':'light');
    theme.textContent=light?'浅色':'深色';
  }});
}})();
</script>
</body>
</html>
'''


def main():
    data = extract_notes()
    mathjax = inline_mathjax()
    html = build_html(data, mathjax)
    OUT.write_text(html, encoding="utf-8")
    print(f"built -> {OUT}")
    print(f"articles: {len(data['articles'])}, groups: {len(data['topics'])}")
    print(f"size: {OUT.stat().st_size / 1024 / 1024:.2f} MB")
    print(f"MathJax inlined: {len(mathjax)} chars")


if __name__ == "__main__":
    main()
