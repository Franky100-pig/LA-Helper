#!/usr/bin/env python3
"""Build a one-page A4 exam cheat sheet (offline, MathJax inlined).

Content hand-curated to match the teacher's Final Review PPT (Day 1-4):
systems/REF-RREF, LU, determinants/adjugate/Cramer, spaces/bases/transforms,
eigenvalues/AM-GM multiplicity/diagonalization/complex eigenvalues.
Orthogonality & least squares are NOT in the teacher's review — excluded.
Output: ../LA-Cheat-Sheet.html. Usage: python3 tools/build_cheat_sheet.py
"""
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
WORKSPACE = ROOT.parent
OUT = WORKSPACE / "LA-Cheat-Sheet.html"
MATHJAX_DONOR = WORKSPACE / "summative-review-2026-11-19.html"


def inline_mathjax():
    html = MATHJAX_DONOR.read_text(encoding="utf-8")
    start = html.find("<script>", html.find("</script>") + len("</script>"))
    end = html.find("</script>", start)
    if start < 0 or end < 0:
        raise RuntimeError("cannot locate inlined MathJax in donor HTML")
    return html[start + len("<script>"):end]


SECTIONS = [
    ("D1 · REF / RREF / pivots 行化简", [
        "RREF: leading entries are $1$, only nonzero in column; #pivots $=\\operatorname{rank}$",
        "Free variables $=n-\\operatorname{rank}$; nontrivial $Ax=0\\iff$ free vars exist",
        "General solution: $x=x_p+x_n$; Nul basis: set one free var $=1$, others $0$",
        "Example: free $x_3\\Rightarrow x=(-1+7t,\\,2-3t,\\,t)^{\\mathsf T}$, Nul span $(7,-3,1)^{\\mathsf T}$",
    ]),
    ("D1 · Vector equations & independence 向量方程与无关", [
        "$x_1a_1+\\cdots+x_na_n=b$ — same as $Ax=b$; consistent $\\iff b\\in\\operatorname{Col}(A)$",
        "Independent $\\iff Ax=0$ only trivial; $p>n$ vectors in $\\mathbb R^n\\Rightarrow$ dependent",
        "Basis $=$ independent $+$ spans; Col basis $=$ pivot columns of original $A$",
    ]),
    ("D1 · Matrix operations 矩阵运算", [
        "$(AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}$; $(AB)^{-1}=B^{-1}A^{-1}$; $(A^{-1})^{\\mathsf T}=(A^{\\mathsf T})^{-1}$",
        "$2\\times2$ inverse: $A^{-1}=\\tfrac1{ad-bc}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}$",
    ]),
    ("D2 · Invertibility 可逆矩阵定理 ($n\\times n$)", [
        "All equivalent: invertible $\\iff\\det\\neq0\\iff\\operatorname{rank}=n\\iff$ columns indep $\\iff Ax=0$ only trivial $\\iff\\operatorname{Col}(A)=\\mathbb R^n\\iff0$ not an eigenvalue",
    ]),
    ("D2 · LU factorization LU 分解 ★", [
        "$A=LU$: $U=$ REF of $A$ (no swaps); $L$ unit lower triangular",
        "Recording: subtracting $m\\cdot$ row $j$ from row $i$ $\\Rightarrow$ put $m$ into $L_{ij}$",
        "Solve $Ax=b$ as two triangular systems: $Ly=b$ (forward), then $Ux=y$ (back) — reuses $LU$ for every new $b$",
        "$\\det A=$ product of diagonal of $U$ ($L$ has $1$s on diagonal)",
        "Row swaps needed $\\Rightarrow PA=LU$",
    ]),
    ("D2 · Determinants 行列式", [
        "$\\det\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}=ad-bc$; expand along the row/col with most zeros: $\\det A=\\sum_j(-1)^{i+j}a_{ij}M_{ij}$",
        "Row ops: swap $\\to\\times(-1)$; row $\\times c\\to\\det\\times c$; add multiple $\\to$ unchanged; triangular $\\to$ diagonal product",
        "$\\det(AB)=\\det A\\,\\det B$; $\\det(A^{\\mathsf T})=\\det A$; $\\det(A^{-1})=1/\\det A$; $\\det(kA)=k^n\\det A$",
        "$|\\det A|=$ area scale; $\\det<0$ flips orientation",
    ]),
    ("D2 · Adjugate & Cramer 伴随与克拉默", [
        "$C_{ij}=(-1)^{i+j}M_{ij}$ (delete row $i$, col $j$); $\\operatorname{adj}(A)=C^{\\mathsf T}$",
        "$A\\cdot\\operatorname{adj}(A)=\\det A\\cdot I$; so $A^{-1}=\\operatorname{adj}(A)/\\det A$",
        "Cramer: $x_j=\\dfrac{\\det A_j}{\\det A}$ ($A_j$ = column $j$ replaced by $b$); $\\det A=0\\Rightarrow$ no unique $x_j$",
    ]),
    ("D3 · Subspaces & three spaces 子空间", [
        "Subspace: contains $0$, closed under $+$ and scalar; $x+y+z=0$ yes, $=1$ no",
        "Col basis $=$ pivot columns of ORIGINAL $A$; Row basis $=$ nonzero rows of RREF; Nul basis $=$ special solutions",
        "$\\operatorname{rank}+\\operatorname{nullity}=n$; rank vs $n$: one-to-one; rank vs $m$: onto",
    ]),
    ("D3 · Coordinates & change of basis 换基", [
        "$x=P_B[x]_B$; $[x]_C=P_{C\\leftarrow B}[x]_B$, $P_{C\\leftarrow B}=P_C^{-1}P_B$; $P_{B\\leftarrow C}=(P_{C\\leftarrow B})^{-1}$",
    ]),
    ("D3 · Linear transformations 线性变换", [
        "Standard matrix: columns $=T(e_1),\\dots,T(e_n)$; $\\ker T=\\operatorname{Nul}(A)$, $\\operatorname{im}T=\\operatorname{Col}(A)$; $\\dim\\ker+\\dim\\operatorname{im}=n$",
        "Given $T(v_i)$ for a basis $\\{v_i\\}$: $A=[T(v_1)\\cdots T(v_n)]\\,[v_1\\cdots v_n]^{-1}$",
        "One-to-one $\\iff\\ker T=\\{0\\}$; onto $\\iff\\operatorname{im}T=\\mathbb R^m$; $(T\\circ S)\\leftrightarrow AB$ ($S$ first)",
    ]),
    ("D4 · Eigenvalues 特征值 ★", [
        "$\\det(A-\\lambda I)=0$; eigenvector: solve $(A-\\lambda I)v=0$",
        "$2\\times2$: $\\lambda^2-(\\operatorname{tr}A)\\lambda+\\det A=0$; $\\lambda_{1,2}=\\tfrac{\\operatorname{tr}\\pm\\sqrt{\\operatorname{tr}^2-4\\det}}2$; $\\lambda_1+\\lambda_2=\\operatorname{tr}$, $\\lambda_1\\lambda_2=\\det$",
        "Triangular: eigenvalues $=$ diagonal entries; distinct-$\\lambda$ eigenvectors automatically independent",
    ]),
    ("D4 · Multiplicity: AM vs GM 重数 ★", [
        "$AM(\\lambda)=$ multiplicity of $\\lambda$ as a root of $p(\\lambda)$; $\\sum AM=n$",
        "$GM(\\lambda)=\\dim$ eigenspace $=$ #free vars of $(A-\\lambda I)=n-\\operatorname{rank}(A-\\lambda I)$",
        "$GM\\le AM$ always; $AM=1\\Rightarrow GM=1$ (simple root is safe)",
        "Example: $\\begin{bmatrix}2&1\\\\0&2\\end{bmatrix}$: $p(\\lambda)=(\\lambda-2)^2$, $AM=2$; $\\operatorname{rank}(A-2I)=1\\Rightarrow GM=1$; only $(1,0)^{\\mathsf T}$ direction $\\Rightarrow$ NOT diagonalizable",
    ]),
    ("D4 · Diagonalization 对角化 ★", [
        "Steps: $\\lambda$'s from $p(\\lambda)\\to$ $GM$ eigenvectors each $\\to P=[v_1\\cdots v_n]$, $D=\\operatorname{diag}(\\lambda)$ in the SAME column order; verify $AP=PD$",
        "Diagonalizable $\\iff\\sum GM=n\\iff$ every $GM=AM\\iff n$ independent eigenvectors",
        "$A^k=PD^kP^{-1}$; $x=\\sum c_iv_i\\Rightarrow A^kx=\\sum c_i\\lambda_i^kv_i$",
        "Similar $A\\sim B$: same char. poly, eigenvalues, $\\det$, trace, rank (converse false)",
    ]),
    ("D4 · Complex eigenvalues 复特征值 ($2\\times2$, $\\operatorname{tr}^2-4\\det<0$)", [
        "$\\lambda=a\\pm bi$; $A\\sim C=\\begin{bmatrix}a&-b\\\\b&a\\end{bmatrix}=r\\cdot$rotation, $r=\\sqrt{a^2+b^2}$, $\\theta=\\operatorname{atan2}(b,a)$",
        "$A^k=r^k\\begin{bmatrix}\\cos k\\theta&-\\sin k\\theta\\\\\\sin k\\theta&\\cos k\\theta\\end{bmatrix}$",
        "$\\operatorname{atan2}$: $\\alpha=\\tan^{-1}(b/a)$; $a>0:\\theta=\\alpha$; $a<0:\\theta=180^{\\circ}-\\alpha$; $a=0$: $b>0\\to90^{\\circ}$, $b<0\\to-90^{\\circ}$",
    ]),
]


