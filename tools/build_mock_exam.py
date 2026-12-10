#!/usr/bin/env python3
"""Build the final-exam mock page (single file, offline, MathJax inlined).

12 hand-written problems mirroring the teacher's Day 1-4 practice style, all
numbers verified with sympy. Answers are collapsed in <details>. Output:
web/mock-exam.html (also copied into la-preview by build_preview.py).
"""
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = ROOT / "web" / "mock-exam.html"
MATHJAX_DONOR = ROOT.parent / "summative-review-2026-11-19.html"


def inline_mathjax():
    html = MATHJAX_DONOR.read_text(encoding="utf-8")
    start = html.find("<script>", html.find("</script>") + len("</script>"))
    end = html.find("</script>", start)
    if start < 0 or end < 0:
        raise RuntimeError("cannot locate inlined MathJax in donor HTML")
    return html[start + len("<script>"):end]


DAYS = [
    ("Day 1 — Systems, vector and matrix equations", [
        ("Consider the system $x_1+x_2-x_3=1,\\;2x_1+3x_2+x_3=4,\\;3x_1+4x_2=5$.",
         "Reduce to RREF, identify pivot/free variables, give the general solution and the null-space basis.",
         "RREF: $\\begin{bmatrix}1&0&-4\\mid-1\\\\0&1&3\\mid2\\\\0&0&0\\mid0\\end{bmatrix}$. Pivots $x_1,x_2$; free $x_3=t$.",
         "$x=(-1+4t,\\,2-3t,\\,t)^{\\mathsf T}$; homogeneous: $x=t\\,(4,-3,1)^{\\mathsf T}$, so $\\operatorname{Nul}(A)=\\operatorname{span}\\{(4,-3,1)^{\\mathsf T}\\}$."),
        ("A $3\\times5$ matrix has rank $2$.",
         "(a) How many free variables does $Ax=0$ have? (b) Does $Ax=b$ have a solution for every $b\\in\\mathbb R^3$? (c) Can $Ax=b$ have a unique solution?",
         "Free $=5-2=3$.",
         "Rank $2<3$ columns spanning $\\mathbb R^3$: not onto, so some $b$ has no solution; with $3$ free variables every consistent system has infinitely many solutions — never unique."),
        ("Let $A=\\begin{bmatrix}1&3\\\\0&2\\end{bmatrix}$, $B=\\begin{bmatrix}2&0\\\\1&1\\end{bmatrix}$.",
         "Compute $AB$, $BA$ and verify $(AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}$.",
         "$AB=\\begin{bmatrix}5&3\\\\2&2\\end{bmatrix}$, $BA=\\begin{bmatrix}2&6\\\\1&5\\end{bmatrix}$ — note $AB\\neq BA$.",
         "$(AB)^{\\mathsf T}=\\begin{bmatrix}5&2\\\\3&2\\end{bmatrix}$ and $B^{\\mathsf T}A^{\\mathsf T}=\\begin{bmatrix}5&2\\\\3&2\\end{bmatrix}$ — equal. ✓"),
    ]),
    ("Day 2 — Inverses, LU and determinants", [
        ("Find an LU factorization of $A=\\begin{bmatrix}2&1&1\\\\4&3&2\\\\-2&1&0\\end{bmatrix}$, hence $\\det A$.",
         "Record the multipliers into $L$ while row-reducing $U$.",
         "$L=\\begin{bmatrix}1&0&0\\\\2&1&0\\\\-1&2&1\\end{bmatrix}$, $U=\\begin{bmatrix}2&1&1\\\\0&1&0\\\\0&0&1\\end{bmatrix}$; check $LU=A$. ✓",
         "$\\det A=$ product of diagonal of $U$ $=2\\cdot1\\cdot1=2$ ($L$ has $1$s)."),
        ("$\\det A=2$, $\\det B=-3$ for $3\\times3$ matrices. Find $\\det(2A^{\\mathsf T}B^{-1})$.",
         "Use $\\det(kA)=k^n\\det A$, $\\det(A^{\\mathsf T})=\\det A$, $\\det(B^{-1})=1/\\det B$.",
         "$2^3\\cdot\\det A\\cdot\\frac1{\\det B}=8\\cdot2\\cdot(-\\tfrac13)$.",
         "$=-\\tfrac{16}{3}$."),
        ("Use Cramer's rule to find $x_1$ for $\\;2x_1+x_2+x_3=4,\\;x_1+3x_2+2x_3=5,\\;x_1+x_2+2x_3=6$.",
         "Only column 1 is replaced.",
         "$\\det A=6$; $\\det A_1=5$ (replace column 1 by $b$).",
         "$x_1=\\tfrac{5}{6}$. (Full solution: $x=(\\tfrac56,-\\tfrac12,\\tfrac{17}{6})$ — Cramer gives just the one entry.)"),
        ("Let $A=\\begin{bmatrix}2&1&0\\\\1&3&2\\\\0&1&1\\end{bmatrix}$.",
         "Find $\\det A$, the cofactor matrix $C$, $\\operatorname{adj}(A)$, and $A^{-1}$.",
         "$\\det A=1$.",
         "$C=\\begin{bmatrix}1&-1&1\\\\-1&2&-2\\\\2&-4&5\\end{bmatrix}$; $\\operatorname{adj}(A)=C^{\\mathsf T}=\\begin{bmatrix}1&-1&2\\\\-1&2&-4\\\\1&-2&5\\end{bmatrix}$; since $\\det A=1$, $A^{-1}=\\operatorname{adj}(A)$. ✓"),
    ]),
    ("Day 3 — Spaces, bases and transformations", [
        ("Determine whether each set is a subspace of $\\mathbb R^2$: $\\;W_1=\\{(x,y):x-2y=0\\}$, $\\;W_2=\\{(x,y):xy=1\\}$.",
         "Check: contains $0$? closed under $+$ and scalar?",
         "$W_1$ is a subspace: homogeneous equation, contains $0$, closed.",
         "$W_2$ is not: $(0,0)\\notin W_2$ (also $1+1\\neq1$, not closed under $+$)."),
        ("$A=\\begin{bmatrix}1&2&1&3\\\\2&4&1&4\\\\3&6&2&7\\end{bmatrix}$. Find bases for Col, Row, Nul; give rank and nullity.",
         "RREF first; Col basis uses the ORIGINAL pivot columns.",
         "RREF $=\\begin{bmatrix}1&2&0&1\\\\0&0&1&2\\\\0&0&0&0\\end{bmatrix}$, pivots in columns 1, 3.",
         "Col: $\\{(1,2,3)^{\\mathsf T},(1,1,2)^{\\mathsf T}\\}$; Row: $\\{(1,2,0,1),(0,0,1,2)\\}$; Nul: $x_2=s,x_4=t\\Rightarrow\\{(-2,1,0,0)^{\\mathsf T},(-1,0,-2,1)^{\\mathsf T}\\}$; rank $=2$, nullity $=2$, $2+2=4$. ✓"),
        ("$B=\\{(2,1),(1,3)\\}$, $C=\\{(1,0),(1,1)\\}$, $[x]_B=(3,-1)$.",
         "(a) Find $x$ in standard coordinates. (b) Find $P_{C\\leftarrow B}$ and $[x]_C$.",
         "$x=3(2,1)-(1,3)=(5,0)^{\\mathsf T}$.",
         "$P_B=\\begin{bmatrix}2&1\\\\1&3\\end{bmatrix}$, $P_C=\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$, $P_{C\\leftarrow B}=P_C^{-1}P_B=\\begin{bmatrix}1&-2\\\\1&3\\end{bmatrix}$; $[x]_C=(5,0)^{\\mathsf T}$. Check: $5(1,0)+0\\cdot(1,1)=(5,0)^{\\mathsf T}$. ✓"),
        ("$T:\\mathbb R^2\\to\\mathbb R^2$ with $T(1,1)=(3,1)$ and $T(1,-1)=(1,3)$.",
         "(a) Find the standard matrix $A$. (b) Find $T(3,1)$. (c) Is $T$ one-to-one? onto?",
         "$V=[v_1\\,v_2]$ $W=[T(v_1)\\,T(v_2)]$, $A=WV^{-1}=\\tfrac12\\begin{bmatrix}4&2\\\\4&-2\\end{bmatrix}$.",
         "$A=\\begin{bmatrix}2&1\\\\2&-1\\end{bmatrix}$; $T(3,1)=(7,5)^{\\mathsf T}$; $\\det A=-4\\neq0\\Rightarrow$ invertible $\\Rightarrow$ one-to-one AND onto."),
        ("$T:\\mathbb R^3\\to\\mathbb R^2$, $S:\\mathbb R^2\\to\\mathbb R^3$. Can $S\\circ T:\\mathbb R^3\\to\\mathbb R^3$ be one-to-one?",
         "Think about rank and kernel dimensions — no matrices needed.",
         "$(S\\circ T)$ has standard matrix $BA$ with $\\operatorname{rank}\\le\\min(m_B,n)=2<3$.",
         "Rank $<3\\Rightarrow\\dim\\ker\\ge1\\Rightarrow$ nontrivial $\\ker\\Rightarrow$ not one-to-one. (General rule: $T:\\mathbb R^n\\to\\mathbb R^m$ one-to-one needs $n\\le m$.)"),
    ]),
    ("Day 4 — Eigenvalues, diagonalization, complex eigenvalues", [
        ("$A=\\begin{bmatrix}3&1\\\\1&3\\end{bmatrix}$. Find the eigenvalues and eigenvectors.",
         "Characteristic polynomial first.",
         "$p(\\lambda)=\\lambda^2-6\\lambda+8=(\\lambda-4)(\\lambda-2)$.",
         "$\\lambda=4$: $v=(1,1)^{\\mathsf T}$; $\\lambda=2$: $v=(-1,1)^{\\mathsf T}$. $AM=GM=1$ for each — diagonalizable."),
        ("Diagonalise $A=\\begin{bmatrix}3&1\\\\1&3\\end{bmatrix}$ and compute $A^2$ using $A^k=PD^kP^{-1}$.",
         "Order $D$'s entries to match $P$'s columns.",
         "$P=\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}$, $D=\\operatorname{diag}(4,2)$; $P^{-1}=\\tfrac12\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}$.",
         "$A^2=PD^2P^{-1}=\\begin{bmatrix}10&6\\\\6&10\\end{bmatrix}$. Verify directly: $A^2=\\begin{bmatrix}10&6\\\\6&10\\end{bmatrix}$. ✓"),
        ("$A=\\begin{bmatrix}2&-1\\\\1&2\\end{bmatrix}$.",
         "(a) Show the eigenvalues are complex. (b) Write $A\\sim r\\cdot$rotation and give $r,\\theta$. (c) What does $A^k$ do geometrically?",
         "$\\operatorname{tr}=4$, $\\det=5$: $\\lambda^2-4\\lambda+5=0$, discriminant $16-20=-4<0$.",
         "$\\lambda=2\\pm i$; $C=\\begin{bmatrix}2&-1\\\\1&2\\end{bmatrix}$ — already in canonical form: $r=\\sqrt5$, $\\theta=\\operatorname{atan2}(1,2)=\\tan^{-1}(1/2)\\approx26.57^{\\circ}$ ($a>0$, no quadrant fix needed). $A^k=r^k\\begin{bmatrix}\\cos k\\theta&-\\sin k\\theta\\\\sin k\\theta&\\cos k\\theta\\end{bmatrix}$: each step scales by $\\sqrt5$ and rotates $26.57^{\\circ}$."),
    ]),
]