def build_html():
    parts = []
    for title, items in SECTIONS:
        lis = "\n".join(f"<li>{it}</li>" for it in items)
        parts.append(f'<div class="sec"><h2>{title}</h2><ul>{lis}</ul></div>')
    body = "\n".join(parts)
    head = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Linear Algebra Cheat Sheet</title>
<script>window.MathJax = { tex: { inlineMath: [["$","$"],["\\\\(","\\\\)"]] } };</script>
<script>
"""
    tail = """
</script>
<style>
@page { size: A4; margin: 0; }
html, body { margin: 0; padding: 0; }
body {
  font-family: -apple-system, "Helvetica Neue", "PingFang SC", "Segoe UI", sans-serif;
  font-size: 13px; line-height: 1.32; color: #111; background: #fff;
}
.sheet { width: 198mm; padding: 5mm 6mm; box-sizing: border-box;
         columns: 3; column-gap: 3.2mm; }
h1 { font-size: 17px; margin: 0 0 1.6mm; text-align: center; letter-spacing: .2px;
     color: #123a63; border-bottom: 1px solid #123a63; padding-bottom: 1mm; }
h2 { font-size: 13px; margin: 1.4mm 0 .9mm; padding: 1.5px 4px;
     background: #eef2f8; border-left: 2px solid #3a6aa5; break-after: avoid; }
ul { margin: .5mm 0; padding-left: 9px; }
li { margin: 0 0 .5mm; }
b { color: #123a63; }
sub, sup { line-height: 0; }
@media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="sheet">
<h1>Linear Algebra Cheat Sheet — through eigenvalues &amp; diagonalization</h1>
""" + body + """
</div>
</body>
</html>
"""
    return head + inline_mathjax() + tail


if __name__ == "__main__":
    OUT.write_text(build_html(), encoding="utf-8")
    print(f"built -> {OUT} ({OUT.stat().st_size/1e6:.2f} MB)")