def build_html():
    parts = []
    qn = 0
    for day, questions in DAYS:
        blocks = []
        for stem, ask, sol1, sol2 in questions:
            qn += 1
            blocks.append(
                f'<div class="q"><div class="qt"><b>Q{qn}.</b> {stem}<br>{ask}</div>'
                f'<details><summary>Solution</summary>'
                f'<p>{sol1}</p><p>{sol2}</p></details></div>'
            )
        parts.append(f'<h2>{day}</h2>\n' + "\n".join(blocks))
    body = "\n".join(parts)
    head = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Final Exam Mock — Linear Algebra</title>
<script>window.MathJax = { tex: { inlineMath: [["$","$"],["\\\\(","\\\\)"]], displayMath: [["$$","$$"],["\\\\[","\\\\]"]] } };</script>
<script>
"""
    tail = """
</script>
<style>
:root { --ink: #1c2733; --muted: #5b6b7b; --accent: #2e6ca8; --line: #dde5ee; }
html, body { margin: 0; padding: 0; }
body { font-family: -apple-system, "Helvetica Neue", "PingFang SC", "Segoe UI", sans-serif;
       font-size: 15px; line-height: 1.55; color: var(--ink); background: #fff; }
.wrap { max-width: 820px; margin: 0 auto; padding: 28px 20px 48px; }
h1 { font-size: 22px; margin: 0 0 4px; color: var(--accent); }
.intro { color: var(--muted); font-size: 13.5px; margin: 0 0 22px; }
h2 { font-size: 17px; margin: 30px 0 10px; padding: 6px 10px;
     background: #eef3f9; border-left: 3px solid var(--accent); border-radius: 3px; }
.q { margin: 0 0 14px; padding: 12px 14px; border: 1px solid var(--line); border-radius: 8px; }
.qt { margin-bottom: 6px; }
details { margin-top: 6px; }
summary { cursor: pointer; color: var(--accent); font-weight: 600; font-size: 13.5px;
          user-select: none; }
details[open] { background: #f7fafd; border-radius: 6px; padding: 8px 12px; margin: 8px -4px -2px; }
details p { margin: 6px 0; }
.muted { color: var(--muted); font-size: 13px; margin-top: 26px; }
@media print { details { display: block; } summary { display: none; } }
</style>
</head>
<body>
<div class="wrap">
<h1>Final Exam Mock — Linear Algebra</h1>
<p class="intro">12 problems mirroring the Day 1–4 practice style. Work each one on paper first, then open the solution. All answers verified with symbolic computation.</p>
""" + body + """
<p class="muted">Stuck on a concept? Open the <a href="notes.html#final-review">self-check sheet</a> or search the notes. Found an error? <a href="https://github.com/Franky100-pig/LA-Helper/issues/new">Open an issue</a>.</p>
</div>
</body>
</html>
"""
    return head + inline_mathjax() + tail


if __name__ == "__main__":
    OUT.write_text(build_html(), encoding="utf-8")
    print(f"built -> {OUT} ({OUT.stat().st_size/1e6:.2f} MB)")
