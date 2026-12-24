"use strict";
/* 线代难点小讲义：中英两套，按语言取。
 *
 * 内容放在这里（会打包进静态预览版）；样式见 index.html 的 .notes-body / .note-*。
 * blocks 里每一项：字符串 = 段落；{h} 小标题；{ul} 项目符号；{formula} 公式块；
 * {tip} 提示块。内容是自己写的静态文案，直接当 HTML 用（所以 < 写成 &lt;）。
 *
 * 两种语言用同一个 id，切换语言时按 id 重画即可。
 */

// ---- 讲义交互图：在 Desmos 里嵌可拖拽 / 缩放的绘图计算器 --------------------
// 全篇共 14 张图（变换、特征值、基、相似、换基、点积、投影、Gram-Schmidt、
// 复特征值…），每张跟着对应讲义渲染。引擎是 Desmos，key 在
// web/desmos-config.js 配置（本地预览用官方 demo key，部署需填自己的免费 key）。
// 写图时记住 Desmos 的两个保留语义：变量名只能是单个字母（x1 会被当成多个变量、
// 直接报 "Too many variables"），"r=..." 会被当成极坐标方程画出一个圆。
// 图形数据存到 window.LA_NOTES._desmos，每个 DOM 节点用 data-desmos-idx 指向其中一项。
// viewport 写「数学范围」，Desmos 会把它整体拉伸铺满约 1.76:1 的容器；讲角度 / 垂直 /
// 正交的图必须带 squareUnits:true（desmos.js 按容器比例重算横轴），否则 90° 会被画扁。
// 函数图像（如 charpoly）故意用不等比例，不要加这个开关。
function _dx(latex, extra) { return Object.assign({ latex: latex }, extra || {}); }
// 渲染小工具：Desmos 里 bare "polygon(...)" 与参数曲线 "(x(t),y(t)){...}" 都会报警告、实际不画出来；
// 只有 \operatorname{polygon}(...)（线段/多边形）、点 (x,y)、显式方程才可靠渲染。所以：
//   _seg(x1,y1,x2,y2) 用 \operatorname{polygon} 画线段/向量；_fill(pts) 画填充多边形。
function _seg(x1, y1, x2, y2) {
  return "\\operatorname{polygon}((" + x1 + "," + y1 + "),(" + x2 + "," + y2 + "))";
}
function _fill(pts) {
  return "\\operatorname{polygon}(" + pts + ")";
}

function _lg(zh, en) { return { zh: zh, en: en }; }

// 线性变换：用滑块 a,b,c,d 操控矩阵 [[a,b],[c,d]]，看网格与基向量被怎么拉扯。
// 背景网格是原始坐标系；彩色平行四边形 = 单位正方形被变换后的像，|det A| = 它的面积。
function _desmosGridWarp() {
  var exps = [
    _dx("a=1.2", { id: "a", slider: { min: -2, max: 2, step: 0.1 } }),
    _dx("b=0.6", { id: "b", slider: { min: -2, max: 2, step: 0.1 } }),
    _dx("c=-0.4", { id: "c", slider: { min: -2, max: 2, step: 0.1 } }),
    _dx("d=1.1", { id: "d", slider: { min: -2, max: 2, step: 0.1 } })
  ];
  // 只画 ±1 两条参照网格线：看得出网格被拉扯，又不至于铺满整屏喧宾夺主。
  for (var k = -1; k <= 1; k++) {
    if (k === 0) continue;
    exps.push(_dx("(x-(" + k + "*a))*d-(y-(" + k + "*c))*b=0",
      { id: "gv" + k, color: "#9aa4ae", lineOpacity: 0.3, lineWidth: 1 }));
    exps.push(_dx("(x-(" + k + "*b))*c-(y-(" + k + "*d))*a=0",
      { id: "gh" + k, color: "#9aa4ae", lineOpacity: 0.3, lineWidth: 1 }));
  }
  exps.push(
    _dx(_fill("(0,0),(a,c),(a+b,c+d),(b,d)"), { id: "sq", color: "#4ea1ff", fillOpacity: 0.16, lineWidth: 2 }),
    _dx(_seg(0, 0, 1, 0), { id: "e1", color: "#9aa4ae", lineWidth: 2 }),
    _dx(_seg(0, 0, 0, 1), { id: "e2", color: "#9aa4ae", lineWidth: 2 }),
    _dx(_seg(0, 0, "a", "c"), { id: "ae1", color: "#c74440", lineWidth: 4 }),
    _dx("(a,c)", { id: "ae1p", color: "#c74440", pointSize: 8, label: "Ae₁", showLabel: true }),
    _dx(_seg(0, 0, "b", "d"), { id: "ae2", color: "#388c46", lineWidth: 4 }),
    _dx("(b,d)", { id: "ae2p", color: "#388c46", pointSize: 8, label: "Ae₂", showLabel: true })
  );
  return {
    viewport: { xmin: -2.6, xmax: 2.6, ymin: -2.4, ymax: 2.4 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#4ea1ff", "蓝：单位正方形的像（面积 = |det A|）"],
      ["#c74440", "红：Ae₁（A 的第 1 列）"],
      ["#388c46", "绿：Ae₂（A 的第 2 列）"],
      ["#9aa4ae", "灰：原基向量 e₁、e₂"]
    ], [
      ["#4ea1ff", "Blue: image of the unit square (area = |det A|)"],
      ["#c74440", "Red: Ae₁ (column 1 of A)"],
      ["#388c46", "Green: Ae₂ (column 2 of A)"],
      ["#9aa4ae", "Grey: original basis vectors e₁, e₂"]
    ]),
    expressions: exps
  };
}

// 特征值：固定矩阵 A = [[2,1],[1,2]]。红 / 绿两条线是特征方向所在（y=x / y=-x）：
// 红线上的 (1,1) 被 A 一乘只是沿红线拉长 3 倍，绿线上的 (1,-1) 的像仍落在绿线上。
// 灰色向量 (1,0) 的像（蓝）方向变了 —— 它就不是特征向量。
function _desmosEigen() {
  return {
    viewport: { xmin: -3.2, xmax: 3.2, ymin: -3.4, ymax: 3.8 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#c74440", "红：特征向量 v=(1,1)，Av=(3,3)=3v"],
      ["#388c46", "绿：特征向量 w=(1,−1)，Aw=w（不变）"],
      ["#2d70b3", "蓝：普通向量 u=(1,0) 的像 Au=(2,1)，方向变了"]
    ], [
      ["#c74440", "Red: eigenvector v=(1,1), with Av=(3,3)=3v"],
      ["#388c46", "Green: eigenvector w=(1,−1), with Aw=w (unchanged)"],
      ["#2d70b3", "Blue: image Au=(2,1) of an ordinary vector u=(1,0) — direction changed"]
    ]),
    expressions: [
      _dx("y=x", { id: "le1", color: "#c74440", lineWidth: 2 }),
      _dx("y=-x", { id: "le2", color: "#388c46", lineWidth: 2 }),
      _dx(_seg(0, 0, 1, 0), { id: "v1", color: "#9aa4ae" }),
      _dx("(1,0)", { id: "v1p", color: "#9aa4ae", pointSize: 7, label: "u", showLabel: true }),
      _dx(_seg(0, 0, 2, 1), { id: "v1i", color: "#2d70b3" }),
      _dx("(2,1)", { id: "v1ip", color: "#2d70b3", pointSize: 8, label: "Au", showLabel: true }),
      _dx(_seg(0, 0, 1, 1), { id: "v2", color: "#c74440" }),
      _dx("(1,1)", { id: "v2p", color: "#c74440", pointSize: 8, label: "v", showLabel: true }),
      _dx(_seg(0, 0, 3, 3), { id: "v2i", color: "#c74440" }),
      _dx("(3,3)", { id: "v2ip", color: "#c74440", pointSize: 9, label: "Av", showLabel: true }),
      _dx(_seg(0, 0, 1, -1), { id: "v3", color: "#388c46" }),
      _dx("(1,-1)", { id: "v3p", color: "#388c46", pointSize: 8, label: "w=Aw", showLabel: true })
    ]
  };
}

// 基与维数：用滑块 a,b,c,d 定义向量 u=(a,b)、v=(c,d)，蓝平行四边形 = 它们张成的区域。
// 把 u、v 拖到共线（det=0）时，平行四边形塌成一条线 —— 这就是「线性相关、撑不满平面」。
function _desmosSpan() {
  return {
    viewport: { xmin: -1, xmax: 4, ymin: -2.6, ymax: 2.6 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#c74440", "红：u=(a,b)"],
      ["#388c46", "绿：v=(c,d)"],
      ["#4ea1ff", "蓝：系数都在 0~1 时的组合（面积 = |det|）"]
    ], [
      ["#c74440", "Red: u=(a,b)"],
      ["#388c46", "Green: v=(c,d)"],
      ["#4ea1ff", "Blue: combinations with both coefficients in [0,1] (area = |det|)"]
    ]),
    expressions: [
      _dx("a=1", { id: "a", slider: { min: -2, max: 2, step: 0.1 } }),
      _dx("b=1", { id: "b", slider: { min: -2, max: 2, step: 0.1 } }),
      _dx("c=2", { id: "c", slider: { min: -2, max: 2, step: 0.1 } }),
      _dx("d=-1", { id: "d", slider: { min: -2, max: 2, step: 0.1 } }),
      _dx(_fill("(0,0),(a,b),(a+c,b+d),(c,d)"), { id: "sp", color: "#4ea1ff", fillOpacity: 0.18 }),
      _dx(_seg(0, 0, "a", "b"), { id: "u", color: "#c74440", lineWidth: 3 }),
      _dx("(a,b)", { id: "up", color: "#c74440", pointSize: 9, label: "u", showLabel: true }),
      _dx(_seg(0, 0, "c", "d"), { id: "v", color: "#388c46", lineWidth: 3 }),
      _dx("(c,d)", { id: "vp", color: "#388c46", pointSize: 9, label: "v", showLabel: true })
    ]
  };
}

// 正交变换（旋转）：旋转矩阵 R(θ)=[[cosθ,−sinθ],[sinθ,cosθ]] 保持长度与角度不变。
// 灰 = 原基向量 e₁,e₂ 与向量 v；红/绿/蓝虚线 = 旋转后的像。拖 θ 看整组绕原点刚性转动。
function _desmosRotate() {
  return {
    viewport: { xmin: -1.45, xmax: 1.45, ymin: -1.45, ymax: 1.45 },
    squareUnits: true,
    options: { expressionsCollapsed: true, degreeMode: true },
    legend: _lg([
      ["#9aa4ae", "灰：原来的基向量 e₁、e₂"],
      ["#c74440", "红：旋转后的 Re₁"],
      ["#388c46", "绿：旋转后的 Re₂"],
      ["#2d70b3", "蓝：向量 v（实线）与它的像 Rv（虚线/点）"],
      ["#c9d1d9", "细圆：单位圆（长度为 1 的终点轨迹）"]
    ], [
      ["#9aa4ae", "Grey: original basis vectors e₁, e₂"],
      ["#c74440", "Red: rotated Re₁"],
      ["#388c46", "Green: rotated Re₂"],
      ["#2d70b3", "Blue: vector v (solid) and its image Rv (dashed/dot)"],
      ["#c9d1d9", "Thin circle: unit circle (tips of all unit vectors)"]
    ]),
    expressions: [
      _dx("k=30", { id: "k", slider: { min: 0, max: 360, step: 5 } }),
      _dx("x^2+y^2=1", { id: "circ", color: "#c9d1d9", lineOpacity: 0.45, lineWidth: 1 }),
      _dx(_seg(0, 0, 1, 0), { id: "e1", color: "#9aa4ae", lineWidth: 2 }),
      _dx(_seg(0, 0, 0, 1), { id: "e2", color: "#9aa4ae", lineWidth: 2 }),
      _dx(_seg(0, 0, "\\cos(k)", "\\sin(k)"), { id: "re1", color: "#c74440", lineWidth: 3 }),
      _dx("(\\cos(k),\\sin(k))", { id: "re1p", color: "#c74440", pointSize: 8, label: "Re₁", showLabel: true }),
      _dx(_seg(0, 0, "\\cos(k+90)", "\\sin(k+90)"), { id: "re2", color: "#388c46", lineWidth: 3 }),
      _dx("(\\cos(k+90),\\sin(k+90))", { id: "re2p", color: "#388c46", pointSize: 8, label: "Re₂", showLabel: true }),
      _dx(_seg(0, 0, "\\cos(45)", "\\sin(45)"), { id: "v", color: "#2d70b3", lineWidth: 3 }),
      _dx("(\\cos(45),\\sin(45))", { id: "vp", color: "#2d70b3", pointSize: 7 }),
      _dx(_seg(0, 0, "\\cos(k+45)", "\\sin(k+45)"), { id: "rv", color: "#2d70b3", lineStyle: "DASHED", lineWidth: 4 }),
      _dx("(\\cos(k+45),\\sin(k+45))", { id: "rvp", color: "#2d70b3", pointSize: 9, label: "Rv", showLabel: true })
    ]
  };
}

// det = 0 → 平面塌成线：A=[[1,1],[0,b]]，det(A)=b，两列 c₁=(1,0)、c₂=(1,b)。
// 初始 b=1 是一个清清楚楚的平行四边形（det=1）；把 b 拖到 0，c₂ 和 c₁ 共线，
// 平行四边形塌成一条线段（面积 0）——降维、信息丢、不可逆。
function _desmosCollapse() {
  return {
    viewport: { xmin: -1.2, xmax: 2.8, ymin: -1.8, ymax: 1.8 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#4ea1ff", "蓝：单位正方形的像（面积 = |det A| = |b|）"],
      ["#c74440", "红：c₁=(1,0)"],
      ["#388c46", "绿：c₂=(1,b)"]
    ], [
      ["#4ea1ff", "Blue: image of the unit square (area = |det A| = |b|)"],
      ["#c74440", "Red: c₁=(1,0)"],
      ["#388c46", "Green: c₂=(1,b)"]
    ]),
    expressions: [
      _dx("b=1", { id: "b", slider: { min: -1.5, max: 1.5, step: 0.1 } }),
      _dx(_fill("(0,0),(1,0),(2,b),(1,b)"), { id: "par", color: "#4ea1ff", fillOpacity: 0.18 }),
      _dx(_seg(0, 0, 1, 0), { id: "c1", color: "#c74440", lineWidth: 3 }),
      _dx("(1,0)", { id: "c1p", color: "#c74440", pointSize: 8, label: "c₁", showLabel: true }),
      _dx(_seg(0, 0, 1, "b"), { id: "c2", color: "#388c46", lineWidth: 3 }),
      _dx("(1,b)", { id: "c2p", color: "#388c46", pointSize: 8, label: "c₂", showLabel: true })
    ]
  };
}

// 三个空间里的两个：A=[[1,1],[1,1]] 的列空间与零空间。蓝线 = Col(A)（一切像都落在 y=x），
// 粗蓝段是单位正方形的像；红线 = Nul(A)（y=−x 上的向量被压成 0）。
function _desmosSubspaces() {
  return {
    viewport: { xmin: -2.2, xmax: 2.2, ymin: -2.2, ymax: 2.2 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#2d70b3", "蓝线：列空间 Col(A)（所有 A·x 只能落在 y=x 上）"],
      ["#c74440", "红线：零空间 Nul(A)（y=−x 上的输入被压成 0）"],
      ["#388c46", "绿箭头：输入 x=(1,0) 的像 Ax=(1,1)"],
      ["#9aa4ae", "灰虚线：示例输入 x=(1,0)；红虚线：x=(1,−1) 被压成 0"]
    ], [
      ["#2d70b3", "Blue line: column space Col(A) (every output Ax lands on y=x)"],
      ["#c74440", "Red line: null space Nul(A) (inputs on y=−x are crushed to 0)"],
      ["#388c46", "Green arrow: image Ax=(1,1) of the sample input x=(1,0)"],
      ["#9aa4ae", "Grey dashed: sample input x=(1,0); red dashed: x=(1,−1) crushed to 0"]
    ]),
    expressions: [
      _dx("y=x", { id: "col", color: "#2d70b3", lineWidth: 3, label: "Col(A)", showLabel: true }),
      _dx("y=-x", { id: "nul", color: "#c74440", lineWidth: 3, label: "Nul(A)", showLabel: true }),
      _dx(_seg(0, 0, 1, 0), { id: "xvec", color: "#9aa4ae", lineWidth: 2, lineStyle: "DASHED" }),
      _dx("(1,0)", { id: "xp", color: "#9aa4ae", pointSize: 7, label: "x", showLabel: true }),
      _dx(_seg(0, 0, 1, 1), { id: "ax", color: "#388c46", lineWidth: 4 }),
      _dx("(1,1)", { id: "axp", color: "#388c46", pointSize: 9, label: "Ax", showLabel: true }),
      _dx(_seg(0, 0, 1, -1), { id: "kv", color: "#c74440", lineWidth: 3, lineStyle: "DASHED" }),
      _dx("(1,-1)", { id: "kvp", color: "#c74440", pointSize: 8, label: "(1,−1)", showLabel: true })
    ]
  };
}

// 相似 / 对角化：A=[[4,1],[2,3]]，特征值 5（方向 (1,1)）与 2（方向 (1,−2)）。
// 实线 = 向量 x，虚线 = 它的像 A·x。像始终留在同一条特征线上，只是长度变成 5 倍 / 2 倍
// —— 在特征基下 A 就是 diag(5,2)，这正是 A ~ diag(5,2)。
function _desmosSimilar() {
  return {
    viewport: { xmin: -1, xmax: 5, ymin: -5, ymax: 5.8 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#5b6b7b", "灰实线/点：原向量 x"],
      ["#c74440", "红虚线：Ax=5x（沿 y=x，放大 5 倍）"],
      ["#388c46", "绿虚线：Ax=2x（沿 y=−2x，放大 2 倍）"]
    ], [
      ["#5b6b7b", "Grey solid/dot: original vector x"],
      ["#c74440", "Red dashed: Ax=5x (along y=x, 5× longer)"],
      ["#388c46", "Green dashed: Ax=2x (along y=−2x, 2× longer)"]
    ]),
    expressions: [
      _dx("t=1", { id: "t", slider: { min: 0.2, max: 1.0, step: 0.1 } }),
      _dx("y=x", { id: "l1", color: "#9aa4ae", lineOpacity: 0.35 }),
      _dx("y=-2x", { id: "l2", color: "#9aa4ae", lineOpacity: 0.35 }),
      _dx(_seg(0, 0, "5t", "5t"), { id: "i1", color: "#c74440", lineStyle: "DASHED", lineWidth: 5 }),
      _dx(_seg(0, 0, "2t", "-4t"), { id: "i2", color: "#388c46", lineStyle: "DASHED", lineWidth: 5 }),
      _dx("(5t,5t)", { id: "i1p", color: "#c74440", pointSize: 9, label: "Ax=5x", showLabel: true }),
      _dx("(2t,-4t)", { id: "i2p", color: "#388c46", pointSize: 9, label: "Ax=2x", showLabel: true }),
      _dx(_seg(0, 0, "t", "t"), { id: "v1", color: "#5b6b7b", lineWidth: 3 }),
      _dx(_seg(0, 0, "t", "-2t"), { id: "v2", color: "#5b6b7b", lineWidth: 3 }),
      _dx("(t,t)", { id: "v1p", color: "#5b6b7b", pointSize: 7, label: "x", showLabel: true }),
      _dx("(t,-2t)", { id: "v2p", color: "#5b6b7b", pointSize: 7, label: "x", showLabel: true })
    ]
  };
}

// 特征方程：把 det(A−λI) 当成 λ 的函数画出来，就是一条抛物线 y=(x−2)(x−5)
// （A=[[4,1],[2,3]]）。拖动 λ 探针 m：只有 m=2 或 5 时点才落在横轴上，
// 也就是 det(A−λI)=0 的两个位置 ——「特征值 = 特征多项式的零点」一眼可见。
function _desmosCharPoly() {
  return {
    viewport: { xmin: -1, xmax: 7, ymin: -5, ymax: 15 },
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#4ea1ff", "蓝曲线：p(λ)=det(A−λI)=(λ−2)(λ−5)"],
      ["#388c46", "绿点：与横轴交点 → 特征值 λ=2, 5"],
      ["#c74440", "红点：探针 λ=m；虚线高度 = p(m)"]
    ], [
      ["#4ea1ff", "Blue curve: p(λ)=det(A−λI)=(λ−2)(λ−5)"],
      ["#388c46", "Green dots: crossings with the axis → eigenvalues λ=2, 5"],
      ["#c74440", "Red dot: probe λ=m; dashed height = p(m)"]
    ]),
    expressions: [
      _dx("m=1", { id: "m", slider: { min: 0, max: 6, step: 0.1 } }),
      _dx("y=(x-2)(x-5)", { id: "poly", color: "#4ea1ff", lineWidth: 3, label: "p(λ)", showLabel: true }),
      _dx("y=0", { id: "axis", color: "#9aa4ae", lineOpacity: 0.4 }),
      _dx(_seg("m", 0, "m", "(m-2)(m-5)"), { id: "drop", color: "#9aa4ae", lineStyle: "DASHED" }),
      _dx("(m,(m-2)(m-5))", { id: "probe", color: "#c74440", pointSize: 12 }),
      _dx("(2,0)", { id: "r1", color: "#388c46", pointSize: 10, label: "λ=2", showLabel: true }),
      _dx("(5,0)", { id: "r2", color: "#388c46", pointSize: 10, label: "λ=5", showLabel: true })
    ]
  };
}

// 对角化最实用的结论 Aᵏ = P·Dᵏ·P⁻¹：取 A=[[1,1],[0,2]]（λ=1 方向 y=0，λ=2 方向 y=x）。
// 把 u=(2,1) 拆成两个特征方向之和 (1,0)+(1,1)，则 Aᵏu = 1ᵏ(1,0) + 2ᵏ(1,1)。
// 拖整数 k：绿色分量沿 y=x 按 2ᵏ 变长、红色分量原地不动，蓝色一般向量的像方向随之偏转
// ——「换到特征基 → 各方向各自取幂 → 换回来」一眼可见。
function _desmosMatrixPower() {
  return {
    viewport: { xmin: -1, xmax: 6.5, ymin: -1, ymax: 6.5 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#c74440", "红：v₁=(1,0)，λ=1（Aᵏ 后不变）"],
      ["#388c46", "绿：v₂=(1,1)，λ=2（Aᵏ 后伸长 2ᵏ 倍）"],
      ["#2d70b3", "蓝：u=v₁+v₂（实线/实点）与它的像 Aᵏu（虚线/空心点）"]
    ], [
      ["#c74440", "Red: v₁=(1,0), λ=1 (unchanged by Aᵏ)"],
      ["#388c46", "Green: v₂=(1,1), λ=2 (stretched by 2ᵏ under Aᵏ)"],
      ["#2d70b3", "Blue: u=v₁+v₂ (solid/dot) and its image Aᵏu (dashed/open dot)"]
    ]),
    expressions: [
      _dx("k=2", { id: "k", slider: { min: 0, max: 2, step: 1 } }),
      _dx("y=x", { id: "l2", color: "#9aa4ae", lineOpacity: 0.12 }),
      _dx(_fill("(0,0),(1,0),(2,1),(1,1)"), { id: "sq", color: "#4ea1ff", fillOpacity: 0.1 }),
      _dx(_seg(0, 0, "2^k", "2^k"), { id: "v2k", color: "#388c46", lineWidth: 5, lineStyle: "DASHED" }),
      _dx(_seg(0, 0, "1+2^k", "2^k"), { id: "uk", color: "#2d70b3", lineWidth: 5, lineStyle: "DASHED" }),
      _dx("(2^k,2^k)", { id: "p2k", color: "#388c46", pointSize: 9, pointStyle: "OPEN", label: "Aᵏv₂", showLabel: true }),
      _dx("(1+2^k,2^k)", { id: "puk", color: "#2d70b3", pointSize: 9, pointStyle: "OPEN", label: "Aᵏu", showLabel: true }),
      _dx(_seg(0, 0, 1, 0), { id: "v1", color: "#c74440", lineWidth: 3 }),
      _dx(_seg(0, 0, 1, 1), { id: "v2", color: "#388c46", lineWidth: 3 }),
      _dx(_seg(0, 0, 2, 1), { id: "u", color: "#2d70b3", lineWidth: 3 }),
      _dx("(1,0)", { id: "p1", color: "#c74440", pointSize: 8, label: "v₁", showLabel: true }),
      _dx("(1,1)", { id: "p2", color: "#388c46", pointSize: 8, label: "v₂", showLabel: true }),
      _dx("(2,1)", { id: "pu", color: "#2d70b3", pointSize: 8, label: "u", showLabel: true })
    ]
  };
}

// 换基：同一个向量 x=(p,q)，标准基分解（灰虚线）与斜基 B={(1,1),(1,−1)} 分解
// （红 b₁ 分量 + 绿 b₂ 分量）同时画出。B 坐标 c₁=(p+q)/2、c₂=(p−q)/2。
// 全部用可靠的 \operatorname{polygon} 线段 + 点 + 显式方程；滑块只用拉丁字母。
function _desmosChangeBasis() {
  var c1 = "p/2+q/2";
  return {
    // 高度 6 刚好覆盖滑块 p,q ∈ [-2,4]；宽度交给 desmos.js 按容器比例算，
    // 这样 b₁=(1,1) 与 b₂=(1,−1) 的直角不再被拉成 59°。
    viewport: { xmin: -3, xmax: 6, ymin: -2, ymax: 4 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#c74440", "红：x 在 b₁ 方向的分量 c₁b₁"],
      ["#388c46", "绿：x 在 b₂ 方向的分量 c₂b₂（首尾相接）"],
      ["#2d70b3", "蓝：向量 x=(p,q)"],
      ["#9aa4ae", "灰点：斜基 b₁=(1,1)、b₂=(1,−1)；灰虚线：标准坐标分解"]
    ], [
      ["#c74440", "Red: x's component c₁b₁ along b₁"],
      ["#388c46", "Green: x's component c₂b₂ along b₂ (joined tip-to-tail)"],
      ["#2d70b3", "Blue: the vector x=(p,q)"],
      ["#9aa4ae", "Grey dots: tilted basis b₁=(1,1), b₂=(1,−1); grey dashed: standard decomposition"]
    ]),
    expressions: [
      _dx("p=3", { id: "p", slider: { min: -2, max: 4, step: 1 } }),
      _dx("q=1", { id: "q", slider: { min: -2, max: 4, step: 1 } }),
      _dx("y=x", { id: "l1", color: "#9aa4ae", lineOpacity: 0.12 }),
      _dx("y=-x", { id: "l2", color: "#9aa4ae", lineOpacity: 0.12 }),
      _dx("(1,1)", { id: "b1ref", color: "#9aa4ae", pointSize: 6, label: "b₁", showLabel: true }),
      _dx("(1,-1)", { id: "b2ref", color: "#9aa4ae", pointSize: 6, label: "b₂", showLabel: true }),
      _dx(_seg(0, 0, "p", "0"), { id: "s1", color: "#9aa4ae", lineWidth: 2, lineStyle: "DASHED" }),
      _dx(_seg("p", "0", "p", "q"), { id: "s2", color: "#9aa4ae", lineWidth: 2, lineStyle: "DASHED" }),
      _dx(_seg(0, 0, c1, c1), { id: "b1", color: "#c74440", lineWidth: 4 }),
      _dx(_seg(c1, c1, "p", "q"), { id: "b2", color: "#388c46", lineWidth: 4 }),
      _dx(_seg(0, 0, "p", "q"), { id: "x", color: "#2d70b3", lineWidth: 3 }),
      _dx("(p,q)", { id: "xp", color: "#2d70b3", pointSize: 10, label: "x", showLabel: true }),
      _dx("(" + c1 + "," + c1 + ")", { id: "mid", color: "#c74440", pointSize: 8, label: "c₁b₁", showLabel: true })
    ]
  };
}

// 点积与投影：u=(2,1) 固定，v=(p,q) 可拖。系数 c=(u·v)/(u·u)=(2p+q)/5，
// 绿色向量 c·u=(2c,c) 就是 v 在 u 方向上的投影；灰色虚线是垂直误差 b−p。
// 拖 p、q 看 c 跟着变：同向时投影长、垂直时投影缩成 0、反向时投影翻到 u 背后。
function _desmosDotProduct() {
  return {
    viewport: { xmin: -1, xmax: 5, ymin: -2, ymax: 4 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#c74440", "红：u=(2,1) 固定"],
      ["#2d70b3", "蓝：v=(p,q) 可拖"],
      ["#388c46", "绿：v 在 u 上的投影 c·u"],
      ["#7b8794", "灰虚线：误差 v−c·u（始终垂直于 u）"]
    ], [
      ["#c74440", "Red: fixed u=(2,1)"],
      ["#2d70b3", "Blue: draggable v=(p,q)"],
      ["#388c46", "Green: projection of v onto u, c·u"],
      ["#7b8794", "Grey dashed: error v−c·u (always perpendicular to u)"]
    ]),
    expressions: [
      _dx("p=0", { id: "p", slider: { min: -2, max: 4, step: 0.1 } }),
      _dx("q=3", { id: "q", slider: { min: -2, max: 4, step: 0.1 } }),
      _dx("c=(2p+q)/5"),
      _dx("y=0.5x", { id: "guide", color: "#9aa4ae", lineOpacity: 0.22 }),
      _dx(_seg(0, 0, 2, 1), { id: "u", color: "#c74440", lineWidth: 4 }),
      _dx("(2,1)", { id: "up", color: "#c74440", pointSize: 9, label: "u", showLabel: true }),
      _dx(_seg(0, 0, "p", "q"), { id: "v", color: "#2d70b3", lineWidth: 3 }),
      _dx("(p,q)", { id: "vp", color: "#2d70b3", pointSize: 9, label: "v", showLabel: true }),
      _dx(_seg(0, 0, "2c", "c"), { id: "proj", color: "#388c46", lineWidth: 4 }),
      _dx("(2c,c)", { id: "pp", color: "#388c46", pointSize: 9, label: "c·u", showLabel: true }),
      _dx(_seg("2c", "c", "p", "q"), { id: "err", color: "#7b8794", lineWidth: 2.5, lineStyle: "DASHED", lineOpacity: 0.75 })
    ]
  };
}

// 正交投影：直线 L 的方向 u=(1,m)，m 可拖；b=(3,1) 固定。
// c=(u·b)/(u·u)=(3+m)/(1+m²)，p=c·u=(c,cm) 是投影，红虚线 e=b−p 永远与 L 垂直。
// 拖 m 改变直线斜率：投影点沿 L 滑动，误差方向始终和 L 成直角。
function _desmosProjection() {
  return {
    viewport: { xmin: -1, xmax: 4, ymin: -2.2, ymax: 3.4 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#2d70b3", "蓝：b=(3,1) 固定"],
      ["#388c46", "绿：b 在直线 L 上的投影 p"],
      ["#c74440", "红虚线：误差 e=b−p（始终垂直于 L）"],
      ["#7b8794", "灰线：L: y=mx（拖 m 改斜率）"]
    ], [
      ["#2d70b3", "Blue: fixed b=(3,1)"],
      ["#388c46", "Green: projection p of b onto line L"],
      ["#c74440", "Red dashed: error e=b−p (always perpendicular to L)"],
      ["#7b8794", "Grey line: L: y=mx (drag m to tilt it)"]
    ]),
    expressions: [
      _dx("m=1", { id: "m", slider: { min: -2, max: 2, step: 0.1 } }),
      _dx("c=(3+m)/(1+m^2)"),
      _dx("y=mx", { id: "L", color: "#7b8794", lineOpacity: 0.55, lineWidth: 2, label: "L", showLabel: true }),
      _dx(_seg(0, 0, 3, 1), { id: "b", color: "#2d70b3", lineWidth: 3 }),
      _dx("(3,1)", { id: "bp", color: "#2d70b3", pointSize: 10, label: "b", showLabel: true }),
      _dx(_seg(0, 0, "c", "c*m"), { id: "p", color: "#388c46", lineWidth: 4 }),
      _dx("(c,c*m)", { id: "pp", color: "#388c46", pointSize: 9, label: "p", showLabel: true }),
      _dx(_seg("c", "c*m", 3, 1), { id: "e", color: "#c74440", lineWidth: 3, lineStyle: "DASHED" })
    ]
  };
}

// Gram-Schmidt：b₁=a₁=(2,1) 固定，a₂=(p,q) 可拖。
// c=(a₂·b₁)/(b₁·b₁)=(2p+q)/5，投影是 (2c,c)；减掉它剩下的 b₂=(p−2c,q−c)
// 就是绿色的新基向量。拖 p、q：b₂ 会跟着转，但始终和 b₁ 垂直 —— 这就是正交化。
function _desmosGramSchmidt() {
  return {
    viewport: { xmin: -3, xmax: 4, ymin: -2, ymax: 4 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#c74440", "红：b₁=a₁=(2,1) 固定"],
      ["#2d70b3", "蓝：a₂=(p,q) 可拖"],
      ["#a8621c", "橙虚线 + 空心点：a₂ 在 b₁ 上的投影"],
      ["#388c46", "绿：b₂=a₂−投影（始终垂直于 b₁）"]
    ], [
      ["#c74440", "Red: fixed b₁=a₁=(2,1)"],
      ["#2d70b3", "Blue: draggable a₂=(p,q)"],
      ["#a8621c", "Orange dashed + open dot: projection of a₂ onto b₁"],
      ["#388c46", "Green: b₂=a₂−projection (always perpendicular to b₁)"]
    ]),
    expressions: [
      _dx("p=1", { id: "p", slider: { min: -3, max: 4, step: 0.1 } }),
      _dx("q=2", { id: "q", slider: { min: -3, max: 4, step: 0.1 } }),
      _dx("c=(2p+q)/5"),
      _dx("y=0.5x", { id: "guide", color: "#9aa4ae", lineOpacity: 0.18 }),
      _dx(_seg(0, 0, 2, 1), { id: "b1", color: "#c74440", lineWidth: 4 }),
      _dx("(2,1)", { id: "b1p", color: "#c74440", pointSize: 9, label: "b₁", showLabel: true }),
      _dx(_seg(0, 0, "p", "q"), { id: "a2", color: "#2d70b3", lineWidth: 3 }),
      _dx("(p,q)", { id: "a2p", color: "#2d70b3", pointSize: 9, label: "a₂", showLabel: true }),
      _dx(_seg(0, 0, "2c", "c"), { id: "proj", color: "#a8621c", lineWidth: 3, lineStyle: "DASHED", lineOpacity: 0.85 }),
      _dx("(2c,c)", { id: "projpt", color: "#a8621c", pointSize: 9, pointStyle: "OPEN", label: "proj", showLabel: true }),
      _dx(_seg("2c", "c", "p", "q"), { id: "b2shift", color: "#388c46", lineWidth: 2, lineStyle: "DASHED", lineOpacity: 0.5 }),
      _dx(_seg(0, 0, "p-2c", "q-c"), { id: "b2", color: "#388c46", lineWidth: 4 }),
      _dx("(p-2c,q-c)", { id: "b2p", color: "#388c46", pointSize: 9, label: "b₂", showLabel: true })
    ]
  };
}

// 复特征值：A = [[a,−b],[b,a]]。它做的事只有两件 —— 逆时针转 θ = atan2(b,a)，
// 再把长度乘 r = √(a²+b²)。b=0 时退化成纯缩放（有实特征值）；b≠0 时判别式 −4b² < 0，
// 没有实的特征方向，只能转。橙色折线是 (1,0) 被反复作用：r<1 向内旋、r=1 原地打转、
// r>1 向外旋，这正是 Aᵏ 的三种命运。
function _desmosComplexEigen() {
  return {
    viewport: { xmin: -2.5, xmax: 2.5, ymin: -2.5, ymax: 2.5 },
    squareUnits: true,
    options: { expressionsCollapsed: true },
    legend: _lg([
      ["#4ea1ff", "蓝框：单位正方形的像（旋转 θ，缩放 r=√(a²+b²)）"],
      ["#c74440", "红：v=(1,0) 的像 Av"],
      ["#a8621c", "橙虚线：v→Av→A²v→A³v 的轨迹"],
      ["#9aa4ae", "灰：原向量 v=(1,0)"]
    ], [
      ["#4ea1ff", "Blue outline: image of the unit square (rotate θ, scale r=√(a²+b²))"],
      ["#c74440", "Red: Av, the image of v=(1,0)"],
      ["#a8621c", "Orange dashed: path v→Av→A²v→A³v"],
      ["#9aa4ae", "Grey: original vector v=(1,0)"]
    ]),
    expressions: [
      _dx("a=0.8", { id: "a", slider: { min: -1.2, max: 1.2, step: 0.05 } }),
      _dx("b=0.6", { id: "b", slider: { min: -1.2, max: 1.2, step: 0.05 } }),
      _dx("k=\\sqrt{a^2+b^2}"),
      _dx("m=a^2-b^2"),
      _dx("n=2*a*b"),
      _dx("p=a*m-b*n"),
      _dx("q=b*m+a*n"),
      _dx(_fill("(0,0),(a,b),(a-b,a+b),(-b,a)"), { id: "sq", color: "#4ea1ff", fillOpacity: 0.12 }),
      _dx(_seg(0, 0, 1, 0), { id: "v0", color: "#9aa4ae", lineWidth: 2 }),
      _dx("(1,0)", { id: "v0p", color: "#9aa4ae", pointSize: 7, label: "v", showLabel: true }),
      _dx(_seg(0, 0, "a", "b"), { id: "v1", color: "#c74440", lineWidth: 3 }),
      _dx("(a,b)", { id: "v1p", color: "#c74440", pointSize: 8, label: "Av", showLabel: true }),
      _dx(_seg(1, 0, "a", "b"), { id: "t1", color: "#a8621c", lineWidth: 2, lineStyle: "DASHED", lineOpacity: 0.75 }),
      _dx(_seg("a", "b", "m", "n"), { id: "t2", color: "#a8621c", lineWidth: 2, lineStyle: "DASHED", lineOpacity: 0.75 }),
      _dx(_seg("m", "n", "p", "q"), { id: "t3", color: "#a8621c", lineWidth: 2, lineStyle: "DASHED", lineOpacity: 0.75 }),
      _dx("(m,n)", { id: "v2p", color: "#a8621c", pointSize: 7, label: "A²v", showLabel: true }),
      _dx("(p,q)", { id: "v3p", color: "#a8621c", pointSize: 7, label: "A³v", showLabel: true })
    ]
  };
}

window.LA_NOTES = {
  zh: [
    {
      id: "linsys",
      title: "线性方程组与高斯消元",
      tag: "线性方程组",
      cat: "matops",
      lead: "Ax = b 就是一组线性方程。高斯消元是解它的标准流程：用三种行变换把增广矩阵化成阶梯型，再回代出每个未知数。",
      blocks: [
        { h: "Ax = b 在说什么" },
        "m 个方程、n 个未知数写成 A·x = b。把系数和等号右边并成<b>增广矩阵 [A | b]</b>，所有信息都在里面了。",
        { h: "三种行变换（不改变解集）" },
        { ul: [
          "交换两行；",
          "某一行乘一个非零常数；",
          "把某一行的倍数加到另一行上。",
        ] },
        { h: "高斯消元三步" },
        { ul: [
          "① 写增广矩阵 [A | b]；",
          "② 用行变换把每个主元下方消成 0，得到行阶梯型 REF；",
          "③ 从最后一行往上回代，解出每个未知数。",
        ] },
        { h: "一个完整例子" },
        "方程组 x + 2y = 5、3x + 4y = 11。增广矩阵 [[1,2,5],[3,4,11]]，第二行减 3×第一行得 [[1,2,5],[0,-2,-4]]，除以 -2 得 [[1,2,5],[0,1,2]]，第一行减 2×第二行得 [[1,0,1],[0,1,2]]（即 RREF），于是 x = 1, y = 2。",
        { formula: "RREF [[1,0,1],[0,1,2]] ⇒ x = 1, y = 2" },
        { h: "三种结局" },
        { ul: [
          "<b>唯一解</b>：主元列数 = n（未知数个数），无矛盾行；",
          "<b>无解</b>：出现一行 [0 … 0 | c]（c ≠ 0），系数为 0 但右边非 0，矛盾；等价地 rank(A) < rank([A|b])；",
          "<b>无穷多解</b>：无矛盾行但主元列数 < n，多出来的变量是<b>自由变量</b>，可任意取值。",
        ] },
        { formula: "rank(A) = rank([A|b]) = n ⇒ 唯一解；相等但 < n ⇒ 无穷解；不等 ⇒ 无解" },
        { tip: "在本页试一下：把增广矩阵 [[1,2,5],[3,4,11]] 灌进计算器，操作选「行最简形 rref」，看阶梯型和回代结果。" },
      ],
    },
    {
      id: "lindep",
      title: "线性相关与线性无关",
      tag: "线性相关",
      cat: "matops",
      lead: "一组向量“线性无关”= 谁都不是多余的：除了全零系数，没法把它们凑成零向量。这个概念是秩、基、可逆性的根基。",
      blocks: [
        { h: "定义" },
        "看齐次组合 c₁v₁ + … + cₖvₖ = 0：",
        { ul: [
          "只有 c₁ = … = cₖ = 0 这一种解 → <b>线性无关</b>；",
          "存在不全为 0 的系数也能凑出 0 → <b>线性相关</b>（至少有一个向量能被其余的线性表出）。",
        ] },
        { formula: "c₁v₁ + … + cₖvₖ = 0 仅有零解 ⟺ 线性无关" },
        { h: "用高斯消元快速判" },
        "把向量并排当列排成矩阵 A，做 rref。主元列的个数 = 独立的向量个数 = rank(A)：",
        { ul: [
          "主元列数 = 向量个数 → 线性无关；",
          "主元列数 < 向量个数 → 线性相关（多出来的列没有主元，可被前面的列表出）。",
        ] },
        { h: "几何直觉" },
        { ul: [
          "两个向量相关 ⟺ 共线（在同一直线上，一个另一个是倍数）；",
          "三个向量相关 ⟺ 共面（在 R³ 里塌进同一个平面）；",
          "n 个向量在 Rⁿ 里独立 ⟺ 它们构成的方阵可逆 ⟺ det ≠ 0。",
        ] },
        { h: "为什么重要" },
        "“独立”是“基”的前提：一组向量既要独立又要张成空间才是基。它也和秩、零空间紧紧绑在一起——这正是 rank-nullity 与可逆性的核心。",
        { tip: "在本页试一下：把几个向量排成矩阵，操作选「行最简形 rref」，数主元列就能量出这组向量是否独立。" },
      ],
    },
    {
      id: "matmul",
      title: "矩阵乘法为什么这么怪",
      tag: "矩阵运算",
      cat: "matops",
      lead: "「行乘列再相加」不是随便定的，它对应的含义是：先做一个变换，再做另一个变换。",
      blocks: [
        { h: "两种等价的读法" },
        { ul: [
          "<b>行 × 列</b>：(A·B)(i,j) = A 的第 i 行与 B 的第 j 列做点积。",
          "<b>列的线性组合</b>：A·B 的第 j 列 = A 乘以 B 的第 j 列 —— B 的每一列在告诉你「把 A 的各列怎么混起来」。",
        ] },
        { h: "所以 AB 一般不等于 BA" },
        "矩阵代表变换。A·B 的意思是<b>先做 B、再做 A</b>；顺序一换结果就不同（先旋转再拉伸 ≠ 先拉伸再旋转）。",
        { h: "维度规则" },
        "只有 (m×k)·(k×n) 才合法：中间那个 k 必须对上，结果维度是 m×n。",
        { tip: "在本页试一下：A、B 都填好，操作选「矩阵乘法 A×B」算一次；再交换成 B×A 算一次，对比结果。" },
      ],
    },
    {
      id: "cofactor",
      title: "代数余子式到底在干什么",
      tag: "行列式",
      cat: "det",
      lead: "一句话：把 n 阶行列式「拆」成 n 个 (n−1) 阶行列式的带符号和；还不够小就接着拆，直到只剩 1 阶。",
      blocks: [
        { h: "先记住展开公式" },
        { formula: "det(A) = Σⱼ (−1)^(i+j) · a(i,j) · M(i,j)　（i 是任选的一行）" },
        "读法：<b>固定某一行 i</b>，把这行的每个元素 a(i,j) 乘上它对应的余子式 M(i,j)，再乘符号 (−1)^(i+j)，最后全部加起来。",
        { h: "三个容易混的概念" },
        { ul: [
          "<b>余子式 M(i,j)</b>：把第 i 行和第 j 列<b>整条划掉</b>（划一个十字），剩下的小矩阵，取它的行列式。",
          "<b>代数余子式</b>：就是 (−1)^(i+j) · M(i,j)，比余子式多一个符号。",
          "<b>符号只看位置</b>：只看 (i,j)，和你划掉的那个数本身是正是负完全无关。",
        ] },
        { h: "符号怎么快速记" },
        "从左上角 (1,1) 开始是 +，然后像棋盘一样交错：+ − + / − + − / + − +。等价说法：i+j 是偶数取 +，是奇数取 −。",
        { h: "为什么可以「任选一行」" },
        "因为行列式对自己的每一行都是<b>线性</b>的（把某一行拆成两项之和，行列式就等于两个行列式之和），而且<b>交换两行会变号</b>。把第 i 行拆成 n 个「只有第 j 个位置非零」的行，剩下的那个行列式正好就是 M(i,j)，换行带来的符号正好是 (−1)^(i+j)。所以沿任何一行、任何一列展开，结果都一样 —— 挑最好算的那条就行。",
        { h: "最容易卡的 4 个点" },
        { ul: [
          "忘了要<b>递归</b>：展开出来的每一项还是一个低一阶的行列式，得接着展开，不是一步出结果。",
          "划错范围：是「第 i 行<b>和</b>第 j 列」都划掉（十字），不是只划一个。",
          "把 M(i,j)（余子式）和「代数余子式」当成一回事（差一个 (−1)^(i+j)）。",
          "符号看错：只看位置，不看数字的正负。",
        ] },
        { h: "手算技巧" },
        "<b>永远挑 0 最多的那一行或那一列展开</b>：0 乘任何余子式都是 0，那一项可以直接跳过，能省掉一大半工作。",
        { tip: "在本页试一下：操作选「行列式 det(A)」，把旁边的「det 算法」切成「代数余子式展开」。每一步都会跟着一张<strong>这一步的余子式</strong>，对着上面的公式慢慢走一遍就通了。" },
      ],
    },
    {
      id: "row-reduction",
      title: "为什么行列式能用行变换来算",
      tag: "行列式",
      cat: "det",
      lead: "因为行列式对三种初等行变换的反应非常规则；把它化成三角阵，答案就是对角线相乘。",
      blocks: [
        { h: "三种行变换对 det 的影响" },
        { ul: [
          "交换两行 → 行列式<b>变号</b>",
          "某一行乘以常数 k → 行列式<b>也乘 k</b>",
          "某一行加上另一行的倍数 → 行列式<b>不变</b>",
        ] },
        { h: "化到三角阵就结束了" },
        "上三角（或下三角）矩阵的行列式 = 对角线元素相乘。因为按第一行（或第一列）展开时只有一项非零，一路递归下去就只剩主对角线。",
        { formula: "det(A) = (−1)^s · ∏ᵢ u(i,i)　（s = 交换行的次数）" },
        { h: "和 LU 分解的关系" },
        "消元得到的 U 就是上三角，L 是单位下三角（对角线全是 1，所以 det(L) = 1），P 记录了换行。由 PA = LU 得 det(P)·det(A) = det(L)·det(U)，而 det(P) = (−1)^s，于是 det(A) = (−1)^s · ∏u(i,i)。本页的「行变换法」走的就是这条路线。",
        { h: "为什么大矩阵必须用行变换" },
        "代数余子式展开要算 n! 项（3 阶 6 项、6 阶 720 项、10 阶 360 多万项）；行变换只需要大约 n³ 次运算。所以：<b>小矩阵用代数余子式理解原理，大矩阵用行变换去算</b>。两种算法的结果必然相同。",
        { tip: "在本页试一下：同一个矩阵先选「行变换法」算一次，再切「代数余子式展开」算一次。数值必然一样，但步骤风格完全不同。" },
      ],
    },
    {
      id: "lu",
      title: "LU 分解：把消元过程存成一个下三角乘一个上三角",
      tag: "矩阵分解",
      cat: "det",
      lead: "消元法不只是用来解方程：把每一步乘的倍数收进 L、消元后的矩阵记成 U，就得到 A = LU。选主元（换行）时写成 PA = LU。",
      blocks: [
        { h: "先看 2×2：消元过程本身就是分解" },
        "对 A = [[2,1],[1,3]] 做一次消元：第二行减去第一行的 1/2 倍，得到 U = [[2,1],[0,5/2]]。把用过的倍数 1/2 记在 L = [[1,0],[1/2,1]] 里：",
        { tex: "A=\\begin{bmatrix}2&1\\\\1&3\\end{bmatrix}=\\underbrace{\\begin{bmatrix}1&0\\\\\\tfrac12&1\\end{bmatrix}}_{L}\\underbrace{\\begin{bmatrix}2&1\\\\0&\\tfrac52\\end{bmatrix}}_{U}" },
        "规则：L 的对角线固定为 1，消去第 k 列时第 i 行用的倍数 l_{ik} 就放在 L 的 (i,k) 位置；U 就是消元结束后的上三角矩阵。乘回去检查：第一行 1·(2,1)=(2,1)，第二行 (1/2)·(2,1)+1·(0,5/2)=(1,3)，正好还原 A。",
        { h: "3×3 手算步骤" },
        "取 A = [[2,1,1],[4,3,2],[-2,1,0]]（主元都不是 0，不需要换行）：",
        { ul: [
          "第 1 列：第 2 行 − 2×第 1 行（l₂₁ = 2），第 3 行 − (−1)×第 1 行（l₃₁ = −1）；",
          "第 2 列：新的第 3 行 − 2×新的第 2 行（l₃₂ = 2）；",
          "把倍数按位置填进单位下三角 L，U 是最后的上三角矩阵。",
        ] },
        { tex: "L=\\begin{bmatrix}1&0&0\\\\2&1&0\\\\-1&2&1\\end{bmatrix},\\quad U=\\begin{bmatrix}2&1&1\\\\0&1&0\\\\0&0&1\\end{bmatrix},\\quad LU=A" },
        "检查：用 L 的每一行乘 U 的每一列，乘回去每一项都等于 A。不换行时 det(A) = det(L)·det(U) = 1·∏u_{ii}，U 的对角线正好是三个主元 2、1、1，所以 det(A) = 2。",
        { h: "为什么默认「不换行」" },
        "上面的做法每一步都要求当前主元 u_{kk} ≠ 0。如果它恰好是 0（例如 A = [[0,1],[1,1]]），不换行的 A = LU 就不存在，必须先把两行换过来。",
        "换行用一个置换矩阵 P 表示：n×n 的 P 每行、每列恰好一个 1，其余全是 0；左乘 P 就是把 A 的行重新排列。换完行再消元，得到 PA = LU，例如：",
        { tex: "A=\\begin{bmatrix}0&1\\\\1&1\\end{bmatrix},\\quad P=\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix},\\quad PA=\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}=LU\\;(L=I,\\;U=PA)" },
        "注意 P 不是随便填的方阵：元素只能是 0 或 1，而且每行每列有且只有一个 1。不满足这个定义（比如某行有两个 1、某列全 0，或元素不是 0/1）就不是置换矩阵。",
        { h: "计算器怎么用（默认不换行）" },
        "选「LU 分解」时默认直接对 A 做不换行的 A = LU，结果里的 P 是单位阵 I。需要换行时勾选「用置换矩阵 P 做行变换」，把你自己写好的 P 填在右操作数（矩阵库里的那个矩阵）里再计算；计算器不会自动帮你选主元或生成 P。若 P 不是合法的置换矩阵，会直接报「语法错误，矩阵类型不符」；换行后若仍有零主元也会给出提示。表达式里可写 lu(A)（不换行）或 lu(A, P)（先乘 P 再分解）。",
        { h: "LU 分解有什么用" },
        "解 Ax = b 时，A = LU 把一步变成两步三角方程：先解 L y = b（前代，从上往下），再解 U x = y（回代，从下往上）。三角矩阵每行只引入一个新未知数，算起来很快；同一个 A 换不同的 b 时，L 和 U 可以反复使用。",
        { ul: [
          "<b>前提</b>：A 必须是方阵；不换行分解还要求消元过程中每个主元都不为 0。",
          "<b>L 的对角线永远是 1</b>，不是主元；主元都在 U 的对角线上。",
          "<b>顺序不能反</b>：直接 A = LU 与 PA = LU 是两回事，先明确用的是哪一种。",
        ] },
        { tip: "在本页试一下：点「试一试」载入 [[2,1,1],[4,3,2],[-2,1,0]] 看 L、U；再选 A = [[0,1],[1,1]] 直接算会报零主元，勾选行变换并在右侧填 P = [[0,1],[1,0]] 就能看到 PA = LU。" },
      ],
    },
    {
      id: "det-geometry",
      title: "行列式的几何意义：面积与体积的缩放因子",
      tag: "行列式",
      cat: "det",
      lead: "det(A) 的绝对值是面积/体积被放大或压缩的倍数，正负号告诉你「定向」有没有被翻面。",
      blocks: [
        { h: "先看最小例子：长方形" },
        "把 A 的两列想成单位正方形的两条边被送到哪里。A = [[2,0],[0,3]] 把 (1,0) 拉到 (2,0)、把 (0,1) 拉到 (0,3)，单位正方形变成 2×3 的长方形：面积从 1 变成 6。所以 det(A) = 2×3 − 0×0 = 6，正好就是面积倍数。",
        { tex: "A=\\begin{bmatrix}2&0\\\\0&3\\end{bmatrix}\\Longrightarrow \\det A=6" },
        { h: "正负号是什么：有没有翻面" },
        "B = [[0,1],[1,0]] 把 (1,0) 与 (0,1) 对调，正方形还是面积 1，但整个平面像被翻了一面。于是 det(B) = −1：绝对值是面积倍数，负号记录「左右手性被反转」。",
        { ul: [
          "|det(A)| &gt; 1：面积被放大；|det(A)| &lt; 1：面积被压缩。",
          "det(A) &gt; 0：定向没变；det(A) &lt; 0：定向翻面。",
          "det(A) = 0：面积塌成 0 —— 正方形被压成线段或点。",
        ] },
        { h: "为什么叉积那套公式就是 det" },
        "二维里，u、v 张成的平行四边形面积是 ‖u‖‖v‖|sin θ|；带上方向（有向面积）就是行列式。",
        { tex: "\\det\\begin{bmatrix}u_1&v_1\\\\u_2&v_2\\end{bmatrix}=u_1v_2-u_2v_1=\\sin\\theta\\,\\lVert u\\rVert\\lVert v\\rVert" },
        "这就是「行乘列再相减」的几何来源，不是硬背的口诀。",
        { h: "三维：单位立方体的有向体积" },
        "三列 a₁、a₂、a₃ 是单位立方体三条边被送到的位置，det(A) = a₁ · (a₂ × a₃)：先算后两条边张成的平行四边形面积（叉积），再乘第一条边在法向上的投影（点积）。",
        { tex: "A=\\begin{bmatrix}\\mathbf a_1&\\mathbf a_2&\\mathbf a_3\\end{bmatrix},\\qquad \\det A=\\mathbf a_1\\cdot(\\mathbf a_2\\times\\mathbf a_3)" },
        { h: "和前面几篇接上" },
        { ul: [
          "det = 0 ⟺ 列向量共线/共面 ⟺ 体积塌成 0，这就是<a href='#singular'>《det = 0 为什么没有逆》</a>的几何版。",
          "行变换里「倍加不变」= 剪切平行四边形，底和高没变，面积不变；「交换两行」= 翻面，所以变号。见<a href='#row-reduction'>《为什么行列式能用行变换来算》</a>。",
        ] },
        { tip: "在本页试一下：把 A = [[2,0],[0,3]] 填进计算器算 det，再把第二列改成 [0,1] 观察面积从 6 变成 2；把两列改成一样，面积立刻塌成 0。" },
      ],
    },
    {
      id: "cramer",
      title: "Cramer 法则：把未知数一个个换成行列式",
      tag: "行列式",
      cat: "det",
      lead: "当 A 是 n×n 且 det(A) ≠ 0 时，第 j 个未知数 = 「把 A 的第 j 列换成 b 后的行列式」除以 det(A)。",
      blocks: [
        { h: "最小例子：两方程两未知数" },
        "解 2x + y = 5、x + 3y = 6。系数矩阵 A = [[2,1],[1,3]]，det(A) = 6 − 1 = 5。",
        { h: "求 x：把第 1 列换成 b" },
        { tex: "x=\\frac{\\det\\begin{bmatrix}5&1\\\\6&3\\end{bmatrix}}{\\det A}=\\frac{15-6}{5}=\\frac95" },
        { h: "求 y：把第 2 列换成 b" },
        { tex: "y=\\frac{\\det\\begin{bmatrix}2&5\\\\1&6\\end{bmatrix}}{\\det A}=\\frac{12-5}{5}=\\frac75" },
        "验算：2·(9/5) + 7/5 = 5，9/5 + 3·(7/5) = 6。两个方程都过。",
        { h: "为什么「换第 j 列」会给出 xⱼ" },
        "把 Ax = b 按列写成 x₁a₁ + ⋯ + xₙaₙ = b。把第 j 列换成 b 后，那一列变成 x₁a₁ + ⋯ + xₙaₙ；行列式对某一列的倍加不变，所有 i ≠ j 的项都可以消掉，只剩 xⱼ·det(A)。",
        { tex: "\\det(A_j)=\\det(A\\text{ 的第 }j\\text{ 列换成 }b)=x_j\\det(A)" },
        { h: "什么时候用，什么时候别用" },
        { ul: [
          "<b>适合</b>：2×2、3×3 的手算，或符号推导（比如证明逆矩阵公式）。",
          "<b>不适合</b>：大矩阵。算 n+1 个行列式比一次高斯消元慢得多；数值上也更容易放大误差。",
          "<b>前提</b>：det(A) ≠ 0，也就是唯一解。det = 0 时分母为零，Cramer 法则直接失效。",
        ] },
        { h: "两个常见错误" },
        { ul: [
          "「换列」搞成「换行」：xⱼ 对应的是第 j <b>列</b>，因为列向量才参与 x₁a₁+⋯ 的组合。",
          "忘了除以 det(A)：分子只是 det(A_j)，还必须除以原矩阵的行列式。",
        ] },
        { tip: "在本页试一下：把 A = [[2,1],[1,3]] 填进计算器算 det 得 5；再把 [[5,1],[6,3]] 和 [[2,5],[1,6]] 也各算一次，就是上面两个分子。" },
      ],
    },
    {
      id: "singular",
      title: "det = 0 为什么就没有逆",
      tag: "可逆性",
      cat: "invert",
      lead: "因为行列式是「体积缩放因子」。为 0 意味着空间被压扁了，压扁之后信息丢了，回不去。",
      blocks: [
        { h: "几何图像" },
        "2×2 矩阵把单位正方形变成一个平行四边形，|det| 就是它的面积（3×3 对应体积）。det = 0 → 面积/体积变成 0 → 平面被压成一条线甚至一个点：降维了。此时两个不同的输入可能被映射到同一个输出，这个映射就没办法反推。",
        { desmos: _desmosCollapse(), caption: "初始示例：A = [[1,1],[0,b]]，它的行列式就是 b —— 打开时 b = 1，是一个清清楚楚的平行四边形（det = 1）。拖动 b → 0：红、绿两个列向量（c₁=(1,0)、c₂=(1,b)）变得共线，单位正方形的像（蓝色平行四边形）被压成一条线段、面积变成 0 —— 平面塌成一条线，沿垂直方向的信息全丢，所以无法反推、没有逆。" },
        { h: "四句话说的是一件事" },
        { ul: [
          "A 不可逆",
          "det(A) = 0",
          "A 的行（或列）线性相关",
          "rank(A) &lt; n（存在非零的零空间向量）",
        ] },
        "这四个说法互相等价，看到其中一个就能推出另外三个。",
        { tip: "在本页试一下：填一个两行成比例的矩阵（比如第 2 行 = 2 × 第 1 行），先求逆看提示，再算它的行列式和秩。" },
      ],
    },
    {
      id: "adjugate",
      title: "伴随矩阵与求逆公式",
      tag: "可逆性",
      cat: "invert",
      lead: "把余子式矩阵转置一下得到伴随矩阵 adj(A)，它直接给出求逆公式 A⁻¹ = adj(A)/det(A)。",
      blocks: [
        { h: "从余子式矩阵到伴随矩阵" },
        "本页新增了「余子式矩阵 C &amp; 伴随矩阵 adj(A)」这个运算：C 的每个元素 C(i,j) = (−1)^(i+j)·M(i,j)；而 <b>伴随矩阵 adj(A) = Cᵀ</b>（把 C 转置）。",
        { h: "为什么它能求逆" },
        "代数上有恒等式 A · adj(A) = adj(A) · A = det(A) · I。只要 det(A) ≠ 0，两边同除以 det(A) 就得到 A⁻¹ = adj(A)/det(A)。这就是伴随求逆法。",
        { formula: "A⁻¹ = adj(A) / det(A)　（det(A) ≠ 0）" },
        { h: "它和 Gauss 求逆的关系" },
        "两者结果必然相同。但伴随法要算 n² 个余子式（每个都是 n−1 阶行列式），是 O(n·n!)；高斯消元是 O(n³)。所以：<b>伴随法用来理解原理和写公式，Gauss 法用来真算</b>。",
        { h: "三个结论打包带走" },
        { ul: [
          "det(A) = 0 ⇒ adj(A) 不可逆；但 adj(A) 未必是零矩阵：rank(A) ≤ n−2 时才全 0，rank(A) = n−1 时它的秩恰好是 1。",
          "逆存在 ⟺ det(A) ≠ 0。别把 adj(A) ≠ 0 当成可逆 —— 反例 [[1,0],[0,0]]：det = 0，adj(A) 却是 [[0,0],[0,1]]。",
          "2×2 有超好记的口诀：主对角互换、副对角变号，再除以 det。",
        ] },
        { tip: "在本页试一下：填一个 2×2 或 3×3 矩阵，操作选「余子式矩阵 C &amp; 伴随矩阵 adj(A)」；再把同一个矩阵拿去「方阵求逆 A⁻¹」，对照着看 adj(A)/det 和 Gauss 逆是否一致。" },
      ],
    },
    {
      id: "vectorspace",
      title: "向量空间到底是什么",
      tag: "空间",
      cat: "space",
      lead: "向量空间 = 一个集合配上加法与数乘，两种运算都不漏出去，并遵守那套「理所当然」的规则；子空间 = 大空间里同样不漏的那一块。",
      blocks: [
        { h: "先抓住一句话" },
        "向量空间不是某种特别的箭头集合，而是「一个集合 + 两种运算」的组合：集合 V 中任意两个元素可以相加，任意元素可以乘任意实数 k，而且结果仍然留在 V 里。R²（所有 (x, y)）就是最熟悉的例子：两个箭头相加还是箭头，拉长 k 倍还是箭头。",
        { h: "为什么还要专门起个名字？" },
        "因为箭头只是其中一个例子。多项式能相加、能数乘；2×2 矩阵能相加、能数乘；函数也能。它们长得完全不同，却遵守同一套规则。把这套规则单独抽出来，就叫向量空间——好处是：定理只证一次，所有符合条件的对象都能用。<b>向量空间研究的不是箭头，而是「规则」。</b>",
        { h: "公理到底在保证什么？" },
        "很多教材列 8 条公理；有的书把「封闭性」也单列出来，一共列成 10 条——只是记账方式不同，内容一样。先把 10 条逐条认全（每一条都用「它保证什么 / 什么时候失效」来记，比死背编号可靠）：",
        { ul: [
            "<b>① 加法封闭</b>：u, v ∈ V ⇒ u+v ∈ V。保证两个元素加起来还在集合里。反例：坐标轴并集，(1,0)+(0,1)=(1,1) 跑出去。",
            "<b>② 交换律</b>：u+v = v+u。保证相加顺序无关；若题目自定义了 u⊕v，要代具体元素比较两边。",
            "<b>③ 结合律</b>：(u+v)+w = u+(v+w)。保证三个以上相加可以放心去括号，和与加的顺序无关。",
            "<b>④ 零向量</b>：存在 0 ∈ V，使 u+0 = u 对所有 u 成立。保证有「加进去不改变别人」的元素；{x+y=1} 缺 0，直接失败。自定义加法时还要确认它真的对任意 u 都不改变 u。",
            "<b>⑤ 相反向量</b>：对每个 u ∈ V，存在 −u ∈ V 使 u+(−u)=0。保证可以移项、做减法；非负实数集对正数找不到负的相反数。",
            "<b>⑥ 数乘封闭</b>：k ∈ R、u ∈ V ⇒ ku ∈ V。保证任意实数倍还在集合里。反例：Z² 在 (1/2)·(1,0) 时跑出整数；第一象限在 (−1)·(1,0) 时跑出第一象限。",
            "<b>⑦ 数乘对向量加法的分配律</b>：k(u+v) = ku+kv。保证「先加再数乘」=「先分别数乘再加」；自定义运算时可用简单 u,v 检查。",
            "<b>⑧ 数乘对标量加法的分配律</b>：(k+l)u = ku+lu。保证标量可以拆开；自定义数乘很容易在这里翻车。",
            "<b>⑨ 数乘结合律</b>：k(lu) = (kl)u。保证连续两次数乘可以合并成一次。",
            "<b>⑩ 单位律</b>：1·u = u。保证乘 1 不改变向量；若自定义数乘多乘了系数，这条会单独失效。",
        ] },
        "检验口诀：<b>证明是空间就逐条对（继承来的可直接说明继承）；证明不是就挑一条失败，给具体 u、v、k 当反例。</b>优先试：0 在不在 → 数乘 −1、1/2 后跑不跑 → 加法后跑不跑 → 1·u 等不等于 u。它们其实在管四件事：",
        { ul: [
          "<b>封闭</b>：u, v ∈ V ⇒ u+v ∈ V；k ∈ R、u ∈ V ⇒ ku ∈ V。结果跑出集合，就根本不算集合上的运算。",
          "<b>加法正常</b>：可交换、可结合、有零向量 0、每个 u 都有相反数 −u。",
          "<b>数乘正常</b>：1·u = u；k(lu) = (kl)u。",
          "<b>两者配合</b>：k(u+v) = ku+kv；(k+l)u = ku+lu。",
        ] },
        "记忆窍门：这些都是你以为理所当然的事。只要两种运算不背叛直觉、不跑出集合，V 就是向量空间。",
        { h: "子空间：不用重新验八条，只查三条" },
        "如果 H 已经是某个向量空间 V 的子集，并且沿用 V 的加法和数乘，那么 V 的绝大多数公理会被自动继承。只需要检查 H 本身不漏：",
        { ul: [
          "(i) <b>含零向量</b>：0 ∈ H 吗？不在就直接淘汰。",
          "(ii) <b>对加法封闭</b>：任取 u, v ∈ H，u+v 还在 H 里吗？",
          "(iii) <b>对数乘封闭</b>：任取 u ∈ H 和实数 k，ku 还在 H 里吗？",
        ] },
        "三条都满足，H 就是 V 的子空间（H 自己也是一个向量空间）；任意一条失败，只要举出一个具体反例，就能判定它不是。",
        { h: "看到题怎么反应：先分清题目问的是哪一种" },
        { ul: [
          "<b>「W 是不是 Rⁿ 的子空间？」</b>（最常见）：Rⁿ 已经知道是向量空间，直接走上面三条。先看零向量，再试加法，再试数乘。",
          "<b>「这个集合配上给定运算是不是向量空间？」</b>：如果还是 Rⁿ 中沿用平常运算，仍只需三条；如果题目自己定义了新运算（比如重新规定加法），就不能只查三条，要逐条检查公理，并找出<b>第一个不成立的公理 + 一个具体反例</b>。",
          "<b>「span、Nul(A)、Col(A)、{0} 是不是子空间？」</b>：按定义它们就是子空间，不用重新验八条；要写证明时，也是用三条去验。",
          "<b>面对一个具体集合</b>：先问「零向量在不在」，一眼能刷掉很多；过了这一关，用 −1 或 1/2 检查数乘，用两条不同方向的向量检查加法。",
        ] },
        { h: "最常见的正反例" },
        { ul: [
          "<b>R² 本身、过原点的直线、{0}</b>：都是 R² 的子空间。过原点的直线 {(x, y) : ax+by=0} 对加法、数乘都封闭。",
          "<b>{(x, y) : x+y=1}</b>：0+0=0 ≠ 1，零向量都不在，直接不是；它是一条不过原点的直线。",
          "<b>第一象限 {(x, y) : x≥0, y≥0}</b>：含 0，也对加法封闭；但 (−1)·(1,0)=(−1,0) 跑出象限 → 对数乘不封闭，不是子空间。",
          "<b>两条坐标轴的并集 {(x, y) : xy=0}</b>：含 0，对数乘也封闭；但 (1,0)+(0,1)=(1,1) 不在集合里 → 对加法不封闭，不是子空间。把几条过原点的直线并起来，几乎总会这样翻车。",
          "<b>整数格点 Z²（或 Z³）</b>：含 0、加法封闭；但 (1/2)·(1,0)=(1/2,0) 不是整数 → 对实数数乘不封闭，所以不是 R² 的子空间（不是实数域上的向量空间）。",
          "<b>次数 ≤ 2 的多项式 {a+bx+cx²}</b>：含零多项式，相加、乘实数后次数仍 ≤ 2 → 是向量空间，基 {1, x, x²}，维数 3。注意「次数恰好等于 2」的集合不是：零多项式不在，而且 x² + (−x²)=0 也跑出去了。",
          "<b>2×2 矩阵全体 M₂ₓ₂</b>：按矩阵加法、数乘也是向量空间，维数 4。可见向量空间里的「向量」不一定长成箭头。",
        ] },
        { h: "为什么三条检验就够？" },
        "因为 H 里的加法和数乘就是 V 的那一套：交换律、结合律、分配律取 H 里的元素时当然照旧成立。三条检验补上的是「运算结果不会跑出 H」以及零向量在 H 里；而 u 的相反数 −u = (−1)u 也被数乘封闭自动留在 H 里。所以 H 自己满足全部公理，本身就是一个向量空间。",
        { h: "几个词先分清" },
        "向量空间 = 集合 + 两种运算；子空间 = 大空间里同样封闭的一块；span = 由一组向量生成的最小子空间；基 = 张成空间且线性无关的一组向量；维数 = 基中向量的个数（一个数）。做题时先确定题目在问哪一个对象。",
        { tip: "在本页试一下：随手填一个 2×2 矩阵算「行列式 det(A)」——det ≠ 0 时两列撑满 R²（列空间是整个平面），det = 0 时两列被压到过原点的一条直线上（一维子空间）。列空间永远含 0，这是子空间最直观的画面；想练判断，做下面的 Set 4 配套练习。" },
      ],
    },
    {
      id: "basis",
      title: "基与维数：为什么「基」这么好用",
      tag: "空间",
      cat: "space",
      lead: "基 = 一组「不多也不少」的向量：少一个撑不满，多一个是多余。维数 = 基里向量的个数。",
      blocks: [
        { h: "一句话定义" },
        "一个向量空间 H 的<b>基</b>，是同时满足两件事的一组向量：(1) 它们线性无关（没有多余的）；(2) 它们能张成整个 H（没有缺的）。",
        { h: "「不多也不少」的两边" },
        { ul: [
          "少一个 → 撑不满，有些向量拼不出来（张成失败）。",
          "多一个 → 一定有一个能被别人拼出来（线性相关），是多余的。",
        ] },
        { desmos: _desmosSpan(), caption: "红 u=(a,b)、绿 v=(c,d) 是两条向量；蓝色平行四边形是系数都在 0~1 之间的组合，它的面积 = |det(u,v)|。把 u、v 拖到共线（det=0）时，蓝色区域塌成一条线段，两个向量只能张成一条线（线性相关）；只要不共线，它们的任意实数系数组合会铺满整个平面，成为 R² 的一组基。" },
        "所以基是「刚刚好」的那一组 —— 这也是它被反复使用的原因：它是描述一个空间最省的字典。",
        { h: "维数 = 基里向量的个数" },
        "平面里要 2 个向量才能撑满，所以 R² 的维数是 2；空间里要 3 个，所以 R³ 的维数是 3。",
        { formula: "dim Rⁿ = n　·　dim M₂ₓ₂ = 4　·　dim P₂（次数 ≤ 2 的多项式）= 3" },
        { h: "为什么维数是良定义的（一个常被跳过的问题）" },
        "你可能会担心：换一组基，个数会不会变？不会 —— 在同一个空间里，<b>任何两组基的向量个数都相同</b>。正因为如此，「维数」才敢被叫做一个数。这是线性代数里最漂亮的事实之一。",
        { h: "基不唯一，但「坐标」唯一" },
        "R² 里 {(1,0), (0,1)} 是一组基，{(1,1), (1,−1)} 也是一组基 —— 选哪组都对，就像同一栋房子可以用不同的坐标系描述。但一旦选定，每个向量都有<b>唯一</b>的一组坐标系数。",
        { h: "怎么快速判断一组向量是不是基" },
        "把它们横着排成矩阵 A，算「REF 行阶梯形」：",
        { ul: [
          "主元个数 = 这些向量张成的维数（也就是秩）。",
          "主元个数 = 向量个数 → 线性无关，它们就是自己所张成空间的基。",
          "主元个数 &lt; 向量个数 → 有冗余，不是基，需要去掉多余的。",
        ] },
        { tip: "在本页试一下：把 3 个 R³ 的向量填进矩阵，算「REF 行阶梯形」数主元。3 个主元说明这 3 个向量是一组基（撑满 R³）；只有 2 个主元说明它们其实挤在一个平面上。选好基之后，怎么把坐标从一组基翻译到另一组？接着看<a href='#change-basis'>《换基：同一个向量，两套坐标》</a>。" },
      ],
    },
    {
      id: "spaces",
      title: "一个矩阵里住着三个空间",
      tag: "空间",
      cat: "space",
      lead: "任何矩阵 A 都自带三个子空间：列空间 Col(A)、行空间 Row(A)、零空间 Nul(A)。它们分别回答三个不同的问题。",
      blocks: [
        { h: "三个空间，三句话" },
        { ul: [
          "<b>列空间 Col(A)</b>：所有「列向量的线性组合」。它回答：A·x = b 里，哪些 b 拼得出来？",
          "<b>行空间 Row(A)</b>：所有「行向量的线性组合」。它的维数和列空间相同（都等于秩）。",
          "<b>零空间 Nul(A)</b>：所有被 A 压成 0 的向量，也就是 A·x = 0 的全部解。它回答：哪些方向被「压没了」？",
        ] },
        { desmos: _desmosSubspaces(), caption: "A = [[1,1],[1,1]]（两列相同）。蓝线 = 列空间 Col(A)：一切 A·x 都只能落在 y=x 上，例如灰色输入 x=(1,0) 被送到绿点 Ax=(1,1)；红线 = 零空间 Nul(A)：y=−x 上的输入被压成 0，例如红虚线 (1,−1)。整个平面被压到一维（秩=1），沿红线方向的信息全丢了。" },
        { h: "它们住在哪个空间里" },
        "这一点最容易记混，但只要数一数「向量有几个数」就清楚了。设 A 是 m×n（m 行 n 列）：",
        { ul: [
          "每个列向量有 m 个数 → Col(A) 住在 Rᵐ 里。",
          "每个行向量有 n 个数 → Row(A) 住在 Rⁿ 里。",
          "x 必须有 n 个分量才能和 A 相乘 → Nul(A) 住在 Rⁿ 里。",
        ] },
        { h: "最大的坑：求基时「从哪个矩阵取」" },
        "这是全章最容易错的地方，记住一句话就够：",
        { formula: "行变换保留「行空间」和「列的依赖关系」，但会改变「列空间」本身。" },
        { ul: [
          "<b>Col(A) 的基</b>：先化成 REF 找到主元<b>位置</b>，然后回<b>原矩阵 A</b> 取那几列。",
          "<b>Row(A) 的基</b>：直接取化简后矩阵的<b>非零行</b>（行空间被完整保留）。",
          "<b>Nul(A) 的基</b>：解 A·x = 0，把解写成「自由变量 × 向量」的形式，那些向量就是基。",
        ] },
        { h: "为什么列空间的基不能照搬化简后的列" },
        "行变换是「在行之间做加减」，列向量本身会被改掉。最小例子：A = [[1,1],[1,1]] 化简成 [[1,1],[0,0]]，两列都从 (1,1) 变成 (1,0)（变成 (0,0) 的是第二行）—— 列向量确实被改掉了。但<b>依赖关系</b>没变：原来列 2 = 列 1，化简后依然列 2 = 列 1。所以我们只能借「主元在第几列」这个信息，向量本身要回原矩阵去拿。",
        { tip: "在本页试一下：拿同一个矩阵分别算「REF 行阶梯形」和「秩 rank(A)」。REF 里数一数主元个数就是秩；主元所在的那几列，回到原矩阵里就是列空间的基。" },
      ],
    },
    {
      id: "change-basis",
      title: "换基：同一个向量，两套坐标",
      tag: "换基",
      cat: "space",
      lead: "向量还是那支箭头，变的只是「用哪几根尺子去量」。这篇把 [x]_B、P_{C←B} 和「方向为什么总是反着来」一次讲清楚。",
      blocks: [
        { h: "先分清：向量 ≠ 坐标" },
        "向量 x 是几何对象，坐标是<b>一串数字</b>：选定一组基之后，用它们把 x 拼出来，系数就是坐标。<b>换基 = 换尺子，箭头一动不动</b>。",
        { ul: [
          "[x]_B = (c₁, c₂) 的意思是 x = c₁b₁ + c₂b₂；",
          "把 B 的基向量<b>竖着排成列</b>得到 P_B = [b₁ b₂]，于是 x = P_B[x]_B；",
          "标准基 E 下 P_E = I，所以 [x]_E 就是我们平时写的 (x, y)。",
        ] },
        { h: "换基矩阵：一台坐标翻译机" },
        "题目常写成：找矩阵 P<sub>C←B</sub>，使 [x]_C = P<sub>C←B</sub>[x]_B 对<b>任意</b> x 都成立。注意它乘的是坐标，不是把向量搬走；而且要求的是一台<b>固定</b>的机器，不能每个 x 重算一遍。",
        { formula: "x = P_B[x]_B = P_C[x]_C　⇒　[x]_C = P_C⁻¹P_B [x]_B　⇒　P_{C←B} = P_C⁻¹P_B" },
        "因为基向量线性无关，P_B、P_C 都可逆，所以这台翻译机一定存在且唯一。",
        { h: "最省事的算法：第 j 列 = b_j 用 C 写出来的坐标" },
        "取 [x]_B = (1, 0)，也就是 x = b₁。此时 [x]_C 必须等于矩阵乘 (1,0)，也就是<b>第一列</b>。所以每列就是把老基向量用新基重新表示：",
        { ul: [
          "第 1 列 = [b₁]_C：解 P_C·(a, b) = b₁；",
          "第 2 列 = [b₂]_C：解 P_C·(a, b) = b₂；",
          "两列拼起来就是 P<sub>C←B</sub> —— 比先求逆再乘更不容易算错，也顺便解释了「列 = 老基向量用新基写一遍」。",
        ] },
        { h: "完整算例（Homework 6 第 3 题）" },
        "B = {(1,1), (1,−1)}，C = {(2,0), (1,1)}，已知 [x]_B = (3, −2)，求 [x]_C。",
        { formula: "P_B = [[1,1],[1,−1]]　P_C = [[2,1],[0,1]]　P_C⁻¹ = ½[[1,−1],[0,2]]" },
        { formula: "P_{C←B} = P_C⁻¹P_B = [[0,1],[1,−1]]　[x]_C = P_{C←B}(3,−2) = (−2, 5)" },
        "核对：3(1,1) − 2(1,−1) = (1,5)；−2(2,0) + 5(1,1) = (1,5)。同一支箭头，两串系数都对上了。",
        { desmos: _desmosChangeBasis(), caption: "蓝色向量是 x=(p,q)；红段 = 它在 b₁=(1,1) 方向的分量 c₁b₁，绿段 = 接着沿 b₂=(1,−1) 方向的分量 c₂b₂，两段首尾相接正好拼回 x；灰色虚线是同一 x 在标准坐标下的分解 (p,0)+(0,q)。图中灰点标出斜基 b₁、b₂。拖动 p、q 换一个向量：同一个 x 同时有两种分解，系数完全不同 —— 换尺子不改箭头，改的只是数字。" },
        { h: "最容易翻车：基和坐标是反着来的" },
        "「用 B 去组成 C」完全成立：把 C 的基向量用 B 写出系数，竖排成 M，就有 P_C = P_B·M，即 M = P_B⁻¹P_C。但两式联立得到的是 [x]_B = M[x]_C —— 同一个 M，翻译<b>基向量</b>是 B→C，翻译<b>坐标</b>却是 C→B。",
        { formula: "P_{B←C} = M = P_B⁻¹P_C = (P_{C←B})⁻¹　（两个方向互为逆矩阵）" },
        { tip: "一维就看穿了：B = {1}、C = {2}，x = 6 时 [x]_B = 6、[x]_C = 3。基放大 2 倍，坐标就得缩小 2 倍，否则拼出来的向量会变成两倍。口诀：<b>谁的向量被表示，谁的坐标就在等号另一边</b>。" },
        { h: "三个常见坑" },
        { ul: [
          "方向搞反：P<sub>B←C</sub> 是 P<sub>C←B</sub> 的逆，不是同一个矩阵；",
          "当成「变换向量」：矩阵乘的是坐标，向量本身没变；",
          "连续换基的乘法顺序：P<sub>D←B</sub> = P<sub>D←C</sub>·P<sub>C←B</sub>，<b>右边先作用</b>（B→C 再 C→D）；反过来乘一般不相等。",
        ] },
        { h: "它其实是后面两篇的地基" },
        "矩阵相似 B = P⁻¹AP 说的是「同一个线性变换，输入和输出一起换到新基」；对角化 A = PDP⁻¹ 就是挑特征向量当新基，让矩阵变成对角阵。把 <a href='#similar'>《矩阵相似性》</a> 和 <a href='#diagonalize'>《对角化》</a> 里的 P 换成这里的换基矩阵，公式一下就顺了。",
        { tip: "点下面「试一试 →」会载入 P_B = [[1,1],[1,−1]] 并求逆：P_B⁻¹ 正是「标准坐标 → B 坐标」的那台机器。" },
      ],
    },
    {
      id: "rank",
      title: "秩到底在说什么",
      tag: "秩",
      cat: "rank",
      lead: "秩 = 这个矩阵里「真正独立的信息」有几条。",
      blocks: [
        { h: "三个等价的说法" },
        { ul: [
          "线性无关的行的最大个数（也等于线性无关列的最大个数）",
          "化成 REF 之后<b>主元的个数</b>",
          "它把空间映射到的「像空间」的维数 —— 输出被压到了几维",
        ] },
        { h: "秩不足意味着什么" },
        "秩 &lt; n 说明有冗余的行（能被别人线性组合出来）。于是 A·x = 0 有非零解（零空间里的向量就是被压成 0 的那些方向），而 A·x = b 可能无解、也可能有无穷多解。",
        { tip: "在本页试一下：操作选「秩 rank(A)」和「REF 行阶梯形」各算一次 —— 数一数 REF 里的主元个数，一定等于 rank。" },
      ],
    },
    {
      id: "nullity",
      title: "零空间与零度：被「压平」的那部分",
      tag: "秩",
      cat: "rank",
      lead: "零空间 Nul(A) 是所有满足 A·x = 0 的向量；零度 nullity(A) 是它的维数 —— 也就是自由变量的个数。",
      blocks: [
        { h: "先想一个画面" },
        "把矩阵 A 看成一个「搬运工」：它把输入 x 送到输出 A·x。有些方向被送到别处，有些方向则被直接<b>压成了 0</b>。所有被压成 0 的输入向量合起来，就叫零空间。",
        { formula: "Nul(A) = { x : A·x = 0 }　·　nullity(A) = dim Nul(A)" },
        { h: "它有什么实际意义" },
        { ul: [
          "零空间里有非零向量 ⇔ A 不可逆（有方向被压没了，信息丢了）。",
          "零空间只有 {0} ⇔ 每个方向都被如实保留 ⇔ A·x = 0 只有零解。",
          "「多解」就是它带来的：A·x = b 若能解，全部解 = 一个特解 + 零空间里任意向量。",
        ] },
        { h: "怎么算零度：数自由变量" },
        "把 A 化成 RREF，然后看有几列没有主元 —— 这些列对应的变量叫<b>自由变量</b>，取值随便。每个自由变量贡献一个基向量，所以：",
        { formula: "nullity(A) = 自由变量的个数 = 总列数 − 主元个数 = n − rank(A)" },
        { h: "完整的小例子" },
        "A = [[1, 2, 3], [2, 5, 8], [1, 3, 5]] 化简成 RREF：",
        { formula: "[[1, 0, −1], [0, 1, 2], [0, 0, 0]]" },
        "主元在第 1、2 列，第 3 列没有主元 → x₃ 是自由变量。把 x₁、x₂ 用 x₃ 表示：x₁ = x₃，x₂ = −2x₃。写成参数形式：",
        { formula: "x = x₃ · (1, −2, 1)" },
        "所以 Nul(A) = span{(1, −2, 1)}，零度 = 1（确实只有一个自由变量）。",
        { h: "一个容易漏掉的边界情况" },
        "如果每一列都有主元（没有自由变量），那么 Nul(A) = {0}，零度 = 0。这时「基」是<b>空集</b> —— 听着别扭，但逻辑自洽：0 维空间一个向量都不需要。",
        { tip: "在本页试一下：算「秩 rank(A)」记下秩，再用总列数一减就是零度。也可以直接检验：把零空间的基向量代回 A·x，结果一定是全零向量。" },
      ],
    },
    {
      id: "rank-nullity",
      title: "秩-零度定理：一个等式串起整章",
      tag: "秩",
      cat: "rank",
      lead: "rank(A) + nullity(A) = n（列数）。看似简单，但它把主元、自由变量、独立性、可解性全绑在了一起。",
      blocks: [
        { h: "定理本身" },
        "设 A 是 m×n 矩阵，则：",
        { formula: "rank(A) + nullity(A) = n" },
        "为什么成立？其实就是一句「数数」：",
        { formula: "主元列个数 + 非主元（自由）列个数 = 总列数" },
        "左边第一项就是 rank，第二项就是 nullity —— 两边只是在用不同的名字数同一批列。",
        { h: "它为什么有用：一根绳子，两头互相牵制" },
        "秩和零度不是两个独立的东西，知道一个，另一个立刻确定。这让很多问题变成「一步换算」：",
        { ul: [
          "A 是 4×7，rank = 3 → 立刻知道 nullity = 7 − 3 = 4。",
          "A 是 5×8，nullity = 2 → 立刻知道 rank = 8 − 2 = 6。",
        ] },
        { h: "拿它回答「那个经典六连问」" },
        "比如 A 是 4×7、rank = 3，可以一口气答出：",
        { ul: [
          "nullity = 4（有 4 个自由变量）。",
          "列向量不可能线性无关（秩 3 &lt; 7）。",
          "Col(A) ≠ R⁴（秩 3 &lt; 4，撑不满）。",
          "A·x = 0 一定有非零解（nullity > 0）。",
          "A·x = b 不可能对每个 b 都有解（Col 撑不满 R⁴）。",
          "有解时也绝不唯一（零空间非平凡，解永远是一整族）。",
        ] },
        "关键是把 rank 分别和 n、m 比：<b>和 n 比决定独立性 / 唯一性（one-to-one），和 m 比决定可解性 / 是否 onto。</b>",
        { h: "方阵的特权：正方形时更简单" },
        "如果 A 是 n×n 的方阵，n 既是列数也是行数，于是所有好事同时发生：",
        { formula: "rank(A) = n ⇔ nullity(A) = 0 ⇔ A 可逆 ⇔ det A ≠ 0 ⇔ 列向量线性无关 ⇔ A·x = 0 只有零解" },
        "这串等价就是整章的收口 —— 从最早的行列式，一路连到这一节的秩。",
        { tip: "在本页试一下：拿一个 3×3 矩阵，算「秩 rank(A)」和「行列式 det(A)」。det ≠ 0 时 rank 一定 = 3、nullity = 0；det = 0 时 rank 一定 &lt; 3、nullity ≥ 1 —— 两边永远对得上。" },
      ],
    },
    {
      id: "transform",
      title: "线性变换 T(x)：从函数到矩阵",
      tag: "变换",
      cat: "transform",
      lead: "线性变换是一个「保持加法与数乘」的函数 T: Rⁿ→Rᵐ；只要守住这两条，它一定能写成一个矩阵乘法 T(x) = A·x。",
      blocks: [
        { h: "一句话抓住它" },
        "把 T 想成一台机器：输入一个向量 x，输出另一个向量 T(x)。如果这台机器对「相加」和「乘常数」都不耍花样，它就是<b>线性变换</b>。",
        { formula: "T(u+v) = T(u) + T(v)　·　T(c·u) = c·T(u)" },
        "这两条合起来等价于一条更省事的写法：T(c·u + d·v) = c·T(u) + d·T(v)。",
        { h: "先排除一个常见误会" },
        "令 u = v = 0、c = 0，立刻得到 <b>T(0) = 0</b>。所以「把整个平面往上平移 3 格」这类<b>不过原点的平移不是线性变换</b> —— 它连 0 都不肯留在 0。",
        { h: "为什么一定能写成 T(x) = A·x" },
        "因为 Rⁿ 里每个向量都能写成基向量的组合：x = x₁e₁ + … + xₙeₙ。用上面那条「线性」，T 可以把系数提出来：",
        { formula: "T(x) = x₁·T(e₁) + … + xₙ·T(eₙ)" },
        "把每个 T(eⱼ) 当作一列拼起来，就得到<b>标准矩阵</b> A：",
        { formula: "A = [ T(e₁)  T(e₂)  …  T(eₙ) ]　→　T(x) = A·x" },
        "所以：<b>第 j 列就是第 j 个基向量的像</b>。题目给你 T 的公式，你只要分别代入 e₁、e₂…，把结果当列排好，A 就到手了。",
        { h: "2D 里几个必须认识的矩阵" },
        { ul: [
          "<b>旋转 θ</b>：[[cosθ, −sinθ], [sinθ, cosθ]] —— 长度不变，方向转 θ。",
          "<b>关于 x 轴反射</b>：[[1, 0], [0, −1]] —— 把 y 翻个号。",
          "<b>伸缩</b>：[[k, 0], [0, 1]] —— 一个方向拉长 k 倍。",
          "<b>剪切</b>：[[1, k], [0, 1]] —— 像把一叠纸推斜，面积不变。",
          "<b>投影到 x 轴</b>：[[1, 0], [0, 0]] —— 把 y 方向整个压没。",
        ] },
        "一个很好用的几何读法：<b>|det A| = 面积缩放倍数</b>；<b>det A &lt; 0 表示翻面</b>（定向反了）；<b>det A = 0 表示有方向被压扁</b>，变换不可逆。",
        { desmos: _desmosGridWarp(), caption: "默认 A = [[1.2,0.6],[−0.4,1.1]]，det ≈ 1.56：单位正方形被拉成蓝色平行四边形，面积正好是 1.56；红/绿箭头是两条基向量的像 Ae₁、Ae₂。拖 a,b,c,d 看网格怎么被拉扯；把两列拖成比例（例如 a=b=c=d=1，此时 det=0）时，整个平面被压扁成一条线。" },
        { h: "核与像：变换把什么压没了、又能造出什么" },
        { ul: [
          "<b>核 ker T</b> = 所有被送到 0 的输入 = 零空间 Nul(A)。核越大，丢的信息越多。",
          "<b>像 im T</b> = 所有可能的输出 = 列空间 Col(A)。它回答「哪些 b 能被 T 造出来」。",
          "T <b>one-to-one（单射）</b> ⇔ ker T = {0}；T <b>onto（满射）</b> ⇔ im T = Rᵐ。",
        ] },
        { h: "维数怎么对得上：秩-零度" },
        "输入空间 Rⁿ 被分成两块：被压成 0 的（ker）和真正活下来的（im）。所以：",
        { formula: "dim(ker T) + dim(im T) = n" },
        "这和「秩 + 零度 = 列数」是同一件事，只是换成了变换的语言。",
        { h: "复合与逆" },
        "先做 S 再做 T，记作 T∘S。它的矩阵是<b>两个矩阵相乘</b>，但顺序要小心：",
        { formula: "(T∘S)(x) = T(S(x)) = A·B·x　（T 对应 A，S 对应 B）" },
        "T 可逆 ⇔ ker T = {0} ⇔ 标准矩阵 A 可逆 ⇔ det A ≠ 0。逆变换的矩阵就是 A⁻¹。",
        { h: "完整走一个例子" },
        "设 T(x, y) = (2x + y, x − y)。先求标准矩阵：",
        { formula: "T(e₁) = T(1,0) = (2,1)　·　T(e₂) = T(0,1) = (1,−1)" },
        { formula: "A = [[2, 1], [1, −1]]" },
        "现在算 T(3, 1)，直接乘：",
        { formula: "A·(3,1)ᵀ = (2·3 + 1·1, 1·3 − 1·1) = (7, 2)" },
        "再判断它是不是 one-to-one（单射）：解 A·x = 0。det A = 2·(−1) − 1·1 = −3 ≠ 0，所以只有零解，ker T = {0}，<b>T 是 one-to-one</b>（2D 到 2D 时也就是可逆）。",
        { tip: "在本页试一下：操作选「线性变换 T(x) = A·x」，A 填 [[2,1],[1,−1]]、B 填 (3,1)，直接看到 T(3,1)=(7,2)；再用「秩 rank(A)」看 im 的维数、用「增广矩阵求解 Ax=b」解 A·x = 0 找 ker T。" },
      ],
    },
    {
      id: "eigen",
      title: "特征值 / 特征向量的几何意义",
      tag: "特征值",
      cat: "eigen",
      lead: "Av = λv 的意思是：向量 v 在这个变换下<b>仍留在原来那条直线上</b>，只是被缩放了 λ 倍。",
      blocks: [
        { h: "为什么重要" },
        "一般向量被矩阵一乘，方向和长度都会变；特征向量是「例外」的那些方向 —— 它们揭示了变换最本质的行为：沿这些方向只是缩放。",
        { h: "特征值告诉你什么" },
        { ul: [
          "λ = 0：这个方向被压成 0 → 矩阵一定不可逆、det = 0。",
          "λ 是复数：这时没有实的特征方向，变换里藏着一次<b>旋转</b>（旋转 90° 的 [[0,−1],[1,0]] 特征值就是 ±i）。",
          "<b>代数重数</b>：特征多项式里这个根的次数；<b>几何重数</b>：对应的线性无关特征向量的个数。",
        ] },
        { desmos: _desmosEigen(), caption: "矩阵固定为 A = [[2,1],[1,2]]。红 / 绿两条线是特征方向所在：红线上的向量 (1,1) 被 A 一乘只是沿红线拉长 3 倍，绿线上的 (1,-1) 的像仍落在绿线上（长度不变）。灰色向量 (1,0) 的像（蓝）方向变了 —— 它就不是特征向量。" },
        { h: "为什么有些矩阵不能对角化" },
        "当某个特征值的几何重数 &lt; 代数重数时，特征向量不够多、凑不齐一组基，就没法对角化（本页的结果里会直接标出「不可对角化」）。",
        { tip: "在本页试一下：用 [[0,-1],[1,0]] 算特征值 —— 你会看到 λ = i / −i，这就是「纯旋转」；再拿 [[2,0],[0,2]] 对比。看懂了「是什么」，想练「怎么算」的话，接着看<a href='#eigen-howto'>《手算特征值与特征向量》</a>那篇；想知道复数特征值怎么变回实矩阵，看<a href='#complex-eigen'>《复特征值：旋转藏在实矩阵里》</a>。" },
      ],
    },
    {
      id: "charpoly",
      title: "特征方程：特征值是怎么「算」出来的",
      tag: "特征方程",
      cat: "eigen",
      lead: "别被名字吓到：把 det(A − λI) 当成一个普通的 λ 多项式，令它等于 0，解出来的根就是特征值。这篇只讲三件事 —— 这一步为什么成立、跟着算一遍、算完怎么检查。",
      blocks: [
        { h: "先不管公式，想一件小事" },
        "特征值 λ 的定义是 Av = λv：向量 v 被 A 乘过之后<b>仍留在原来那条直线上</b>，只是缩放了 λ 倍（λ 为负时掉个头）。把右边搬到左边，就是 (A − λI)v = 0。",
        "关键在 <b>v ≠ 0</b>（零向量对任何 λ 都成立，没有意义）。一个方阵 M 能让 Mv = 0 有非零解，只有一种可能：<b>M 不可逆</b>。而「不可逆」用行列式说，就是 det(M) = 0。",
        { formula: "Av = λv　→　(A − λI)v = 0（v ≠ 0）　→　det(A − λI) = 0" },
        "det(A − λI) 展开后是 λ 的多项式，叫<b>特征多项式</b>；令它等于 0 就是<b>特征方程</b>。解一个多项式方程，全部特征值到手 —— 没有魔法，就这一步。",
        { h: "跟着算一遍：A = [[4, 1], [2, 3]]" },
        "① 只把主对角线每个数减去 λ，其它位置照抄：",
        { formula: "A − λI = [[4−λ, 1], [2, 3−λ]]" },
        "② 取行列式（2×2 就是「主对角相乘 − 副对角相乘」）：",
        { formula: "det = (4−λ)(3−λ) − 2·1 = λ² − 7λ + 10 = (λ − 2)(λ − 5)" },
        "③ 令它 = 0，得到 <b>λ = 2 与 λ = 5</b>。特征值算完了。",
        { tip: "两秒自查：所有特征值的<b>乘积 = det(A)</b>、<b>和 = tr(A)</b>（主对角线之和）。这里 2×5 = 10 = 4×3 − 2，2+5 = 7 = 4+3，对上了，说明多项式没展开错。" },
        { desmos: _desmosCharPoly(), caption: "把 p(λ)=det(A−λI)=(λ−2)(λ−5) 当成 λ 的函数画出来，就是蓝色抛物线。绿色两个点是它与横轴的交点 —— 让 p(λ)=0 的 λ=2 和 λ=5，正是特征值。拖动滑块 m：红点是探针 (m,p(m))，虚线高度就是 p(m)；只有落到横轴上（p(m)=0）时 m 才是特征值。" },
        { h: "有了 λ，v 怎么来" },
        "把每个 λ <b>分别</b>代回 (A − λI)v = 0，解这个齐次方程组（说白了就是求零空间的基）。λ = 5 时矩阵变成 [[−1, 1], [2, −2]]，两行成比例，化简得 y = x，所以 v = t·(1, 1)；λ = 2 时是 [[2, 1], [2, 1]]，得 2x + y = 0，所以 v = t·(1, −2)。",
        { ul: [
          "特征向量是<b>一整条直线</b>，答案要写成 t·(…)，t ≠ 0；",
          "每个 λ 都要<b>重新代入、重新行化简</b>，别把第一个 λ 的结果套到第二个上；",
          "最后代回 A·v = λ·v 验一遍，一步乘法就能抓出符号错。"
        ] },
        { h: "重数怎么数（AM / GM）" },
        "同一个 λ 可能在多项式里重复出现，也可能对应好几条独立特征方向 —— 它身上带着<b>代数重数 AM</b>（作为特征多项式根的次数）和<b>几何重数 GM</b>（对应特征空间的维数，dim Nul(A − λI)）。这俩怎么算、以及 GM ≤ AM 如何一句话判定对角化，单独写成了一篇：<a href='#mult'>《代数重数 vs 几何重数》</a>。",
        { h: "上三角矩阵：特征值白送" },
        "如果 A 是上三角（或对角）阵，A − λI 还是上三角，行列式就是主对角线直接相乘，所以<b>特征值就是主对角线上那些数</b>，多项式都不用展开。笔记里那个 4×4 例子 det(A − λI) = (5−λ)²(3−λ)(1−λ)，一眼读出 λ = 5（二重）、3、1。",
        { tip: "点下面「试一试 →」会把 A = [[4,1],[2,3]] 灌进计算器，直接算出 λ = 2 和 5；换成 [[2,1],[0,2]] 再跑一次，就能看到那个「二重根却只有一个方向」的剪切矩阵。想练完整手算流程，接着看<a href='#eigen-howto'>《手算特征值与特征向量》</a>。" },
      ],
    },
    {
      id: "mult",
      title: "代数重数 vs 几何重数：一个特征值能占几个方向",
      tag: "重数",
      cat: "eigen",
      lead: "同一个特征值，为什么有时能撑起两条独立特征向量、有时只剩一条？区别就藏在两个「重数」里。这篇把代数重数 AM 和几何重数 GM 讲清楚，并说明它俩如何一句话决定矩阵能不能对角化。",
      blocks: [
        { h: "一句话定义" },
        "算出一个特征值 λ 之后，它身上带两个数：",
        { ul: [
          "<b>代数重数 AM(λ)</b>：λ 在<b>特征多项式</b>里作为根出现了几次。只看多项式，(λ−5)² 里 5 的 AM = 2。",
          "<b>几何重数 GM(λ) = 特征空间（eigenspace）的维数</b> —— 也就是 Nul(A − λI) 的维数，即你能找到几个线性无关的特征向量。<b>一句话：GM 就是 λ 对应特征空间的 dimension。</b>实际计算时它等于方程 (A − λI)x = 0 里的<b>自由变量个数</b>（所以 GM = n − rank(A − λI)）。"
        ] },
        { formula: "AM(λ) = λ 作为特征多项式根的重复次数" },
        { formula: "GM(λ) = dim Nul(A − λI) = n − rank(A − λI)" },
        { h: "一条永远成立的不等式：GM ≤ AM" },
        "几何重数不会超过代数重数。直觉：AM 是 λ 在多项式里「想要」的份数，GM 是它实际能拿到的独立方向数；求零空间这道工序只会丢方向、不会凭空造方向，所以拿到手 ≤ 想要的。",
        { ul: [
          "所有 λ 的 <b>AM 之和恒等于 n</b>（n 次多项式正好 n 个根，按重数计数）—— 恒等式。",
          "所有 λ 的 <b>GM 之和 ≤ n</b>；当且仅当每个 λ 都满足 GM = AM 时，GM 之和才正好等于 n。"
        ] },
        { h: "为什么 GM ≤ AM：换一组基就看懂了" },
        "取 λ 的 GM 个线性无关特征向量 v₁,…,v_g，把它们补成 ℝⁿ 的一组基。在这组基下，A 的矩阵长成块上三角：左上角是 g 个 λ，左下角全是 0。",
        { tex: "\\widetilde A=\\begin{bmatrix}\\lambda I_g&*\\\\0&B\\end{bmatrix}" },
        "因为 det(tI − Ã) = (t − λ)^g · det(tI − B)，所以 t = λ 作为特征多项式的根至少出现 g 次。也就是说 AM(λ) ≥ g = GM(λ)。这个证明不用 Jordan 形，只要「把特征向量先放进基里」。",
        { h: "为什么它决定对角化" },
        "要对角化，必须凑齐 <b>n 个线性无关的特征向量</b>当 P 的列。而每个 λ 最多只能贡献 GM(λ) 个，于是：",
        { formula: "可对角化　⟺　对每个 λ 都有 GM(λ) = AM(λ)　⟺　Σ GM(λ) = n" },
        { tip: "速记：<b>GM 不够，对角化就黄了</b>。只要出现一个 λ 满足 GM &lt; AM，矩阵就不可对角化。" },
        { h: "例一：GM 真的小于 AM（不可对角化）" },
        "剪切矩阵 A = [[2, 1], [0, 2]]。特征多项式 det(A − λI) = (2 − λ)²，所以 λ = 2，<b>AM = 2</b>。",
        "把 λ = 2 代入：A − 2I = [[0, 1], [0, 0]]，方程只有 y = 0，自由变量只有 x 一个 → 特征空间维数 1，<b>GM = 1</b>。",
        { formula: "AM = 2　>　GM = 1　⇒　不可对角化" },
        "只找得到一条直线的特征向量 t·(1, 0)，凑不齐一组基 —— 这也是「特征值相同却不一定相似」的根源。",
        { h: "例二：AM = 2 但 GM 也 = 2（可以对角化）" },
        "A = [[5, 0], [0, 5]]（纯数量矩阵）。特征多项式 (5 − λ)²，λ = 5，<b>AM = 2</b>。",
        "A − 5I = [[0, 0], [0, 0]]，零空间是整个 ℝ²，维数 2 → <b>GM = 2</b>。",
        { formula: "AM = 2　=　GM = 2　⇒　可对角化（它本来就是 5I，当然对角）" },
        { tip: "点下面「试一试 →」把这个剪切矩阵灌进计算器跑一遍，看结果里 λ = 2 的「重数」标记：AM 2 / GM 1；再换成 [[5,0],[0,5]]，两者就都是 2 了。" },
      ],
    },
    {
      id: "eigen-howto",
      title: "手算特征值与特征向量（四步拆解）",
      tag: "特征值",
      cat: "eigen",
      lead: "Av = λv 看懂了，怎么真的把 λ 和 v 算出来？这篇用一个 2×2 例子把全过程拆开：<b>写多项式 → 解方程 → 求零空间 → 代回验证</b>。",
      blocks: [
        { h: "先看清方程在说什么" },
        "Av = λv，v ≠ 0。把右边移到左边： (A − λI)·v = A·v − λ·v = 0。也就是说，<b>v 是矩阵 (A − λI) 零空间里的非零向量</b>。而一个方阵的零空间里有非零向量，等价于它不可逆，也就是行列式为 0 —— 这一步把「找 λ」变成了「解一个多项式方程」。",
        { formula: "Av = λv　⇔　(A − λI)·v = 0（v ≠ 0）　⇔　det(A − λI) = 0" },
        { ul: [
          "<b>v = 0 不算特征向量</b>：它永远满足等式，如果允许的话任何 λ 都能配上 v = 0，定义就废了。",
          "特征向量<b>不止一个</b>：一个 λ 对应的是一整条直线（甚至一个平面）的向量，所以要写成「基础解系 + 任意倍数」的形式。",
        ] },
        { h: "四步走总览" },
        { ul: [
          "① 算 det(A − λI)，得到特征多项式",
          "② 解 det(A − λI) = 0，得到所有特征值 λ",
          "③ 把每个 λ 分别代回 A − λI，解 (A − λI)·v = 0，得到特征空间的一组基",
          "④ 验证 A·v = λ·v —— 这一步能挡住 99% 的代数错误，别省",
        ] },
        { h: "完整算例：A = [[4, 1], [2, 3]]" },
        "① 先把 λI 减掉，再取行列式（只有主对角线会动，其它元素照抄）：",
        { formula: "A − λI = [[4−λ, 1], [2, 3−λ]]　→　det = (4−λ)(3−λ) − 2·1 = λ² − 7λ + 10 = (λ − 2)(λ − 5)" },
        "② 令它等于 0，得到 <b>λ₁ = 5，λ₂ = 2</b>。顺手用行列式自查一遍：",
        { formula: "λ₁λ₂ = 5 × 2 = 10 = det(A) = 12 − 2" },
        "③ 求 λ = 5 的特征向量：5I 减掉之后矩阵变成 [[−1, 1], [2, −2]]，两行成比例、行化简只剩一行 —— 方程 −x + y = 0 给出 y = x，所以 v = t·(1, 1)。",
        "再求 λ = 2 的特征向量：<b>必须重新代入、重新化简</b>，2I 减掉之后是 [[2, 1], [2, 1]]，剩下 2x + y = 0，即 y = −2x，所以 v = t·(1, −2)。",
        { ul: [
          "答案写成 <b>t·(…)，t ≠ 0</b>：特征方向是一条直线，乘任何非零倍数都还是同一个特征向量。",
          "每个 λ 都要<b>独立</b>做一次行化简，不能拿第一个 λ 的矩阵结果去套第二个。",
        ] },
        "④ 验证（两位数就能查完）：",
        { formula: "A·(1, 1) = (4+1, 2+3) = (5, 5) = 5·(1, 1)　✓　·　A·(1, −2) = (4−2, 2−6) = (2, −4) = 2·(1, −2)　✓" },
        { h: "快捷性质：省算力，也用来自查" },
        { ul: [
          "<b>λ 之积 = det(A)</b>（重根要按次数重复计数）—— 算完花两秒核对，能挡掉大半代数错误。",
          "<b>三角阵 / 对角阵</b>的特征值就是主对角线上的那些数，连多项式都不用算。",
          "<b>Aᵏ</b> 的特征值是 λᵏ，特征向量不变 → 算 A¹⁰⁰·v 只要乘一个 λ¹⁰⁰。",
          "<b>A + cI</b> 的特征值是 λ + c，特征向量不变；<b>A⁻¹</b> 的特征值是 1/λ（要求 λ ≠ 0）。",
          "<b>AB 与 BA</b> 有相同的非零特征值；相似矩阵 B = P⁻¹AP 与 A 特征值完全相同，但特征向量被 P 换了一套坐标。",
        ] },
        { h: "什么时候会卡住" },
        { ul: [
          "<b>解出复数</b>（判别式 &lt; 0）：实平面上没有不动的方向，共轭成对出现 a ± bi，几何上就是「旋转 + 缩放」。怎么把它写回实矩阵，见<a href='#complex-eigen'>《复特征值：旋转藏在实矩阵里》</a>。",
          "<b>重根但向量不够</b>：剪切矩阵 [[2, 1], [0, 2]] 的 λ = 2 重了两次，可 A − 2I = [[0, 1], [0, 0]] 只剩一个自由变量，只给出一条直线的特征向量 → 凑不齐一组基，<b>不可对角化</b>。判定方法就是：几何重数 &lt; 代数重数。",
          "<b>出现 λ = 0</b>：矩阵退化（det = 0），它对应的特征向量正好就是零空间的方向。",
          "<b>3×3 往上</b>建议别死拼手算：先用 tr / det 的恒等式卡一遍，或者直接用本页的「特征值」运算核对。",
        ] },
        { tip: "点下面「试一试 →」会把 [[4, 1], [2, 3]] 灌进计算器并算出 λ = 2 和 5；再把矩阵改成 [[2, 1], [0, 2]] 跑一次，就是上面说的不可对角化剪切矩阵。" },
      ],
    },
    {
      id: "similar",
      title: "矩阵相似性：同一个变换，换一套坐标",
      tag: "相似",
      cat: "eigen",
      lead: "相似矩阵 B = P⁻¹AP 的意思是：它们描述的是<b>同一个线性变换</b>，只是用了不同的基（坐标）。长得不同，「本质」完全一样。",
      blocks: [
        { h: "定义" },
        "两个同阶方阵 A、B 相似，记作 A ~ B，如果存在一个<b>可逆矩阵 P</b>，使得：",
        { formula: "A ~ B　⇔　B = P⁻¹·A·P　（P 可逆）" },
        "这里的 P 就是<b>换基矩阵</b>：它的列是新基在旧坐标下的表示。换句话说，B 就是「同一个变换 A」在新基下的样子。",
        { h: "几何直觉：同一件事，两套坐标" },
        "比如「把平面沿某个方向拉伸 2 倍」这件事，本身和你怎么画坐标轴无关。换一组基去描述它，矩阵的元素会变，但变换本身没变。相似性研究的就是：<b>哪些性质只属于变换本身，而不属于坐标系</b>。",
        { h: "相似一定保持的量（不变量）" },
        "这是相似性最实用的部分 —— 只要两个矩阵相似，下面这些<b>必然相同</b>，可以用来快速否定「相似」：",
        { ul: [
          "<b>行列式</b>：det(B) = det(A)",
          "<b>迹</b>：tr(B) = tr(A)（主对角线元素之和）",
          "<b>秩</b>：rank(B) = rank(A)",
          "<b>特征多项式</b>：det(B − λI) = det(A − λI)，于是<b>特征值（含重数）完全相同</b>",
          "<b>零度 / 可逆性 / 可对角化性</b>：都保持一致",
        ] },
        { formula: "det(B) = det(A)　·　tr(B) = tr(A)　·　特征多项式相同" },
        { h: "一个具体例子：把 A 化成对角阵" },
        "拿上一篇的 A = [[4,1],[2,3]]：它的特征值是 5 和 2，对应的特征向量是 (1,1) 和 (1,−2)。把这两个特征向量<b>竖着排成 P</b>：",
        { formula: "P = [[1, 1], [1, −2]]　→　P⁻¹·A·P = [[5, 0], [0, 2]] = D" },
        "也就是说 <b>A ~ D = diag(5, 2)</b>。这不是巧合：用特征向量当基时，矩阵在每条特征方向上都只做缩放，非对角元全部消失。这就是<b>对角化</b>的本质 —— 找一个基，让同一个变换看起来最简单。",
        { desmos: _desmosSimilar(), caption: "矩阵 A = [[4,1],[2,3]] 的两条特征方向：红线 y=x（特征值 5）、绿线 y=−2x（特征值 2）。拖动 t：灰色实线/点是原向量 x，红/绿粗虚线（端点圆点标出）是它的像 A·x —— 像始终留在同一条特征线上，只是长度分别变成 5 倍和 2 倍。在这组特征基下 A 只是 diag(5,2)，也就是 A ~ diag(5,2)。" },
        { h: "反过来不成立：特征值相同 ≠ 相似" },
        "特征多项式相同只是相似的<b>必要条件</b>，不是充分条件。看这个反例：",
        { formula: "I = [[1,0],[0,1]]　与　J = [[1,1],[0,1]]　都有特征多项式 (λ−1)²，特征值都是 1（二重）" },
        "但 I 的 λ = 1 有两个线性无关的特征向量（<b>几何重数 2</b>），J 只有一个（<b>几何重数 1</b>）—— J 不可对角化，I 可对角化。相似矩阵的每个特征值的<b>几何重数也必须相同</b>，所以 I 与 J <b>不相似</b>。",
        { h: "和「可对角化」的关系" },
        "这是相似性最重要的结论，一句话就能记住：",
        { formula: "A 可对角化　⇔　A 相似于一个对角矩阵 diag(λ₁, …, λₙ)" },
        "对角阵是每个相似类里最「干净」的代表元；而相似类本身 = 同一个变换在<b>所有可能的基</b>下的矩阵集合。",
        { h: "怎么快速判断两个矩阵是否相似" },
        { ul: [
          "<b>先比不变量</b>：det、tr、rank、特征多项式只要有一个不同 → 直接判定不相似（省时）。",
          "<b>若两者都能对角化</b>：特征值（含重数）相同 ⇔ 相似（因为都相似于同一个对角阵）。",
          "<b>若不能对角化</b>：还要比几何重数（或 Jordan 标准形）；几何重数不同就不相似。",
        ] },
        { tip: "在本页试一下：算 A = [[4,1],[2,3]] 的特征值（5 和 2）—— 它相似于 diag(5,2)；再算 J = [[1,1],[0,1]]，特征值也是 1（二重），但它不可对角化。两相比较，就明白「同特征值」为什么推不出「相似」。" },
      ],
    },
    {
      id: "diagonalize",
      title: "对角化：给矩阵换一套最省事的坐标",
      tag: "对角化",
      cat: "eigen",
      lead: "如果 A 能凑齐 n 个线性无关的特征向量，就能写成 A = PDP⁻¹：拿特征向量当坐标轴时，这个变换只做缩放，麻烦的坐标混合全没了。这篇讲它是什么、什么时候能做，以及最好用的 Aᵏ。",
      blocks: [
        { h: "一句话直觉" },
        "同一个线性变换，换一套坐标轴来写，矩阵元素会变（这就是上一篇的「相似」）。对角化的目标很朴素：<b>挑一套坐标轴，让矩阵变成对角阵 D</b>。对角阵的意思是 x 坐标只被乘 λ₁、y 坐标只被乘 λ₂，互不干扰 —— 计算瞬间变简单。",
        { formula: "A = P·D·P⁻¹　（等价地　D = P⁻¹·A·P）" },
        { ul: [
          "P 的列 = n 个<b>线性无关</b>的特征向量（就是新坐标轴）；",
          "D 的对角元 = 对应的特征值，<b>顺序必须和 P 的列一一对应</b>；",
          "读法：先用 P⁻¹ 换到特征基 → 用 D 各方向独立缩放 → 再用 P 换回原来的坐标。"
        ] },
        { h: "为什么这不是「作弊」" },
        "只要看 A·P 就够了：A 乘 P 的第 i 列（第 i 个特征向量 vᵢ）等于 λᵢvᵢ，所以 A·P 的第 i 列就是 λᵢvᵢ —— 这正好等于 P·D 的第 i 列。两边右乘 P⁻¹，得到 A = PDP⁻¹。",
        { formula: "A·[v₁ … vₙ] = [λ₁v₁ … λₙvₙ] = [v₁ … vₙ]·diag(λ₁, …, λₙ)　→　A·P = P·D" },
        "所以「能不能对角化」完全等价于一句话：<b>能不能凑齐 n 个线性无关的特征向量</b>。P 可逆 ⇔ 它的列线性无关，就这么直接。",
        { h: "先补两个缩写：AM 和 GM" },
        "这篇会反复用到这两个词，先放个速查（完整解释在<a href='#charpoly'>《特征方程》</a>那篇）：",
        { ul: [
          "<b>AM（代数重数）</b>：λ 作为特征多项式的<b>根</b>重复了几次 —— 看多项式，(λ − 5)² 里 5 的 AM = 2；",
          "<b>GM（几何重数）</b>：λ 对应的<b>特征空间 E_λ = Nul(A − λI) 有几维</b>，也就是能找出几个线性无关的特征向量 —— 看零空间，等于解 (A − λI)x = 0 时的自由变量个数；",
          "永远 <b>GM ≤ AM</b>；把每个 λ 的 GM 加起来，就是总共能凑出多少个独立特征向量，够 n 个才能对角化。"
        ] },
        { formula: "AM = 根的重数　·　GM = dim E_λ = dim Nul(A − λI) = n − rank(A − λI)　·　Σ GM = 对角化的门槛" },
        { h: "什么时候能，什么时候不能" },
        { ul: [
          "<b>一定能</b>：n×n 矩阵有 n 个<b>互不相同</b>的特征值（不同 λ 的特征向量自动线性无关）。",
          "<b>也可能能</b>：有重根，但每个 λ 的 GM = AM，把各特征空间的基合起来仍凑够 n 个。",
          "<b>一定不能</b>：某个 λ 的 GM &lt; AM，方向不够 —— 比如剪切矩阵 [[2,1],[0,2]]。",
          "<b>判定一句话</b>：Σ GM(λᵢ) = n ⇔ 可对角化。"
        ] },
        { h: "最好用的地方：算高次幂" },
        "A² = (PDP⁻¹)(PDP⁻¹) = P·D·(P⁻¹P)·D·P⁻¹ = PD²P⁻¹，中间的 P⁻¹P = I 直接抵消。一直乘下去：",
        { formula: "Aᵏ = P·Dᵏ·P⁻¹　·　Dᵏ = diag(λ₁ᵏ, …, λₙᵏ)" },
        "也就是说 A 的一百次方，只要把每个特征值各自取一百次方 —— k 次矩阵乘法变成一个数的乘方。",
        { desmos: _desmosMatrixPower(), caption: "A = [[1,1],[0,2]] 的两条特征方向是 x 轴（λ=1）与淡灰线 y=x（λ=2）。把 u=(2,1) 拆成红 (1,0) + 绿 (1,1)：实线和小圆点是原来的分量与终点，粗虚线（空心端）是 Aᵏ 之后各自伸到的位置。拖整数 k：绿色分量按 2ᵏ 变长、红色分量 1ᵏ 原地不动，蓝色向量 u 的像 Aᵏu 随之偏转。这正是「换到特征基 → 各方向各自取幂 → 换回来」。" },
        { h: "五步法：照着做就行" },
        { ul: [
          "① 解 det(A − λI) = 0，拿到所有特征值（见上一篇）；",
          "② 每个 λ 解 (A − λI)v = 0，得到每个特征空间的一组基；",
          "③ 检查 Σ GM = n，不等于 n 就停手：不可对角化；",
          "④ 把这些基向量<b>竖着排</b>成 P；",
          "⑤ 把对应特征值按顺序写进 D，最后验证 A·P = P·D（比求 P⁻¹ 省事）。"
        ] },
        { tip: "红字级别的坑：P 的第 1 列必须对应 D 的第 1 个对角元，排错顺序等式立刻不成立。还有一点：对角化<b>不唯一</b> —— 特征向量可以乘任意非零倍数、可以换顺序、重根的特征空间可以换一组基，得到的 P 和 D 都合法。" },
        { h: "技巧一：D 是「抄」出来的，不是算出来的" },
        "定义虽然写着 D = P⁻¹AP，但实操没人在乘这三个矩阵：<b>把特征值按 P 的列顺序依次填进对角线</b>就完事。因为 A·P = P·D 的本质是「第 i 列满足 A·vᵢ = λᵢ·vᵢ」，配对对了，D 就被唯一确定了。",
        { ul: [
          "重根要<b>重复写</b>：λ = −2 二重 → D = diag(1, −2, −2)，别只写一个 −2；",
          "两秒自查：<b>tr(D) = Σλᵢ = tr(A)</b>、<b>det(D) = Πλᵢ = det(A)</b>，对不上就是特征值算错或抄错；",
          "交换 P 的两列时，D 的对角元必须<b>同步交换</b>，否则配对拆开、算出来的不是 A；",
          "验算别求逆：逐列检查 <b>A·P = P·D</b>（即 A·vᵢ = λᵢ·vᵢ），比算 P⁻¹ 再验 A = PDP⁻¹ 快得多。"
        ] },
        { h: "技巧二：P⁻¹ 的口诀，以及「能躲就躲」" },
        "2×2 直接套公式（主对角互换、副对角变号，再除以 det）：",
        { formula: "P = [[a, b], [c, d]]　→　P⁻¹ = 1/(ad − bc) · [[d, −b], [−c, a]]" },
        "例如 P = [[2, 1], [1, −1]]，det P = −3，所以 P⁻¹ = (1/3)[[1, 1], [1, −2]]。3×3 往上别硬算伴随矩阵，用 <b>[P | I] → [I | P⁻¹]</b> 行化简更稳。",
        { ul: [
          "<b>先把 P 的列挑好</b>：特征向量可以乘任意非零倍数，清掉分数、选小整数，det P 往往是个小整数，P⁻¹ 就是「整数矩阵 ÷ det」，手算不易错；",
          "<b>很多题根本不用 P⁻¹</b>：只求 D、判断能否对角化、验 A·P = P·D 都用不到；连算 Aᵏ·x 也可以把 x 拆成 Σcᵢvᵢ，直接写成 Σcᵢλᵢᵏvᵢ，绕开求逆；",
          "<b>算完随手验一列</b>：P·P⁻¹ 的第一列应该是 (1, 0, …)，一分钟就能抓出符号错；",
          "换个角度：P⁻¹ 正是「标准坐标 → 特征基坐标」的<b>换基矩阵</b>，它的第 j 列就是 eⱼ 用特征基写出来的坐标。"
        ] },
        { tip: "一句话：D 靠配对抄出来，P⁻¹ 靠口诀算出来；验算用 A·P = P·D，能不求逆就不求逆。" },
        { h: "完整例子：3×3 有重根也能对角化" },
        "A = [[1,3,3], [−3,−5,−3], [3,3,1]] 的特征多项式是 (1−λ)(2+λ)²，所以 λ = 1 与 λ = −2（二重）。",
        { ul: [
          "λ = 1 → E₁ = span{(1, −1, 1)}，GM = 1；",
          "λ = −2 → E₋₂ = span{(−1, 1, 0), (−1, 0, 1)}，GM = 2（虽然是重根，但方向够用）；",
          "1 + 2 = 3 = n → 可对角化。取 P = [[1,−1,−1], [−1,1,0], [1,0,1]]、D = diag(1, −2, −2)。"
        ] },
        { tip: "对照着看：把上面的 A 换成剪切矩阵 [[2,1],[0,2]]，λ = 2 是二重根却只有一条特征方向，ΣGM = 1 &lt; 2，于是不可对角化。「重根不可怕，方向不够才可怕」。点下面「试一试 →」可以拿 A = [[1,1],[0,2]] 算特征值，正是上面那张图用的矩阵。" },
      ],
    },
    {
      id: "complex-eigen",
      title: "复特征值：旋转藏在实矩阵里",
      tag: "特征值",
      cat: "eigen",
      lead: "实矩阵也会有复数特征值。这不算错 —— 它是在告诉你：这个变换在旋转，实平面上根本没有不动的方向。",
      blocks: [
        { h: "复数是从哪冒出来的" },
        "特征值来自解特征方程 p(λ) = det(A − λI) = 0。对 2×2 矩阵它是个二次方程，判别式 (tr A)² − 4 det A 一旦小于 0 就没有实根，只剩共轭的一对 a ± bi。A 的元素全是实数，根却带 i —— 这是精确结果，不是近似误差。",
        { formula: "λ² − (tr A)λ + det A = 0　⟹　λ = (tr A ± √((tr A)² − 4 det A)) / 2" },
        "最干净的例子是逆时针转 90° 的 A = [[0,−1],[1,0]]：p(λ) = λ² + 1，λ = ±i。几何上毫无神秘 —— 转 90° 之后，除了零向量，没有哪个向量还留在原来那条直线上。",
        { h: "实 λ 与复 λ 的对照" },
        { ul: [
          "<b>λ 是实数</b>：存在实的特征方向，A 在那条线上只是缩放（负号就是掉头）。",
          "<b>λ = a ± bi（b ≠ 0）</b>：没有实的特征方向；A 在一对正交方向上「转 θ、再乘 r」。",
          "共轭成对出现，是因为 A 的元素全是实数 —— 复根必然成对，两个特征向量也互为共轭。",
        ] },
        { h: "把复数结果变回实的：三步" },
        "取 λ = a − bi（约定 b > 0），解 (A − λI)v = 0 得到复特征向量，再把 v 拆成实部加虚部：v = p + iq。于是",
        { formula: "P = [p　q]，　C = [[a, −b], [b, a]]，　A = P C P⁻¹" },
        "C 就是「转 θ、乘 r」的标准形，其中 r = √(a² + b²)、θ = atan2(b, a)。P 是实矩阵，所以 A 与 C 实相似 —— 这就是 6.3 节相似矩阵的一个实例，只是对角阵换成了旋转块。",
        { h: "手上只有 tan⁻¹ 键：θ 怎么手算" },
        "大考允许的科学计算器（和纸笔）通常只有 tan⁻¹（即 arctan），没有 atan2。没关系——atan2(b, a) 完全可以靠 tan⁻¹ 加一步象限判断凑出来。把 a + bi 想成坐标点 (a, b)，atan2 就是「从正 x 轴到这个点的有向角」。普通 tan⁻¹(b/a) 只给参考角，会丢掉象限，所以补一步：",
        { formula: "① 参考角 α = tan⁻¹(|b|/|a|)（计算器按出来是 0°–90° 的正数）" },
        { formula: "② 看 (a, b) 落在哪个象限：a > 0 → θ = tan⁻¹(b/a)；a < 0 且 b ≥ 0 → θ = 180° − α；a < 0 且 b < 0 → θ = α − 180°" },
        "a = 0 时：b > 0 → 90°，b < 0 → −90°。这样算出来的 θ 永远落在 (−180°, 180°]，和 atan2 完全一致。",
        { h: "例题：就是作业 P9 的 A = [[2,−3],[3,2]]" },
        "它是 [[a,−b],[b,a]] 型，直接读出 a = 2、b = 3。",
        { ul: [
          "参考角 α = tan⁻¹(3/2) = tan⁻¹(1.5) ≈ 56.31°。",
          "因为 a = 2 > 0，直接 θ = tan⁻¹(3/2) ≈ 56.31°（计算器按「3 ÷ 2 = tan⁻¹」即得）。",
          "缩放 r = √(a² + b²) = √13 ≈ 3.606。",
        ] },
        "所以 A = √13 · R(56.31°)：逆时针转 56.31°、再整体放大 √13 倍。",
        { h: "再看一个 a < 0 的情况" },
        "否则你只会算第一象限。设 a = −2、b = 3，点 (−2, 3) 落在第二象限：",
        { ul: [
          "α = tan⁻¹(3/2) ≈ 56.31°（参考角只看大小，还是它）。",
          "a < 0 且 b > 0 ⇒ θ = 180° − 56.31° = 123.69°。",
        ] },
        "对照 atan2(3, −2) 也的确是 123.69°，分毫不差——这一步「180° − α」就是普通计算器补齐象限的关键。",
        { desmos: _desmosComplexEigen(), caption: "拖 a、b 看 A = [[a,−b],[b,a]] 到底在干什么。蓝框是单位正方形被作用后的像：它转了个角度、同时整体缩放。橙虚线是 (1,0) 反复乘 A 走出来的轨迹。默认 a=0.8、b=0.6 时 r=1，正好是纯旋转 36.9°，橙点绕着原点打转、离不开单位圆；把 a 调到 0.5（r<1）就向内卷，调到 1.2（r>1）就向外旋。" },
        { h: "完整算一个：A = [[3,−2],[1,1]]" },
        "tr A = 4、det A = 5，于是 p(λ) = λ² − 4λ + 5 = 0，λ = 2 ± i（r = √5 ≈ 2.24，θ = arctan(1/2) ≈ 26.6°）。取 λ = 2 − i：",
        { formula: "A − (2−i)I = [[1+i, −2], [1, −1+i]]　⟹　v = [1−i, 1]ᵀ = [1, 1]ᵀ + i[−1, 0]ᵀ" },
        "所以 p = (1,1)、q = (−1,0)，P = [[1, −1], [1, 0]]。验算就看 AP 和 PC 的列：第一列都是 (1, 2)，第二列都是 (−3, −1)，于是 A = P C P⁻¹。",
        { h: "Aᵏ 与三种轨迹" },
        { formula: "Cᵏ = rᵏ [[cos kθ, −sin kθ], [sin kθ, cos kθ]]，　Aᵏ = P Cᵏ P⁻¹" },
        "所以 r 决定命运：r &gt; 1 向外螺旋（发散），r = 1 绕圈（有界但不收敛），r &lt; 1 向内螺旋（趋于 0）。上面图里拖动 a 看橙色轨迹怎么卷，就是这条公式在动。",
        { h: "判别式的三种情况" },
        { ul: [
          "(tr A)² − 4 det A &gt; 0：两个不同实根，有两个实特征方向。",
          "= 0：重根，可能只有一个特征方向（见对角化那篇的 AM / GM）。",
          "&lt; 0：一对共轭复根，没有实特征方向。",
        ] },
        "顺手记两个读数：det A = r²，所以 det A 开根就是每步的缩放倍数；tr A = 2a，所以 a = tr A / 2 是旋转块的对角元。",
        { h: "四个常见错误" },
        { ul: [
          "看到 i 就以为算错了 —— 实矩阵完全可能只有复特征值，这是信息不是错误。",
          "取了 a + bi 却用 C = [[a,−b],[b,a]]，旋转方向反了（见下一节）。",
          "写 Cᵏ 时漏掉 rᵏ，只剩 cos kθ 和 sin kθ。",
          "把 p、q 当成两个特征向量 —— 它们只是同一个复特征向量的实部和虚部，单独拿出来都不是特征向量。",
        ] },
        { h: "符号别弄反" },
        "取 λ = a + bi 也算得下去，但那时配套的是 C = [[a, b], [−b, a]]，表示<b>顺时针</b>转。两种写法都对，只要「特征向量」和「C」配套；混着用（拿 a + bi 的向量去配 [[a,−b],[b,a]]）必然对不上 A。",
      ],
    },
    {
      id: "dot-product",
      title: "点积到底在量什么",
      tag: "内积与正交",
      cat: "ortho",
      lead: "对应分量相乘再相加，看着只是个算式；其实它量的是「两个向量有多同向」，也是所有投影公式的分子。",
      blocks: [
        { h: "先会算，再谈它在量什么" },
        "两个同维向量，对应位置相乘再全部加起来，得到一个<b>数</b>（标量）—— 注意结果不是向量。",
        { formula: "u · v = u₁v₁ + u₂v₂ + ⋯ + uₙvₙ = ‖u‖‖v‖cos θ" },
        "左边是坐标算法，右边是几何读法：长度相乘，再乘上夹角余弦。<b>同一个数，两种看法</b>；下面每个公式都在两边来回切。",
        { h: "三个立刻能用的结论" },
        { ul: [
          "u·v &gt; 0 → 夹角小于 90°，大致同向；u·v = 0 → 垂直（<b>正交</b>）；u·v &lt; 0 → 夹角大于 90°，大致反向。",
          "u·u = ‖u‖²，所以 ‖u‖ = √(u·u)。长度不是另外规定的，是点积给的。",
          "判断正交别去量角，直接算 u·v 是不是 0 —— 高维里没有量角器，点积照样能用。",
        ] },
        { h: "投影：点积最实在的用途" },
        "想把 v 投到 u 的方向上，先问「v 在 u 方向上有多长」：答案是 (u·v)/‖u‖。再乘上单位方向 u/‖u‖，就得到投影向量。",
        { formula: "proj_u v = ((u · v) / (u · u)) · u" },
        "分母写成 u·u 而不是 ‖u‖，是因为 ‖u‖² = u·u —— 两个 ‖u‖ 约掉了，公式里不必开方，也不用先算长度。",
        { desmos: _desmosDotProduct(), caption: "固定 u=(2,1)（红），拖动滑块 p、q 摆出 v=(p,q)（蓝；默认 v=(0,3)，误差段最清楚），绿色向量就是 v 在 u 方向上的投影 c·u，其中 c=(u·v)/(u·u)=(2p+q)/5；灰色虚线是垂直误差。把 v 拖到 (1,−2)：此时 2p+q=0，点积为 0，绿色投影缩成一个点。继续拖到反向，投影会翻到 u 的背后 —— 这就是点积正负号的几何含义。" },
        { h: "矩阵乘法里全是点积" },
        "(A·B)(i,j) = A 的第 i 行 · B 的第 j 列。所以「行乘列再相加」不是怪规矩，它就是在问这一行与这一列有多同向。矩阵乘法、投影、最小二乘，用的是同一个点积。",
        { h: "那叉积呢" },
        "叉积只在 R³ 里好使：a×b 得到的<b>仍是一个向量</b>，方向垂直于 a、b 张成的平面，长度 = ‖a‖‖b‖sin θ = 平行四边形的面积。点积给一个数、量「同向程度」；叉积给一个向量、量「张开多少」。两者互补，别把结果类型搞混。二维里常用行列式 a₁b₂ − a₂b₁ 代替它，那正是有向面积。",
        { tip: "在本页试一下：点底部「试一试」，操作选「矩阵乘法 A×B」，A 是一行 [2, 1]、B 是一列 [1; 3]，结果那个 1×1 的数就是 2·1 + 1·3 = 5，正是这两个向量的点积。" },
      ],
    },
    {
      id: "orthogonal",
      title: "正交矩阵与正交变换",
      tag: "正交变换",
      cat: "ortho",
      lead: "正交矩阵就是「保长度、保角度」的变换：转置等于逆，QᵀQ = I。",
      blocks: [
        { h: "定义" },
        "方阵 Q 叫正交矩阵，当且仅当它的列（也等价于行）两两正交且都是单位向量。等价地：<b>QᵀQ = I，也就是 Qᵀ = Q⁻¹</b>。",
        { formula: "Qᵀ · Q = I　⇔　Q⁻¹ = Qᵀ" },
        { h: "几何意义：刚性运动" },
        "正交变换只做<b>旋转和反射</b>，既不拉伸也不压扁：任意向量被它一乘，长度不变（‖Qx‖ = ‖x‖），向量之间的夹角也不变。所以「正交」=「不改变内积」。",
        { desmos: _desmosRotate(), caption: "拖动角度 k，看正交矩阵 R(k) 把整组向量绕原点刚性转动：灰 = 原来的基向量 e₁、e₂，红/绿 = 旋转后的基向量，蓝实线 = 向量 v，蓝虚线 = v 旋转后的像。所有端点都落在同一个单位圆上，长度、夹角都不变——这正是「正交 = 保内积」的几何含义。注意 det = 1（纯旋转）。" },
        { h: "行列式只有 ±1" },
        "因为 det(QᵀQ) = det(I) = 1，而 det(Qᵀ) = det(Q)，所以 det(Q)² = 1 → det(Q) = 1 或 −1。det = 1 是纯旋转，det = −1 含一次反射。",
        { h: "和特征值的关系" },
        "正交矩阵的特征值都落在单位圆上（复数），模长全是 1；实特征值只能是 ±1。旋转矩阵的复特征值就是 e^(±iθ)。",
        { tip: "在本页试一下：填一个旋转矩阵 [[cosθ,−sinθ],[sinθ,cosθ]]（把 θ 换成具体数，如 30°→√3/2 与 1/2），算它的转置和逆，验证 Qᵀ = Q⁻¹；再算特征值，会看到 e^(±iθ)。" },
      ],
    },
    {
      id: "projection",
      title: "正交投影：把向量压到一条线上",
      tag: "正交投影",
      cat: "ortho",
      lead: "想在一条直线（或一个子空间）上找向量的「影子」，办法只有一句：让误差垂直于那条线。",
      blocks: [
        { h: "先把问题拆成两段" },
        "给定向量 b 和一条过原点的直线 L（方向向量 u），把 b 拆成落在 L 上的 p，加上垂直于 L 的 e。",
        { formula: "b = p + e,　p ∈ L,　e ⊥ L" },
        "p 叫 <b>正交投影</b>，e 叫残差（误差）。注意 p 在 L 上，e 才垂直于 L —— 这两个别记反。",
        { h: "公式只用到「垂直 ⟺ 点积为 0」" },
        "因为 p 在 L 上，它一定是 u 的某个倍数：p = c·u。要求 e = b − c·u 与 u 垂直，也就是 u·(b − c·u) = 0。展开解出 c = (u·b)/(u·u)。",
        { formula: "p = proj_L b = ((u · b) / (u · u)) · u　·　e = b − p" },
        "整个推导没有技巧，只用了点积的分配律。把 b=(3,1)、u=(1,1) 代进去：u·b = 4、u·u = 2，所以 c = 2、p = (2,2)、e = (1,−1) —— 检查 e·u = 0 ✓。",
        { desmos: _desmosProjection(), caption: "蓝向量 b=(3,1) 固定；拖动滑块 m 改变直线 L: y = m·x 的斜率。绿向量是投影 p = c·u，其中 u=(1,m)、c=(3+m)/(1+m²)；红虚线是误差 e = b − p，它始终与 L 垂直。初始 m=1 时正好是上面的手算结果 p=(2,2)、e=(1,−1)。把 m 拖到 0（L 变成 x 轴），投影就只剩 (3,0)。" },
        { h: "为什么 p 是 L 上离 b 最近的点" },
        "在 L 上任取另一点 x：b − x = e + (p − x)。这两段互相垂直（e ⊥ L，而 p − x 在 L 上），勾股定理给 ‖b−x‖² = ‖e‖² + ‖p−x‖² ≥ ‖e‖²。所以 x = p 时距离最小。<b>最小二乘就是这句话的矩阵版</b>：解不出 Ax=b 时，退而求距离最近的近似解。",
        { h: "投到子空间：把 u 换成矩阵 A" },
        "如果 L 换成 A 的列空间 Col(A)，同样的垂直条件写成 Aᵀ(b − Ax̂) = 0，也就是正规方程（normal equations）。",
        { formula: "AᵀA x̂ = Aᵀb　⇒　p = A x̂ = A(AᵀA)⁻¹Aᵀ b" },
        { formula: "P = A(AᵀA)⁻¹Aᵀ,　p = P b,　P² = P,　Pᵀ = P" },
        "P = A(AᵀA)⁻¹Aᵀ 是投影矩阵，满足 <b>P² = P</b>（投一次已经在子空间里，再投不变）与 <b>Pᵀ = P</b>（对称）。若 A 的列本来就正交单位化（QᵀQ = I），公式直接简化成 P = QQᵀ。",
        { h: "三个常见错误" },
        { ul: [
          "分母写成 ‖u‖ 而不是 u·u，漏了一次平方。",
          "忘了直线 / 子空间必须<b>过原点</b>；不过原点的集合不是子空间，得先平移回原点再投。",
          "把 p 和 e 弄反：在 L 上的是 p，垂直于 L 的才是 e。",
        ] },
        { tip: "在本页试一下：点底部「试一试」，A 是一行 [1, 1]（uᵀ）、B 是一列 [3; 1]（b），矩阵乘法的结果是 4 = u·b，正是公式的分子；再算 u·u = 2，于是 c = 2、p = (2,2)，和图里 m=1 时一致。投到一般子空间时它会变成 P = A(AᵀA)⁻¹Aᵀ —— 完整公式速查看<a href='#orthogonal-complement'>《正交补集》</a>，应用见<a href='#least-squares'>《最小二乘》</a>和<a href='#four-spaces'>《四个基本子空间》</a>。" },
      ],
    },
    {
      id: "orthonormal-basis",
      title: "正交集与标准正交基：坐标不用解方程",
      tag: "正交与子空间",
      cat: "ortho",
      lead: "选一组两两垂直、长度都是 1 的基，坐标只要点积就能读出来；正交矩阵 QᵀQ = I 也只是这件事的矩阵写法。",
      blocks: [
        { h: "三个词别混" },
        { ul: [
          "<b>正交集</b>：任意两个不同向量点积为 0（uᵢ·uⱼ = 0，i ≠ j）。",
          "<b>标准正交集</b>：正交，且每个都是单位向量，合起来写成 uᵢ·uⱼ = 1（i = j）或 0（i ≠ j）。",
          "<b>标准正交基</b>：标准正交集，并且张成整个空间 —— 既是基，又互相垂直。",
        ] },
        { h: "两个立即可用的结论" },
        "第一，<b>非零正交集一定线性无关</b>：若 Σcᵢuᵢ = 0，两边点乘 uⱼ，其余项全消失，只剩 cⱼ‖uⱼ‖² = 0，故 cⱼ = 0。",
        "第二，若 {q₁,…,qₙ} 是标准正交基，每个系数就是点积，不用解方程组：",
        { formula: "x = Σᵢ (x · qᵢ) qᵢ,　[x]_Q = (x·q₁, …, x·qₙ)" },
        "只正交、没单位化时把分母补回来即可：cᵢ = (x·qᵢ)/(qᵢ·qᵢ)。",
        { h: "为什么 QᵀQ = I" },
        "把 qᵢ 竖着排成 Q 的列，(QᵀQ)(i,j) = qᵢ·qⱼ，标准正交就是说这个矩阵恰好是 I。于是 Q⁻¹ = Qᵀ，<b>求逆退化成转置</b> —— 这正是<a href='#orthogonal'>《正交矩阵与刚性变换》</a>。",
        { h: "完整算一个" },
        "取 q₁ = (1,1)/√2、q₂ = (1,−1)/√2，它们是 R² 的一组标准正交基。对 x = (3,1)：",
        { formula: "x·q₁ = 4/√2 = 2√2,　x·q₂ = 2/√2 = √2　⟹　x = 2√2 q₁ + √2 q₂ = (2,2) + (1,−1) = (3,1)" },
        "顺手验一下勾股：‖x‖² = 3² + 1² = 10，而 (x·q₁)² + (x·q₂)² = 8 + 2 = 10。标准正交基下长度也能逐块相加。",
        { h: "从「正交」到「标准正交」" },
        "把每个非零向量除以自己的长度就行；要从任意一组线性无关的向量造出标准正交基，用<a href='#gram-schmidt'>《Gram-Schmidt》</a>逐个减掉投影再归一化。",
        { h: "三个坑" },
        { ul: [
          "只正交没单位化，却直接把 x·qᵢ 当坐标（要除以 ‖qᵢ‖²）。",
          "正交集不等于基：R³ 里两个互相垂直的向量只张成一个平面，还得补第三个。",
          "把零向量放进正交集，线性无关的结论立刻失效。",
        ] },
        { tip: "在本页试一下：点底部「试一试」会载入 A = [[1,2],[1,0]] 并直接给出 Q = (1/√2)[[1,1],[1,−1]]、R = [[√2, √2],[0, √2]]；和 Set 9 第 6 题是同一个矩阵。" },
      ],
    },
    {
      id: "gram-schmidt",
      title: "Gram-Schmidt：把一组歪基掰正",
      tag: "正交化",
      cat: "ortho",
      lead: "不换空间，只换一组两两垂直的基；每一步都在做「正交分解」——减掉新向量在已有方向上的投影，只留垂直剩余。",
      blocks: [
        { h: "为什么要把基掰正" },
        "斜基照样张成同一个空间，但求坐标得解线性方程组。正交基里坐标直接是点积——这是正交基最值钱的地方：",
        { tex: "c_i=\\frac{\\mathbf v\\cdot\\mathbf b_i}{\\mathbf b_i\\cdot\\mathbf b_i}" },
        "分母只跟 bᵢ 自己有关，所以每个坐标都是独立的一次除法，不用联立。投影、最小二乘、QR、傅里叶系数，全建立在这个便宜上。",

        { h: "先看清一件事：正交分解" },
        "任意向量都能唯一拆成「落进子空间 W 的部分」加「垂直于 W 的剩余」：",
        { tex: "\\mathbf a=\\operatorname{proj}_W(\\mathbf a)+\\mathbf a^{\\perp},\\qquad \\mathbf a^{\\perp}\\perp W" },
        "如果 b₁,…,bₖ 是 W 的一组正交基，投影就是各条方向上的分量直接相加：",
        { tex: "\\operatorname{proj}_W(\\mathbf a)=\\sum_{j=1}^{k}\\frac{\\mathbf a\\cdot\\mathbf b_j}{\\mathbf b_j\\cdot\\mathbf b_j}\\,\\mathbf b_j" },
        "关键点：这个垂直剩余与 W 里每一条 bⱼ 都正交。Gram-Schmidt 的全部内容，就是<b>把投影部分丢掉，只留垂直剩余</b>。",

        { h: "先给一个最干净的例子" },
        "取 a₁=(1,0,0)、a₂=(1,1,0)、a₃=(1,1,1)。第一条照抄：b₁=(1,0,0)。第二条减掉在 b₁ 上的 1 倍投影，得 b₂=(0,1,0)。第三条减掉在 b₁ 上的 1 倍、再减掉在 b₂ 上的 1 倍投影，得 b₃=(0,0,1)。",
        { tex: "\\mathbf b_1=(1,0,0),\\quad \\mathbf b_2=(1,1,0)-(1,0,0)=(0,1,0),\\quad \\mathbf b_3=(1,1,1)-(1,0,0)-(0,1,0)=(0,0,1)" },
        "看出来了吗？本来歪着的三条向量，减掉「已经有的方向」后正好变成标准基 e₁,e₂,e₃。后面带分数的例子只是同样动作换了个数，不是新规则。",

        { h: "两个向量：核心全在这" },
        "第一个没得减，直接照抄；第二个减掉它在 b₁ 上的投影：",
        { tex: "\\mathbf b_1=\\mathbf a_1,\\qquad \\mathbf b_2=\\mathbf a_2-\\frac{\\mathbf a_2\\cdot\\mathbf b_1}{\\mathbf b_1\\cdot\\mathbf b_1}\\,\\mathbf b_1" },
        "减完一定垂直，一行就能验——分子分母的 (b₁·b₁) 正好约掉：",
        { tex: "\\mathbf b_1\\cdot\\mathbf b_2=\\mathbf a_2\\cdot\\mathbf b_1-\\frac{\\mathbf a_2\\cdot\\mathbf b_1}{\\mathbf b_1\\cdot\\mathbf b_1}(\\mathbf b_1\\cdot\\mathbf b_1)=0" },
        { desmos: _desmosGramSchmidt(), caption: "红向量 b₁=a₁=(2,1) 固定；拖动 p、q 摆出第二个向量 a₂=(p,q)（蓝）。橙色虚线和末端的空心点是 a₂ 在 b₁ 上的投影 (2c,c)，其中 c=(2p+q)/5；绿色粗向量是减掉投影后剩下的 b₂=(p−2c, q−c)。随便怎么拖，b₂ 始终与 b₁ 垂直——初始 p=1、q=2 时 b₂=(−0.6, 1.2)，与 (2,1) 点积正好为 0。" },

        { h: "三个及以上：每个方向都要减干净" },
        { tex: "\\mathbf b_k=\\mathbf a_k-\\sum_{j=1}^{k-1}\\frac{\\mathbf a_k\\cdot\\mathbf b_j}{\\mathbf b_j\\cdot\\mathbf b_j}\\,\\mathbf b_j\\qquad(k=2,\\dots,n)" },
        "新向量要减掉它在<b>所有</b>已有方向上的投影，只减最后一个不够。因为 aₖ 与前面线性无关，减完不会变成零向量。",

        { h: "单位化：从正交到标准正交" },
        "上面得到的 b 只是两两垂直，长度各异。再各自除以自己的长度：",
        { tex: "\\mathbf q_k=\\frac{\\mathbf b_k}{\\lVert \\mathbf b_k\\rVert},\\qquad \\mathbf q_i\\cdot\\mathbf q_j=\\delta_{ij}" },
        "写成矩阵就是 QᵀQ = I，也就是正交矩阵，它的逆等于转置：",
        { tex: "Q^{\\mathsf T}Q=I_n\\quad\\Longleftrightarrow\\quad Q^{-1}=Q^{\\mathsf T}" },

        { h: "一个完整的三维例子" },
        "取 a₁=(1,1,0)、a₂=(1,0,1)、a₃=(0,1,1)，按上面的递推走一遍：",
        { tex: "\\mathbf b_1=(1,1,0)" },
        { tex: "\\mathbf b_2=(1,0,1)-\\frac{1}{2}(1,1,0)=\\left(\\tfrac12,-\\tfrac12,1\\right)" },
        { tex: "\\mathbf b_3=(0,1,1)-\\frac{1}{2}(1,1,0)-\\frac{1}{3}\\left(\\tfrac12,-\\tfrac12,1\\right)=\\left(-\\tfrac23,\\tfrac23,\\tfrac23\\right)" },
        "验算：b₁·b₂ = 0、b₁·b₃ = 0、b₂·b₃ = 0，三个方向两两垂直。再单位化，三条长度分别是 √2、√6/2、2/√3。",

        { h: "和 QR 分解的关系" },
        "把每个 aₖ 用 q 表示，系数恰好排成上三角 R，于是：",
        { tex: "A=QR,\\qquad Q^{\\mathsf T}Q=I_n,\\qquad R_{ik}=\\mathbf q_i\\cdot\\mathbf a_k\\ (i<k)" },
        "所以 Gram-Schmidt 不是「另一个概念」，它就是 QR 的构造过程。最小二乘用 QR 解也比直接算 (AᵀA)⁻¹ 更稳定。",

        { h: "两个容易踩的点" },
        { ul: [
          "<b>顺序有关</b>：交换 a₁、a₂ 会得到不同的正交基，但张成的空间还是同一个。",
          "别把 b₂ 单位化之后还拿原来的 b₁·b₁ 当分母：要么全程不单位化，要么每步都单位化——那时分母直接是 1，只剩点积。",
        ] },
        { tip: "在本页试一下：点底部「试一试」会载入 A = [[2,1],[1,2]] 并直接跑 Gram-Schmidt，得到 b₁=(2,1)、b₂=(−3/5, 6/5)，以及单位化后的 q₁=(2,1)/√5、q₂=(−1,2)/√5；和图里 a₂=(1,2) 的结果完全一致。" },
      ],
    },
    {
      id: "orthogonal-complement",
      title: "正交补集：把整个空间劈成两半",
      tag: "正交与子空间",
      cat: "ortho",
      lead: "W^⊥ 是所有「与 W 里每个向量都垂直」的向量。它把「两条线垂直」推广到整个子空间，也是投影、最小二乘和四个子空间共用的语言。",
      blocks: [
        { h: "定义只有一行" },
        { formula: "W^⊥ = { v ∈ Rⁿ : v · w = 0 对所有 w ∈ W }" },
        "注意是「对 W 里<b>每一个</b>向量」都垂直，不是只垂直于某一个；不过只验一组基就够了，因为点积对 w 是线性的。",
        { ul: [
          "R³ 里 W = xy 平面 → W^⊥ = z 轴；",
          "R³ 里 W = 一条过原点的直线 → W^⊥ = 过原点、与它垂直的平面；",
          "W^⊥ 一定是个子空间：v₁、v₂ 都垂直于所有 w，则 (αv₁+βv₂)·w = 0。",
        ] },
        { h: "四条性质，背下来就够用" },
        { ul: [
          "<b>W ∩ W^⊥ = {0}</b>：既在 W 里又垂直于 W 的只有零向量（v·v = 0 ⇒ v = 0）。",
          "<b>dim W + dim W^⊥ = n</b>：W 是 Rⁿ 的子空间时，两边维数刚好凑满。",
          "<b>(W^⊥)^⊥ = W</b>：补两次回到自己，所以正交补是一一对应的。",
          "<b>v = p + e 唯一</b>：任意 v ∈ Rⁿ 都能唯一写成 p ∈ W 加 e ∈ W^⊥；p 就是 v 在 W 上的正交投影，e 是误差。",
        ] },
        "最后一条是整个正交章节的核心：<a href='#projection'>《正交投影》</a>里「误差垂直于直线」只是 W 取一条线的特例，而<a href='#least-squares'>《最小二乘》</a>里 W 取 Col(A)。",
        { h: "投影公式速查：从正交补一步写出来" },
        "正交分解 v = p + e 本身就是投影的定义。把「p ∈ W、e ∈ W^⊥」写成方程，常用的四种情形全都能推出来：",
        { formula: "投到一条线 L = span{u}：　p = ((u·b)/(u·u)) u,　e = b − p" },
        { formula: "投到子空间 W（A 的列是 W 的基）：　x̂ = (AᵀA)⁻¹Aᵀb,　p = A x̂" },
        { formula: "投影矩阵：　P = A(AᵀA)⁻¹Aᵀ,　p = P b,　P² = P,　Pᵀ = P" },
        { formula: "若 A 的列已是标准正交基 Q（QᵀQ = I）：　P = Q Qᵀ,　p = Σᵢ (qᵢ·b) qᵢ" },
        "再补一个：投到 W^⊥ 的矩阵是 I − P，所以 e = (I − P)b。这组公式在<a href='#projection'>《正交投影》</a>（一条线）、<a href='#least-squares'>《最小二乘》</a>（W = Col(A)）、<a href='#qr-decomposition'>《QR 分解》</a>（P = QQᵀ）里反复出现，本质只有一句：<b>误差落在正交补里</b>。",
        { h: "怎么算：把问题变成解方程组" },
        "把 W 的一组基当作<b>行</b>排成矩阵 B（于是 W = Row(B)）。v ∈ W^⊥ 就是说 B·v = 0，所以",
        { formula: "W^⊥ = Nul(B)　（B 的行 = W 的基）" },
        "例：W = span{(1,1,0), (1,0,1)} ⊂ R³。取 B = [[1,1,0],[1,0,1]]，解 B·v = 0 得 v₁+v₂ = 0、v₁+v₃ = 0，所以 v = t(1,−1,−1)。验算 (1,−1,−1)·(1,1,0) = 0、(1,−1,−1)·(1,0,1) = 0，且 dim W^⊥ = 1 = 3 − 2。",
        { h: "四个基本子空间就是两对正交补" },
        { formula: "Nul(A) = Row(A)^⊥,　Nul(Aᵀ) = Col(A)^⊥" },
        "A·x = 0 逐行读就是「每一行都点乘 x 得 0」，所以 x 垂直于行空间；Aᵀ·y = 0 逐行读就是「A 的每一列都点乘 y 得 0」，所以 y 垂直于列空间。详见<a href='#four-spaces'>《四个基本子空间》</a>。",
        { h: "无解方程组为什么要求正规方程" },
        "A·x = b 无解，就是 b ∉ Col(A)。想找最接近的 A·x̂，误差 e = b − A·x̂ 必须垂直于 Col(A)，也就是 e ∈ Col(A)^⊥ = Nul(Aᵀ)：",
        { formula: "Aᵀ(b − A x̂) = 0　⟹　AᵀA x̂ = Aᵀb" },
        "这一步把「几何上的垂直」翻译成了能算的线性方程组 —— 见<a href='#least-squares'>《最小二乘》</a>。",
        { h: "三个常见错误" },
        { ul: [
          "把 W^⊥ 当成随便一个补空间：补空间只要求直和、并不唯一；正交补是<b>唯一</b>且垂直的那一个。",
          "把 W 的基<b>竖着</b>排成 B 再解 B·v = 0，那求到的是 Nul(B) = Row(B)^⊥，一般不是 W^⊥。基要当行排。",
          "忘了「W 住在哪个 Rⁿ」：W^⊥ 与 W 住在同一个空间里；R³ 里一条线的正交补是平面，不是另一条线。",
        ] },
        { tip: "在本页试一下：把 B = [[1,1,0],[1,0,1]] 填进计算器算「REF 行阶梯形」，两个主元说明 dim W = 2，于是 dim W^⊥ = 1。接着读<a href='#orthonormal-basis'>《正交集与标准正交基》</a>。" },
      ],
    },
    {
      id: "four-spaces",
      title: "四个基本子空间：一张图装下 A 的全部结构",
      tag: "正交与子空间",
      cat: "ortho",
      lead: "一个 m×n 的 A 把 Rⁿ 送到 Rᵐ，同时藏着四个子空间：两个在输入侧，两个在输出侧。它们两两垂直，维数刚好凑满两边。",
      blocks: [
        { h: "先认全这四个" },
        "设 A 是 m×n，秩为 r。把「向量有几个分量」数一遍，就知道每个空间住在哪：",
        { ul: [
          "<b>Col(A) 列空间</b> ⊂ Rᵐ，维数 r：列的全部线性组合，也就是 A·x 能取到的所有值。A·x = b 有解 ⟺ b ∈ Col(A)。",
          "<b>Row(A) 行空间</b> ⊂ Rⁿ，维数 r：行的全部线性组合；它就是 Col(Aᵀ)。",
          "<b>Nul(A) 零空间</b> ⊂ Rⁿ，维数 n − r：A·x = 0 的全部解，也就是被 A 压没的方向。",
          "<b>Nul(Aᵀ) 左零空间</b> ⊂ Rᵐ，维数 m − r：Aᵀ·y = 0 的全部解。写成 yᵀA = 0ᵀ 就知道「左」字从哪来 —— y 乘在 A 的左边。",
        ] },
        { h: "维数：秩-零度定理用两次" },
        { formula: "dim Col(A) = dim Row(A) = r,　dim Nul(A) = n − r,　dim Nul(Aᵀ) = m − r" },
        "行秩 = 列秩 = r 是这条链的起点；再对 A（n 列）和 Aᵀ（m 列）各用一次秩-零度定理，就得到后两个。于是输入侧 Row(A) 与 Nul(A) 的维数加起来正好 n，输出侧 Col(A) 与 Nul(Aᵀ) 加起来正好 m。",
        { h: "最关键的一句：它们是正交补" },
        "A·x = 0 的每一行都在说「第 i 行 · x = 0」，所以 x 垂直于所有行，也就是垂直于整个行空间；反过来也成立。对 Aᵀ·y = 0 同理。",
        { formula: "Nul(A) = Row(A)^⊥,　Nul(Aᵀ) = Col(A)^⊥" },
        "所以不只是「维数凑满」，而是<b>正交直和</b>：Rⁿ = Row(A) ⊕ Nul(A)，Rᵐ = Col(A) ⊕ Nul(Aᵀ)。任意 x 都能唯一拆成 x = x_row + x_null，A 把 x_null 压成 0，把 x_row 一一映到 Col(A) 上。",
        { h: "完整算一个：A = [[1,2,1],[2,4,2]]" },
        "这里 m = 2、n = 3、r = 1（第二行是第一行的 2 倍）。",
        { ul: [
          "Col(A) = span{(1,2)} ⊂ R²，dim = 1。",
          "Row(A) = span{(1,2,1)} ⊂ R³，dim = 1。",
          "Nul(A)：解 x₁ + 2x₂ + x₃ = 0，取自由变量得 (−2,1,0) 与 (−1,0,1)，dim = 2 = n − r。",
          "Nul(Aᵀ)：Aᵀy = 0 即 y₁ + 2y₂ = 0，得 (−2,1)，dim = 1 = m − r。",
        ] },
        "验一下正交：(−2,1,0)·(1,2,1) = 0、(−1,0,1)·(1,2,1) = 0，(−2,1)·(1,2) = 0 —— 两对补关系都对上了。",
        { h: "各自的基怎么求" },
        { ul: [
          "Col(A)：REF 里找主元<b>位置</b>，回原矩阵 A 取那几列。",
          "Row(A)：直接取 REF 的非零行。",
          "Nul(A)：解 A·x = 0，写成「自由变量 × 向量」。",
          "Nul(Aᵀ)：解 Aᵀ·y = 0；若记录了行变换，把 A 的某些行化成全零的那些行组合就是它的基。",
        ] },
        { h: "为什么叫「线性代数基本定理」" },
        "因为它把解方程组、秩、投影全串起来了：A·x = b 有解 ⟺ b ∈ Col(A) ⟺ b ⊥ Nul(Aᵀ)；有解时通解 = 一个特解 + Nul(A) 里的任意向量；无解时把 b 投影到 Col(A) 上就得到最小二乘解。",
        { tip: "在本页试一下：把这个 A 填进计算器算「REF 行阶梯形」和「秩 rank(A)」，一个主元就是 r = 1。想搞清楚「垂直」为什么能当补集，接着看<a href='#orthogonal-complement'>《正交补集：把整个空间劈成两半》</a>；三个空间的基础版见<a href='#spaces'>《一个矩阵里住着三个空间》</a>。" },
      ],
    },
    {
      id: "least-squares",
      title: "最小二乘：解不出来，就找最近的那个",
      tag: "矩阵分解",
      cat: "decomp",
      lead: "A·x = b 经常无解。别硬解，改成让误差向量最短 —— 几何上就是把 b 投影到 Col(A) 上。",
      blocks: [
        { h: "先看只有一列：一次投影就够了" },
        "把同一个数 c 分别当成两个测量值，A = [[1],[1]]、b = (1,3)。A 的列空间是直线 y=x，而 b 不在上面。最近点是 (2,2)，所以 ĉ = 2，误差 e = (−1,1) 与 (1,1) 点积为 0 —— 垂直，所以最近。",
        { tex: "A=\\begin{bmatrix}1\\\\1\\end{bmatrix},\\quad b=\\begin{bmatrix}1\\\\3\\end{bmatrix},\\quad \\hat c=2,\\quad e=(-1,1),\\quad A^{\\mathsf T}e=0" },
        "这就是两种做法的共同目标：<b>误差必须垂直于 A 的列空间</b>。下面三点拟合只是把「一条直线」换成「一个平面」，再看两种做法分别怎么把这句话变成 x̂。",

        { h: "先接受「无解」是常态" },
        "方程比未知数多（m &gt; n）、或者数据本身带噪声时，b 通常不在 Col(A) 里。例如用直线 y = c₀ + c₁x 拟合三点 (0,1)、(1,2)、(2,2)：",
        { formula: "A = [[1,0],[1,1],[1,2]],　b = (1,2,2),　A·x = b" },
        "前两行逼出 c₀ = 1、c₁ = 1，第三行却要求 c₀ + 2c₁ = 2，与实际的 3 矛盾 —— 无解。",
        { h: "做法一：先把 b 投影到 Col(A)，再解（了解即可）" },
        "Ax̂ 一定落在 Col(A) 里。先别管方程，直接问：Col(A) 里离 b 最近的点 p 是哪个？答案就是正交投影 p = proj b，误差 e = b − p 必须垂直于 Col(A)。",
        { tex: "p=\\operatorname{proj}_{\\operatorname{Col}(A)}b=Pb,\\qquad e=b-p\\perp\\operatorname{Col}(A)" },
        "拿到 p 之后再解 Ax̂ = p —— 因为 p 本来就在列空间里，这个方程组<b>一定有解</b>。难点全在「怎么算出 p」：",
        { ul: [
          "若 Col(A) 已有正交基 q₁,…,qₙ（先用 Gram-Schmidt 造出来）：<b>p = Σ (b·qᵢ) qᵢ</b>，就是<a href='#projection'>《正交投影》</a>那条公式。",
          "写成矩阵就是投影矩阵 <b>P = QQᵀ</b>（Q 的列是标准正交基），走的正是<a href='#gram-schmidt'>《Gram-Schmidt》</a> 与 <a href='#qr-decomposition'>《QR 分解》</a>那条路。",
        ] },
        "这个做法几何上最直观，但真要算还得先正交化，步骤不少。所以课堂里<b>了解即可</b>，计算器也不走这条路。",

        { h: "做法二：正规方程 AᵀA（主力，计算器用这个）" },
        "换个角度：不先算 p，而是把「e 垂直于 Col(A)」直接写成方程。e = b − Ax̂ 垂直于 A 的每一列，等价于 Aᵀe = 0，也就是 e ∈ Nul(Aᵀ)：",
        { tex: "A^{\\mathsf T}(b-A\\hat x)=0\\quad\\Longrightarrow\\quad A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}b" },
        "这就是<b>正规方程</b>。好处是只要算一次 AᵀA（n×n）和 Aᵀb，再当普通方程组解出 x̂ 就行 —— 计算器采用的就是这个做法。",
        { ul: [
          "若 A 列线性无关，AᵀA 可逆，直接 x̂ = (AᵀA)⁻¹Aᵀb。",
          "它和做法一是同一件事：正规方程的解一定满足 Ax̂ = proj b，两种做法给出同一个 x̂。",
          "代价是 AᵀA 把条件数平方，数值稳定性不如做法一里的 QR —— 手算题里它最省事，工程上更爱 QR。",
        ] },
        { h: "把三点拟合算完（用做法二）" },
        { formula: "AᵀA = [[3,3],[3,5]],　Aᵀb = (5,6)　⟹　x̂ = (7/6, 1/2)" },
        "所以最佳直线是 y = 7/6 + x/2，预测值 (7/6, 5/3, 13/6)，残差 e = (−1/6, 1/3, −1/6)。验两件事：残差和为 0（垂直于第一列），且 0·(−1/6) + 1·(1/3) + 2·(−1/6) = 0（垂直于第二列）；误差平方和 = 1/6。",
        { h: "三个常见错误" },
        { ul: [
          "给 A 求逆：A 是 3×2，根本没有通常意义上的逆。",
          "把正规方程写成 A Aᵀx̂ = Aᵀb —— 维度直接对不上。",
          "列相关时 AᵀA 不可逆，x̂ 不唯一；这种情形改用 QR 或 SVD。",
        ] },
        { h: "数值上更稳的做法" },
        "直接构造 AᵀA 会把条件数平方，误差被放大。用 A = QR 代入：QR·x̂ = b ⟹ R·x̂ = Qᵀb，只要回代解上三角方程组，见<a href='#qr-decomposition'>《QR 分解》</a>；秩亏时见<a href='#svd'>《SVD》</a>。",
        { tip: "在本页试一下：点「试一试」会载入做法二的矩阵 AᵀA = [[3,3],[3,5]] 和 b = (5,6)，用计算器「解方程组」得到 x̂ = (7/6, 1/2)。做法一的投影法这里只是帮你理解几何，不用它在计算器里算。" },
      ],
    },
    {
      id: "qr-decomposition",
      title: "QR 分解：把 Gram-Schmidt 写成矩阵",
      tag: "矩阵分解",
      cat: "decomp",
      lead: "把 A 的列逐个正交化，最后得到的就是 A = QR：Q 的列标准正交，R 是上三角。它不是新算法，只是 Gram-Schmidt 的矩阵版本。",
      blocks: [
        { h: "30 秒直觉版：几乎不用算的一次" },
        "先拿 A = [[1,1],[0,1]]。第一列 a₁=(1,0) 已经是单位向量，所以 q₁=(1,0)；第二列 a₂=(1,1) 去掉在 q₁ 方向上的 1 份，剩下 (0,1)，归一化得 q₂=(0,1)。于是 Q=I，剩下的数据全在 R 里：",
        { tex: "A=\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}=I\\cdot\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}=QR" },
        "这一眼能看出 QR 在干什么：<b>Q 把坐标轴掰正，R 记录每根原列用了多少「新轴 + 旧轴」</b>。下面带根号的例子只是轴原本不水平而已。",

        { h: "分解里各是什么" },
        "设 A 是 m×n、列线性无关。thin QR 写成",
        { formula: "A = QR,　QᵀQ = Iₙ,　R 是 n×n 上三角且对角元 &gt; 0" },
        "Q 是 m×n（列标准正交，但一般不是方阵），R 是 n×n。若把 Q 补成 m×m 的正交矩阵，就叫 full QR，此时 R 变成 m×n、下面多出几行零。",
        { h: "R 的每一项都是从 Gram-Schmidt 里读出来的" },
        { formula: "bₖ = aₖ − Σ_{i&lt;k} (qᵢ · aₖ) qᵢ,　qₖ = bₖ / ‖bₖ‖" },
        "把 aₖ 在前面那些 qᵢ 上的分量减掉，剩下的 bₖ 归一化就是 qₖ。于是 aₖ = Σ_{i&lt;k} (qᵢ·aₖ) qᵢ + ‖bₖ‖ qₖ，这些系数正好是 R 的第 k 列：",
        { formula: "R(i,k) = qᵢ · aₖ (i &lt; k),　R(k,k) = ‖bₖ‖,　R(i,k) = 0 (i &gt; k)" },
        "R 之所以上三角，是因为第 k 列只用到前 k 个 q —— 这正是「逐个」正交化留下的痕迹。详见<a href='#gram-schmidt'>《Gram-Schmidt》</a>。",
        { h: "完整算一个：A = [[1,1],[1,0]]" },
        { ul: [
          "a₁ = (1,1)，r₁₁ = ‖a₁‖ = √2，q₁ = (1,1)/√2。",
          "r₁₂ = q₁·a₂ = 1/√2；b₂ = (1,0) − (1/2,1/2) = (1/2,−1/2)，r₂₂ = ‖b₂‖ = 1/√2，q₂ = (1,−1)/√2。",
        ] },
        { formula: "Q = (1/√2)[[1,1],[1,−1]],　R = [[√2, 1/√2],[0, 1/√2]],　QR = [[1,1],[1,0]] = A" },
        "验一下：QᵀQ = I（q₁·q₂ = 0），而 R 的第二列给出 (1/√2)q₁ + (1/√2)q₂ = (1/2,1/2) + (1/2,−1/2) = (1,0) = a₂。",
        { h: "为什么值得多这一步" },
        { ul: [
          "<b>最小二乘</b>：A·x̂ = b ⟹ QR·x̂ = b ⟹ R·x̂ = Qᵀb，只需回代，不用构造 AᵀA（条件数不会平方）。",
          "<b>投影矩阵</b>：Q 的列就是 Col(A) 的标准正交基，于是 P = Q Qᵀ，见<a href='#least-squares'>《最小二乘》</a>。",
          "<b>判断列无关</b>：R 的对角元全非零 ⟺ A 的列线性无关。",
          "<b>数值稳定</b>：实际库多用 Householder 反射 / Givens 旋转，而不是教科书版的经典 Gram-Schmidt。",
        ] },
        { h: "两个常见误解" },
        { ul: [
          "以为 Q 一定是方阵：thin QR 里 Q 是 m×n，只有 QᵀQ = I，<b>没有</b> Q Qᵀ = I（Q Qᵀ 是投影矩阵 P）。",
          "以为 R 的对角元可以随便取负：qₖ 同时变号会抵消，约定取正即可；真正重要的是它不为 0。",
        ] },
        { tip: "在本页试一下：把 Q̃ = [[1,1],[1,−1]] 填进计算器算「逆矩阵」，它是 Q̃ᵀ/2；两列各除以 √2 之后才是严格的正交矩阵，逆矩阵等于转置。" },
      ],
    },
    {
      id: "svd",
      title: "SVD：任何矩阵都是「转、拉、再转」",
      tag: "矩阵分解",
      cat: "decomp",
      lead: "特征值只对方阵有话说；SVD 对任意 m×n 矩阵都成立。A = UΣVᵀ 还顺手把四个基本子空间一次摆齐。",
      blocks: [
        { h: "分解长什么样" },
        { formula: "A = U Σ Vᵀ,　UᵀU = Iₘ,　VᵀV = Iₙ,　Σ = diag(σ₁ ≥ … ≥ σᵣ &gt; 0)" },
        "Σ 是 m×n 的「对角」矩阵（只在对角线上有值），r = rank(A)，σᵢ 叫<b>奇异值</b>，永远是非负实数。U 的列叫左奇异向量，V 的列叫右奇异向量。",
        { h: "怎么算出来：三步" },
        { ul: [
          "AᵀA 是对称半正定方阵，取它的标准正交特征向量 vᵢ 与特征值 λᵢ ≥ 0。",
          "σᵢ = √λᵢ（只取 &gt; 0 的前 r 个），V 的列就是这些 vᵢ。",
          "uᵢ = A·vᵢ / σᵢ；不足 m 个时补成 Rᵐ 的一组标准正交基，得到 U。",
        ] },
        "所以 A·vᵢ = σᵢuᵢ：V 的方向被 A 送到 U 的方向，只是长度乘了 σᵢ。这也解释了为什么 A Aᵀ 的特征向量是 uᵢ、特征值是 σᵢ²。",
        { h: "和四个子空间严丝合缝" },
        { ul: [
          "v₁,…,vᵣ 张成 <b>Row(A)</b> ⊂ Rⁿ；v_{r+1},…,vₙ 张成 <b>Nul(A)</b>。",
          "u₁,…,uᵣ 张成 <b>Col(A)</b> ⊂ Rᵐ；u_{r+1},…,uₘ 张成 <b>Nul(Aᵀ)</b>。",
        ] },
        "也就是说 SVD 自动为两对正交补各挑了一组标准正交基，并把 A 在 Row(A) → Col(A) 上的作用写成 σᵢ 倍拉伸。见<a href='#four-spaces'>《四个基本子空间》</a>与<a href='#orthogonal-complement'>《正交补集》</a>。",
        { h: "完整算一个：A = [[1,1],[0,0]]" },
        "AᵀA = [[1,1],[1,1]]，特征值 2、0，故 σ₁ = √2、r = 1；取 v₁ = (1,1)/√2、v₂ = (1,−1)/√2。u₁ = A·v₁/√2 = (1,0)，补 u₂ = (0,1)。",
        { formula: "U = I,　Σ = [[√2, 0],[0, 0]],　Vᵀ = (1/√2)[[1,1],[1,−1]],　UΣVᵀ = [[1,1],[0,0]]" },
        "对照四个空间：Row(A) = span{(1,1)}、Nul(A) = span{(1,−1)}、Col(A) = span{(1,0)}、Nul(Aᵀ) = span{(0,1)} —— 与 V、U 的列完全一致。",
        { h: "它能干什么" },
        { ul: [
          "<b>最优低秩近似</b>：只留前 k 个 σᵢ 就是最好的秩 k 逼近（Eckart–Young）。",
          "<b>伪逆与最小二乘</b>：A⁺ = VΣ⁺Uᵀ，x̂ = A⁺b；列相关、AᵀA 不可逆时照样能算，见<a href='#least-squares'>《最小二乘》</a>。",
          "<b>数值秩</b>：σᵢ 小到接近 0 的方向几乎被压没，矩阵就病态。",
        ] },
        { h: "千万别和特征值搞混" },
        { ul: [
          "奇异值永远非负实数，一共 min(m,n) 个（含 0）；特征值可负可复，且只对方阵定义。",
          "AᵀA 的特征值是 σᵢ²，不是 σᵢ；A 本身的特征值和 σᵢ 没有直接对应（除非 A 对称半正定，那时两者一致）。",
        ] },
        { tip: "在本页试一下：把 AᵀA = [[1,1],[1,1]] 填进计算器算「特征值」，得到 2 和 0，开根就是奇异值 √2 与 0。想看更稳的分解路径，先读<a href='#qr-decomposition'>《QR 分解》</a>。" },
      ],
    },
    {
      id: "jordan-form",
      title: "Jordan 形：不可对角化时最接近对角的样子",
      tag: "拓展",
      cat: "enrich",
      lead: "特征向量不够用的时候，补上「广义特征向量」就能凑齐一组基；在那组基下 A 不是对角阵，但只比对角阵多一条上对角线的 1 —— 这就是 Jordan 形。",
      blocks: [
        { h: "先说清楚：这篇不考" },
        "考试到对角化为止，这篇是知识点地图上最后一个拓展点。它回答一个自然的问题：不能对角化的矩阵，最好能化简到什么程度？GM ≤ AM 的证明和例子已经在<a href='#mult'>《代数重数 vs 几何重数》</a>里讲过，这里直接接着用。",
        { h: "对角化到底卡在哪" },
        "<a href='#diagonalize'>《对角化》</a>要凑 n 个线性无关特征向量当 P 的列。λ 最多贡献 GM(λ) 个；一旦某个 λ 的 GM &lt; AM，就凑不齐，A = PDP⁻¹ 做不到。",
        { formula: "例：A = [[5,1],[−1,3]]，特征多项式 (λ−4)²，AM = 2，但 Nul(A−4I) 只有一条方向 → GM = 1 &lt; 2" },
        "少了一个方向。Jordan 的想法是：<b>特征向量不够，就找「差一点」的向量补上</b>。",
        { h: "广义特征向量：把缺口补上" },
        "算 (A−4I) = [[1,1],[−1,−1]]。取 v₁ = (1,−1)（真正的特征向量，(A−4I)v₁ = 0）；再取 v₂ = (0,1)，它满足",
        { tex: "(A-4I)v_2=v_1,\\qquad\\text{即}\\quad (A-4I)^2v_2=0\\ \\text{但}\\ (A-4I)v_2\\ne 0" },
        "这种「作用若干次才变成 0」的向量叫<b>广义特征向量</b>。v₁、v₂ 一起张成一条 Jordan 链，而且线性无关 —— 基凑齐了。",
        { h: "在这组基下，A 变成什么" },
        "取 P = [v₁ v₂] = [[1,0],[−1,1]]，算 P⁻¹AP：",
        { tex: "P^{-1}AP=\\begin{bmatrix}4&1\\\\0&4\\end{bmatrix}=J,\\qquad A=PJP^{-1}" },
        "对角线是特征值 4、4（AM 个），上对角线多出的那个 1 正是「链里后一个向量被送到前一个」的记账。这就是一个 <b>Jordan 块</b>。",
        { h: "Jordan 形的一般样子" },
        "把每个特征值的所有 Jordan 块沿对角排开，其余全是 0，就得到 J = P⁻¹AP：",
        { tex: "J=\\operatorname{diag}\\big(J_1,J_2,\\ldots\\big),\\qquad J_k=\\begin{bmatrix}\\lambda_k&1&&\\\\&\\lambda_k&\\ddots&\\\\&&\\ddots&1\\\\&&&\\lambda_k\\end{bmatrix}" },
        { ul: [
          "<b>对角阵是特例</b>：所有块都是 1×1（每个 λ 的 GM = AM，即可对角化）。",
          "<b>对角线读出全部特征值</b>，按 AM 的重数出现；det、trace、特征多项式都与 A 一样。",
          "<b>每个 λ 的块数 = GM(λ)</b> —— 这就是 GM &lt; AM 的几何含义：块变大了，方向变少了。",
        ] },
        { h: "有什么用：Aᵏ 仍然好算" },
        "J 只是「对角 + 一条上对角线」，幂仍然有闭式。对 2×2 块 J = λI + N（N² = 0）：",
        { tex: "J^k=(\\lambda I+N)^k=\\lambda^k I+k\\lambda^{k-1}N" },
        "上面的 A：λ = 4、N = [[0,1],[0,0]]，于是 Jᵏ = [[4ᵏ, k·4ᵏ⁻¹],[0, 4ᵏ]]，Aᵏ = PJᵏP⁻¹。所以不可对角化<b>不意味着</b>算不了幂，只是多出一项含 k 的线性增长。",
        { tip: "想验算：A = [[5,1],[−1,3]] 的 A² = [[24,8],[−8,8]]；用公式 J² = [[16,8],[0,16]]，再 PJ²P⁻¹ 得到同样的结果。想知道「为什么重根不可怕、方向不够才可怕」，回看<a href='#mult'>《代数重数 vs 几何重数》</a>。" },
      ],
    },
    {
      id: "ls-applications",
      title: "最小二乘用在哪：曲线拟合与傅里叶系数",
      tag: "拓展",
      cat: "enrich",
      lead: "最小二乘不是考试重点，但它是「用正交性做近似」的通用机器：拟合直线是解正规方程，傅里叶系数只是把坐标轴换成一组正交函数。",
      blocks: [
        { h: "先说清楚：这篇不考" },
        "考试范围到对角化为止。这篇和 QR、SVD 一样属于拓展 —— 目的是让你看到「正交投影」和「最小二乘」学完之后能干什么，不是新增考点。",
        { h: "应用一：用直线拟合数据" },
        "测了三个点 (0,1)、(1,3)、(2,2)，想找一条最贴近它们的直线 y = c₀ + c₁x。三个点给两个未知数，一般无解 —— 正是最小二乘的标准场景。",
        { formula: "A = [[1,0],[1,1],[1,2]],　b = (1,3,2),　A·c = b 无解" },
        "A 的列是「常数项」和「x 的一次项」在各点的取值。解正规方程 AᵀAĉ = Aᵀb：",
        { tex: "A^{\\mathsf T}A=\\begin{bmatrix}3&3\\\\3&5\\end{bmatrix},\\quad A^{\\mathsf T}b=\\begin{bmatrix}6\\\\7\\end{bmatrix},\\quad \\hat c=\\begin{bmatrix}3/2\\\\1/2\\end{bmatrix}" },
        "所以最佳直线是 y = 3/2 + x/2。预测值 (3/2, 2, 5/2)，残差 (−1/2, 1, −1/2)，可以验 Aᵀe = 0（残差与两列都垂直），残差平方和 = 3/2。",
        { h: "应用二：傅里叶系数 = 正交基上的坐标" },
        "把「直线拟合」里的列换成函数：在四个等距点 x = 0, π/2, π, 3π/2 上，用 1、cos x、sin x 当三条「坐标轴」。它们两两点积为 0 —— 是一组正交基。",
        { tex: "u_0=(1,1,1,1),\\quad u_1=(1,0,-1,0),\\quad u_2=(0,1,0,-1),\\quad u_i\\cdot u_j=0\\ (i\\ne j)" },
        "因为正交，系数不用解方程组，直接一个点积除以长度平方：",
        { tex: "c_j=\\frac{b\\cdot u_j}{u_j\\cdot u_j}" },
        "对 b = (1,2,1,0)：‖u₀‖²=4、‖u₁‖²=‖u₂‖²=2，得 c₀=1、c₁=0、c₂=1，也就是 b = 1 + sin x。这正是<a href='#orthonormal-basis'>《标准正交基》</a>里「坐标就是点积」那条结论的应用。",
        { h: "一句话把两者连起来" },
        { ul: [
          "<b>曲线拟合</b>：基不正交（1 和 x 不垂直），所以要解 AᵀAĉ = Aᵀb。",
          "<b>傅里叶</b>：基正交，AᵀA 变成对角阵，正规方程退化成逐个点积 —— 算得飞快。",
          "两者是同一件事：<a href='#least-squares'>《最小二乘》</a>把 b 投影到 A 的列空间，只是「列空间」有时由数据列张成、有时由函数张成。",
        ] },
        { tip: "想动手：把 A = [[1,0],[1,1],[1,2]]、b = (1,3,2) 填进计算器，用「解方程组」算 AᵀA = [[3,3],[3,5]] 与 Aᵀb = (6,7)，得到 ĉ = (3/2, 1/2)。" },
      ],
    },
    {
      id: "markov-chain",
      title: "Markov 链与矩阵幂：预测长期行为",
      tag: "拓展",
      cat: "enrich",
      lead: "考完对角化就能看懂一个很实用的东西：第 k 步状态就是 Pᵏ 乘初始向量，而 Pᵏ 完全由特征值决定 —— 特征值 1 给稳态，另一个特征值决定收敛快慢。",
      blocks: [
        { h: "先说清楚：这篇不考" },
        "它用到了考纲里的<a href='#diagonalize'>《对角化与 Aᵏ》</a>，但 Markov 链本身不考。这篇对应一份真实作业：<a href='project2-markov-chains.pdf' target='_blank' rel='noopener noreferrer'>Project: Markov Chains (PDF)</a>。约定用列状态向量、列随机矩阵（每列元素非负且和为 1），于是 xₙ₊₁ = P·xₙ、xₙ = Pⁿ·x₀。",
        { h: "例一：状态向量与稳态（Q1）" },
        "题目给 P = [[0.4, 0.5], [0.6, 0.5]]，x₀ = (1,0)。逐次左乘 P：",
        { tex: "x_1=\\begin{bmatrix}0.4\\\\0.6\\end{bmatrix},\\quad x_2=\\begin{bmatrix}0.46\\\\0.54\\end{bmatrix},\\quad x_3=\\begin{bmatrix}0.454\\\\0.546\\end{bmatrix},\\quad x_4=\\begin{bmatrix}0.4546\\\\0.5454\\end{bmatrix},\\quad x_5=\\begin{bmatrix}0.45454\\\\0.54546\\end{bmatrix}" },
        "稳态 q 满足 Pq = q 且分量和为 1，解 (I−P)q = 0 得 q = (5/11, 6/11) ≈ (0.4545, 0.5455)。x₅ 已经几乎等于 q —— 因为 P 的特征值是 1 和 −0.1，第二个特征值 |−0.1| < 1，它的幂迅速衰减。",
        { h: "闭式解：对角化直接给出 xₖ" },
        "把 x₀ = (1,0) 写成稳态向量与另一特征向量的组合：x₀ = q − (6/11)·(−1,1)ᵀ。于是",
        { tex: "x_k=q-\\frac{6}{11}\\left(-\\frac{1}{10}\\right)^k\\begin{bmatrix}-1\\\\1\\end{bmatrix}=\\begin{bmatrix}5/11+6(-1)^k/(11\\cdot10^k)\\\\,6/11-6(-1)^k/(11\\cdot10^k)\\end{bmatrix}\\xrightarrow[k\\to\\infty]{}\\begin{bmatrix}5/11\\\\6/11\\end{bmatrix}" },
        "k=5 时得 (22727/50000, 27273/50000) = (0.45454, 0.54546)，和逐次相乘完全一致。注意 (−0.1)ᵏ 带来正负交替的微小摆动 —— 这正是负特征值的签名。",
        { h: "例二：John 的心情（Q2）" },
        "John 每天要么开心、要么撅嘴。开心的人明天仍开心概率 4/5；撅嘴的人明天仍撅嘴概率 1/3。按 (Happy, Pouting) 顺序，列随机矩阵是",
        { tex: "P=\\begin{bmatrix}4/5&2/3\\\\1/5&1/3\\end{bmatrix}" },
        "第一列：今天开心 → 明天开心 4/5、撅嘴 1/5；第二列：今天撅嘴 → 明天开心 2/3、撅嘴 1/3。解 Pq = q、q₁+q₂=1 得",
        { tex: "q=\\begin{bmatrix}10/13\\\\3/13\\end{bmatrix}\\approx\\begin{bmatrix}0.769\\\\0.231\\end{bmatrix}" },
        "所以长期来看，John 大约 76.9% 的日子是开心的（精确值 10/13）。",
        { h: "关键在「第二个特征值」" },
        { ul: [
          "总有一个特征值 1（列和为 1 保证），它的特征向量归一化就是稳态。",
          "另一个特征值 |λ₂| &lt; 1 时，λ₂ᵏ → 0，系统一定收敛；越接近 0 收敛越快。Q1 的 λ₂ = −0.1 收敛极快。",
          "作业第 3 题（<a href='project2-markov-chains.pdf' target='_blank' rel='noopener noreferrer'>PDF</a>）把这套方法用到九房间捕鼠器：把「被捕」设成吸收态 T，构造 10×10 矩阵，用 Pⁿx₀ 算 5/10/20 步后被捕的概率 —— 同一套工具，只是矩阵更大。",
        ] },
        { tip: "想验证：把 P = [[0.4,0.5],[0.6,0.5]] 填进计算器算「特征值」，得 1 和 −0.1；再用表达式 P^5 乘 (1,0)，和公式 (0.45454, 0.54546) 对照。完整题目见<a href='project2-markov-chains.pdf' target='_blank' rel='noopener noreferrer'>原始 Project PDF</a>。" },
      ],
    },
    {
      id: "hill-cipher",
      title: "Linear algebra in cryptography: the Hill cipher",
      tag: "拓展",
      cat: "enrich",
      lead: "Turn letters into numbers, a group of letters into a vector, then multiply by an invertible matrix — that's the Hill cipher. Decryption multiplies by the inverse; cryptanalysis solves for the key from known plaintext–ciphertext pairs.",
      blocks: [
        { h: "First: this is not examined" },
        "The exam stops at diagonalisation. This is enrichment — it is a real linear-algebra project, <a href='project1-cryptography.pdf' target='_blank' rel='noopener noreferrer'>Project 1: Cryptography (PDF)</a>, chaining <b>matrix multiplication, determinants and inverses</b> into a full encrypt / decrypt / break workflow.",
        { h: "Example 1: design a cipher and encrypt MATH" },
        "Encode A = 0, B = 1, …, Z = 25. Split MATH into two-letter blocks MA = (12, 0), TH = (19, 7), and choose K = [[3,3],[2,5]] as the key. Encryption is c ≡ K·m (mod 26):",
        { tex: "K\\begin{bmatrix}12\\\\0\\end{bmatrix}=\\begin{bmatrix}36\\\\24\\end{bmatrix}\\equiv\\begin{bmatrix}10\\\\24\\end{bmatrix}=(\\mathrm{K,Y}),\\qquad K\\begin{bmatrix}19\\\\7\\end{bmatrix}=\\begin{bmatrix}78\\\\73\\end{bmatrix}\\equiv\\begin{bmatrix}0\\\\21\\end{bmatrix}=(\\mathrm{A,V})" },
        "So MATH encrypts to <b>KYAV</b>. det K = 9 with gcd(9,26) = 1, so the key is invertible mod 26; det⁻¹ = 3 (9×3 = 27 ≡ 1) and",
        { tex: "K^{-1}\\equiv 3\\begin{bmatrix}5&-3\\\\-2&3\\end{bmatrix}\\equiv\\begin{bmatrix}15&17\\\\20&9\\end{bmatrix}\\pmod{26}" },
        "Multiplying back recovers the text: K⁻¹·(10,24)ᵀ ≡ (12,0)ᵀ = MA and K⁻¹·(0,21)ᵀ ≡ (19,7)ᵀ = TH. Checking K·K⁻¹ ≡ I (mod 26) is the modular version of A·A⁻¹ = I.",
        { h: "Example 2: break an intercepted message" },
        "The intercepted ciphertext is <b>SONAFQCHMWPTVEVY</b>; the key is unknown, but two plaintext–ciphertext pairs are known: TH → KH, HE → XW. Put them in columns:",
        { tex: "P=\\begin{bmatrix}19&7\\\\7&4\\end{bmatrix}\\ (\\mathrm{TH,HE}),\\qquad C=\\begin{bmatrix}10&23\\\\7&22\\end{bmatrix}\\ (\\mathrm{KH,XW})" },
        "Encryption says A·P ≡ C, so once P⁻¹ exists the key is <b>A ≡ C·P⁻¹ (mod 26)</b>. det P = 19×4 − 7×7 = 27 ≡ 1, so P is invertible; computing gives",
        { tex: "A\\equiv CP^{-1}\\equiv\\begin{bmatrix}9&3\\\\4&5\\end{bmatrix}\\pmod{26},\\qquad A^{-1}\\equiv\\begin{bmatrix}23&7\\\\18&5\\end{bmatrix}\\pmod{26}" },
        "Split the 16 letters into pairs and left-multiply each by A⁻¹ mod 26:",
        { tex: "SO\\to\\mathrm{SE},\\ NA\\to\\mathrm{NA},\\ FQ\\to\\mathrm{TO},\\ CH\\to\\mathrm{RT},\\ MW\\to\\mathrm{OO},\\ PT\\to\\mathrm{KB},\\ VE\\to\\mathrm{RI},\\ VY\\to\\mathrm{BE}" },
        "Together: <b>SENATOR TOOK BRIBE</b> — the message is broken.",
        { h: "Key point: the determinant decides everything" },
        { ul: [
          "An encryption key works only if gcd(det A, 26) = 1 (det coprime to 26); otherwise A has no inverse mod 26 and ciphertext cannot be recovered — the same test as \"det ≠ 0 means invertible\", with an extra coprimality condition.",
          "For cryptanalysis the plaintext matrix P must also be invertible, otherwise C·P⁻¹ is undefined; if the two known plaintext vectors are linearly dependent, A cannot be recovered uniquely.",
          "The 2×2 inverse formula A⁻¹ = (1/det)·[[d,−b],[−c,a]] still applies, with \"divide by det\" replaced by \"multiply by the modular inverse of det\".",
        ] },
        { h: "Why this makes a good project" },
        { ul: [
          "It uses a whole chain from the syllabus: <a href='#matops'>matrix multiplication</a> → <a href='#det'>determinants</a> → <a href='#inverse'>inverses</a>, each with a visible result.",
          "Going from \"design your own cipher\" to \"break someone else's\" is a demonstrable, complete story — more project-like than isolated exercises.",
          "Room to go deeper: larger keys, what happens when det is not coprime to 26, and why linear maps are vulnerable to known-plaintext attacks compared with modern ciphers.",
        ] },
        { tip: "Try it: put K = [[3,3],[2,5]] into the calculator and run \"Inverse\" to get (1/9)·[[5,−3],[−2,3]] over the reals; then replace 1/9 by the modular inverse 3 as above. The full assignment is in the <a href='project1-cryptography.pdf' target='_blank' rel='noopener noreferrer'>original Project PDF</a>." },
      ],
    },
    {
      id: "formulas",
      title: "公式合集：一张纸装下整门线代",
      tag: "速查",
      cat: "cheatsheet",
      lead: "考前扫一遍用：只列公式，每条下面说明每个符号是什么。不推导、不举例。",
      blocks: [
        { h: "1. 矩阵与运算" },
        { tex: "(AB)_{ij}=\\sum_{k=1}^{n}A_{ik}B_{kj}" },
        { ul: [
          "<b>A</b>：m×n 矩阵（m 行 n 列）；<b>B</b>：n×p 矩阵",
          "<b>(AB)(i,j)</b>：乘积的第 i 行第 j 列元素",
          "<b>Σ</b>：对 k 从 1 到 n 求和——A 的第 i 行与 B 的第 j 列逐项相乘再相加",
          "前提：A 的列数 = B 的行数，否则不能相乘",
        ] },
        { tex: "(A^{\\mathsf T})_{ij}=A_{ji}" },
        { ul: [
          "<b>Aᵀ</b>：转置，行变列、列变行",
          "<b>A(i,j)</b>：原矩阵第 i 行第 j 列的元素；转置后它跑到 (j,i) 位置",
          "性质：<b>(AB)ᵀ = BᵀAᵀ</b>（顺序要反过来）",
        ] },

        { h: "2. 逆矩阵与行列式" },
        { tex: "A^{-1}=\\frac{1}{\\det A}\\operatorname{adj}(A)\\qquad(\\det A\\neq 0)" },
        { ul: [
          "<b>A⁻¹</b>：逆矩阵，满足 A⁻¹A = AA⁻¹ = I",
          "<b>det A</b>：行列式，一个数；为 0 时逆不存在",
          "<b>adj(A)</b>：伴随矩阵 = 余子式矩阵的转置",
        ] },
        { tex: "\\det(A)=\\sum_{j=1}^{n}(-1)^{i+j}a_{ij}M_{ij}" },
        { ul: [
          "<b>i</b>：任选一行（挑 0 最多的那行最省事）",
          "<b>a(i,j)</b>：第 i 行第 j 列的元素",
          "<b>M(i,j)</b>：划掉第 i 行、第 j 列后剩下矩阵的行列式（余子式）",
          "<b>(−1)^(i+j)</b>：代数符号，棋盘格正负交替",
        ] },
        { tex: "\\det(AB)=\\det(A)\\det(B),\\qquad \\det(A^{\\mathsf T})=\\det(A)" },
        { ul: [
          "<b>det(AB)</b>：乘积的行列式 = 各自行列式相乘（不是相加）",
          "<b>det(Aᵀ)</b>：转置不改变行列式",
          "推论：<b>det(A⁻¹) = 1 / det(A)</b>",
        ] },
        { tex: "|\\det A|=\\text{面积/体积的缩放倍数},\\qquad \\operatorname{sign}(\\det A)=\\text{定向是否翻面}" },
        { tex: "x_j=\\frac{\\det(A_j)}{\\det(A)},\\qquad A_j=\\text{A 的第 j 列换成 b}" },
        { ul: [
          "<b>|det A|</b>：把单位正方形/立方体放大或压缩的倍数；det = 0 就是压扁",
          "<b>Aⱼ</b>：Cramer 法则里把第 j <b>列</b>换成常数向量 b 的矩阵（要求 det(A) ≠ 0）",
        ] },

        { h: "3. 秩、零度与方程组" },
        { tex: "\\operatorname{rank}(A)+\\operatorname{nullity}(A)=n" },
        { ul: [
          "<b>rank(A)</b>：秩 = 主元个数 = 列空间的维数",
          "<b>nullity(A)</b>：零度 = 自由变量个数 = dim Nul(A)",
          "<b>n</b>：列数（也就是未知数个数）",
        ] },
        { tex: "\\operatorname{rank}(A)=\\operatorname{rank}([A\\mid \\mathbf b])=n" },
        { ul: [
          "<b>[A | b]</b>：增广矩阵（系数矩阵右边拼上常数项）",
          "这条成立 ⟺ 方程组 <b>A x = b</b> 有唯一解",
          "两秩相等但 <b>< n</b>：无穷多解；两秩不相等：无解",
        ] },

        { h: "4. 特征值与对角化" },
        { tex: "A\\mathbf v=\\lambda\\mathbf v,\\qquad \\det(A-\\lambda I)=0" },
        { ul: [
          "<b>λ</b>：特征值，一个数",
          "<b>v</b>：对应的特征向量，必须是非零向量",
          "<b>I</b>：单位矩阵；<b>A − λI</b> 叫特征矩阵",
          "第二个式子就是特征方程，解它得到全部特征值",
        ] },
        { tex: "\\operatorname{GM}(\\lambda)=\\dim\\ker(A-\\lambda I)=n-\\operatorname{rank}(A-\\lambda I)" },
        { ul: [
          "<b>GM(λ)</b>：几何重数 = 特征空间维数 = 该 λ 能给出几个线性无关的特征向量",
          "<b>AM(λ)</b>：代数重数 = λ 在特征多项式里作为根出现的次数",
          "恒有 <b>GM ≤ AM</b>；等号对每个 λ 都成立时才可对角化",
        ] },
        { tex: "A=PDP^{-1}" },
        { ul: [
          "<b>P</b>：列是 n 个线性无关的特征向量（不要求三角，任意可逆矩阵都行）",
          "<b>D</b>：对角矩阵，对角元是对应的特征值",
          "可对角化 ⟺ 每个 λ 都有 GM = AM ⟺ Σ GM = n",
        ] },

        { h: "5. 相似与换基" },
        { tex: "B=P^{-1}AP" },
        { ul: [
          "<b>A、B</b>：两个 n×n 方阵，此时称它们相似",
          "<b>P</b>：某个可逆矩阵（不唯一）",
          "相似不变量：det、trace、rank、特征多项式、特征值",
        ] },
        { tex: "[\\mathbf x]_C=P_C^{-1}P_B[\\mathbf x]_B" },
        { ul: [
          "<b>[x]_B</b>：向量 x 在基 B 下的坐标",
          "<b>P_B</b>：把 B 的基向量作为列拼成的矩阵",
          "<b>P_C⁻¹P_B</b>：从 B 坐标换到 C 坐标的换基矩阵",
        ] },

        { h: "6. 点积、正交与投影" },
        { tex: "\\mathbf u\\cdot\\mathbf v=\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta" },
        { ul: [
          "<b>u·v</b>：点积 = 对应分量相乘再相加",
          "<b>‖u‖</b>：长度（范数）= √(u·u)",
          "<b>θ</b>：两向量夹角；点积为 0 ⟺ 两向量垂直",
        ] },
        { tex: "\\operatorname{proj}_{\\mathbf u}\\mathbf v=\\frac{\\mathbf u\\cdot\\mathbf v}{\\mathbf u\\cdot\\mathbf u}\\mathbf u" },
        { ul: [
          "<b>proj_u v</b>：v 在 u 方向上的投影向量（与 u 同向）",
          "分母 <b>u·u</b>：u 的长度平方；u 是单位向量时它等于 1",
          "垂直剩余：<b>v − proj_u v</b>，与 u 正交",
        ] },
        { tex: "\\mathbf a=\\operatorname{proj}_W(\\mathbf a)+\\mathbf a^{\\perp}" },
        { ul: [
          "<b>W</b>：子空间；<b>proj_W(a)</b>：a 在 W 里的投影",
          "<b>a⊥</b>：垂直于 W 的剩余部分",
          "这就是正交分解：投影 + 垂直剩余，两者正交且唯一",
        ] },

        { h: "7. Gram-Schmidt 与 QR" },
        { tex: "\\mathbf b_k=\\mathbf a_k-\\sum_{j=1}^{k-1}\\frac{\\mathbf a_k\\cdot\\mathbf b_j}{\\mathbf b_j\\cdot\\mathbf b_j}\\,\\mathbf b_j" },
        { ul: [
          "<b>a(k)</b>：原来第 k 个线性无关向量",
          "<b>b(k)</b>：正交化后的第 k 个向量（两两垂直）",
          "<b>b(j)·b(j)</b>：分母是 b(j) 自己的长度平方",
          "第一项照抄：<b>b₁ = a₁</b>",
        ] },
        { tex: "\\mathbf q_k=\\frac{\\mathbf b_k}{\\lVert\\mathbf b_k\\rVert}" },
        { ul: [
          "<b>q(k)</b>：单位化后的向量，长度为 1",
          "<b>‖b(k)‖</b>：b(k) 的长度",
          "结果：q(i)·q(j) = 0（i≠j），且 ‖q(i)‖ = 1",
        ] },
        { tex: "A=QR,\\qquad Q^{\\mathsf T}Q=I" },
        { ul: [
          "<b>Q</b>：列是标准正交的 q(k)",
          "<b>R</b>：上三角矩阵，R(i,k) = q(i)·a(k)，对角元 R(k,k) = ‖b(k)‖",
          "Q 正交 ⟹ Q⁻¹ = Qᵀ",
        ] },

        { h: "8. 正交矩阵" },
        { tex: "Q^{\\mathsf T}Q=I\\iff Q^{-1}=Q^{\\mathsf T}" },
        { ul: [
          "<b>Q</b>：方阵，列两两正交且长度都为 1",
          "<b>QᵀQ = I</b>：等价于「列构成一组标准正交基」",
          "正交变换保长度、保夹角、保内积",
        ] },
        { tex: "\\det(Q)=\\pm 1" },
        { ul: [
          "<b>det(Q)</b>：只能是 +1 或 −1",
          "<b>+1</b>：纯旋转（不翻面）；<b>−1</b>：含反射（翻面）",
          "来历：det(QᵀQ) = det(Q)² = det(I) = 1",
        ] },

        { h: "9. 最小二乘" },
        { tex: "A^{\\mathsf T}A\\hat{\\mathbf x}=A^{\\mathsf T}\\mathbf b" },
        { ul: [
          "<b>A</b>：m×n 矩阵，通常 m > n（方程比未知数多）",
          "<b>x̂</b>：最小二乘解（不是精确解）",
          "<b>AᵀA</b>：正规方程的系数矩阵；可逆时 x̂ = (AᵀA)⁻¹Aᵀb",
        ] },
        { tex: "P=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}" },
        { ul: [
          "<b>P</b>：到 Col(A) 的投影矩阵",
          "<b>Pb</b>：b 在列空间上的投影；<b>b − Pb</b> 是垂直误差",
          "性质：<b>P² = P</b>（投影两次等于一次）、<b>Pᵀ = P</b>（对称）",
        ] },

        { h: "10. SVD" },
        { tex: "A=U\\Sigma V^{\\mathsf T}" },
        { ul: [
          "<b>U</b>：m×m 正交矩阵（左奇异向量）",
          "<b>V</b>：n×n 正交矩阵（右奇异向量）",
          "<b>Σ</b>：m×n 对角矩阵，对角元是奇异值 σ(i) ≥ 0",
          "<b>σ(i)</b>：奇异值 = √(AᵀA 的特征值)",
        ] },

        { tip: "这里只解决「公式长什么样、符号是什么」；每个式子的来龙去脉在对应讲义里（如 <a href='#gram-schmidt'>Gram-Schmidt</a>、<a href='#eigen'>特征值</a>）。" },
      ],
    },
    {
      id: "law-boundaries",
      title: "定律边界：哪些公式成立，哪些只差一个前提",
      tag: "复习",
      cat: "review",
      lead: "把线代里最容易记混的公式放一起：成立条件、正确写法，以及「不成立」时的一组 2×2 反例。判断题里一个具体反例就够了。",
      blocks: [
        { h: "反例怎么用" },
        "判断「对所有矩阵都成立」的公式：只要找到一组满足前提的具体矩阵，左边算出来不等于右边，这条公式就被推翻。写反例时要顺手检查前提（讨论逆矩阵时 A、B 必须可逆；相似要有可逆 P；正交要 QᵀQ=I）。",
        { h: "一套反复用的 2×2 反例" },
        { ul: [
          "<b>I</b> = [[1,0],[0,1]]；<b>U</b> = [[1,1],[0,1]]（上剪切）；<b>V</b> = [[1,0],[1,1]]（下剪切）。U、V 都可逆且 det = 1，但 UV ≠ VU。",
          "<b>D</b> = [[1,0],[0,0]]：奇异、可对角化但不可逆，D² = D。",
          "<b>P</b> = [[1,0],[0,−1]]：P² = I，但 P ≠ ±I。",
          "<b>N</b> = [[0,1],[0,0]]：N² = 0，但 N ≠ 0。",
          "<b>S</b> = [[0,0],[0,1]]：与 D 相似（交换两轴），但列空间不同。",
        ] },
        { h: "行列式：乘法能拆，加法不能拆" },
        { ul: [
          "<b>✓ 成立</b>：det(AB)=det(A)det(B)；det(Aᵀ)=det(A)；det(A⁻¹)=1/det(A)（A 可逆）；det(kA)=kⁿ det(A)（n×n）；det(ABA⁻¹)=det(B)。",
          "<b>✗ det(A+B)=det(A)+det(B)</b>。反例：A=B=I（2×2），左边 det(2I)=4，右边 1+1=2。",
          "<b>✗ det(kA)=k·det(A)</b>（漏了 n 次方）。反例：A=I，k=2：左边 det(2I)=4，右边 2·1=2。",
          "<b>✗ det(A)=主对角线元素乘积</b>。反例：A=[[0,1],[1,0]]，对角元乘积是 0，但 det(A)=−1。只有三角阵/对角阵才能直接乘对角元。",
        ] },
        { h: "逆、转置、乘法：顺序会倒过来" },
        { ul: [
          "<b>✓ 成立</b>：(AB)⁻¹=B⁻¹A⁻¹；(AB)ᵀ=BᵀAᵀ；(Aᵀ)⁻¹=(A⁻¹)ᵀ；(A+B)ᵀ=Aᵀ+Bᵀ；(kA)⁻¹=(1/k)A⁻¹（k≠0）。",
          "<b>✗ (AB)⁻¹=A⁻¹B⁻¹</b>（顺序没反）。反例：U、V 如上，UV=[[2,1],[1,1]]，其逆 (UV)⁻¹=[[1,−1],[−1,2]]；但 U⁻¹V⁻¹=[[2,−1],[−1,1]]，两者不等。",
          "<b>✗ (A+B)⁻¹=A⁻¹+B⁻¹</b>。反例：A=B=I：左边 (2I)⁻¹=½I，右边 I+I=2I。（而且 A、B 可逆不保证 A+B 可逆：I+(−I)=0。）",
          "<b>✗ AB=BA</b>。反例：U、V 如上：UV=[[2,1],[1,1]]，VU=[[1,1],[1,2]]，不同；两者都可逆，det 都为 1。",
          "<b>✗ (A+B)²=A²+2AB+B²</b>（除非 AB=BA）。反例：U、V 如上：(U+V)²=[[5,4],[4,5]]，而 U²+2UV+V²=[[6,4],[4,4]]。",
          "<b>✗ AB=0 ⇒ A=0 或 B=0</b>。反例：D·S=0，但 D、S 都不是零矩阵。",
          "<b>✗ AB=AC ⇒ B=C</b>（除非 A 可逆）。反例：D=[[1,0],[0,0]]，B=S=[[0,0],[0,1]]，C=0；DB=DC=0，但 B≠C。",
        ] },
        { h: "秩：通常只有不等式" },
        { ul: [
          "<b>✓ 成立</b>：rank(AB) ≤ min(rank(A),rank(B))；rank(A+B) ≤ rank(A)+rank(B)；rank(Aᵀ)=rank(A)；初等行变换不改变秩。",
          "<b>✗ rank(A+B)=rank(A)+rank(B)</b>。反例：A=I，B=−I：左边 rank(0)=0，右边 2+2=4。",
          "<b>✗ rank(AB)=min(rank(A),rank(B))</b>。反例：A=D=[[1,0],[0,0]]，B=[[0,0],[1,0]]：两者秩都是 1，但 AB=0，rank(AB)=0。",
          "<b>✗ 行变换保持列空间</b>（只保持列之间的线性关系，列空间本身会变）。反例：D=[[1,0],[0,0]] 交换两行变成 [[0,0],[1,0]]，列空间从 span{(1,0)} 变成 span{(0,1)}。",
        ] },
        { h: "迹、特征值、相似：相同的量不等于相同" },
        { ul: [
          "<b>✓ 成立</b>：tr(A+B)=tr(A)+tr(B)；tr(kA)=k tr(A)；tr(AB)=tr(BA)（尽管 AB 与 BA 通常不相等）；特征值之和 = tr(A)，特征值之积 = det(A)（按代数重数，在复数范围内）。",
          "<b>✗ tr(AB)=tr(A)·tr(B)</b>。反例：A=B=I：tr(AB)=tr(I)=2，tr(A)tr(B)=2×2=4。",
          "<b>✗ 特征值就是主对角线元素</b>。反例：A=[[1,1],[1,1]] 主对角线是 1、1，但特征多项式是 λ(λ−2)，特征值是 2 和 0。三角阵/对角阵才可以直接读对角线。",
          "<b>✓ 相似保持</b>：det、迹、秩、特征多项式、特征值、代数重数与几何重数、零度、可逆性、可对角化性。",
          "<b>✗ 特征值相同（甚至特征多项式相同）⇒ 相似</b>。反例：I 与 U 的特征多项式都是 (λ−1)²（特征值 1、1，迹 2，det 1，秩 2），但 I 的 λ=1 特征空间是整整 R²，U 的 λ=1 特征空间只有 span{(1,0)} 一维；I 可对角化（本来就是对角阵），U 不可，所以不相似。",
          "<b>✗ 相似 ⇒ 列空间相同</b>。反例：D=diag(1,0) 与 S=diag(0,1) 由 P=[[0,1],[1,0]] 满足 PDP⁻¹=S，但 Col(D)=span{(1,0)}，Col(S)=span{(0,1)}。",
          "<b>✗ 可对角化 ⇒ 可逆</b>。反例：D=diag(1,0) 已经是对角阵，但 det=0，不可逆。",
          "<b>✗ 可逆 ⇒ 可对角化</b>。反例：U=[[1,1],[0,1]]，det=1 可逆；但 λ=1 只有一维特征空间（GM=1，小于 AM=2），不可对角化。",
          "<b>✗ A²=I ⇒ A=±I</b>。反例：P=diag(1,−1)，P²=I，但 P 既不是 I 也不是 −I。",
          "<b>✗ A²=0 ⇒ A=0</b>。反例：N=[[0,1],[0,0]]，N²=0，但 N≠0。",
          "<b>✗ A²=A ⇒ A=0 或 I</b>。反例：D=diag(1,0)，D²=D，但 D 既不是零矩阵也不是单位阵。",
        ] },
        { h: "正交矩阵与子空间：别只验一半定义" },
        { ul: [
          "<b>✓ 成立</b>：Q 正交 ⇔ QᵀQ=I ⇔ Q⁻¹=Qᵀ；正交矩阵 det(Q)=±1，并保持长度、夹角、内积。",
          "<b>✗ det(Q)=±1 ⇒ Q 正交</b>。反例：U=[[1,1],[0,1]]，det(U)=1，但 UᵀU=[[1,1],[1,2]]≠I（两列不垂直）。det=±1 只是必要条件。",
          "<b>✓ 成立</b>：两个子空间的交集仍是子空间；和 W₁+W₂ 是子空间；span(S) 是子空间；dim(W₁+W₂)=dim(W₁)+dim(W₂)−dim(W₁∩W₂)。",
          "<b>✗ 两个子空间的并集仍是子空间</b>。反例：L₁=span{(1,0)} 与 L₂=span{(0,1)}；(1,0)、(0,1) 都在并集里，但它们相加得 (1,1) 不在。",
          "<b>✗ 含 0 且对数乘封闭就一定是子空间</b>。反例：{(x,y) : xy=0}（两条坐标轴）含 0 且对 k 数乘封闭，但 (1,0)+(0,1)=(1,1) 跑出去了——还必须验加法封闭。",
        ] },
        { h: "考场快查顺序" },
        "判断题先找「声称对所有矩阵都成立」的公式，再看前提能不能凑反例。2×2 的 I、U、V、D、P、N 往往就够；如果题目多给了一个前提（可逆、正交、相似、可对角化），反例也必须同时满足它，否则反例不算数。反过来，证明一条公式成立时，只验证几个例子不够，必须按定义或定理对一般情形推导。",
        { tip: "在本页试一下：点「试一试」会载入 U、V 两个矩阵做乘法；记下 UV，再把左右操作数互换算 VU，结果不同——这就是 U、V 不交换的反例。改天忘了哪条公式要不要反序，先想想这两个矩阵。" },
      ],
    },
    {
      id: "glossary",
      title: "术语速查：把这一章的名词串成一张网",
      tag: "术语",
      cat: "glossary",
      lead: "dim / rank / nullity / span / basis / Col / Row / Nul —— 一次分清它们各自是什么「种类」的东西。",
      blocks: [
        { h: "先分清「种类」，再记定义" },
        "这一章的名词最容易糊成一锅粥，是因为它们其实是<b>四种不同的东西</b>被混在一起说。先认种类，定义自然就位。",
        { ul: [
          "<b>空间类</b>：向量空间、子空间、span、Col(A)、Row(A)、Nul(A)、{0}",
          "<b>集合类</b>：张成集、线性无关 / 相关、pivot 列、自由变量",
          "<b>数字类</b>：维数 dim、秩 rank、零度 nullity、主元个数",
          "<b>关系类</b>：秩-零度定理、满秩、等价链",
        ] },
        { h: "① 空间类 —— 它们是「集合」" },
        { ul: [
          "<b>向量空间</b>：一个集合配好加法与数乘，两种运算都不会「漏出去」。例子：Rⁿ、次数 ≤ n 的多项式、2×2 矩阵、函数空间。",
          "<b>子空间</b>：某个空间里的一块，自己也是向量空间。只需查三条：含零向量、对加法封闭、对数乘封闭。",
          "<b>span（张成）</b>：一组向量的全部线性组合。span 一定是子空间 —— 这是 Col 和 Row 被称为「空间」的原因。",
          "<b>Col(A)</b>：A 的列的全部线性组合。住在 <b>Rᵐ</b>（m = 行数），因为每个列向量有 m 个数。",
          "<b>Row(A)</b>：A 的行的全部线性组合。住在 <b>Rⁿ</b>（n = 列数）。",
          "<b>Nul(A)</b>：所有满足 Ax = 0 的 x。也住在 <b>Rⁿ</b>（x 要有 n 个分量）。",
          "<b>{0} 零空间</b>：只含零向量，维数 0，基是<b>空集</b>。",
        ] },
        { h: "② 集合类 —— 它们是「一组向量的状态」" },
        { ul: [
          "<b>张成集</b>：span 恰好等于目标空间的一组向量 —— 够用，但可能有冗余。",
          "<b>线性无关</b>：只有全零系数才能拼出 0，也就是没有一个是多余的。",
          "<b>线性相关</b>：存在非平凡的零组合 —— 等价说法是「至少有一个能被别人拼出来」。",
          "<b>pivot 列</b>：化简后带主元的那几列。它们正是「该保留」的列。",
          "<b>自由变量</b>：没有主元的那几列对应的变量，可以取任意值。",
        ] },
        { h: "③ 数字类 —— 它们回答「有几个」" },
        { ul: [
          "<b>维数 dim V</b>：这个空间的<b>任何一组基</b>里向量的个数（所以「维数」才是个良定义的数）。",
          "<b>秩 rank(A)</b>：= dim Col(A) = dim Row(A) = 主元个数。",
          "<b>零度 nullity(A)</b>：= dim Nul(A) = 自由变量的个数。",
        ] },
        { formula: "dim 是「空间」的属性　·　rank / nullity 是「矩阵」的属性　·　三个数本质都是「基里几个向量」" },
        { h: "④ 关系类 —— 把它们绑在一起" },
        { formula: "rank(A) + nullity(A) = n　（n = 列数）" },
        "左边是主元列的个数，右边是自由列的个数，加起来就是总列数 —— 这就是秩-零度定理的全部内容，它只是一个「数数」的等式。",
        { ul: [
          "<b>满列秩</b>：rank = n ⟺ 列线性无关 ⟺ nullity = 0 ⟺ 零空间只有 {0}。",
          "<b>满行秩</b>：rank = m ⟺ Col(A) = Rᵐ ⟺ 对任何 b，Ax = b 都有解。",
          "<b>方阵时两件事合并</b>：rank = n ⟺ 可逆 ⟺ det ≠ 0 ⟺ 列线性无关。",
        ] },
        { h: "最容易混的三对" },
        { ul: [
          "<b>dim 与 rank</b>：dim 的主语是「空间」，rank 的主语是「矩阵」。说的是同一类数，但别把主语丢了。",
          "<b>span 与 basis</b>：span 是「能拼出什么」（可能冗余）；basis 是「最省的拼法」（不多不少）。",
          "<b>零空间与零度</b>：零空间是那个<b>集合</b>；零度是它的<b>维数</b>（一个数）。一个名词一个数词，别混着用。",
        ] },
        { h: "还有一对方向相反的：Col 与 Row" },
        "求基时两者取法相反，这是全章最大的坑，一句话记住：",
        { formula: "行变换保留「行空间」和「列的依赖关系」，但会改变「列空间」本身" },
        { ul: [
          "Col(A) 的基：主元的<b>位置</b>从化简后的矩阵取，<b>向量本身</b>回到原矩阵 A 取。",
          "Row(A) 的基：直接取化简后矩阵的<b>非零行</b>（行空间被完整保留）。",
        ] },
        { tip: "在本页试一下：随手填一个矩阵，先算「秩 rank(A)」，再用列数减掉它就是零度；然后算「REF 行阶梯形」，数主元个数应当等于秩，主元所在的那几列就是 pivot 列。三个数字对上了，这张网就通了。" },
      ],
    },
    {
      id: "practice",
      title: "更多练习题",
      tag: "练习",
      cat: "practice",
      lead: "用计算器验证答案之后，动手做题才能真正掌握。这里有一套带完整步骤的线代作业。",
      blocks: [
        { h: "LA-hw：线代作业与解答" },
        "这个仓库按章节整理了线性代数作业题，并给出自包含的 HTML 解答（MathJax 渲染），打开浏览器就能看。",
        { ul: [
          "<b>HW4</b>：行列式、代数余子式与伴随矩阵、Cramer 法则（对应本页的 det / cofactor_matrix 操作）",
          "每份作业都有 PDF 题目和 HTML 详解，可以先用 LA-Helper 算出结果，再对照解答检查关键步骤。",
        ] },
        "<a href=\"https://github.com/Franky100-pig/LA-hw\" target=\"_blank\" rel=\"noopener noreferrer\">前往 Franky100-pig/LA-hw →</a>",
        { tip: "建议顺序：在 LA-Helper 里算一道题 → 截图或记下步骤 → 打开 LA-hw 的解答 HTML 对照，看看自己的行变换、符号、化简有没有遗漏。" },
      ],
    },
    {
      id: "final-review",
      title: "期末复习自查：全部讲义速查",
      tag: "复习",
      cat: "review",
      lead: "把整门课的知识压缩成一张可搜索、可折叠的速查表：每篇一句话核心 + 关键公式 + 要点，考前自己过一遍，哪里卡就回来看对应讲义。",
      blocks: [
        { h: "怎么用" },
        { ul: [
          "打开<a href='study-guide.html' target='_blank' rel='noopener noreferrer'>《期末复习自查表》</a>：全部讲义按主题分组，点标题展开卡片。",
          "顶部搜索框支持关键词和公式：输入「特征值」「QR」「det」即时筛选，命中的卡片自动展开。",
          "每张卡片只留最核心的：一句话直觉、关键公式、要点清单 —— 想深入就按卡片里的链接回到对应讲义。",
          "单文件、零网络请求，<b>断网也能看</b>；右上角可切浅色/深色主题。",
        ] },
        { h: "自查清单" },
        { ul: [
          "能不能不看公式说出 det、秩、可逆、线性无关之间怎么互相推出？",
          "特征值、特征多项式、代数/几何重数、对角化条件能否连成一条线？",
          "投影、Gram-Schmidt、QR、最小二乘四种做法分别在解决什么问题？",
          "看到一道题，能不能先判断它该用哪一类工具，再动手算？",
        ] },
        "<a href='study-guide.html' target='_blank' rel='noopener noreferrer'>打开《期末复习自查表》 →</a>",
        { tip: "建议：先自己口述每篇的 lead，再展开核对；说不出来的才点开细看。配合计算器按步功能，把「会背」变成「会用」。" },
      ],
    },
    {
      id: "final-mock",
      title: "期末模拟小测：15 题自查",
      tag: "复习",
      cat: "review",
      lead: "按老师 Day 1–4 复习结构出的一套小 mock：每题都是全新数字，先在纸上做，再展开对答案；哪里卡住就回对应讲义。",
      blocks: [
        { h: "怎么用" },
        { ul: [
          "打开<a href='mock-exam.html' target='_blank' rel='noopener noreferrer'>《期末模拟小测》</a>：15 题按 Day 1–4 分组，覆盖方程组、LU/行列式/伴随、子空间与变换、特征值与对角化。",
          "每题答案默认折叠 —— 先自己完整做完，再点 Solution 对照步骤，别一题一题边做边看。",
          "数字全部经过符号计算验证；做错的话，错误类型通常对应讲义里的某个坑（换基方向、列取原矩阵主元列、D 与 P 的顺序）。",
          "单文件、零网络请求，断网也能做。",
        ] },
        "<a href='mock-exam.html' target='_blank' rel='noopener noreferrer'>打开《期末模拟小测》 →</a>",
        { tip: "建议计时：Day 1–2 共 7 题 25 分钟，Day 3–4 共 8 题 30 分钟 —— 按考试节奏练，比刷题量更重要。" },
      ],
    },
  ],

  en: [
    {
      id: "linsys",
      title: "Linear systems & Gaussian elimination",
      tag: "Linear systems",
      cat: "matops",
      lead: "Ax = b is just a set of linear equations. Gaussian elimination is the standard way to solve it: use three row operations to turn the augmented matrix into echelon form, then back-substitute for each unknown.",
      blocks: [
        { h: "What Ax = b means" },
        "m equations in n unknowns, written A·x = b. Glue the coefficients and the right-hand side into the <b>augmented matrix [A | b]</b> and all the information is there.",
        { h: "Three row operations (they preserve the solution set)" },
        { ul: [
          "Swap two rows;",
          "Multiply a row by a non-zero constant;",
          "Add a multiple of one row to another row.",
        ] },
        { h: "Gaussian elimination in three moves" },
        { ul: [
          "① Write the augmented matrix [A | b];",
          "② Use row operations to zero out below each pivot (the first non-zero entry of a row), reaching row echelon form (REF);",
          "③ Back-substitute from the last row upward to recover every unknown.",
        ] },
        { h: "A full worked example" },
        "System x + 2y = 5, 3x + 4y = 11. Augmented matrix [[1,2,5],[3,4,11]]; row 2 minus 3×row 1 gives [[1,2,5],[0,-2,-4]]; divide by -2 gives [[1,2,5],[0,1,2]]; row 1 minus 2×row 2 gives the RREF [[1,0,1],[0,1,2]], so x = 1, y = 2.",
        { formula: "RREF [[1,0,1],[0,1,2]] ⇒ x = 1, y = 2" },
        { h: "Three possible outcomes" },
        { ul: [
          "<b>Unique solution</b>: number of pivot columns = n (the number of unknowns), no contradictory row;",
          "<b>No solution</b>: a row [0 … 0 | c] with c ≠ 0 appears — coefficients all zero but right side non-zero, a contradiction; equivalently rank(A) < rank([A|b]);",
          "<b>Infinitely many solutions</b>: no contradictory row but pivot columns < n; the leftover variables are <b>free variables</b> that can take any value.",
        ] },
        { formula: "rank(A) = rank([A|b]) = n ⇒ unique; equal but < n ⇒ infinite; unequal ⇒ no solution" },
        { tip: "Try it here: load the augmented matrix [[1,2,5],[3,4,11]] into the calculator, pick 'Reduced row echelon form (rref)', and watch the echelon form and back-substitution." },
      ],
    },
    {
      id: "lindep",
      title: "Linear dependence & independence",
      tag: "Linear dependence",
      cat: "matops",
      lead: "A set of vectors is 'linearly independent' when none is redundant: apart from the all-zero coefficients, you cannot combine them into the zero vector. This idea is the foundation of rank, basis and invertibility.",
      blocks: [
        { h: "The definition" },
        "Look at the homogeneous combination c₁v₁ + … + cₖvₖ = 0:",
        { ul: [
          "Only c₁ = … = cₖ = 0 works → <b>linearly independent</b>;",
          "Some non-all-zero coefficients also give 0 → <b>linearly dependent</b> (at least one vector is a linear combination of the others).",
        ] },
        { formula: "c₁v₁ + … + cₖvₖ = 0 has only the zero solution ⟺ linearly independent" },
        { h: "Test it quickly with Gaussian elimination" },
        "Lay the vectors side by side as columns of a matrix A and rref it. The number of pivot columns = the number of independent vectors = rank(A):",
        { ul: [
          "pivot columns = number of vectors → linearly independent;",
          "pivot columns < number of vectors → linearly dependent (the extra columns have no pivot and are combinations of earlier ones).",
        ] },
        { h: "Geometric intuition" },
        { ul: [
          "Two vectors dependent ⟺ collinear (on the same line, one is a multiple of the other);",
          "Three vectors dependent ⟺ coplanar (they collapse into one plane in R³);",
          "n vectors in Rⁿ independent ⟺ the square matrix they form is invertible ⟺ det ≠ 0.",
        ] },
        { h: "Why it matters" },
        "Independence is the prerequisite for a 'basis': a set must be independent AND span the space to be a basis. It is also tied tightly to rank and the null space — the heart of rank-nullity and invertibility.",
        { tip: "Try it here: arrange a few vectors into a matrix, pick 'Reduced row echelon form (rref)', and count the pivot columns to measure whether the set is independent." },
      ],
    },
    {
      id: "matmul",
      title: "Why matrix multiplication looks so weird",
      tag: "Matrix ops",
      cat: "matops",
      lead: "\"Row times column, then add\" is not arbitrary — it means: apply one transformation, then the other.",
      blocks: [
        { h: "Two equivalent readings" },
        { ul: [
          "<b>Row × column</b>: (A·B)(i,j) is the dot product of row i of A with column j of B.",
          "<b>A combination of columns</b>: column j of A·B equals A times column j of B — each column of B tells you <i>how to mix the columns of A</i>.",
        ] },
        { h: "So AB usually is not BA" },
        "A matrix is a transformation, and A·B means <b>do B first, then A</b>. Swap the order and the result changes (rotate then stretch ≠ stretch then rotate).",
        { h: "The dimension rule" },
        "Only (m×k)·(k×n) is valid: the inner k must match, and the result is m×n.",
        { tip: "Try it here: fill in both A and B, run \"Matrix product A×B\", then swap the operands and run B×A. Compare the two." },
      ],
    },
    {
      id: "cofactor",
      title: "What cofactors are actually doing",
      tag: "Determinant",
      cat: "det",
      lead: "In one line: it splits an n×n determinant into a signed sum of n smaller (n−1)×(n−1) determinants — and keeps splitting until only 1×1 is left.",
      blocks: [
        { h: "The expansion formula to memorise" },
        { formula: "det(A) = Σⱼ (−1)^(i+j) · a(i,j) · M(i,j)　(i is whichever row you pick)" },
        "How to read it: <b>fix one row i</b>, multiply each entry a(i,j) by its minor M(i,j) and by the sign (−1)^(i+j), then add everything up.",
        { h: "Three terms that are easy to mix up" },
        { ul: [
          "<b>Minor M(i,j)</b>: cross out <b>the whole</b> i-th row and j-th column (a cross shape), then take the determinant of what is left.",
          "<b>Cofactor</b>: that is (−1)^(i+j) · M(i,j) — the minor plus a sign.",
          "<b>The sign depends only on position</b>: only (i,j) matters, not whether the entry you crossed out was positive or negative.",
        ] },
        { h: "A quick way to remember the signs" },
        "Start at the top-left (1,1) with + and alternate like a chessboard: + − + / − + − / + − +. Equivalently: + when i+j is even, − when it is odd.",
        { h: "Why you may pick any row" },
        "Because the determinant is <b>linear</b> in each of its rows (split one row into a sum of two and the determinant splits accordingly), and <b>swapping two rows flips the sign</b>. Split row i into n rows that are zero everywhere except position j, and the remaining determinant is exactly M(i,j); the sign picked up from moving rows is exactly (−1)^(i+j). So expanding along any row or any column gives the same answer — just pick the easiest one.",
        { h: "Four places people get stuck" },
        { ul: [
          "Forgetting it is <b>recursive</b>: every term is still a determinant one size smaller — you keep expanding, it is not a single step.",
          "Crossing out the wrong things: it is the i-th row <b>and</b> the j-th column (a cross), not just one of them.",
          "Treating the minor M(i,j) and the cofactor as the same thing (they differ by (−1)^(i+j)).",
          "Getting the sign wrong: look at the position, not at the sign of the number.",
        ] },
        { h: "A hand-calculation trick" },
        "<b>Always expand along the row or column with the most zeros</b>: 0 times any minor is 0, so you can skip that term entirely — it often saves more than half the work.",
        { tip: "Try it here: pick \"Determinant det(A)\" and switch \"det method\" to \"Cofactor expansion\". Every step comes with <strong>the minor for that step</strong> — walk through it next to the formula above and it clicks." },
      ],
    },
    {
      id: "row-reduction",
      title: "Why row operations can compute a determinant",
      tag: "Determinant",
      cat: "det",
      lead: "Because the determinant reacts to the three elementary row operations in a perfectly predictable way: reduce to triangular form and the answer is just the product of the diagonal.",
      blocks: [
        { h: "What the three row operations do to det" },
        { ul: [
          "Swap two rows → the determinant <b>changes sign</b>",
          "Multiply a row by k → the determinant <b>is also multiplied by k</b>",
          "Add a multiple of one row to another → the determinant <b>does not change</b>",
        ] },
        { h: "Once it is triangular you are done" },
        "The determinant of an upper (or lower) triangular matrix is the product of its diagonal entries. Expanding along the first row (or column) leaves only one non-zero term, and recursing leaves just the main diagonal.",
        { formula: "det(A) = (−1)^s · ∏ᵢ u(i,i)　(s = number of row swaps)" },
        { h: "The link with LU decomposition" },
        "Elimination produces U (upper triangular) and L (unit lower triangular — every diagonal entry is 1, so det(L) = 1), while P records the row swaps. From PA = LU we get det(P)·det(A) = det(L)·det(U), with det(P) = (−1)^s, so det(A) = (−1)^s · ∏u(i,i). The \"Row reduction\" method on this page is exactly that route.",
        { h: "Why bigger matrices have to use row operations" },
        "Cofactor expansion needs n! terms (6 for 3×3, 720 for 6×6, over 3.6 million for 10×10); row reduction needs roughly n³ operations. So: <b>use cofactors to understand the idea, use row operations to actually compute</b>. The two methods must agree.",
        { tip: "Try it here: run the same matrix with \"Row reduction (recommended)\", then switch to \"Cofactor expansion\". The value is identical — only the style of the steps differs." },
      ],
    },
    {
      id: "lu",
      title: "LU decomposition: saving elimination as one lower times one upper triangular matrix",
      tag: "Matrix decompositions",
      cat: "det",
      lead: "Elimination is not just for solving systems: collect the multipliers in L and the eliminated matrix as U, and you get A = LU. If row swaps are needed, write PA = LU with a permutation matrix P.",
      blocks: [
        { h: "Start with 2×2: elimination itself is the factorization" },
        "For A = [[2,1],[1,3]], eliminate once: row 2 minus 1/2 of row 1 leaves U = [[2,1],[0,5/2]]. Record the multiplier 1/2 in L = [[1,0],[1/2,1]]:",
        { tex: "A=\\begin{bmatrix}2&1\\\\1&3\\end{bmatrix}=\\underbrace{\\begin{bmatrix}1&0\\\\\\tfrac12&1\\end{bmatrix}}_{L}\\underbrace{\\begin{bmatrix}2&1\\\\0&\\tfrac52\\end{bmatrix}}_{U}" },
        "Rule: L has 1s on the diagonal; the multiplier l_{ik} used on row i while clearing column k goes in position (i,k) of L. U is the upper-triangular matrix left after elimination. Check by multiplying back: row 1 gives 1·(2,1)=(2,1), row 2 gives (1/2)·(2,1)+1·(0,5/2)=(1,3) — exactly A.",
        { h: "A 3×3 by hand" },
        "Take A = [[2,1,1],[4,3,2],[-2,1,0]] (no zero pivots, so no swaps needed):",
        { ul: [
          "Column 1: row 2 − 2×row 1 (l₂₁ = 2), row 3 − (−1)×row 1 (l₃₁ = −1);",
          "Column 2: new row 3 − 2×new row 2 (l₃₂ = 2);",
          "Put each multiplier in its place in the unit lower-triangular L; U is the final upper-triangular matrix.",
        ] },
        { tex: "L=\\begin{bmatrix}1&0&0\\\\2&1&0\\\\-1&2&1\\end{bmatrix},\\quad U=\\begin{bmatrix}2&1&1\\\\0&1&0\\\\0&0&1\\end{bmatrix},\\quad LU=A" },
        "Check: row-by-column multiplication of L and U reproduces every entry of A. Without swaps, det(A) = det(L)·det(U) = 1·∏u_{ii}; the diagonal of U holds the pivots 2, 1, 1, so det(A) = 2.",
        { h: "Why the default is \"no row swaps\"" },
        "Every step above needs the current pivot u_{kk} ≠ 0. If it happens to be 0 (for example A = [[0,1],[1,1]]), no A = LU exists without swapping rows first.",
        "A swap is represented by a permutation matrix P: in an n×n P every row and every column has exactly one 1 and all other entries are 0; left-multiplying by P permutes the rows of A. Swap first, then eliminate, to get PA = LU, for example:",
        { tex: "A=\\begin{bmatrix}0&1\\\\1&1\\end{bmatrix},\\quad P=\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix},\\quad PA=\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}=LU\\;(L=I,\\;U=PA)" },
        "P is not just any square matrix: every entry must be 0 or 1, with exactly one 1 in each row and each column. If that fails (two 1s in a row, a zero column, or an entry other than 0/1), it is not a permutation matrix.",
        { h: "How to use the calculator (no swaps by default)" },
        "Choosing \"LU decomposition\" runs the no-swap A = LU on A directly; the P shown in the result is the identity I. If swaps are needed, tick \"Use a permutation matrix P for row swaps\" and enter your own P as the right operand (a library matrix) before computing — the calculator does not choose pivots or build P for you. An invalid P is rejected with a type-mismatch error; a zero pivot after applying P also gets its own message. In expressions use lu(A) (no swaps) or lu(A, P) (apply P first, then factor).",
        { h: "What LU is good for" },
        "To solve Ax = b, A = LU turns one system into two triangular ones: solve L y = b (forward substitution, top to bottom), then U x = y (back substitution, bottom to top). Each triangular row introduces only one new unknown, so this is fast; and for the same A with many different right-hand sides b, the same L and U are reused.",
        { ul: [
          "<b>Prerequisite</b>: A must be square; the no-swap factorization also needs every pivot during elimination to be nonzero.",
          "<b>The diagonal of L is always 1</b>, not the pivots; the pivots live on the diagonal of U.",
          "<b>Do not mix up the order</b>: plain A = LU and PA = LU are different statements — be clear which one you are using.",
        ] },
        { tip: "Try it here: click Try to load [[2,1,1],[4,3,2],[-2,1,0]] and inspect L and U; then run A = [[0,1],[1,1]] to see the zero-pivot error, tick the row-swap option and enter P = [[0,1],[1,0]] as the right operand to get PA = LU." },
      ],
    },
    {
      id: "det-geometry",
      title: "Determinants geometrically: area and volume scaling",
      tag: "Determinant",
      cat: "det",
      lead: "|det(A)| is the factor by which area or volume is scaled; the sign tells you whether orientation was flipped.",
      blocks: [
        { h: "The smallest example: a rectangle" },
        "Think of the columns of A as the two sides of the unit square after the transformation. A = [[2,0],[0,3]] sends (1,0) to (2,0) and (0,1) to (0,3), so the unit square becomes a 2×3 rectangle: area 1 → 6. And det(A) = 2·3 − 0·0 = 6, exactly the area factor.",
        { tex: "A=\\begin{bmatrix}2&0\\\\0&3\\end{bmatrix}\\Longrightarrow \\det A=6" },
        { h: "What the sign means: flipping" },
        "B = [[0,1],[1,0]] swaps the two sides. The area is still 1, but the plane has been turned over, like swapping a left glove for a right glove. Hence det(B) = −1.",
        { ul: [
          "|det(A)| &gt; 1: area is stretched; |det(A)| &lt; 1: area is compressed.",
          "det(A) &gt; 0: orientation preserved; det(A) &lt; 0: orientation reversed.",
          "det(A) = 0: area collapses to zero — the square becomes a segment or a point.",
        ] },
        { h: "Why the 2×2 formula is signed area" },
        "The parallelogram spanned by u and v has area |u||v||sin θ|. With orientation kept, that is exactly the determinant:",
        { tex: "\\det\\begin{bmatrix}u_1&v_1\\\\u_2&v_2\\end{bmatrix}=u_1v_2-u_2v_1=\\sin\\theta\\,\\lVert u\\rVert\\lVert v\\rVert" },
        { h: "Three dimensions: signed volume" },
        "The three columns a₁, a₂, a₃ are the edges of the unit cube after the transformation. The determinant is the triple product:",
        { tex: "A=\\begin{bmatrix}\\mathbf a_1&\\mathbf a_2&\\mathbf a_3\\end{bmatrix},\\qquad \\det A=\\mathbf a_1\\cdot(\\mathbf a_2\\times\\mathbf a_3)" },
        { h: "Connect it to the earlier notes" },
        { ul: [
          "det = 0 means dependent columns and zero volume — the geometric version of <a href='#singular'>\"Why det = 0 means no inverse\"</a>.",
          "Adding a multiple of one row shears a parallelogram without changing base or height, so det is unchanged; swapping two rows flips orientation, so det changes sign. See <a href='#row-reduction'>\"Why row operations compute det\"</a>.",
        ] },
        { tip: "Try it here: compute det of A = [[2,0],[0,3]]. Change the second column to (0,1) and watch the area factor drop from 6 to 2; make the two columns equal and it collapses to 0." },
      ],
    },
    {
      id: "cramer",
      title: "Cramer's rule: replace one column at a time",
      tag: "Determinant",
      cat: "det",
      lead: "For n×n A with det(A) ≠ 0, the j-th unknown is: replace column j of A by b, take that determinant, divide by det(A).",
      blocks: [
        { h: "The smallest example: two equations" },
        "Solve 2x + y = 5 and x + 3y = 6. The coefficient matrix is A = [[2,1],[1,3]], with det(A) = 6 − 1 = 5.",
        { h: "For x: replace column 1 by b" },
        { tex: "x=\\frac{\\det\\begin{bmatrix}5&1\\\\6&3\\end{bmatrix}}{\\det A}=\\frac{15-6}{5}=\\frac95" },
        { h: "For y: replace column 2 by b" },
        { tex: "y=\\frac{\\det\\begin{bmatrix}2&5\\\\1&6\\end{bmatrix}}{\\det A}=\\frac{12-5}{5}=\\frac75" },
        "Check: 2·(9/5) + 7/5 = 5 and 9/5 + 3·(7/5) = 6.",
        { h: "Why replacing column j gives xⱼ" },
        "Write Ax = b column-by-column as x₁a₁ + ⋯ + xₙaₙ = b. After replacing column j by b, that column equals the same linear combination. A determinant is unchanged when you add multiples of other columns to one column, so every term with i ≠ j disappears and only xⱼ·det(A) remains:",
        { tex: "\\det(A_j)=\\det(A\\text{ with column }j\\text{ replaced by }b)=x_j\\det(A)" },
        { h: "When to use it — and when not to" },
        { ul: [
          "<b>Good for</b>: hand work in 2×2 or 3×3, and symbolic proofs such as the inverse formula.",
          "<b>Bad for</b>: large matrices. Computing n+1 determinants is much slower than one elimination, and less stable numerically.",
          "<b>Requirement</b>: det(A) ≠ 0, i.e. a unique solution. With det(A) = 0 the denominator vanishes and Cramer's rule fails.",
        ] },
        { h: "Two common mistakes" },
        { ul: [
          "Replacing a row instead of a column: xⱼ belongs to column j because columns take part in x₁a₁ + ⋯.",
          "Forgetting to divide by det(A): the numerator is only det(A_j).",
        ] },
        { tip: "Try it here: compute det([[2,1],[1,3]]) = 5, then det([[5,1],[6,3]]) = 9 and det([[2,5],[1,6]]) = 7 — those are the two numerators above." },
      ],
    },
    {
      id: "singular",
      title: "Why det = 0 means there is no inverse",
      tag: "Invertibility",
      cat: "invert",
      lead: "Because the determinant is the \"volume scale factor\". Zero means space got squashed flat — and once squashed, information is lost and you cannot go back.",
      blocks: [
        { h: "The geometric picture" },
        "A 2×2 matrix turns the unit square into a parallelogram, and |det| is its area (volume for 3×3). det = 0 → the area/volume is 0 → the plane collapsed onto a line or even a point: a dimension was lost. Two different inputs can then land on the same output, and such a map cannot be reversed.",
        { desmos: _desmosCollapse(), caption: "Initial example: A = [[1,1],[0,b]], whose determinant is exactly b — it opens at b = 1, a clearly visible parallelogram (det = 1). Drag b → 0: the two column vectors (red, green; c₁=(1,0), c₂=(1,b)) become parallel and the image of the unit square (the blue parallelogram) is squashed onto a segment of area 0 — the plane collapses to a line, all information along the perpendicular direction is lost, so the map cannot be reversed and has no inverse." },
        { h: "Four sentences that all say one thing" },
        { ul: [
          "A is not invertible",
          "det(A) = 0",
          "The rows (or columns) of A are linearly dependent",
          "rank(A) &lt; n (there is a non-zero null-space vector)",
        ] },
        "These four are equivalent — seeing any one of them implies the other three.",
        { tip: "Try it here: fill in a matrix whose rows are proportional (say row 2 = 2 × row 1), try \"Inverse A⁻¹\" and read the message, then compute its determinant and rank." },
      ],
    },
    {
      id: "adjugate",
      title: "The adjugate and the inverse formula",
      tag: "Invertibility",
      cat: "invert",
      lead: "Transpose the cofactor matrix and you get the adjugate adj(A), which hands you the inverse formula A⁻¹ = adj(A)/det(A) directly.",
      blocks: [
        { h: "From cofactor matrix to adjugate" },
        "This page has a \"Cofactor matrix C &amp; adjugate adj(A)\" operation: every entry of C is C(i,j) = (−1)^(i+j)·M(i,j), and the <b>adjugate is adj(A) = Cᵀ</b> (C transposed).",
        { h: "Why that gives the inverse" },
        "There is an identity A · adj(A) = adj(A) · A = det(A) · I. As long as det(A) ≠ 0, divide both sides by det(A) and you get A⁻¹ = adj(A)/det(A). That is the adjugate method for inverses.",
        { formula: "A⁻¹ = adj(A) / det(A)　(det(A) ≠ 0)" },
        { h: "How it relates to Gauss–Jordan" },
        "Both give the same answer. But the adjugate route needs n² cofactors, each an (n−1)×(n−1) determinant — that is O(n·n!), while Gaussian elimination is O(n³). So: <b>the adjugate is for understanding and for formulas, Gauss is for actually computing</b>.",
        { h: "Three takeaways" },
        { ul: [
          "det(A) = 0 ⇒ adj(A) is singular — but adj(A) need not be zero: it vanishes only when rank(A) ≤ n−2, and has rank exactly 1 when rank(A) = n−1.",
          "An inverse exists ⇔ det(A) ≠ 0. Do not read adj(A) ≠ 0 as invertible: [[1,0],[0,0]] has det = 0 yet adj(A) = [[0,0],[0,1]].",
          "For 2×2 there is a classic shortcut: swap the main diagonal, flip the signs on the other diagonal, divide by det.",
        ] },
        { tip: "Try it here: enter a 2×2 or 3×3 matrix and pick \"Cofactor matrix C &amp; adjugate adj(A)\"; then run \"Inverse A⁻¹\" on the same matrix and check that adj(A)/det matches the Gauss–Jordan inverse." },
      ],
    },
    {
      id: "vectorspace",
      title: "What a vector space actually is",
      tag: "Spaces",
      cat: "space",
      lead: "A vector space is a set with addition and scalar multiplication that never leave the set and obey the basic rules; a subspace is a piece inside a larger space that stays closed the same way.",
      blocks: [
        { h: "Grab it in one sentence" },
        "A vector space is not some special collection of arrows; it is a set V together with two operations: any two elements can be added and any element can be multiplied by any real k, with the result staying in V. R² (all (x, y)) is the example you know: adding two arrows gives an arrow, and stretching one by k gives an arrow.",
        { h: "So why bother giving it a name?" },
        "Because arrows are only one example. Polynomials can be added and scaled. So can 2×2 matrices. So can functions. They look completely different, yet obey the same rules. Pulling those rules out on their own gives the idea of a vector space — and the payoff is that each theorem is proved once and then applies to every example at the same time. <b>A vector space is about the rules, not about arrows.</b>",
        { h: "What the axioms are really guaranteeing" },
        "Many textbooks list eight axioms; some also list closure separately and count ten — different bookkeeping, same content. First learn all ten one by one (remember each by what it guarantees and when it fails rather than by number):",
        { ul: [
            "<b>1. Addition is closed</b>: u, v ∈ V ⇒ u+v ∈ V. Sums stay in the set. Counterexample: the union of the coordinate axes, where (1,0)+(0,1)=(1,1) escapes.",
            "<b>2. Commutative law</b>: u+v = v+u. Order of addition does not matter; with a custom operation u⊕v, plug in concrete elements and compare both sides.",
            "<b>3. Associative law</b>: (u+v)+w = u+(v+w). Three or more vectors can be added without worrying about parentheses.",
            "<b>4. Zero vector</b>: there is 0 ∈ V with u+0 = u for every u. It guarantees a vector that leaves every other vector unchanged; {x+y=1} lacks 0 and fails immediately. With a custom addition, check that the candidate really fixes every u.",
            "<b>5. Additive inverse</b>: for every u ∈ V there is −u ∈ V with u+(−u)=0. This lets you move terms across an equation and subtract; the nonnegative reals have no negative opposite for positive numbers.",
            "<b>6. Scalar closure</b>: k ∈ R, u ∈ V ⇒ ku ∈ V. Every real multiple stays in the set. Counterexample: Z², where (1/2)·(1,0) leaves the integers; the first quadrant, where (−1)·(1,0) leaves the quadrant.",
            "<b>7. Scalar distributes over vector addition</b>: k(u+v) = ku+kv. Add-then-scale equals scale-each-then-add; test with simple u, v under any custom operation.",
            "<b>8. Scalar distributes over scalar addition</b>: (k+l)u = ku+lu. The scalar can be split; custom scaling often fails here.",
            "<b>9. Scaling is associative</b>: k(lu) = (kl)u. Two scalings combine into one.",
            "<b>10. Unit law</b>: 1·u = u. Scaling by 1 changes nothing; a custom scaling with an extra factor fails this one on its own.",
        ] },
        "Checking routine: <b>to prove it is a vector space, verify the axioms one by one (inherited ones may be quoted as inherited); to prove it is not, pick one failed axiom and give concrete u, v, k as a counterexample.</b> Try in this order: Is 0 in the set? Does scaling by −1 or 1/2 escape? Does addition escape? Does 1·u equal u? In short, they control four things:",
        { ul: [
          "<b>Closure</b>: u, v ∈ V ⇒ u+v ∈ V; k ∈ R, u ∈ V ⇒ ku ∈ V. If the result can leave the set, it is not an operation on V at all.",
          "<b>Addition behaves</b>: commutative, associative, has a zero vector 0, and every u has an opposite −u.",
          "<b>Scaling behaves</b>: 1·u = u; k(lu) = (kl)u.",
          "<b>The two cooperate</b>: k(u+v) = ku+kv; (k+l)u = ku+lu.",
        ] },
        "The memory trick: these are the rules you already assume. As long as neither operation betrays intuition or leaves the set, V is a vector space.",
        { h: "Subspaces: no need to re-check all eight — just three" },
        "If H is already a subset of a vector space V and uses V's addition and scaling, most axioms are inherited automatically. Only check that H does not leak:",
        { ul: [
          "(i) <b>Contains the zero vector</b>: is 0 ∈ H? If not, H is out immediately.",
          "(ii) <b>Closed under addition</b>: for any u, v ∈ H, is u+v still in H?",
          "(iii) <b>Closed under scalar multiplication</b>: for any u ∈ H and any real k, is ku still in H?",
        ] },
        "If all three hold, H is a subspace of V (and is itself a vector space); if any one fails, one concrete counterexample is enough to prove it is not.",
        { h: "Exam reflex: first decide what is being asked" },
        { ul: [
          "<b>“Is W a subspace of Rⁿ?”</b> (most common): Rⁿ is already known to be a vector space, so go straight to the three checks — zero first, then addition, then scaling.",
          "<b>“Is this set, with the given operations, a vector space?”</b>: if it is still Rⁿ with the usual operations, three checks suffice; if the problem defines new operations (say, a redefined addition), three checks are not enough — check the axioms and name the <b>first failed axiom + a concrete counterexample</b>.",
          "<b>“Is span / Nul(A) / Col(A) / {0} a subspace?”</b>: by definition they are subspaces, so there is no need to re-check all eight; for a proof, use the three checks.",
          "<b>A concrete set</b>: ask “is the zero vector in it?” first, which eliminates many traps; then test scaling with −1 or 1/2, and addition with two vectors pointing in different directions.",
        ] },
        { h: "The most common examples and non-examples" },
        { ul: [
          "<b>R² itself, lines through the origin, {0}</b>: all are subspaces of R². A line through the origin {(x, y) : ax+by=0} is closed under addition and scaling.",
          "<b>{(x, y) : x+y=1}</b>: 0+0=0 ≠ 1, so the zero vector is missing — not a subspace; it is a line that misses the origin.",
          "<b>The first quadrant {(x, y) : x≥0, y≥0}</b>: contains 0 and is closed under addition, but (−1)·(1,0)=(−1,0) leaves the quadrant — fails scaling, so not a subspace.",
          "<b>The union of the two coordinate axes {(x, y) : xy=0}</b>: contains 0 and is closed under scaling, but (1,0)+(0,1)=(1,1) is not in the set — fails addition. Unions of lines through the origin almost always fail this way.",
          "<b>Integer lattice Z² (or Z³)</b>: contains 0 and is closed under addition, but (1/2)·(1,0)=(1/2,0) is not an integer — not closed under real scaling, so it is not a subspace of R² (not a vector space over R).",
          "<b>Polynomials of degree ≤ 2, {a+bx+cx²}</b>: contains the zero polynomial, closed under addition and real scaling — a vector space with basis {1, x, x²}, dimension 3. But polynomials of degree <b>exactly</b> 2 are not: the zero polynomial is missing, and x² + (−x²)=0 escapes too.",
          "<b>All 2×2 matrices M₂ₓ₂</b>: another vector space (dimension 4). So “vectors” in a vector space need not look like arrows.",
        ] },
        { h: "Why do three checks suffice?" },
        "Because addition and scaling on H are exactly those of V: commutativity, associativity and distributivity still hold when all inputs lie in H. The three checks add exactly what inheritance does not give: the result never leaves H, and the zero vector is in H. The opposite −u = (−1)u then stays in H by scaling closure too. So H obeys all the axioms and is itself a vector space.",
        { h: "Keep the words straight" },
        "Vector space = set + two operations; subspace = a closed piece inside a larger space; span = the smallest subspace generated by a set of vectors; basis = a set that spans the space and is linearly independent; dimension = the number of vectors in a basis (a number). In a problem, first identify which object is being asked about.",
        { tip: "Try it here: enter any 2×2 matrix and run “Determinant det(A)” — when det ≠ 0 the two columns fill R² (the column space is the whole plane); when det = 0 they are squashed onto a line through the origin (a one-dimensional subspace). The column space always contains 0 — the most concrete picture of a subspace. To practise the tests, do Problem Set 4 below." },
      ],
    },
    {
      id: "basis",
      title: "Basis and dimension: why bases are so useful",
      tag: "Spaces",
      cat: "space",
      lead: "A basis is a set that is neither too small nor too big: drop one and it no longer spans, keep one more and it is redundant. Dimension is how many vectors a basis has.",
      blocks: [
        { h: "One-line definition" },
        "A <b>basis</b> of a space H is a set of vectors that does both of these: (1) it is linearly independent (nothing redundant); (2) it spans all of H (nothing missing).",
        { h: "The two ways to get it wrong" },
        { ul: [
          "One vector too few → it does not span, so some vectors cannot be built.",
          "One vector too many → at least one is built from the others (dependent), so it is redundant.",
        ] },
        { desmos: _desmosSpan(), caption: "Red u=(a,b) and green v=(c,d) are the two vectors; the blue parallelogram is the set of combinations with both coefficients in [0,1], and its area equals |det(u,v)|. Drag u and v onto the same line (det=0): the blue region collapses to a segment, and the two vectors span only a line (linearly dependent). As long as they are not collinear, all real-coefficient combinations fill the whole plane, so they form a basis of R²." },
        "So a basis is exactly the \"just right\" set — which is why it gets used everywhere: it is the cheapest possible dictionary for a space.",
        { h: "Dimension = how many vectors a basis has" },
        "In the plane you need 2 vectors to fill it, so dim R² = 2; in space you need 3, so dim R³ = 3.",
        { formula: "dim Rⁿ = n　·　dim M₂ₓ₂ = 4　·　dim P₂ (polynomials of degree ≤ 2) = 3" },
        { h: "Why dimension is well defined (the step usually skipped)" },
        "You might worry: pick a different basis and the count could change. It does not — <b>any two bases of the same space have the same number of vectors</b>. That is the only reason we are allowed to call \"dimension\" a number at all. It is one of the prettiest facts in the subject.",
        { h: "The basis is not unique; the coordinates are" },
        "In R², {(1,0), (0,1)} is a basis and so is {(1,1), (1,−1)} — either is fine, like describing the same house in a different coordinate system. But once you fix a basis, every vector has a <b>unique</b> set of coefficients.",
        { h: "A quick test for \"is this set a basis?\"" },
        "Line the vectors up as the columns of a matrix A and run \"REF (row echelon form)\":",
        { ul: [
          "The number of pivots = the dimension they span (their rank).",
          "Pivots = number of vectors → independent, so they are a basis of the space they span.",
          "Pivots &lt; number of vectors → something is redundant, so it is not a basis; remove the extras.",
        ] },
        { tip: "Try it here: enter 3 vectors from R³ as a matrix and run \"REF (row echelon form)\", then count the pivots. Three pivots means those 3 vectors are a basis (they fill R³); only 2 pivots means they are actually squashed onto a plane. Once a basis is fixed, how do you translate coordinates between two bases? Continue with <a href='#change-basis'>\"Change of basis: one vector, two sets of coordinates\"</a>." },
      ],
    },
    {
      id: "spaces",
      title: "Every matrix has three spaces inside it",
      tag: "Spaces",
      cat: "space",
      lead: "Every matrix A comes with three subspaces: the column space Col(A), the row space Row(A), and the null space Nul(A). Each answers a different question.",
      blocks: [
        { h: "Three spaces, three sentences" },
        { ul: [
          "<b>Column space Col(A)</b>: all linear combinations of the columns. It answers: which b in A·x = b can actually be built?",
          "<b>Row space Row(A)</b>: all linear combinations of the rows. It always has the same dimension as the column space (both equal the rank).",
          "<b>Null space Nul(A)</b>: every vector that A squashes to 0, i.e. all solutions of A·x = 0. It answers: which directions get crushed?",
        ] },
        { desmos: _desmosSubspaces(), caption: "A = [[1,1],[1,1]] (both columns identical). Blue line = column space Col(A): every output Ax must land on y=x — for example the grey input x=(1,0) lands at the green point Ax=(1,1). Red line = null space Nul(A): inputs on y=−x are crushed to 0, such as the dashed red (1,−1). The whole plane is squashed to one dimension (rank 1); all information along the red direction is lost." },
        { h: "Which space do they live in?" },
        "This is the part people mix up, and it is settled by counting entries. Let A be m×n (m rows, n columns):",
        { ul: [
          "Each column has m entries → Col(A) lives in Rᵐ.",
          "Each row has n entries → Row(A) lives in Rⁿ.",
          "x must have n components to multiply A → Nul(A) lives in Rⁿ.",
        ] },
        { h: "The big trap: which matrix do you take the basis from?" },
        "This is the single most common mistake in the chapter, and one sentence prevents it:",
        { formula: "Row operations preserve the row space and the column dependence pattern — but they do change the column space itself." },
        { ul: [
          "<b>Basis of Col(A)</b>: row reduce, note the pivot <b>positions</b>, then take those columns from the <b>original matrix A</b>.",
          "<b>Basis of Row(A)</b>: take the <b>nonzero rows</b> of the reduced matrix directly (the row space is preserved exactly).",
          "<b>Basis of Nul(A)</b>: solve A·x = 0, write the solution as \"free parameter × vector\"; those vectors are the basis.",
        ] },
        { h: "Why the column-space basis cannot be copied from the reduced matrix" },
        "Row operations add and subtract rows, so the column vectors themselves get changed. Smallest example: A = [[1,1],[1,1]] reduces to [[1,1],[0,0]], and both columns turn from (1,1) into (1,0) — it is the second row that becomes (0,0). But the <b>dependence pattern</b> is untouched: column 2 = column 1 before, and column 2 = column 1 after. So we borrow only the information \"which columns hold pivots\"; the vectors themselves must come from the original matrix.",
        { tip: "Try it here: run \"REF (row echelon form)\" and \"Rank rank(A)\" on the same matrix. Count the pivots in the REF — that is the rank; and the pivot columns, taken back from the original matrix, are a basis for the column space." },
      ],
    },
    {
      id: "change-basis",
      title: "Change of basis: one vector, two sets of coordinates",
      tag: "Change of basis",
      cat: "space",
      lead: "The arrow does not move; only the rulers you measure it with do. This note sorts out [x]_B, P_{C←B}, and why the direction always flips.",
      blocks: [
        { h: "First: a vector is not its coordinates" },
        "The vector x is a geometric object. Its coordinates are <b>a list of numbers</b>: once you pick a basis, the coefficients that build x from those basis vectors are the coordinates. <b>Changing basis swaps the rulers, not the arrow.</b>",
        { ul: [
          "[x]_B = (c₁, c₂) means x = c₁b₁ + c₂b₂;",
          "Put the basis vectors of B <b>into columns</b>: P_B = [b₁ b₂], so x = P_B[x]_B;",
          "For the standard basis E, P_E = I, so [x]_E is just the usual (x, y).",
        ] },
        { h: "The change-of-basis matrix: a coordinate translator" },
        "Problems are usually phrased as: find P<sub>C←B</sub> such that [x]_C = P<sub>C←B</sub>[x]_B holds for <b>every</b> x. It multiplies coordinates — the vector itself is untouched — and it has to be one <b>fixed</b> machine, not a fresh calculation per vector.",
        { formula: "x = P_B[x]_B = P_C[x]_C　⇒　[x]_C = P_C⁻¹P_B [x]_B　⇒　P_{C←B} = P_C⁻¹P_B" },
        "Basis vectors are independent, so P_B and P_C are invertible; the translator therefore exists and is unique.",
        { h: "The quick method: column j is b_j written in C" },
        "Take [x]_B = (1, 0), i.e. x = b₁. Then [x]_C must equal the matrix times (1,0) — the <b>first column</b>. So every column is an old basis vector re-expressed in the new basis:",
        { ul: [
          "Column 1 = [b₁]_C: solve P_C·(a, b) = b₁;",
          "Column 2 = [b₂]_C: solve P_C·(a, b) = b₂;",
          "Stack the two columns to get P<sub>C←B</sub> — less error-prone than inverting first, and it explains the slogan \"columns = old basis vectors written in the new basis\".",
        ] },
        { h: "A full example (Homework 6, Problem 3)" },
        "B = {(1,1), (1,−1)}, C = {(2,0), (1,1)}, and [x]_B = (3, −2). Find [x]_C.",
        { formula: "P_B = [[1,1],[1,−1]]　P_C = [[2,1],[0,1]]　P_C⁻¹ = ½[[1,−1],[0,2]]" },
        { formula: "P_{C←B} = P_C⁻¹P_B = [[0,1],[1,−1]]　[x]_C = P_{C←B}(3,−2) = (−2, 5)" },
        "Check: 3(1,1) − 2(1,−1) = (1,5) and −2(2,0) + 5(1,1) = (1,5). One arrow, two coefficient lists, both correct.",
        { desmos: _desmosChangeBasis(), caption: "The blue vector is x=(p,q); the red segment is its component c₁b₁ along b₁=(1,1), and the green segment adds its component c₂b₂ along b₂=(1,−1) tip-to-tail to rebuild x; the grey dashed path is the standard decomposition (p,0)+(0,q). The grey dots mark the tilted basis b₁, b₂. Drag p and q to choose another vector: the same x has two decompositions with completely different coefficients — swapping rulers changes the numbers, not the arrow." },
        { h: "The classic trap: bases and coordinates run in opposite directions" },
        "\"Build C out of B\" is perfectly valid: write each C basis vector in B, stack the coefficients into M, and P_C = P_B·M, i.e. M = P_B⁻¹P_C. But combining the two identities gives [x]_B = M[x]_C. The same M translates <b>basis vectors</b> from B to C while translating <b>coordinates</b> from C to B.",
        { formula: "P_{B←C} = M = P_B⁻¹P_C = (P_{C←B})⁻¹　(the two directions are inverses)" },
        { tip: "One dimension makes it obvious: B = {1}, C = {2}, and x = 6 gives [x]_B = 6 but [x]_C = 3. Double the basis and the coordinates must halve, or the rebuilt vector would be twice as large. Rule of thumb: <b>whose vectors get expressed, whose coordinates sit on the other side of the equation</b>." },
        { h: "Three common mistakes" },
        { ul: [
          "Flipping the direction: P<sub>B←C</sub> is the inverse of P<sub>C←B</sub>, not the same matrix;",
          "Treating it as a transformation of the vector: the matrix acts on coordinates, the vector does not change;",
          "Multiplication order for two hops: P<sub>D←B</sub> = P<sub>D←C</sub>·P<sub>C←B</sub> — the <b>rightmost acts first</b> (B→C, then C→D); reversing the order usually gives a different matrix.",
        ] },
        { h: "This is the foundation for the next two notes" },
        "Similarity, B = P⁻¹AP, means \"the same linear map, with input and output both re-expressed in a new basis\". Diagonalization, A = PDP⁻¹, just picks eigenvectors as the new basis so the matrix becomes diagonal. Read the P in <a href='#similar'>Similar matrices</a> and <a href='#diagonalize'>Diagonalization</a> as this change-of-basis matrix and the formulas fall into place.",
        { tip: "Hit \"Try it →\" below to load P_B = [[1,1],[1,−1]] and invert it: P_B⁻¹ is exactly the machine that turns standard coordinates into B coordinates." },
      ],
    },
    {
      id: "rank",
      title: "What rank is really saying",
      tag: "Rank",
      cat: "rank",
      lead: "Rank = how many genuinely independent pieces of information the matrix holds.",
      blocks: [
        { h: "Three equivalent descriptions" },
        { ul: [
          "The largest number of linearly independent rows (which equals the largest number of independent columns)",
          "The number of <b>pivots</b> once you reach REF",
          "The dimension of the image — how many dimensions the output got mapped into",
        ] },
        { h: "What a rank deficit means" },
        "Rank &lt; n means there are redundant rows (some row is a linear combination of the others). Then A·x = 0 has non-zero solutions (the null space is exactly the set of directions squashed to 0), and A·x = b may have no solution or infinitely many.",
        { tip: "Try it here: run \"Rank rank(A)\" and \"REF (row echelon form)\" on the same matrix — count the pivots in the REF and it always equals the rank." },
      ],
    },
    {
      id: "nullity",
      title: "Null space and nullity: the part that gets flattened",
      tag: "Rank",
      cat: "rank",
      lead: "The null space Nul(A) is every vector with A·x = 0; the nullity is its dimension — which equals the number of free variables.",
      blocks: [
        { h: "Picture it first" },
        "Think of A as a delivery service: it takes an input x and ships it to the output A·x. Some directions land somewhere new; others get <b>flattened straight to 0</b>. All the inputs that get flattened are, together, the null space.",
        { formula: "Nul(A) = { x : A·x = 0 }　·　nullity(A) = dim Nul(A)" },
        { h: "Why it matters" },
        { ul: [
          "The null space contains a nonzero vector ⇔ A is not invertible (a direction was destroyed — information was lost).",
          "The null space is only {0} ⇔ every direction survives ⇔ A·x = 0 has only the trivial solution.",
          "It is the source of \"infinitely many solutions\": if A·x = b is solvable, every solution is one particular solution plus anything in the null space.",
        ] },
        { h: "How to compute the nullity: count free variables" },
        "Row reduce A to RREF, then look at how many columns have no pivot. Those columns correspond to <b>free variables</b>, which may take any value. Each free variable contributes one basis vector, so:",
        { formula: "nullity(A) = number of free variables = total columns − pivots = n − rank(A)" },
        { h: "A complete small example" },
        "Let A = [[1, 2, 3], [2, 5, 8], [1, 3, 5]]. It reduces to RREF:",
        { formula: "[[1, 0, −1], [0, 1, 2], [0, 0, 0]]" },
        "Pivots are in columns 1 and 2; column 3 has none, so x₃ is free. Solving for the pivot variables gives x₁ = x₃ and x₂ = −2x₃. In parametric form:",
        { formula: "x = x₃ · (1, −2, 1)" },
        "So Nul(A) = span{(1, −2, 1)} and the nullity is 1 — matching the single free variable.",
        { h: "An edge case that is easy to miss" },
        "If every column has a pivot there are no free variables, so Nul(A) = {0} and the nullity is 0. The \"basis\" is then the <b>empty set</b> — odd-sounding, but consistent: a 0-dimensional space needs no vectors at all.",
        { tip: "Try it here: run \"Rank rank(A)\", note the rank, and subtract it from the number of columns to get the nullity. You can also check it directly: substitute a null-space basis vector into A·x and the result is always the zero vector." },
      ],
    },
    {
      id: "rank-nullity",
      title: "The rank–nullity theorem: one equation that ties the chapter together",
      tag: "Rank",
      cat: "rank",
      lead: "rank(A) + nullity(A) = n (the number of columns). It looks small, but it links pivots, free variables, independence and solvability.",
      blocks: [
        { h: "The theorem" },
        "Let A be an m×n matrix. Then:",
        { formula: "rank(A) + nullity(A) = n" },
        "Why does it hold? It is just counting:",
        { formula: "number of pivot columns + number of non-pivot (free) columns = total columns" },
        "The first term is the rank and the second is the nullity, so the equation is counting the same columns under two different names.",
        { h: "Why it is useful: one rope, two ends" },
        "Rank and nullity are not independent — fix one and the other is forced. That turns many questions into a single arithmetic step:",
        { ul: [
          "A is 4×7 with rank = 3 → the nullity is immediately 7 − 3 = 4.",
          "A is 5×8 with nullity = 2 → the rank is immediately 8 − 2 = 6.",
        ] },
        { h: "Using it to answer the classic six-part question" },
        "For example, A is 4×7 with rank = 3, and you can answer all of these at once:",
        { ul: [
          "nullity = 4 (there are 4 free variables).",
          "The columns cannot be linearly independent (rank 3 &lt; 7).",
          "Col(A) ≠ R⁴ (rank 3 &lt; 4, it cannot fill the space).",
          "A·x = 0 must have nonzero solutions (nullity > 0).",
          "A·x = b cannot be solvable for every b (Col does not fill R⁴).",
          "When a solution exists it is never unique (the null space is nontrivial, so solutions come in a whole family).",
        ] },
        "The key move is comparing the rank with n and with m separately: <b>comparing with n settles independence and uniqueness (one-to-one); comparing with m settles solvability and whether the map is onto.</b>",
        { h: "The square case: everything simplifies" },
        "If A is n×n then n is both the column count and the row count, so all the good things happen at once:",
        { formula: "rank(A) = n ⇔ nullity(A) = 0 ⇔ A is invertible ⇔ det A ≠ 0 ⇔ columns are linearly independent ⇔ A·x = 0 has only the trivial solution" },
        "This chain is where the whole chapter closes — from the earliest determinant material all the way to rank here.",
        { tip: "Try it here: take a 3×3 matrix and run \"Rank rank(A)\" and \"Determinant det(A)\". When det ≠ 0, the rank is always 3 and the nullity 0; when det = 0, the rank is always &lt; 3 and the nullity ≥ 1 — the two sides always agree." },
      ],
    },
    {
      id: "transform",
      title: "Linear transformations T(x): from function to matrix",
      tag: "Transform",
      cat: "transform",
      lead: "A linear transformation is a function T: Rⁿ→Rᵐ that preserves addition and scalar multiplication; keep those two rules and it always becomes a matrix product T(x) = A·x.",
      blocks: [
        { h: "The one-line idea" },
        "Think of T as a machine: feed in a vector x, get out another vector T(x). If the machine never cheats on adding or scaling, it is <b>linear</b>.",
        { formula: "T(u+v) = T(u) + T(v)　·　T(c·u) = c·T(u)" },
        "Together these are the same as T(c·u + d·v) = c·T(u) + d·T(v).",
        { h: "A common misconception, cleared up" },
        "Set u = v = 0 and c = 0: you get <b>T(0) = 0</b>. So shifting the whole plane up by 3 is <b>not</b> a linear transformation — it refuses to keep 0 at 0.",
        { h: "Why it must be T(x) = A·x" },
        "Every vector in Rⁿ is a combination of basis vectors: x = x₁e₁ + … + xₙeₙ. Linearity lets you pull the coefficients out:",
        { formula: "T(x) = x₁·T(e₁) + … + xₙ·T(eₙ)" },
        "Stack the images T(eⱼ) as columns and you get the <b>standard matrix</b> A:",
        { formula: "A = [ T(e₁)  T(e₂)  …  T(eₙ) ]　→　T(x) = A·x" },
        "So <b>column j is the image of basis vector j</b>. Given a formula for T, plug in e₁, e₂, … and line the results up as columns — that is A.",
        { h: "Five 2D matrices worth knowing" },
        { ul: [
          "<b>Rotation by θ</b>: [[cosθ, −sinθ], [sinθ, cosθ]] — length preserved, direction turned by θ.",
          "<b>Reflection across the x-axis</b>: [[1, 0], [0, −1]] — flips the sign of y.",
          "<b>Scaling</b>: [[k, 0], [0, 1]] — stretches one direction by k.",
          "<b>Shear</b>: [[1, k], [0, 1]] — slides the plane sideways; area unchanged.",
          "<b>Projection onto the x-axis</b>: [[1, 0], [0, 0]] — crushes the y direction to nothing.",
        ] },
        "A handy geometric reading: <b>|det A| = area scaling factor</b>; <b>det A &lt; 0 means orientation flipped</b>; <b>det A = 0 means some direction is flattened</b>, so T is not invertible.",
        { desmos: _desmosGridWarp(), caption: "Default A = [[1.2,0.6],[−0.4,1.1]], det ≈ 1.56: the unit square becomes the blue parallelogram whose area is exactly 1.56; the red and green arrows are the images Ae₁, Ae₂ of the basis vectors. Drag a, b, c, d to distort the grid; make the two columns proportional (say a=b=c=d=1, so det=0) and the whole plane collapses onto a line." },
        { h: "Kernel and image: what gets crushed, what can be produced" },
        { ul: [
          "<b>ker T</b> = all inputs sent to 0 = the null space Nul(A). The bigger the kernel, the more information is lost.",
          "<b>im T</b> = all possible outputs = the column space Col(A). It answers which b can T produce.",
          "T is <b>one-to-one</b> ⇔ ker T = {0}; T is <b>onto</b> ⇔ im T = Rᵐ.",
        ] },
        { h: "Dimensions must add up: rank-nullity" },
        "The input space Rⁿ splits into two parts: what gets crushed (ker) and what survives (im). Hence:",
        { formula: "dim(ker T) + dim(im T) = n" },
        "This is the same statement as rank + nullity = number of columns, just in transformation language.",
        { h: "Composition and inverse" },
        "Do S first, then T: written T∘S. Its matrix is the <b>product of the two matrices</b>, but the order matters:",
        { formula: "(T∘S)(x) = T(S(x)) = A·B·x　(T ↔ A, S ↔ B)" },
        "T is invertible ⇔ ker T = {0} ⇔ A is invertible ⇔ det A ≠ 0. The inverse transformation has matrix A⁻¹.",
        { h: "A full worked example" },
        "Let T(x, y) = (2x + y, x − y). First find the standard matrix:",
        { formula: "T(e₁) = T(1,0) = (2,1)　·　T(e₂) = T(0,1) = (1,−1)" },
        { formula: "A = [[2, 1], [1, −1]]" },
        "Now compute T(3, 1) by multiplying:",
        { formula: "A·(3,1)ᵀ = (2·3 + 1·1, 1·3 − 1·1) = (7, 2)" },
        "Is it one-to-one? Solve A·x = 0. det A = 2·(−1) − 1·1 = −3 ≠ 0, so the only solution is zero, ker T = {0}, and <b>T is one-to-one</b> (hence invertible in 2D→2D).",
        { tip: "Try it here: choose Linear transformation T(x) = A·x, put A = [[2,1],[1,−1]] and B = (3,1) to see T(3,1) = (7,2); then use Rank rank(A) for dim(im T) and Solve Ax=b on A·x = 0 for ker T." },
      ],
    },
    {
      id: "eigen",
      title: "The geometry of eigenvalues and eigenvectors",
      tag: "Eigenvalues",
      cat: "eigen",
      lead: "Av = λv means: under this transformation the vector v <b>stays on its own line</b> and is only scaled by λ.",
      blocks: [
        { h: "Why it matters" },
        "A general vector changes both direction and length when a matrix acts on it. Eigenvectors are the <i>exceptional</i> directions — they reveal what the transformation really does: along those directions it is pure scaling.",
        { h: "What the eigenvalues tell you" },
        { ul: [
          "λ = 0: that direction is squashed to 0 → the matrix is definitely not invertible and det = 0.",
          "λ is complex: there is no real eigendirection at all — the map hides a <b>rotation</b> (the 90° rotation [[0,−1],[1,0]] has eigenvalues ±i).",
          "<b>Algebraic multiplicity</b>: how many times the root appears in the characteristic polynomial; <b>geometric multiplicity</b>: how many independent eigenvectors belong to it.",
        ] },
        { desmos: _desmosEigen(), caption: "The matrix is fixed as A = [[2,1],[1,2]]. The red line y=x and the green line y=-x are the eigendirections: the red vector (1,1) is merely stretched 3x along the red line, and the green vector (1,-1) stays on the green line (unchanged). The grey vector (1,0) has its image pointing elsewhere — it is not an eigenvector." },
        { h: "Why some matrices cannot be diagonalised" },
        "When the geometric multiplicity of some eigenvalue is &lt; its algebraic multiplicity there are not enough eigenvectors to form a basis, so diagonalisation is impossible (this page flags it directly as \"not diagonalisable\").",
        { tip: "Try it here: compute the eigenvalues of [[0,-1],[1,0]] — you will get λ = i / −i, which is a pure rotation; then contrast it with [[2,0],[0,2]]. Ready to turn the idea into numbers? Continue with <a href='#eigen-howto'>\"Computing eigenvalues and eigenvectors step by step\"</a>. For how a complex pair becomes a real matrix again, see <a href='#complex-eigen'>\"Complex eigenvalues: rotation hiding in a real matrix\"</a>." },
      ],
    },
    {
      id: "charpoly",
      title: "The characteristic equation: where eigenvalues come from",
      tag: "Characteristic equation",
      cat: "eigen",
      lead: "The name is scarier than the idea: treat det(A − λI) as an ordinary polynomial in λ, set it to zero, and its roots are the eigenvalues. Three things only — why this works, one full computation, and how to check your answer.",
      blocks: [
        { h: "Forget the formula for a second" },
        "An eigenvalue λ is defined by Av = λv: after A acts, v <b>stays on the same line</b> and is only scaled by λ (a negative λ flips it around). Move the right-hand side over and you get (A − λI)v = 0.",
        "The catch is <b>v ≠ 0</b> (the zero vector works for every λ and tells us nothing). A square matrix M can send a non-zero v to 0 only if <b>M is not invertible</b> — and \"not invertible\" in determinant language is exactly det(M) = 0.",
        { formula: "Av = λv　→　(A − λI)v = 0 (v ≠ 0)　→　det(A − λI) = 0" },
        "Expanded, det(A − λI) is a polynomial in λ: the <b>characteristic polynomial</b>. Setting it to zero gives the <b>characteristic equation</b>. Solve one polynomial equation and you have every eigenvalue. That is the whole trick.",
        { h: "Do it once: A = [[4, 1], [2, 3]]" },
        "① Subtract λ from the main diagonal only; copy everything else:",
        { formula: "A − λI = [[4−λ, 1], [2, 3−λ]]" },
        "② Take the determinant (for 2×2: the main diagonal product minus the other diagonal product):",
        { formula: "det = (4−λ)(3−λ) − 2·1 = λ² − 7λ + 10 = (λ − 2)(λ − 5)" },
        "③ Set it to zero → <b>λ = 2 and λ = 5</b>. Done, those are the eigenvalues.",
        { tip: "Two-second check: the <b>product</b> of the eigenvalues equals det(A), and their <b>sum</b> equals tr(A), the main diagonal sum. Here 2×5 = 10 = 4×3 − 2 and 2+5 = 7 = 4+3, so the expansion is right." },
        { desmos: _desmosCharPoly(), caption: "Plotting p(λ)=det(A−λI)=(λ−2)(λ−5) as a function of λ gives the blue parabola. The two green dots are its crossings with the horizontal axis — the λ values where p(λ)=0, namely 2 and 5. Drag the slider m: the red dot is the probe (m,p(m)) and the dashed height is p(m); m is an eigenvalue only when that dot reaches the axis (p(m)=0)." },
        { h: "Now that we have λ, where does v come from?" },
        "Substitute each λ <b>separately</b> into (A − λI)v = 0 and solve that homogeneous system — in other words, find a basis for the null space. For λ = 5 the matrix is [[−1, 1], [2, −2]]; the two rows are multiples, so y = x and v = t·(1, 1). For λ = 2 it is [[2, 1], [2, 1]], giving 2x + y = 0 and v = t·(1, −2).",
        { ul: [
          "An eigenvector is a <b>whole line</b>: write the answer as t·(…) with t ≠ 0.",
          "Substitute each λ <b>afresh</b> and row-reduce again — never reuse the first λ's matrix.",
          "Finally check A·v = λ·v. One multiplication catches almost every sign error."
        ] },
        { h: "Multiplicities: AM and GM" },
        "A λ can repeat in the polynomial, and it can also own several independent eigendirections. It carries two numbers: the <b>algebraic multiplicity AM</b> (how many times it appears as a root) and the <b>geometric multiplicity GM</b> (the dimension of its eigenspace, dim Nul(A − λI)). How to compute them, and how GM ≤ AM decides diagonalisability in one line, is the subject of its own page: <a href='#mult'>\"Algebraic vs geometric multiplicity\"</a>.",
        { h: "Triangular matrices: eigenvalues for free" },
        "If A is upper triangular (or diagonal), so is A − λI, and its determinant is just the product of the diagonal entries. So <b>the eigenvalues are the diagonal entries</b> — no expansion needed. In the 4×4 lecture example det(A − λI) = (5−λ)²(3−λ)(1−λ), you read off λ = 5 (twice), 3, 1 immediately.",
        { tip: "Hit \"Try it →\" below to load A = [[4,1],[2,3]] into the calculator and get λ = 2 and 5 directly; then swap in [[2,1],[0,2]] to meet the shear with a double root but a single eigendirection. For the full hand calculation, see <a href='#eigen-howto'>\"Computing eigenvalues and eigenvectors step by step\"</a>." },
      ],
    },
    {
      id: "mult",
      title: "Algebraic vs geometric multiplicity",
      tag: "Multiplicity",
      cat: "eigen",
      lead: "Why can the same eigenvalue sometimes own two independent eigenvectors but only one at other times? It comes down to two multiplicities. This page defines algebraic multiplicity (AM) and geometric multiplicity (GM), and shows how they decide in one line whether a matrix is diagonalisable.",
      blocks: [
        { h: "The one-line definitions" },
        "Once you have found an eigenvalue λ, two numbers describe it:",
        { ul: [
          "<b>Algebraic multiplicity AM(λ)</b>: how many times λ appears as a <b>root</b> of the characteristic polynomial. Just read the polynomial — in (λ−5)² the value 5 has AM = 2.",
          "<b>Geometric multiplicity GM(λ) = the dimension of the eigenspace</b> for λ — i.e. dim Nul(A − λI), the number of independent eigenvectors you can collect. <b>In one phrase: GM is the dimension of λ's eigenspace.</b> Computationally it is simply the <b>number of free variables</b> in (A − λI)x = 0 (so GM = n − rank(A − λI))."
        ] },
        { formula: "AM(λ) = how often λ repeats as a root of the characteristic polynomial" },
        { formula: "GM(λ) = dim Nul(A − λI) = n − rank(A − λI)" },
        { h: "One inequality that always holds: GM ≤ AM" },
        "The geometric multiplicity can never exceed the algebraic one. Intuition: AM is how many copies of λ the polynomial 'asks for'; GM is how many independent directions it actually receives. Solving for the null space can only lose directions, never invent new ones, so what you get ≤ what you asked for.",
        { ul: [
          "The <b>sum of all AM values is always n</b> (an n-th degree polynomial has exactly n roots, counted with multiplicity) — an identity.",
          "The <b>sum of all GM values is ≤ n</b>; it equals n only when every λ satisfies GM = AM."
        ] },
        { h: "Why GM ≤ AM: just change basis" },
        "Pick GM independent eigenvectors v₁,…,v_g of λ and extend them to a basis of Rⁿ. In that basis A becomes block upper-triangular: g copies of λ in the top-left block, zeros below.",
        { tex: "\\widetilde A=\\begin{bmatrix}\\lambda I_g&*\\\\0&B\\end{bmatrix}" },
        "Then det(tI − Ã) = (t − λ)^g · det(tI − B), so t = λ occurs at least g times as a root. Hence AM(λ) ≥ g = GM(λ). No Jordan form needed — just put eigenvectors first in the basis.",
        { h: "Why this decides diagonalisability" },
        "To diagonalise, you must collect <b>n linearly independent eigenvectors</b> for the columns of P. Each λ can contribute at most GM(λ) of them, so:",
        { formula: "diagonalisable　⟺　GM(λ) = AM(λ) for every λ　⟺　Σ GM(λ) = n" },
        { tip: "Quick memory hook: <b>if GM falls short, diagonalisation fails.</b> As soon as one λ has GM < AM, the matrix is not diagonalisable." },
        { h: "Example 1: GM really is smaller than AM (not diagonalisable)" },
        "The shear A = [[2, 1], [0, 2]]. Its characteristic polynomial is det(A − λI) = (2 − λ)², so λ = 2 with <b>AM = 2</b>.",
        "Plug in λ = 2: A − 2I = [[0, 1], [0, 0]]; the only equation is y = 0, leaving a single free variable x → the eigenspace has dimension 1, so <b>GM = 1</b>.",
        { formula: "AM = 2　>　GM = 1　⇒　not diagonalisable" },
        "Only a single line of eigenvectors t·(1, 0) can be found — not enough for a basis. This is also why 'same eigenvalues' does not imply 'similar'.",
        { h: "Example 2: AM = 2 and GM = 2 as well (diagonalisable)" },
        "A = [[5, 0], [0, 5]] (a pure scalar matrix). Characteristic polynomial (5 − λ)², λ = 5, <b>AM = 2</b>.",
        "A − 5I = [[0, 0], [0, 0]], whose null space is all of ℝ², dimension 2 → <b>GM = 2</b>.",
        { formula: "AM = 2　=　GM = 2　⇒　diagonalisable (it is already 5I, trivially diagonal)" },
        { tip: "Hit \"Try it →\" below to load the shear into the calculator: read the multiplicity tag on λ = 2 (AM 2 / GM 1); then swap in [[5,0],[0,5]] and both become 2." },
      ],
    },
    {
      id: "eigen-howto",
      title: "Computing eigenvalues and eigenvectors step by step",
      tag: "Eigenvalues",
      cat: "eigen",
      lead: "You understand Av = λv — now how do you actually <b>produce</b> the numbers? A worked 2×2 example in four moves: characteristic polynomial → roots → null space of A − λI → check.",
      blocks: [
        { h: "What the equation really says" },
        "Av = λv with v ≠ 0. Move everything to one side: (A − λI)·v = A·v − λ·v = 0. In words, <b>v is a non-zero vector in the null space of A − λI</b>. A square matrix has a non-zero vector in its null space exactly when it is not invertible, i.e. when its determinant vanishes — and that turns \"find λ\" into \"solve a polynomial equation\".",
        { formula: "Av = λv　⇔　(A − λI)·v = 0 (v ≠ 0)　⇔　det(A − λI) = 0" },
        { ul: [
          "<b>v = 0 does not count.</b> It satisfies the equation for every λ, so allowing it would make the definition meaningless.",
          "A λ never comes with just <b>one</b> eigenvector: it carries a whole line (sometimes a plane) of them, which is why answers are written as \"basis vector × arbitrary multiple\".",
        ] },
        { h: "The four moves" },
        { ul: [
          "① Expand det(A − λI) to get the characteristic polynomial",
          "② Solve det(A − λI) = 0 to get every eigenvalue λ",
          "③ Substitute each λ back into A − λI and solve (A − λI)·v = 0 for a basis of the eigenspace",
          "④ Check A·v = λ·v — this catches almost every algebraic slip, so do not skip it",
        ] },
        { h: "Worked example: A = [[4, 1], [2, 3]]" },
        "① Subtract λI first (only the diagonal moves), then take the determinant:",
        { formula: "A − λI = [[4−λ, 1], [2, 3−λ]]　→　det = (4−λ)(3−λ) − 2·1 = λ² − 7λ + 10 = (λ − 2)(λ − 5)" },
        "② Set it to zero: <b>λ₁ = 5, λ₂ = 2</b>. Cross-check with the determinant:",
        { formula: "λ₁λ₂ = 5 × 2 = 10 = det(A) = 12 − 2" },
        "③ Eigenvector for λ = 5: subtracting 5I leaves [[−1, 1], [2, −2]]. The rows are proportional, row reduction keeps one of them, and −x + y = 0 gives y = x — so v = t·(1, 1).",
        "Now λ = 2: <b>substitute and reduce again from scratch.</b> Subtracting 2I leaves [[2, 1], [2, 1]]; the single surviving equation is 2x + y = 0, so y = −2x and v = t·(1, −2).",
        { ul: [
          "Write answers as <b>t·(…), t ≠ 0</b>: an eigendirection is a line, and any non-zero multiple of it is still an eigenvector.",
          "Each λ gets its <b>own</b> reduction — never reuse the row-reduced matrix from another eigenvalue.",
        ] },
        "④ Check (two multiplications is all it takes):",
        { formula: "A·(1, 1) = (4+1, 2+3) = (5, 5) = 5·(1, 1)　✓　·　A·(1, −2) = (4−2, 2−6) = (2, −4) = 2·(1, −2)　✓" },
        { h: "Shortcuts worth memorising (they double as self-checks)" },
        { ul: [
          "<b>Product of λ = det(A)</b> (repeated roots counted with multiplicity) — a two-second check that catches most algebraic slips.",
          "For a <b>triangular or diagonal</b> matrix the eigenvalues are simply the diagonal entries — no polynomial needed.",
          "<b>Aᵏ</b> has eigenvalues λᵏ with unchanged eigenvectors, so A¹⁰⁰·v is one multiplication by λ¹⁰⁰.",
          "<b>A + cI</b> has eigenvalues λ + c, same eigenvectors; <b>A⁻¹</b> has eigenvalues 1/λ (when λ ≠ 0).",
          "<b>AB and BA</b> share the same non-zero eigenvalues; similar matrices B = P⁻¹AP have exactly the same eigenvalues as A, with eigenvectors re-expressed in P's coordinates.",
        ] },
        { h: "Where the method gets stuck" },
        { ul: [
          "<b>Complex roots</b> (discriminant &lt; 0): no real direction stays fixed. They arrive in conjugate pairs a ± bi, meaning geometrically \"rotate plus scale\". To see how that turns back into a real matrix, read <a href='#complex-eigen'>Complex eigenvalues: rotation hiding in a real matrix</a>.",
          "<b>Repeated root, too few vectors:</b> for the shear [[2, 1], [0, 2]] the eigenvalue λ = 2 is repeated, yet A − 2I = [[0, 1], [0, 0]] leaves only one free variable — a single line of eigenvectors. Not enough for a basis, so <b>not diagonalisable</b>. The test is exactly: geometric multiplicity &lt; algebraic multiplicity.",
          "<b>λ = 0 appears:</b> the matrix is singular (det = 0), and its eigenvectors are precisely the directions of the null space.",
          "For <b>3×3 and larger</b>, do not grind by hand — sanity-check with trace/det first, or run the \"Eigenvalues\" operation on this page.",
        ] },
        { tip: "Hit \"Try it →\" below and [[4, 1], [2, 3]] loads into the calculator with λ = 2 and 5 computed. Then swap in [[2, 1], [0, 2]] — that is the shear that refuses to diagonalise." },
      ],
    },
    {
      id: "similar",
      title: "Similar matrices: one transformation, different coordinates",
      tag: "Similarity",
      cat: "eigen",
      lead: "Two matrices are similar when B = P⁻¹AP: they describe <b>the same linear transformation</b>, just written in different bases (coordinates). They look different but are essentially identical.",
      blocks: [
        { h: "Definition" },
        "Two square matrices A and B of the same size are <b>similar</b>, written A ~ B, if there is an <b>invertible matrix P</b> with:",
        { formula: "A ~ B　⇔　B = P⁻¹·A·P　(for some invertible P)" },
        "Here P is the <b>change-of-basis matrix</b>: its columns are the new basis vectors written in the old coordinates. In other words, B is what the same transformation A looks like in the new basis.",
        { h: "Geometric intuition: same thing, two coordinate systems" },
        "Take \"stretch the plane by 2 along some direction\". That operation has nothing to do with how you draw your axes. Describe it in another basis and the entries change, but the transformation itself does not. Similarity is about <b>which properties belong to the transformation itself, not to the coordinate system</b>.",
        { h: "Invariants: what similarity always preserves" },
        "This is the practical part — if two matrices are similar, all of the following are <b>necessarily equal</b>, so any mismatch rules out similarity instantly:",
        { ul: [
          "<b>Determinant</b>: det(B) = det(A)",
          "<b>Trace</b>: tr(B) = tr(A) (sum of the diagonal entries)",
          "<b>Rank</b>: rank(B) = rank(A)",
          "<b>Characteristic polynomial</b>: det(B − λI) = det(A − λI), hence <b>identical eigenvalues (with multiplicities)</b>",
          "<b>Nullity / invertibility / diagonalizability</b>: all agree",
        ] },
        { formula: "det(B) = det(A)　·　tr(B) = tr(A)　·　same characteristic polynomial" },
        { h: "A concrete example: turning A into a diagonal matrix" },
        "Take A = [[4,1],[2,3]] from the previous note: its eigenvalues are 5 and 2, with eigenvectors (1,1) and (1,−2). Put those eigenvectors <b>as the columns of P</b>:",
        { formula: "P = [[1, 1], [1, −2]]　→　P⁻¹·A·P = [[5, 0], [0, 2]] = D" },
        "So <b>A ~ D = diag(5, 2)</b>. This is no accident: using eigenvectors as a basis, the map only scales along each eigen-direction and every off-diagonal entry vanishes. That is the essence of <b>diagonalization</b> — choosing a basis in which the same transformation looks as simple as possible.",
        { desmos: _desmosSimilar(), caption: "The two eigen-directions of A = [[4,1],[2,3]]: red y=x (eigenvalue 5) and green y=−2x (eigenvalue 2). Drag t: the grey solid segments/dots are the original vector x, and the thick red/green dashed segments (with labelled endpoint dots) are its image Ax — the image stays on the same eigen-line, just 5× or 2× longer. In this eigenbasis A is simply diag(5,2), i.e. A ~ diag(5,2)." },
        { h: "The converse fails: same eigenvalues ≠ similar" },
        "An identical characteristic polynomial is only a <b>necessary</b> condition, not a sufficient one. Here is the counterexample:",
        { formula: "I = [[1,0],[0,1]]　and　J = [[1,1],[0,1]]　both have characteristic polynomial (λ−1)², so both have eigenvalue 1 (double)" },
        "But for I the eigenvalue λ = 1 has two independent eigenvectors (<b>geometric multiplicity 2</b>), while for J it has only one (<b>geometric multiplicity 1</b>) — J is not diagonalizable, I is. Similar matrices must also have the <b>same geometric multiplicities</b>, so I and J are <b>not similar</b>.",
        { h: "The link to diagonalizability" },
        "This is the most important consequence, and it fits in one line:",
        { formula: "A is diagonalizable　⇔　A is similar to a diagonal matrix diag(λ₁, …, λₙ)" },
        "The diagonal matrix is the cleanest representative of each similarity class; the class itself is the set of matrices of one transformation <b>in every possible basis</b>.",
        { h: "How to decide quickly whether two matrices are similar" },
        { ul: [
          "<b>Compare invariants first</b>: if det, tr, rank or the characteristic polynomial differ, they are not similar — done.",
          "<b>If both are diagonalizable</b>: same eigenvalues (with multiplicity) ⇔ similar (both are similar to the same diagonal matrix).",
          "<b>If not diagonalizable</b>: also compare geometric multiplicities (or Jordan form); a mismatch means not similar.",
        ] },
        { tip: "Try it on this page: compute the eigenvalues of A = [[4,1],[2,3]] (5 and 2) — it is similar to diag(5,2). Then run J = [[1,1],[0,1]]: its eigenvalue is also 1 (double), yet it is not diagonalizable. Comparing the two shows why \"same eigenvalues\" does not imply \"similar\"." },
      ],
    },
    {
      id: "diagonalize",
      title: "Diagonalization: pick the laziest coordinate system",
      tag: "Diagonalization",
      cat: "eigen",
      lead: "If A has n linearly independent eigenvectors, you can write A = PDP⁻¹: with eigenvectors as your axes, the transformation only scales — all the messy mixing of coordinates disappears. Here is what it is, when it works, and the payoff: Aᵏ.",
      blocks: [
        { h: "The one-sentence intuition" },
        "One linear transformation, different coordinate axes — different matrix entries (that was similarity in the previous note). Diagonalization has a modest goal: <b>choose axes that make the matrix diagonal</b>. A diagonal matrix just multiplies the x-coordinate by λ₁ and the y-coordinate by λ₂, independently. Everything gets easier at once.",
        { formula: "A = P·D·P⁻¹　(equivalently　D = P⁻¹·A·P)" },
        { ul: [
          "Columns of P = n <b>linearly independent</b> eigenvectors (the new axes).",
          "Diagonal entries of D = the matching eigenvalues, <b>in the same order as the columns of P</b>.",
          "Read it as: P⁻¹ switches into the eigenbasis → D scales each direction independently → P switches back."
        ] },
        { h: "Why this is not cheating" },
        "Just look at A·P. Multiplying the i-th column of P (the i-th eigenvector vᵢ) by A gives λᵢvᵢ, so the i-th column of A·P is λᵢvᵢ — exactly the i-th column of P·D. Right-multiply by P⁻¹ and you get A = PDP⁻¹.",
        { formula: "A·[v₁ … vₙ] = [λ₁v₁ … λₙvₙ] = [v₁ … vₙ]·diag(λ₁, …, λₙ)　→　A·P = P·D" },
        "So \"can A be diagonalised?\" collapses to one question: <b>can you collect n linearly independent eigenvectors?</b> P is invertible exactly when its columns are independent. That is all.",
        { h: "Two abbreviations first: AM and GM" },
        "These show up constantly on this page, so here is a quick recap (the full explanation lives in <a href='#charpoly'>\"The characteristic equation\"</a>):",
        { ul: [
          "<b>AM (algebraic multiplicity)</b>: how many times λ appears as a <b>root</b> of the characteristic polynomial — read it off the polynomial; in (λ − 5)² the value 5 has AM = 2.",
          "<b>GM (geometric multiplicity)</b>: the <b>dimension of the eigenspace</b> E_λ = Nul(A − λI), i.e. how many linearly independent eigenvectors belong to λ — read it off the null space, it equals the number of free variables when solving (A − λI)x = 0.",
          "Always <b>GM ≤ AM</b>. Adding up the GM of every λ tells you how many independent eigenvectors you can collect; you need n of them to diagonalise."
        ] },
        { formula: "AM = multiplicity of the root　·　GM = dim E_λ = dim Nul(A − λI) = n − rank(A − λI)　·　Σ GM = the diagonalisation threshold" },
        { h: "When it works and when it doesn't" },
        { ul: [
          "<b>Always works</b>: an n×n matrix with n <b>distinct</b> eigenvalues (eigenvectors for different λ are automatically independent).",
          "<b>May still work</b>: repeated roots are fine as long as GM = AM for every λ, so the eigenspace bases still add up to n vectors.",
          "<b>Never works</b>: some λ has GM &lt; AM — not enough directions. The shear [[2,1],[0,2]] is the classic case.",
          "<b>One-line test</b>: Σ GM(λᵢ) = n ⇔ diagonalisable."
        ] },
        { h: "The best payoff: high powers" },
        "A² = (PDP⁻¹)(PDP⁻¹) = P·D·(P⁻¹P)·D·P⁻¹ = PD²P⁻¹, because P⁻¹P = I cancels in the middle. Keep going:",
        { formula: "Aᵏ = P·Dᵏ·P⁻¹　·　Dᵏ = diag(λ₁ᵏ, …, λₙᵏ)" },
        "So the hundredth power of A only needs each eigenvalue raised to the hundredth power — k matrix multiplications become one ordinary exponentiation per eigenvalue.",
        { desmos: _desmosMatrixPower(), caption: "For A = [[1,1],[0,2]] the two eigendirections are the x-axis (λ=1) and the faint grey line y=x (λ=2). Split u=(2,1) into red (1,0) + green (1,1): the solid segments and filled dots are the original components, and the thick dashed lines with open endpoints are where they stretch after Aᵏ. Drag the integer k — the green component grows by 2ᵏ, the red one stays put at 1ᵏ, and the image of the blue vector u swings around accordingly. That is exactly \"change to the eigenbasis → raise each direction separately → change back\"." },
        { h: "Five steps, just follow them" },
        { ul: [
          "① Solve det(A − λI) = 0 for all eigenvalues (see the previous note).",
          "② For each λ, solve (A − λI)v = 0 to get a basis of that eigenspace.",
          "③ Check Σ GM = n. If not, stop: not diagonalisable.",
          "④ Stack those basis vectors as the <b>columns</b> of P.",
          "⑤ Put the matching eigenvalues into D in the same order, then verify A·P = P·D (cheaper than computing P⁻¹)."
        ] },
        { tip: "The classic trap: column 1 of P must match diagonal entry 1 of D; swap them and the identity fails immediately. Also, diagonalization is <b>not unique</b> — you may rescale any eigenvector, reorder the columns, or pick a different basis for a repeated eigenspace, and the resulting P and D are equally valid." },
        { h: "Trick 1: D is copied, not computed" },
        "The definition says D = P⁻¹AP, but nobody actually multiplies those three matrices. In practice you <b>write the eigenvalues along the diagonal in the same order as the columns of P</b>. Since A·P = P·D just says \"column i satisfies A·vᵢ = λᵢ·vᵢ\", getting the pairing right determines D completely.",
        { ul: [
          "<b>Repeat repeated roots</b>: a double λ = −2 gives D = diag(1, −2, −2), not a single −2.",
          "Two-second check: <b>tr(D) = Σλᵢ = tr(A)</b> and <b>det(D) = Πλᵢ = det(A)</b>; a mismatch means a wrong eigenvalue or a copying slip.",
          "If you swap two columns of P, <b>swap the diagonal entries of D too</b> — otherwise the pairing breaks and you no longer reconstruct A.",
          "Verify without an inverse: check <b>A·P = P·D</b> column by column (A·vᵢ = λᵢ·vᵢ); much cheaper than computing P⁻¹ and checking A = PDP⁻¹."
        ] },
        { h: "Trick 2: a formula for P⁻¹, and when to skip it" },
        "For 2×2, use the formula outright (swap the diagonal entries, negate the off-diagonal ones, divide by det):",
        { formula: "P = [[a, b], [c, d]]　→　P⁻¹ = 1/(ad − bc) · [[d, −b], [−c, a]]" },
        "For example P = [[2, 1], [1, −1]] has det P = −3, so P⁻¹ = (1/3)[[1, 1], [1, −2]]. For 3×3 and larger, do not grind through the adjugate — row-reduce <b>[P | I] → [I | P⁻¹]</b> instead.",
        { ul: [
          "<b>Pick friendly columns first.</b> Eigenvectors may be rescaled freely, so clear fractions and choose small integers: det P is then usually a small integer and P⁻¹ is just \"integer matrix ÷ det\", which is much safer by hand.",
          "<b>Often you never need P⁻¹.</b> Finding D, deciding diagonalisability, and checking A·P = P·D all skip it. Even Aᵏ·x can be done by writing x = Σcᵢvᵢ and jumping straight to Σcᵢλᵢᵏvᵢ.",
          "<b>Check one column when done.</b> The first column of P·P⁻¹ should be (1, 0, …); a minute of work catches sign slips.",
          "Another view: P⁻¹ is exactly the <b>change-of-coordinates matrix</b> from standard coordinates to the eigenbasis — its j-th column is eⱼ written in that eigenbasis."
        ] },
        { tip: "In short: D comes from pairing (copy it), P⁻¹ comes from the formula (compute it), and verification uses A·P = P·D. Skip the inverse whenever you can." },
        { h: "A full example: 3×3 with a repeated root that still works" },
        "A = [[1,3,3], [−3,−5,−3], [3,3,1]] has characteristic polynomial (1−λ)(2+λ)², so λ = 1 and λ = −2 (double).",
        { ul: [
          "λ = 1 → E₁ = span{(1, −1, 1)}, GM = 1.",
          "λ = −2 → E₋₂ = span{(−1, 1, 0), (−1, 0, 1)}, GM = 2 — a repeated root, but directions are plentiful.",
          "1 + 2 = 3 = n → diagonalisable. Take P = [[1,−1,−1], [−1,1,0], [1,0,1]] and D = diag(1, −2, −2)."
        ] },
        { tip: "Contrast: swap in the shear [[2,1],[0,2]]. Its λ = 2 is a double root with only one eigendirection, so ΣGM = 1 &lt; 2 and it cannot be diagonalised. Repeated roots are not the problem — missing directions are. Hit \"Try it →\" below to compute the eigenvalues of A = [[1,1],[0,2]], the matrix used in the figure above." },
      ],
    },
    {
      id: "complex-eigen",
      title: "Complex eigenvalues: rotation hiding in a real matrix",
      tag: "Eigenvalues",
      cat: "eigen",
      lead: "A real matrix can have complex eigenvalues. That is not a mistake — it says the map rotates, and no real direction survives untouched.",
      blocks: [
        { h: "Where the complex numbers come from" },
        "Eigenvalues solve the characteristic equation p(λ) = det(A − λI) = 0. For a 2×2 matrix that is a quadratic, so once the discriminant (tr A)² − 4 det A goes negative there are no real roots — only a conjugate pair a ± bi. Every entry of A is real, yet the roots carry an i. That is an exact result, not round-off.",
        { formula: "λ² − (tr A)λ + det A = 0　⟹　λ = (tr A ± √((tr A)² − 4 det A)) / 2" },
        "The cleanest example is the 90° rotation A = [[0,−1],[1,0]]: p(λ) = λ² + 1, so λ = ±i. Geometrically there is no mystery — after a quarter turn, no vector except zero is still on its own line.",
        { h: "Real λ versus complex λ" },
        { ul: [
          "<b>λ real</b>: a real eigendirection exists, and A merely scales along it (a negative λ flips it).",
          "<b>λ = a ± bi with b ≠ 0</b>: no real eigendirection; on a pair of perpendicular directions A rotates by θ and scales by r.",
          "They come in conjugate pairs because A is real — the roots pair up, and so do the eigenvectors.",
        ] },
        { h: "Turning the complex answer back into real data: three steps" },
        "Take λ = a − bi (with b > 0), solve (A − λI)v = 0 for a complex eigenvector, then split it into real and imaginary parts: v = p + iq. Then",
        { formula: "P = [p　q]，　C = [[a, −b], [b, a]]，　A = P C P⁻¹" },
        "C is the canonical \"rotate by θ, scale by r\" block, with r = √(a² + b²) and θ = atan2(b, a). Since P is real, A and C are real-similar — this is section 6.3's similarity with the diagonal matrix replaced by a rotation block.",
        { h: "Only a tan⁻¹ key: how to compute θ by hand" },
        "The scientific calculators allowed in exams (and plain paper) usually have tan⁻¹ (i.e. arctan) but no atan2. That is fine — atan2(b, a) is just tan⁻¹ plus one quadrant step. Think of a + bi as the point (a, b); atan2 is the signed angle from the positive x-axis to that point. Plain tan⁻¹(b/a) only gives the reference angle and loses the quadrant, so add one step:",
        { formula: "① reference angle α = tan⁻¹(|b|/|a|) (the calculator returns a positive 0°–90° number)" },
        { formula: "② find the quadrant of (a, b): a > 0 → θ = tan⁻¹(b/a); a < 0 and b ≥ 0 → θ = 180° − α; a < 0 and b < 0 → θ = α − 180°" },
        "When a = 0: b > 0 → 90°, b < 0 → −90°. The result always lands in (−180°, 180°], exactly matching atan2.",
        { h: "Example: homework P9, A = [[2,−3],[3,2]]" },
        "It is of the form [[a,−b],[b,a]], so read off a = 2 and b = 3.",
        { ul: [
          "Reference angle α = tan⁻¹(3/2) = tan⁻¹(1.5) ≈ 56.31°.",
          "Since a = 2 > 0, directly θ = tan⁻¹(3/2) ≈ 56.31° (press \"3 ÷ 2 = tan⁻¹\" on the calculator).",
          "Scale r = √(a² + b²) = √13 ≈ 3.606.",
        ] },
        "So A = √13 · R(56.31°): rotate 56.31° counter-clockwise, then scale up by √13.",
        { h: "Now one case with a < 0" },
        "Otherwise you would only ever compute the first quadrant. Take a = −2, b = 3; the point (−2, 3) sits in the second quadrant:",
        { ul: [
          "α = tan⁻¹(3/2) ≈ 56.31° (the reference angle uses only the magnitude, still the same).",
          "a < 0 and b > 0 ⇒ θ = 180° − 56.31° = 123.69°.",
        ] },
        "Compare with atan2(3, −2), which also gives 123.69° — this \"180° − α\" step is exactly what a plain calculator needs to recover the quadrant.",
        { desmos: _desmosComplexEigen(), caption: "Drag a and b to see what A = [[a,−b],[b,a]] actually does. The blue outline is the image of the unit square: rotated and scaled. The orange dashed path is (1,0) hit by A over and over. At the default a=0.8, b=0.6 we get r=1, a pure rotation of 36.9°, so the orange points circle the origin without leaving the unit circle; pull a down to 0.5 (r<1) and the path spirals in, push it to 1.2 (r>1) and it spirals out." },
        { h: "A full example: A = [[3,−2],[1,1]]" },
        "tr A = 4 and det A = 5, so p(λ) = λ² − 4λ + 5 = 0 and λ = 2 ± i (r = √5 ≈ 2.24, θ = arctan(1/2) ≈ 26.6°). Take λ = 2 − i:",
        { formula: "A − (2−i)I = [[1+i, −2], [1, −1+i]]　⟹　v = [1−i, 1]ᵀ = [1, 1]ᵀ + i[−1, 0]ᵀ" },
        "So p = (1,1), q = (−1,0) and P = [[1, −1], [1, 0]]. To check it, compare the columns of AP and PC: both first columns are (1, 2) and both second columns are (−3, −1), hence A = P C P⁻¹.",
        { h: "Aᵏ and the three kinds of orbit" },
        { formula: "Cᵏ = rᵏ [[cos kθ, −sin kθ], [sin kθ, cos kθ]]，　Aᵏ = P Cᵏ P⁻¹" },
        "So r decides the fate: r &gt; 1 spirals outward (diverges), r = 1 goes round in circles (bounded but not convergent), r &lt; 1 spirals inward (tends to 0). Drag a in the figure above and the orange path is this formula at work.",
        { h: "The discriminant, three cases" },
        { ul: [
          "(tr A)² − 4 det A &gt; 0: two distinct real roots, two real eigendirections.",
          "= 0: a repeated root, possibly with only one eigendirection (see the AM / GM discussion in the diagonalization note).",
          "&lt; 0: a conjugate pair, no real eigendirection.",
        ] },
        "Two readings worth memorising: det A = r², so √det A is the scale factor per step; tr A = 2a, so a = tr A / 2 is the diagonal entry of the rotation block.",
        { h: "Four common mistakes" },
        { ul: [
          "Assuming an i means you made an arithmetic error — a real matrix can genuinely have only complex eigenvalues. That is information, not a mistake.",
          "Taking a + bi but pairing it with C = [[a,−b],[b,a]], which reverses the rotation (next section).",
          "Dropping rᵏ from Cᵏ and keeping only cos kθ and sin kθ.",
          "Treating p and q as two eigenvectors — they are the real and imaginary parts of one complex eigenvector, and neither is an eigenvector on its own.",
        ] },
        { h: "Do not flip the sign" },
        "Taking λ = a + bi also works, but then the matching block is C = [[a, b], [−b, a]] — a <b>clockwise</b> turn. Both conventions are correct as long as the eigenvector and the block agree; mixing them (an a + bi eigenvector with [[a,−b],[b,a]]) will never reproduce A.",
      ],
    },
    {
      id: "dot-product",
      title: "What the dot product actually measures",
      tag: "Inner products & orthogonality",
      cat: "ortho",
      lead: "Multiply matching components, add them up — but the number you get is really a measure of how much two vectors point the same way.",
      blocks: [
        { h: "The computation, then the meaning" },
        "Take two vectors of the same length, multiply component by component, and add. You get a <b>number</b> (a scalar), not another vector.",
        { formula: "u · v = u₁v₁ + u₂v₂ + ⋯ + uₙvₙ = ‖u‖‖v‖cos θ" },
        "The left side is the coordinate recipe; the right side is the geometry: lengths multiplied, then scaled by the cosine of the angle. <b>One number, two readings</b> — every formula below switches between them.",
        { h: "Three things you can read off immediately" },
        { ul: [
          "u·v &gt; 0 means the angle is under 90° (roughly aligned); u·v = 0 means they are <b>perpendicular</b> (orthogonal); u·v &lt; 0 means they point roughly opposite ways.",
          "u·u = ‖u‖², so ‖u‖ = √(u·u). Length isn't a separate definition — the dot product supplies it.",
          "To test orthogonality, don't measure an angle: check whether u·v is 0. That works in any dimension, where protractors don't.",
        ] },
        { h: "Projection: where the dot product earns its keep" },
        "To drop v onto the direction of u, first ask how much of v runs along u: that's (u·v)/‖u‖. Multiply by the unit direction u/‖u‖ and you have the projected vector.",
        { formula: "proj_u v = ((u · v) / (u · u)) · u" },
        "The denominator is u·u, not ‖u‖: since ‖u‖² = u·u, the two ‖u‖ factors cancel, so there's no square root and no need to compute a length first.",
        { desmos: _desmosDotProduct(), caption: "u=(2,1) is fixed (red); drag the sliders p and q to place v=(p,q) (blue; it starts at v=(0,3) so the error segment is clearly visible). The green vector is v's projection onto u, c·u with c=(u·v)/(u·u)=(2p+q)/5; the dashed grey segment is the perpendicular error. Drag v to (1,−2): now 2p+q=0, the dot product is zero, and the green projection collapses to a point. Keep going past perpendicular and the projection flips behind u — that's exactly what a negative dot product looks like." },
        { h: "Matrix multiplication is nothing but dot products" },
        "(A·B)(i,j) = row i of A dotted with column j of B. So 'multiply a row by a column and add' isn't an arbitrary rule: it asks how aligned that row and that column are. Matrix products, projections and least squares all lean on the same dot product.",
        { h: "What about the cross product?" },
        "The cross product really lives in R³: a×b is <b>another vector</b>, perpendicular to the plane spanned by a and b, with length ‖a‖‖b‖sin θ — the area of the parallelogram. A dot product gives a number (alignment); a cross product gives a vector (area swept out). In 2D the determinant a₁b₂ − a₂b₁ plays that role: it's the signed area.",
        { tip: "Try it below: hit 'Try it', pick matrix multiplication A×B with A as the single row [2, 1] and B as the single column [1; 3]. The resulting 1×1 entry, 2·1 + 1·3 = 5, is precisely the dot product of those two vectors." },
      ],
    },
    {
      id: "orthogonal",
      title: "Orthogonal matrices and orthogonal transformations",
      tag: "Orthogonal transformations",
      cat: "ortho",
      lead: "An orthogonal matrix is a transformation that <b>preserves lengths and angles</b>: its transpose is its inverse, QᵀQ = I.",
      blocks: [
        { h: "Definition" },
        "A square matrix Q is orthogonal exactly when its columns (equivalently, its rows) are mutually orthogonal unit vectors. Equivalently: <b>QᵀQ = I, i.e. Qᵀ = Q⁻¹</b>.",
        { formula: "Qᵀ · Q = I　⇔　Q⁻¹ = Qᵀ" },
        { h: "Geometric meaning: rigid motions" },
        "Orthogonal transformations only <b>rotate and reflect</b> — they never stretch or squash: multiplying any vector by one leaves its length unchanged (‖Qx‖ = ‖x‖) and leaves the angles between vectors unchanged. So \"orthogonal\" means \"preserves the inner product\".",
        { desmos: _desmosRotate(), caption: "Drag the angle k to watch the orthogonal matrix R(k) rotate the whole set of vectors rigidly about the origin: grey = the original basis vectors e₁, e₂; red/green = the rotated basis vectors; solid blue = a vector v; dashed blue = v's rotated image. All endpoints stay on the same unit circle, so lengths and angles are unchanged — exactly what \"orthogonal = preserves the inner product\" means. Note det = 1 (a pure rotation)." },
        { h: "The determinant is only ever ±1" },
        "Since det(QᵀQ) = det(I) = 1 and det(Qᵀ) = det(Q), we get det(Q)² = 1, so det(Q) = 1 or −1. det = 1 is a pure rotation; det = −1 includes a reflection.",
        { h: "The link with eigenvalues" },
        "All eigenvalues of an orthogonal matrix lie on the unit circle (in the complex plane) and have modulus 1; real eigenvalues can only be ±1. For a rotation matrix the complex eigenvalues are e^(±iθ).",
        { tip: "Try it here: enter the rotation matrix [[cosθ,−sinθ],[sinθ,cosθ]] with a concrete θ (say 30° → √3/2 and 1/2), compute its transpose and its inverse, and check that Qᵀ = Q⁻¹; then compute the eigenvalues and you will see e^(±iθ)." },
      ],
    },
    {
      id: "projection",
      title: "Orthogonal projection: dropping a vector onto a line",
      tag: "Orthogonal projection",
      cat: "ortho",
      lead: "To find a vector's shadow on a line (or a subspace), there's only one move: make the error perpendicular to it.",
      blocks: [
        { h: "Split the vector in two" },
        "Given b and a line L through the origin with direction u, write b as a piece p that lies on L plus a piece e perpendicular to L.",
        { formula: "b = p + e,　p ∈ L,　e ⊥ L" },
        "p is the <b>orthogonal projection</b>; e is the residual (the error). p lies on L — e is the one perpendicular to it. Don't swap them.",
        { h: "The formula needs only 'perpendicular means dot product zero'" },
        "Since p lies on L, it's some multiple of u: p = c·u. Requiring e = b − c·u to be perpendicular to u gives u·(b − c·u) = 0, so c = (u·b)/(u·u).",
        { formula: "p = proj_L b = ((u · b) / (u · u)) · u　·　e = b − p" },
        "No tricks — just the distributive law for dot products. With b=(3,1) and u=(1,1): u·b = 4, u·u = 2, so c = 2, p = (2,2), e = (1,−1). Check: e·u = 0 ✓.",
        { desmos: _desmosProjection(), caption: "b=(3,1) is fixed (blue); drag m to rotate the line L: y = m·x. The green vector is the projection p = c·u with u=(1,m) and c=(3+m)/(1+m²); the dashed red segment e = b − p stays perpendicular to L. At m=1 you get the hand-computed p=(2,2), e=(1,−1). Drag m to 0 and L becomes the x-axis, so the projection is just (3,0)." },
        { h: "Why p is the closest point on L to b" },
        "Take any other point x on L: b − x = e + (p − x). Those two pieces are perpendicular (e ⊥ L, while p − x lies along L), so Pythagoras gives ‖b−x‖² = ‖e‖² + ‖p−x‖² ≥ ‖e‖². The distance is smallest at x = p. <b>Least squares is exactly this sentence in matrix form</b>: when Ax = b has no solution, settle for the closest one.",
        { h: "Onto a subspace: replace u with a matrix A" },
        "If L becomes Col(A), the same perpendicularity condition reads Aᵀ(b − Ax̂) = 0 — the normal equations.",
        { formula: "AᵀA x̂ = Aᵀb　⇒　p = A x̂ = A(AᵀA)⁻¹Aᵀ b" },
        { formula: "P = A(AᵀA)⁻¹Aᵀ,　p = P b,　P² = P,　Pᵀ = P" },
        "P = A(AᵀA)⁻¹Aᵀ is the projection matrix, with <b>P² = P</b> (once you're in the subspace, projecting again changes nothing) and <b>Pᵀ = P</b> (it's symmetric). If the columns of A are already orthonormal (QᵀQ = I), this collapses to P = QQᵀ.",
        { h: "Three common mistakes" },
        { ul: [
          "Writing ‖u‖ in the denominator instead of u·u — that's a missing square.",
          "Forgetting that the line or subspace must <b>pass through the origin</b>; a shifted set isn't a subspace, so translate it back first.",
          "Swapping p and e: p lies on L, e is perpendicular to it.",
        ] },
        { tip: "Try it below: A is the single row [1, 1] (uᵀ) and B the single column [3; 1] (b). The product is 4 = u·b, the numerator of the formula. Since u·u = 2, c = 2 and p = (2,2) — matching the figure at m=1. For a general subspace the same formula becomes P = A(AᵀA)⁻¹Aᵀ — see the projection-formula summary in <a href='#orthogonal-complement'>\"Orthogonal complements\"</a>, then <a href='#least-squares'>\"Least squares\"</a> and <a href='#four-spaces'>\"The four fundamental subspaces\"</a>." },
      ],
    },
    {
      id: "orthonormal-basis",
      title: "Orthonormal bases: coordinates without solving equations",
      tag: "Orthogonality and subspaces",
      cat: "ortho",
      lead: "Pick a basis of mutually perpendicular unit vectors and every coordinate is just a dot product; QᵀQ = I is the matrix version of the same fact.",
      blocks: [
        { h: "Three terms people mix up" },
        { ul: [
          "<b>Orthogonal set</b>: any two distinct vectors have dot product 0 (uᵢ·uⱼ = 0 for i ≠ j).",
          "<b>Orthonormal set</b>: orthogonal and every vector has length 1, so uᵢ·uⱼ = 1 for i = j and 0 otherwise.",
          "<b>Orthonormal basis</b>: an orthonormal set that also spans the space — a basis whose vectors are mutually perpendicular.",
        ] },
        { h: "Two conclusions you can use immediately" },
        "First, <b>a set of nonzero orthogonal vectors is linearly independent</b>: if Σcᵢuᵢ = 0, dot both sides with uⱼ; everything else vanishes and cⱼ‖uⱼ‖² = 0, so cⱼ = 0.",
        "Second, if {q₁,…,qₙ} is an orthonormal basis, each coefficient is a dot product — no system to solve:",
        { formula: "x = Σᵢ (x · qᵢ) qᵢ,　[x]_Q = (x·q₁, …, x·qₙ)" },
        "If the set is orthogonal but not normalised, put the denominator back: cᵢ = (x·qᵢ)/(qᵢ·qᵢ).",
        { h: "Why QᵀQ = I" },
        "Put the qᵢ in the columns of Q. Then (QᵀQ)(i,j) = qᵢ·qⱼ, and orthonormality says that matrix is exactly I. Hence Q⁻¹ = Qᵀ and <b>inverting reduces to transposing</b> — that is <a href='#orthogonal'>\"Orthogonal matrices and rigid motions\"</a>.",
        { h: "A full example" },
        "Take q₁ = (1,1)/√2 and q₂ = (1,−1)/√2, an orthonormal basis of R². For x = (3,1):",
        { formula: "x·q₁ = 4/√2 = 2√2,　x·q₂ = 2/√2 = √2　⟹　x = 2√2 q₁ + √2 q₂ = (2,2) + (1,−1) = (3,1)" },
        "Check Pythagoras while we are here: ‖x‖² = 3² + 1² = 10, and (x·q₁)² + (x·q₂)² = 8 + 2 = 10. In an orthonormal basis lengths add up component by component.",
        { h: "From orthogonal to orthonormal" },
        "Just divide each nonzero vector by its own length. To build an orthonormal basis from any linearly independent list, use <a href='#gram-schmidt'>\"Gram-Schmidt\"</a>: subtract projections one by one, then normalise.",
        { h: "Three traps" },
        { ul: [
          "Using x·qᵢ directly as a coordinate when the set is only orthogonal, not normalised (you must divide by ‖qᵢ‖²).",
          "Assuming an orthogonal set is a basis: two perpendicular vectors in R³ span only a plane — you still need a third.",
          "Letting the zero vector into the set, which immediately breaks linear independence.",
        ] },
        { tip: "Try it here: run \"Inverse\" on Q̃ = [[1,1],[1,−1]] and you get Q̃ᵀ/2; only after dividing each column by √2 does the inverse strictly equal the transpose. To see orthogonal decompositions used for complements, read <a href='#orthogonal-complement'>\"Orthogonal complements\"</a>." },
      ],
    },
    {
      id: "gram-schmidt",
      title: "Gram-Schmidt: straightening a skewed basis",
      tag: "Orthogonalisation",
      cat: "ortho",
      lead: "Keep the same space, swap in a basis whose vectors are mutually perpendicular — each step is an orthogonal decomposition: subtract the projections, keep the perpendicular rest.",
      blocks: [
        { h: "Why bother straightening the basis" },
        "A skewed basis spans the same space, but finding coordinates means solving a linear system. With an orthogonal basis, coordinates are just dot products:",
        { tex: "c_i=\\frac{\\mathbf v\\cdot\\mathbf b_i}{\\mathbf b_i\\cdot\\mathbf b_i}" },
        "The denominator depends only on bᵢ, so every coordinate is one independent division — no system to solve. Projection, least squares, QR and Fourier coefficients all live on this convenience.",

        { h: "First, the key fact: orthogonal decomposition" },
        "Every vector splits uniquely into a part inside a subspace W plus a part perpendicular to it:",
        { tex: "\\mathbf a=\\operatorname{proj}_W(\\mathbf a)+\\mathbf a^{\\perp},\\qquad \\mathbf a^{\\perp}\\perp W" },
        "If b₁,…,bₖ form an orthogonal basis of W, the projection is just the sum of the components along those directions:",
        { tex: "\\operatorname{proj}_W(\\mathbf a)=\\sum_{j=1}^{k}\\frac{\\mathbf a\\cdot\\mathbf b_j}{\\mathbf b_j\\cdot\\mathbf b_j}\\,\\mathbf b_j" },
        "The point: this perpendicular remainder is orthogonal to every bⱼ in W. Gram-Schmidt is exactly <b>throw away the projection, keep the remainder</b>.",

        { h: "The cleanest possible example first" },
        "Take a₁=(1,0,0), a₂=(1,1,0), a₃=(1,1,1). Keep the first vector: b₁=(1,0,0). Subtract a₂'s projection onto b₁ (one copy of b₁) to get b₂=(0,1,0). Subtract a₃'s projections onto b₁ and b₂ (one copy of each) to get b₃=(0,0,1).",
        { tex: "\\mathbf b_1=(1,0,0),\\quad \\mathbf b_2=(1,1,0)-(1,0,0)=(0,1,0),\\quad \\mathbf b_3=(1,1,1)-(1,0,0)-(0,1,0)=(0,0,1)" },
        "Three skewed vectors become the standard basis e₁,e₂,e₃ once you remove the directions already present. The fractional examples below are the same operation with different numbers, not a new rule.",

        { h: "The two-vector case (where all the ideas live)" },
        "The first vector has nothing to subtract; the second loses its projection onto b₁:",
        { tex: "\\mathbf b_1=\\mathbf a_1,\\qquad \\mathbf b_2=\\mathbf a_2-\\frac{\\mathbf a_2\\cdot\\mathbf b_1}{\\mathbf b_1\\cdot\\mathbf b_1}\\,\\mathbf b_1" },
        "What remains is automatically perpendicular, and one line proves it — (b₁·b₁) cancels:",
        { tex: "\\mathbf b_1\\cdot\\mathbf b_2=\\mathbf a_2\\cdot\\mathbf b_1-\\frac{\\mathbf a_2\\cdot\\mathbf b_1}{\\mathbf b_1\\cdot\\mathbf b_1}(\\mathbf b_1\\cdot\\mathbf b_1)=0" },
        { desmos: _desmosGramSchmidt(), caption: "b₁=a₁=(2,1) is fixed (red); drag p and q to place a₂=(p,q) (blue). The dashed orange segment with its open endpoint is a₂'s projection onto b₁, (2c,c) with c=(2p+q)/5; the thick green vector is what is left after subtracting it, b₂=(p−2c, q−c). Drag however you like — b₂ stays perpendicular to b₁. At the starting p=1, q=2 we get b₂=(−0.6, 1.2), whose dot product with (2,1) is exactly 0." },

        { h: "Three or more: subtract every earlier direction" },
        { tex: "\\mathbf b_k=\\mathbf a_k-\\sum_{j=1}^{k-1}\\frac{\\mathbf a_k\\cdot\\mathbf b_j}{\\mathbf b_j\\cdot\\mathbf b_j}\\,\\mathbf b_j\\qquad(k=2,\\dots,n)" },
        "Each new vector must lose its projection onto <b>all</b> earlier directions, not just the last one. Since aₖ is independent of the earlier vectors, it never collapses to zero.",

        { h: "Normalising: from orthogonal to orthonormal" },
        "The b vectors are perpendicular but have different lengths. Divide each by its own length:",
        { tex: "\\mathbf q_k=\\frac{\\mathbf b_k}{\\lVert \\mathbf b_k\\rVert},\\qquad \\mathbf q_i\\cdot\\mathbf q_j=\\delta_{ij}" },
        "In matrix form that is QᵀQ = I — an orthogonal matrix, whose inverse is its transpose:",
        { tex: "Q^{\\mathsf T}Q=I_n\\quad\\Longleftrightarrow\\quad Q^{-1}=Q^{\\mathsf T}" },

        { h: "A full three-dimensional example" },
        "Take a₁=(1,1,0), a₂=(1,0,1), a₃=(0,1,1) and run the recursion:",
        { tex: "\\mathbf b_1=(1,1,0)" },
        { tex: "\\mathbf b_2=(1,0,1)-\\frac{1}{2}(1,1,0)=\\left(\\tfrac12,-\\tfrac12,1\\right)" },
        { tex: "\\mathbf b_3=(0,1,1)-\\frac{1}{2}(1,1,0)-\\frac{1}{3}\\left(\\tfrac12,-\\tfrac12,1\\right)=\\left(-\\tfrac23,\\tfrac23,\\tfrac23\\right)" },
        "Check: b₁·b₂ = 0, b₁·b₃ = 0, b₂·b₃ = 0 — mutually perpendicular. Their lengths are √2, √6/2 and 2/√3, so normalising is straightforward.",

        { h: "How this becomes QR" },
        "Expanding each aₖ in terms of the q vectors puts the coefficients in an upper-triangular R:",
        { tex: "A=QR,\\qquad Q^{\\mathsf T}Q=I_n,\\qquad R_{ik}=\\mathbf q_i\\cdot\\mathbf a_k\\ (i<k)" },
        "So Gram-Schmidt is not a separate idea — it is the construction of QR. Least squares via QR is also more numerically stable than forming (AᵀA)⁻¹.",

        { h: "Two easy traps" },
        { ul: [
          "<b>Order matters</b>: swapping a₁ and a₂ gives a different orthogonal basis, though the span is the same.",
          "Don't normalise b₂ and keep using the old b₁·b₁ as the denominator. Either never normalise, or normalise every step — then the denominator is 1 and only the dot product remains.",
        ] },
        { tip: "Try it below: A = [[2,1],[1,2]] runs Gram-Schmidt directly, giving b₁=(2,1), b₂=(−3/5, 6/5), and q₁=(2,1)/√5, q₂=(−1,2)/√5 — the same computation as the figure." },
      ],
    },
    {
      id: "orthogonal-complement",
      title: "Orthogonal complements: splitting a space in two",
      tag: "Orthogonality and subspaces",
      cat: "ortho",
      lead: "W^⊥ is the set of vectors perpendicular to every vector in W. It extends \"two lines at right angles\" from lines to whole subspaces, and it is the language shared by projections, least squares and the four subspaces.",
      blocks: [
        { h: "A one-line definition" },
        { formula: "W^⊥ = { v ∈ Rⁿ : v · w = 0 for every w ∈ W }" },
        "Note it means perpendicular to <b>every</b> vector of W, not just one of them — although checking a basis is enough, since the dot product is linear in w.",
        { ul: [
          "In R³, W = the xy-plane → W^⊥ = the z-axis;",
          "in R³, W = a line through the origin → W^⊥ = the plane through the origin perpendicular to it;",
          "W^⊥ is always a subspace: if v₁ and v₂ are perpendicular to every w, then (αv₁+βv₂)·w = 0.",
        ] },
        { h: "Four properties worth memorising" },
        { ul: [
          "<b>W ∩ W^⊥ = {0}</b>: the only vector inside W and perpendicular to W is zero (v·v = 0 ⇒ v = 0).",
          "<b>dim W + dim W^⊥ = n</b>: for a subspace W of Rⁿ, the dimensions fill out the whole space.",
          "<b>(W^⊥)^⊥ = W</b>: complementing twice returns the original, so orthogonal complementation is one-to-one.",
          "<b>v = p + e is unique</b>: every v ∈ Rⁿ splits uniquely into p ∈ W plus e ∈ W^⊥; p is the orthogonal projection of v onto W and e is the error.",
        ] },
        "The last one is the heart of the whole orthogonality chapter: \"the error is perpendicular to the line\" in <a href='#projection'>\"Orthogonal projection\"</a> is just the case where W is a line, and <a href='#least-squares'>\"Least squares\"</a> is the case W = Col(A).",
        { h: "Projection formulas, straight from the complement" },
        "The orthogonal decomposition v = p + e is itself the definition of a projection. Writing \"p ∈ W, e ∈ W^⊥\" as equations produces every formula in common use:",
        { formula: "Onto a line L = span{u}:　p = ((u·b)/(u·u)) u,　e = b − p" },
        { formula: "Onto a subspace W whose basis sits in the columns of A:　x̂ = (AᵀA)⁻¹Aᵀb,　p = A x̂" },
        { formula: "Projection matrix:　P = A(AᵀA)⁻¹Aᵀ,　p = P b,　P² = P,　Pᵀ = P" },
        { formula: "If the columns are already orthonormal (QᵀQ = I):　P = Q Qᵀ,　p = Σᵢ (qᵢ·b) qᵢ" },
        "One more: the matrix projecting onto W^⊥ is I − P, so e = (I − P)b. These formulas recur in <a href='#projection'>\"Orthogonal projection\"</a> (a line), <a href='#least-squares'>\"Least squares\"</a> (W = Col(A)) and <a href='#qr-decomposition'>\"QR decomposition\"</a> (P = QQᵀ). Underneath them all is one sentence: <b>the error lies in the orthogonal complement</b>.",
        { h: "How to compute it: turn it into a system" },
        "Put a basis of W into the <b>rows</b> of a matrix B (so W = Row(B)). Then v ∈ W^⊥ says exactly B·v = 0, hence",
        { formula: "W^⊥ = Nul(B)　(rows of B = basis of W)" },
        "Example: W = span{(1,1,0), (1,0,1)} ⊂ R³. Take B = [[1,1,0],[1,0,1]]; solving B·v = 0 gives v₁+v₂ = 0 and v₁+v₃ = 0, so v = t(1,−1,−1). Check (1,−1,−1)·(1,1,0) = 0 and (1,−1,−1)·(1,0,1) = 0, and dim W^⊥ = 1 = 3 − 2.",
        { h: "The four subspaces are two complement pairs" },
        { formula: "Nul(A) = Row(A)^⊥,　Nul(Aᵀ) = Col(A)^⊥" },
        "Read A·x = 0 row by row: every row dotted with x is 0, so x is perpendicular to the row space. Read Aᵀ·y = 0 row by row: every column of A dotted with y is 0, so y is perpendicular to the column space. See <a href='#four-spaces'>\"The four fundamental subspaces\"</a>.",
        { h: "Why an inconsistent system leads to the normal equations" },
        "A·x = b has no solution exactly when b ∉ Col(A). To find the closest A·x̂, the error e = b − A·x̂ must be perpendicular to Col(A), that is, e ∈ Col(A)^⊥ = Nul(Aᵀ):",
        { formula: "Aᵀ(b − A x̂) = 0　⟹　AᵀA x̂ = Aᵀb" },
        "This translates \"perpendicular in the geometry\" into a linear system you can actually solve — see <a href='#least-squares'>\"Least squares\"</a>.",
        { h: "Three common mistakes" },
        { ul: [
          "Treating W^⊥ as any old complement: a complement only needs a direct sum and is not unique; the orthogonal complement is the <b>unique</b> perpendicular one.",
          "Putting W's basis into the <b>columns</b> of B and solving B·v = 0: that computes Nul(B) = Row(B)^⊥, which is generally not W^⊥. The basis has to go in rows.",
          "Forgetting which Rⁿ W lives in: W^⊥ lives in the same space. In R³ the complement of a line is a plane, not another line.",
        ] },
        { tip: "Try it here: run \"REF (row echelon form)\" on B = [[1,1,0],[1,0,1]]. Two pivots mean dim W = 2, hence dim W^⊥ = 1. Next read <a href='#orthonormal-basis'>\"Orthogonal sets and orthonormal bases\"</a>." },
      ],
    },
    {
      id: "four-spaces",
      title: "The four fundamental subspaces: one picture for all of A",
      tag: "Orthogonality and subspaces",
      cat: "ortho",
      lead: "An m×n matrix A maps Rⁿ into Rᵐ and carries four subspaces with it: two on the input side, two on the output side. Each pair is perpendicular, and their dimensions fill both sides exactly.",
      blocks: [
        { h: "Meet all four" },
        "Let A be m×n with rank r. Just count how many entries a vector has and you know where each space lives:",
        { ul: [
          "<b>Col(A), column space</b> ⊂ Rᵐ, dimension r: all linear combinations of the columns, i.e. every value A·x can take. A·x = b is solvable ⟺ b ∈ Col(A).",
          "<b>Row(A), row space</b> ⊂ Rⁿ, dimension r: all linear combinations of the rows; it is exactly Col(Aᵀ).",
          "<b>Nul(A), null space</b> ⊂ Rⁿ, dimension n − r: every solution of A·x = 0, i.e. the directions A crushes.",
          "<b>Nul(Aᵀ), left null space</b> ⊂ Rᵐ, dimension m − r: every solution of Aᵀ·y = 0. Written as yᵀA = 0ᵀ you can see where \"left\" comes from — y multiplies A from the left.",
        ] },
        { h: "The dimensions: rank-nullity, twice" },
        { formula: "dim Col(A) = dim Row(A) = r,　dim Nul(A) = n − r,　dim Nul(Aᵀ) = m − r" },
        "Row rank = column rank = r is the starting point; apply rank-nullity once to A (n columns) and once to Aᵀ (m columns) to get the other two. So on the input side dim Row(A) + dim Nul(A) = n, and on the output side dim Col(A) + dim Nul(Aᵀ) = m.",
        { h: "The key sentence: they are orthogonal complements" },
        "Each row of A·x = 0 says \"row i dotted with x equals 0\", so x is perpendicular to every row — perpendicular to the whole row space — and conversely. The same reading of Aᵀ·y = 0 gives the other pair.",
        { formula: "Nul(A) = Row(A)^⊥,　Nul(Aᵀ) = Col(A)^⊥" },
        "So it is not merely \"the dimensions add up\": these are <b>orthogonal direct sums</b>, Rⁿ = Row(A) ⊕ Nul(A) and Rᵐ = Col(A) ⊕ Nul(Aᵀ). Every x splits uniquely as x = x_row + x_null; A sends x_null to 0 and maps x_row one-to-one onto Col(A).",
        { h: "A full example: A = [[1,2,1],[2,4,2]]" },
        "Here m = 2, n = 3, r = 1 (row 2 is twice row 1).",
        { ul: [
          "Col(A) = span{(1,2)} ⊂ R², dim = 1.",
          "Row(A) = span{(1,2,1)} ⊂ R³, dim = 1.",
          "Nul(A): solve x₁ + 2x₂ + x₃ = 0 to get (−2,1,0) and (−1,0,1), dim = 2 = n − r.",
          "Nul(Aᵀ): Aᵀy = 0 is y₁ + 2y₂ = 0, giving (−2,1), dim = 1 = m − r.",
        ] },
        "Check the orthogonality: (−2,1,0)·(1,2,1) = 0, (−1,0,1)·(1,2,1) = 0, and (−2,1)·(1,2) = 0 — both complement relations hold.",
        { h: "How to get a basis for each" },
        { ul: [
          "Col(A): find the pivot <b>positions</b> in the REF, then take those columns from the <b>original</b> A.",
          "Row(A): take the nonzero rows of the REF directly.",
          "Nul(A): solve A·x = 0 and write the solution as \"free variable × vector\".",
          "Nul(Aᵀ): solve Aᵀ·y = 0; if you record the row operations, the combinations that turn rows of A into zero rows are its basis.",
        ] },
        { h: "Why this is called the Fundamental Theorem" },
        "Because it ties together systems, rank and projection in one line: A·x = b is solvable ⟺ b ∈ Col(A) ⟺ b ⊥ Nul(Aᵀ); when solvable, the general solution is one particular solution plus any vector of Nul(A); when not, projecting b onto Col(A) gives the least-squares solution.",
        { tip: "Try it here: put this A into the calculator and run \"REF (row echelon form)\" and \"Rank rank(A)\" — one pivot means r = 1. To see why perpendicularity makes a complement, read <a href='#orthogonal-complement'>\"Orthogonal complements: splitting a space in two\"</a>; for the three-space version see <a href='#spaces'>\"Every matrix has three spaces inside it\"</a>." },
      ],
    },
    {
      id: "least-squares",
      title: "Least squares: when there is no solution, take the nearest one",
      tag: "Matrix decompositions",
      cat: "decomp",
      lead: "A·x = b is often inconsistent. Instead of forcing a solution, minimise the error vector — geometrically, project b onto Col(A).",
      blocks: [
        { h: "One column first: a single projection" },
        "Suppose one number c is measured twice: A = [[1],[1]], b = (1,3). Col(A) is the line y=x, and b is not on it. The nearest point is (2,2), so ĉ = 2 and the error e = (−1,1) has dot product 0 with (1,1) — perpendicular, hence closest.",
        { tex: "A=\\begin{bmatrix}1\\\\1\\end{bmatrix},\\quad b=\\begin{bmatrix}1\\\\3\\end{bmatrix},\\quad \\hat c=2,\\quad e=(-1,1),\\quad A^{\\mathsf T}e=0" },
        "These are the shared goal of two methods: <b>the error must be perpendicular to Col(A)</b>. The three-point fit just replaces a line by a plane; then we see how each method turns that sentence into x̂.",

        { h: "Accept that \"no solution\" is normal" },
        "With more equations than unknowns (m &gt; n), or with noisy data, b usually is not in Col(A). Fit the line y = c₀ + c₁x to the three points (0,1), (1,2), (2,2):",
        { formula: "A = [[1,0],[1,1],[1,2]],　b = (1,2,2),　A·x = b" },
        "The first two rows force c₀ = 1 and c₁ = 1, but the third demands c₀ + 2c₁ = 2 while the value is 3 — inconsistent.",
        { h: "Method 1: project b onto Col(A), then solve (know it, don't compute with it)" },
        "Ax̂ must land in Col(A). Ignore the equations for a moment and just ask: which point p in Col(A) is closest to b? It is the orthogonal projection p = proj b, and the error e = b − p must be perpendicular to Col(A).",
        { tex: "p=\\operatorname{proj}_{\\operatorname{Col}(A)}b=Pb,\\qquad e=b-p\\perp\\operatorname{Col}(A)" },
        "Once you have p, solve Ax̂ = p — because p already lies in the column space, this system <b>always has a solution</b>. All the work is in computing p:",
        { ul: [
          "If Col(A) has an orthogonal basis q₁,…,qₙ (built with Gram-Schmidt): <b>p = Σ (b·qᵢ) qᵢ</b>, the formula from <a href='#projection'>\"Orthogonal projection\"</a>.",
          "As a matrix this is the projection matrix <b>P = QQᵀ</b> (columns of Q orthonormal), the route through <a href='#gram-schmidt'>\"Gram-Schmidt\"</a> and <a href='#qr-decomposition'>\"QR decomposition\"</a>.",
        ] },
        "This view is the most intuitive, but actually computing p still needs orthogonalisation first — quite a few steps. So in class it is <b>enough to understand it</b>, and the calculator does not use it.",

        { h: "Method 2: the normal equations AᵀA (the workhorse; what the calculator uses)" },
        "Different angle: don't compute p first — write \"e ⟂ Col(A)\" directly as an equation. e = b − Ax̂ is perpendicular to every column of A, which means Aᵀe = 0, i.e. e ∈ Nul(Aᵀ):",
        { tex: "A^{\\mathsf T}(b-A\\hat x)=0\\quad\\Longrightarrow\\quad A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}b" },
        "These are the <b>normal equations</b>. The payoff: compute AᵀA once (n×n) and Aᵀb, then just solve an ordinary system for x̂ — this is exactly what the calculator does.",
        { ul: [
          "If A has independent columns, AᵀA is invertible and x̂ = (AᵀA)⁻¹Aᵀb directly.",
          "It is the same thing as Method 1: the normal-equation solution always satisfies Ax̂ = proj b, so both methods give the same x̂.",
          "The cost: AᵀA squares the condition number, so it is less numerically stable than the QR route in Method 1 — easiest by hand, but engineers prefer QR.",
        ] },
        { h: "Finish the three-point fit (with Method 2)" },
        { formula: "AᵀA = [[3,3],[3,5]],　Aᵀb = (5,6)　⟹　x̂ = (7/6, 1/2)" },
        "So the best line is y = 7/6 + x/2, with predictions (7/6, 5/3, 13/6) and residuals e = (−1/6, 1/3, −1/6). Two checks: the residuals sum to 0 (perpendicular to column 1), and 0·(−1/6) + 1·(1/3) + 2·(−1/6) = 0 (perpendicular to column 2); the sum of squared errors is 1/6.",
        { h: "Three common mistakes" },
        { ul: [
          "Trying to invert A: it is 3×2 and has no ordinary inverse.",
          "Writing the normal equations as A Aᵀx̂ = Aᵀb — the dimensions do not even match.",
          "Assuming x̂ is unique when the columns are dependent: then AᵀA is singular; use QR or SVD instead.",
        ] },
        { h: "The numerically safer route" },
        "Forming AᵀA squares the condition number and amplifies error. Substitute A = QR: QR·x̂ = b ⟹ R·x̂ = Qᵀb, which is just back-substitution in an upper-triangular system — see <a href='#qr-decomposition'>\"QR decomposition\"</a>; for rank-deficient cases see <a href='#svd'>\"SVD\"</a>.",
        { tip: "Try it here: press \"Try it\" to load Method 2 — AᵀA = [[3,3],[3,5]] and b = (5,6) — then use \"Solve Ax = b\" to get x̂ = (7/6, 1/2). Method 1 (projection) is here to explain the geometry; the calculator does not compute with it." },
      ],
    },
    {
      id: "qr-decomposition",
      title: "QR decomposition: Gram-Schmidt written as a matrix",
      tag: "Matrix decompositions",
      cat: "decomp",
      lead: "Orthogonalise the columns of A one at a time and you have A = QR: Q has orthonormal columns, R is upper triangular. It is not a new algorithm, just the matrix form of Gram-Schmidt.",
      blocks: [
        { h: "A 30-second intuition first" },
        "Take A = [[1,1],[0,1]]. The first column a₁=(1,0) is already a unit vector, so q₁=(1,0). The second column a₂=(1,1) loses its one copy of q₁ and leaves (0,1), so q₂=(0,1). Hence Q=I and all the remaining data sit in R:",
        { tex: "A=\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}=I\\cdot\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}=QR" },
        "That is the whole idea: <b>Q straightens the coordinate axes, R records how much of each new axis and earlier axis every original column used</b>. The radicals below only appear because the original axes were not horizontal.",

        { h: "What is in the decomposition" },
        "Let A be m×n with independent columns. The thin QR is",
        { formula: "A = QR,　QᵀQ = Iₙ,　R is n×n upper triangular with diagonal &gt; 0" },
        "Q is m×n (orthonormal columns, but generally not square) and R is n×n. Completing Q to an m×m orthogonal matrix gives the full QR, where R becomes m×n with extra zero rows at the bottom.",
        { h: "Every entry of R is read off Gram-Schmidt" },
        { formula: "bₖ = aₖ − Σ_{i&lt;k} (qᵢ · aₖ) qᵢ,　qₖ = bₖ / ‖bₖ‖" },
        "Subtract aₖ's components along the earlier qᵢ, then normalise the leftover bₖ to get qₖ. Hence aₖ = Σ_{i&lt;k} (qᵢ·aₖ) qᵢ + ‖bₖ‖ qₖ, and those coefficients are precisely column k of R:",
        { formula: "R(i,k) = qᵢ · aₖ (i &lt; k),　R(k,k) = ‖bₖ‖,　R(i,k) = 0 (i &gt; k)" },
        "R is upper triangular because column k only involves the first k vectors q — the fingerprint of orthogonalising one vector at a time. See <a href='#gram-schmidt'>\"Gram-Schmidt\"</a>.",
        { h: "A full example: A = [[1,1],[1,0]]" },
        { ul: [
          "a₁ = (1,1), r₁₁ = ‖a₁‖ = √2, q₁ = (1,1)/√2.",
          "r₁₂ = q₁·a₂ = 1/√2; b₂ = (1,0) − (1/2,1/2) = (1/2,−1/2), r₂₂ = ‖b₂‖ = 1/√2, q₂ = (1,−1)/√2.",
        ] },
        { formula: "Q = (1/√2)[[1,1],[1,−1]],　R = [[√2, 1/√2],[0, 1/√2]],　QR = [[1,1],[1,0]] = A" },
        "Check: QᵀQ = I (since q₁·q₂ = 0), and column 2 of R gives (1/√2)q₁ + (1/√2)q₂ = (1/2,1/2) + (1/2,−1/2) = (1,0) = a₂.",
        { h: "Why the extra step pays off" },
        { ul: [
          "<b>Least squares</b>: A·x̂ = b ⟹ QR·x̂ = b ⟹ R·x̂ = Qᵀb — just back-substitution, with no AᵀA (so the condition number is not squared).",
          "<b>Projection matrix</b>: the columns of Q are an orthonormal basis of Col(A), so P = Q Qᵀ; see <a href='#least-squares'>\"Least squares\"</a>.",
          "<b>Independence test</b>: all diagonal entries of R are nonzero ⟺ the columns of A are independent.",
          "<b>Numerical stability</b>: real libraries use Householder reflections or Givens rotations rather than the textbook classical Gram-Schmidt.",
        ] },
        { h: "Two common misreadings" },
        { ul: [
          "Assuming Q is square: in the thin QR it is m×n, with QᵀQ = I but <b>not</b> Q Qᵀ = I (that product is the projection matrix P).",
          "Thinking the signs of R's diagonal are arbitrary: flipping the sign of qₖ cancels out, so we simply agree to take them positive; what matters is that none is zero.",
        ] },
        { tip: "Try it below: A = [[1,2],[1,0]] gives Q = (1/√2)[[1,1],[1,−1]] and R = [[√2, √2],[0, √2]] — the same matrix as Set 9, Problem 6." },
      ],
    },
    {
      id: "svd",
      title: "SVD: every matrix is rotate, stretch, rotate",
      tag: "Matrix decompositions",
      cat: "decomp",
      lead: "Eigenvalues only make sense for square matrices; the SVD works for any m×n matrix. A = UΣVᵀ also lays out the four fundamental subspaces in one go.",
      blocks: [
        { h: "What the decomposition looks like" },
        { formula: "A = U Σ Vᵀ,　UᵀU = Iₘ,　VᵀV = Iₙ,　Σ = diag(σ₁ ≥ … ≥ σᵣ &gt; 0)" },
        "Σ is an m×n \"diagonal\" matrix (nonzero only on its diagonal), r = rank(A), and the σᵢ are the <b>singular values</b>, always nonnegative real numbers. Columns of U are left singular vectors; columns of V are right singular vectors.",
        { h: "How to compute it: three steps" },
        { ul: [
          "AᵀA is symmetric positive semidefinite; take its orthonormal eigenvectors vᵢ with eigenvalues λᵢ ≥ 0.",
          "σᵢ = √λᵢ (keep only the first r positive ones), and the columns of V are those vᵢ.",
          "uᵢ = A·vᵢ / σᵢ; extend to a full orthonormal basis of Rᵐ to obtain U.",
        ] },
        "So A·vᵢ = σᵢuᵢ: A sends the directions of V to the directions of U, scaled by σᵢ. That also explains why the eigenvectors of A Aᵀ are the uᵢ with eigenvalues σᵢ².",
        { h: "It lines up perfectly with the four subspaces" },
        { ul: [
          "v₁,…,vᵣ span <b>Row(A)</b> ⊂ Rⁿ; v_{r+1},…,vₙ span <b>Nul(A)</b>.",
          "u₁,…,uᵣ span <b>Col(A)</b> ⊂ Rᵐ; u_{r+1},…,uₘ span <b>Nul(Aᵀ)</b>.",
        ] },
        "In other words the SVD automatically picks an orthonormal basis for each of the two complement pairs, and writes A's action from Row(A) to Col(A) as a stretch by σᵢ. See <a href='#four-spaces'>\"The four fundamental subspaces\"</a> and <a href='#orthogonal-complement'>\"Orthogonal complements\"</a>.",
        { h: "A full example: A = [[1,1],[0,0]]" },
        "AᵀA = [[1,1],[1,1]] has eigenvalues 2 and 0, so σ₁ = √2 and r = 1; take v₁ = (1,1)/√2, v₂ = (1,−1)/√2. Then u₁ = A·v₁/√2 = (1,0), and extend with u₂ = (0,1).",
        { formula: "U = I,　Σ = [[√2, 0],[0, 0]],　Vᵀ = (1/√2)[[1,1],[1,−1]],　UΣVᵀ = [[1,1],[0,0]]" },
        "Compare with the four spaces: Row(A) = span{(1,1)}, Nul(A) = span{(1,−1)}, Col(A) = span{(1,0)}, Nul(Aᵀ) = span{(0,1)} — exactly the columns of V and U.",
        { h: "What it is good for" },
        { ul: [
          "<b>Best low-rank approximation</b>: keeping only the first k singular values gives the optimal rank-k approximation (Eckart–Young).",
          "<b>Pseudoinverse and least squares</b>: A⁺ = VΣ⁺Uᵀ, x̂ = A⁺b; this still works when the columns are dependent and AᵀA is singular — see <a href='#least-squares'>\"Least squares\"</a>.",
          "<b>Numerical rank</b>: directions whose σᵢ are nearly zero are almost crushed, which is what makes a matrix ill-conditioned.",
        ] },
        { h: "Do not confuse it with eigenvalues" },
        { ul: [
          "Singular values are always nonnegative reals, min(m,n) of them (zeros included); eigenvalues can be negative or complex and only exist for square matrices.",
          "The eigenvalues of AᵀA are σᵢ², not σᵢ; the eigenvalues of A itself have no direct relation to σᵢ (except when A is symmetric positive semidefinite, where they coincide).",
        ] },
        { tip: "Try it here: run \"Eigenvalues\" on AᵀA = [[1,1],[1,1]] to get 2 and 0; their square roots are the singular values √2 and 0. For the more stable decomposition route, read <a href='#qr-decomposition'>\"QR decomposition\"</a> first." },
      ],
    },
    {
      id: "jordan-form",
      title: "Jordan form: the closest thing to diagonal when diagonalisation fails",
      tag: "Enrichment",
      cat: "enrich",
      lead: "When eigenvectors run out, generalised eigenvectors fill the gap; in that basis A is not diagonal, but only one superdiagonal of 1s away from being diagonal — that is Jordan form.",
      blocks: [
        { h: "First: this is not examined" },
        "The exam stops at diagonalisation; this is the last enrichment point on the topic map. It answers a natural question: if a matrix cannot be diagonalised, what is the simplest form it can reach? The proof and examples of GM ≤ AM are already in <a href='#mult'>\"Algebraic vs geometric multiplicity\"</a>, so we pick up from there.",
        { h: "Where diagonalisation gets stuck" },
        "<a href='#diagonalize'>\"Diagonalisation\"</a> needs n independent eigenvectors as columns of P. Each λ supplies at most GM(λ); once some λ has GM &lt; AM, you cannot fill P and A = PDP⁻¹ fails.",
        { formula: "Example: A = [[5,1],[−1,3]], characteristic polynomial (λ−4)², AM = 2, but Nul(A−4I) is one line → GM = 1 &lt; 2" },
        "One direction is missing. Jordan's idea: <b>when eigenvectors are not enough, add vectors that are almost eigenvectors</b>.",
        { h: "Generalised eigenvectors: filling the gap" },
        "Compute (A−4I) = [[1,1],[−1,−1]]. Take v₁ = (1,−1), a genuine eigenvector ((A−4I)v₁ = 0); then take v₂ = (0,1), which satisfies",
        { tex: "(A-4I)v_2=v_1,\\qquad\\text{so}\\quad (A-4I)^2v_2=0\\ \\text{but}\\ (A-4I)v_2\\ne 0" },
        "A vector killed after several applications is a <b>generalised eigenvector</b>. Together v₁, v₂ form a Jordan chain and are independent — the basis is complete.",
        { h: "What A looks like in that basis" },
        "Set P = [v₁ v₂] = [[1,0],[−1,1]]; compute P⁻¹AP:",
        { tex: "P^{-1}AP=\\begin{bmatrix}4&1\\\\0&4\\end{bmatrix}=J,\\qquad A=PJP^{-1}" },
        "The diagonal holds both eigenvalues 4, 4 (AM of them); the extra 1 on the superdiagonal records \"the later chain vector is sent to the earlier one\". That is a <b>Jordan block</b>.",
        { h: "The general shape" },
        "Line up all Jordan blocks for every eigenvalue along the diagonal, zeros elsewhere:",
        { tex: "J=\\operatorname{diag}\\big(J_1,J_2,\\ldots\\big),\\qquad J_k=\\begin{bmatrix}\\lambda_k&1&&\\\\&\\lambda_k&\\ddots&\\\\&&\\ddots&1\\\\&&&\\lambda_k\\end{bmatrix}" },
        { ul: [
          "<b>A diagonal matrix is a special case</b>: every block is 1×1 (GM = AM for each λ, i.e. diagonalisable).",
          "<b>The diagonal lists all eigenvalues</b> with multiplicity AM; det, trace and characteristic polynomial match A.",
          "<b>The number of blocks for λ is GM(λ)</b> — the geometric meaning of GM &lt; AM: bigger blocks, fewer directions.",
        ] },
        { h: "Why it is useful: Aᵏ is still easy" },
        "J is diagonal plus one superdiagonal, so powers still have a closed form. For a 2×2 block J = λI + N with N² = 0:",
        { tex: "J^k=(\\lambda I+N)^k=\\lambda^k I+k\\lambda^{k-1}N" },
        "For our A, λ = 4 and N = [[0,1],[0,0]], so Jᵏ = [[4ᵏ, k·4ᵏ⁻¹],[0, 4ᵏ]] and Aᵏ = PJᵏP⁻¹. Non-diagonalisable does <b>not</b> mean powers are impossible — just one extra linear-in-k term.",
        { tip: "Check it: for A = [[5,1],[−1,3]], A² = [[24,8],[−8,8]]. The formula gives J² = [[16,8],[0,16]], and PJ²P⁻¹ matches. For \"why repeated roots are fine but too few directions are not\", revisit <a href='#mult'>\"Algebraic vs geometric multiplicity\"</a>." },
      ],
    },
    {
      id: "ls-applications",
      title: "Where least squares is used: curve fitting and Fourier coefficients",
      tag: "Enrichment",
      cat: "enrich",
      lead: "Least squares is not on the exam, but it is the general machine for \"approximate using orthogonality\": fitting a line solves the normal equations, while Fourier coefficients are the same thing with orthogonal functions as axes.",
      blocks: [
        { h: "First: this is not examined" },
        "The exam stops at diagonalisation. This note, like QR and SVD, is enrichment — it shows what orthogonal projection and least squares are good for after you learn them, not a new exam topic.",
        { h: "Application 1: fitting a line to data" },
        "You measure (0,1), (1,3), (2,2) and want the line y = c₀ + c₁x closest to all three. Three points, two unknowns — usually inconsistent, exactly the least-squares setting.",
        { formula: "A = [[1,0],[1,1],[1,2]],　b = (1,3,2),　A·c = b has no solution" },
        "Columns of A are the constant term and the x term sampled at each point. Solve the normal equations AᵀAĉ = Aᵀb:",
        { tex: "A^{\\mathsf T}A=\\begin{bmatrix}3&3\\\\3&5\\end{bmatrix},\\quad A^{\\mathsf T}b=\\begin{bmatrix}6\\\\7\\end{bmatrix},\\quad \\hat c=\\begin{bmatrix}3/2\\\\1/2\\end{bmatrix}" },
        "So the best line is y = 3/2 + x/2. Predictions (3/2, 2, 5/2), residual (−1/2, 1, −1/2); check Aᵀe = 0 (residual perpendicular to both columns), and the sum of squared errors is 3/2.",
        { h: "Application 2: Fourier coefficients = coordinates in an orthogonal basis" },
        "Replace the columns of the fit by functions: on four equally spaced points x = 0, π/2, π, 3π/2, take 1, cos x, sin x as three \"axes\". Their pairwise dot products are 0 — an orthogonal basis.",
        { tex: "u_0=(1,1,1,1),\\quad u_1=(1,0,-1,0),\\quad u_2=(0,1,0,-1),\\quad u_i\\cdot u_j=0\\ (i\\ne j)" },
        "Because they are orthogonal, no system to solve — each coefficient is one dot product divided by a squared length:",
        { tex: "c_j=\\frac{b\\cdot u_j}{u_j\\cdot u_j}" },
        "For b = (1,2,1,0): ‖u₀‖²=4, ‖u₁‖²=‖u₂‖²=2, giving c₀=1, c₁=0, c₂=1 — i.e. b = 1 + sin x. This is just \"coordinates are dot products\" from <a href='#orthonormal-basis'>\"Orthonormal bases\"</a> in action.",
        { h: "One sentence connecting them" },
        { ul: [
          "<b>Curve fitting</b>: the basis is not orthogonal (1 and x are not perpendicular), so you solve AᵀAĉ = Aᵀb.",
          "<b>Fourier</b>: the basis is orthogonal, so AᵀA is diagonal and the normal equations collapse into individual dot products — very fast.",
          "Both are the same thing: <a href='#least-squares'>\"Least squares\"</a> projects b onto Col(A); sometimes that column space comes from data columns, sometimes from functions.",
        ] },
        { tip: "Try it: put A = [[1,0],[1,1],[1,2]] and b = (1,3,2) into the calculator, use \"Solve Ax = b\" on AᵀA = [[3,3],[3,5]] and Aᵀb = (6,7) to get ĉ = (3/2, 1/2)." },
      ],
    },
    {
      id: "markov-chain",
      title: "Markov chains and matrix powers: predicting long-run behaviour",
      tag: "Enrichment",
      cat: "enrich",
      lead: "Once you know diagonalisation you can read a genuinely useful tool: step k is Pᵏ times the initial vector; eigenvalue 1 gives the steady state and the other eigenvalue controls how fast you get there.",
      blocks: [
        { h: "First: this is not examined" },
        "It uses <a href='#diagonalize'>\"Diagonalisation and Aᵏ\"</a> from the syllabus, but Markov chains are not on the exam. This note follows a real assignment, <a href='project2-markov-chains.pdf' target='_blank' rel='noopener noreferrer'>Project: Markov Chains (PDF)</a>, using column state vectors and column-stochastic matrices (entries nonnegative, columns sum to 1), so xₙ₊₁ = P·xₙ and xₙ = Pⁿ·x₀.",
        { h: "Example 1: state vectors and steady state (Q1)" },
        "The project gives P = [[0.4, 0.5], [0.6, 0.5]] and x₀ = (1,0). Multiply by P repeatedly:",
        { tex: "x_1=\\begin{bmatrix}0.4\\\\0.6\\end{bmatrix},\\quad x_2=\\begin{bmatrix}0.46\\\\0.54\\end{bmatrix},\\quad x_3=\\begin{bmatrix}0.454\\\\0.546\\end{bmatrix},\\quad x_4=\\begin{bmatrix}0.4546\\\\0.5454\\end{bmatrix},\\quad x_5=\\begin{bmatrix}0.45454\\\\0.54546\\end{bmatrix}" },
        "The steady state q solves Pq = q with entries summing to 1; from (I−P)q = 0 we get q = (5/11, 6/11) ≈ (0.4545, 0.5455). x₅ is already almost q — because the eigenvalues of P are 1 and −0.1, and |−0.1| < 1 makes the second mode decay fast.",
        { h: "Closed form straight from diagonalisation" },
        "Write x₀ = (1,0) as a combination of the steady vector and the other eigenvector: x₀ = q − (6/11)·(−1,1)ᵀ. Hence",
        { tex: "x_k=q-\\frac{6}{11}\\left(-\\frac{1}{10}\\right)^k\\begin{bmatrix}-1\\\\1\\end{bmatrix}=\\begin{bmatrix}5/11+6(-1)^k/(11\\cdot10^k)\\\\,6/11-6(-1)^k/(11\\cdot10^k)\\end{bmatrix}\\xrightarrow[k\\to\\infty]{}\\begin{bmatrix}5/11\\\\6/11\\end{bmatrix}" },
        "At k=5 this is (22727/50000, 27273/50000) = (0.45454, 0.54546), matching the repeated multiplication exactly. The (−0.1)ᵏ term makes a tiny alternating wobble — the signature of a negative eigenvalue.",
        { h: "Example 2: John's mood (Q2)" },
        "John is either happy or pouting each day. If happy today, he stays happy tomorrow with probability 4/5; if pouting today, he stays pouting with probability 1/3. In the order (Happy, Pouting), the column-stochastic matrix is",
        { tex: "P=\\begin{bmatrix}4/5&2/3\\\\1/5&1/3\\end{bmatrix}" },
        "Column 1: happy today → happy 4/5, pouting 1/5 tomorrow; column 2: pouting today → happy 2/3, pouting 1/3. Solving Pq = q with q₁+q₂ = 1 gives",
        { tex: "q=\\begin{bmatrix}10/13\\\\3/13\\end{bmatrix}\\approx\\begin{bmatrix}0.769\\\\0.231\\end{bmatrix}" },
        "So in the long run John is happy about 76.9% of days (exactly 10/13).",
        { h: "The key is the second eigenvalue" },
        { ul: [
          "There is always an eigenvalue 1 (columns sum to 1); its eigenvector, normalised, is the steady state.",
          "When the other eigenvalue has |λ₂| &lt; 1, λ₂ᵏ → 0 and the system converges; the closer to 0, the faster. Q1 has λ₂ = −0.1, so convergence is very fast.",
          "Question 3 of the <a href='project2-markov-chains.pdf' target='_blank' rel='noopener noreferrer'>assignment</a> applies the same machinery to a nine-room house with a trap: make \"trapped\" an absorbing state T, build a 10×10 matrix, and use Pⁿx₀ for the probability of capture after 5/10/20 steps — same tools, bigger matrix.",
        ] },
        { tip: "Try it: put P = [[0.4,0.5],[0.6,0.5]] into the calculator and run \"Eigenvalues\" to get 1 and −0.1; then compute P^5 times (1,0) and compare with (0.45454, 0.54546). The full assignment is in the <a href='project2-markov-chains.pdf' target='_blank' rel='noopener noreferrer'>original Project PDF</a>." },
      ],
    },
    {
      id: "hill-cipher",
      title: "Linear algebra in cryptography: the Hill cipher",
      tag: "Enrichment",
      cat: "enrich",
      lead: "Turn letters into numbers, a group of letters into a vector, then multiply by an invertible matrix — that's the Hill cipher. Decryption multiplies by the inverse; cryptanalysis solves for the key from known plaintext–ciphertext pairs.",
      blocks: [
        { h: "First: this is not examined" },
        "The exam stops at diagonalisation. This is enrichment — it is a real linear-algebra project, <a href='project1-cryptography.pdf' target='_blank' rel='noopener noreferrer'>Project 1: Cryptography (PDF)</a>, chaining <b>matrix multiplication, determinants and inverses</b> into a full encrypt / decrypt / break workflow.",
        { h: "Example 1: design a cipher and encrypt MATH" },
        "Encode A = 0, B = 1, …, Z = 25. Split MATH into two-letter blocks MA = (12, 0), TH = (19, 7), and choose K = [[3,3],[2,5]] as the key. Encryption is c ≡ K·m (mod 26):",
        { tex: "K\\begin{bmatrix}12\\\\0\\end{bmatrix}=\\begin{bmatrix}36\\\\24\\end{bmatrix}\\equiv\\begin{bmatrix}10\\\\24\\end{bmatrix}=(\\mathrm{K,Y}),\\qquad K\\begin{bmatrix}19\\\\7\\end{bmatrix}=\\begin{bmatrix}78\\\\73\\end{bmatrix}\\equiv\\begin{bmatrix}0\\\\21\\end{bmatrix}=(\\mathrm{A,V})" },
        "So MATH encrypts to <b>KYAV</b>. det K = 9 with gcd(9,26) = 1, so the key is invertible mod 26; det⁻¹ = 3 (9×3 = 27 ≡ 1) and",
        { tex: "K^{-1}\\equiv 3\\begin{bmatrix}5&-3\\\\-2&3\\end{bmatrix}\\equiv\\begin{bmatrix}15&17\\\\20&9\\end{bmatrix}\\pmod{26}" },
        "Multiplying back recovers the text: K⁻¹·(10,24)ᵀ ≡ (12,0)ᵀ = MA and K⁻¹·(0,21)ᵀ ≡ (19,7)ᵀ = TH. Checking K·K⁻¹ ≡ I (mod 26) is the modular version of A·A⁻¹ = I.",
        { h: "Example 2: break an intercepted message" },
        "The intercepted ciphertext is <b>SONAFQCHMWPTVEVY</b>; the key is unknown, but two plaintext–ciphertext pairs are known: TH → KH, HE → XW. Put them in columns:",
        { tex: "P=\\begin{bmatrix}19&7\\\\7&4\\end{bmatrix}\\ (\\mathrm{TH,HE}),\\qquad C=\\begin{bmatrix}10&23\\\\7&22\\end{bmatrix}\\ (\\mathrm{KH,XW})" },
        "Encryption says A·P ≡ C, so once P⁻¹ exists the key is <b>A ≡ C·P⁻¹ (mod 26)</b>. det P = 19×4 − 7×7 = 27 ≡ 1, so P is invertible; computing gives",
        { tex: "A\\equiv CP^{-1}\\equiv\\begin{bmatrix}9&3\\\\4&5\\end{bmatrix}\\pmod{26},\\qquad A^{-1}\\equiv\\begin{bmatrix}23&7\\\\18&5\\end{bmatrix}\\pmod{26}" },
        "Split the 16 letters into pairs and left-multiply each by A⁻¹ mod 26:",
        { tex: "SO\\to\\mathrm{SE},\\ NA\\to\\mathrm{NA},\\ FQ\\to\\mathrm{TO},\\ CH\\to\\mathrm{RT},\\ MW\\to\\mathrm{OO},\\ PT\\to\\mathrm{KB},\\ VE\\to\\mathrm{RI},\\ VY\\to\\mathrm{BE}" },
        "Together: <b>SENATOR TOOK BRIBE</b> — the message is broken.",
        { h: "Key point: the determinant decides everything" },
        { ul: [
          "An encryption key works only if gcd(det A, 26) = 1 (det coprime to 26); otherwise A has no inverse mod 26 and ciphertext cannot be recovered — the same test as \"det ≠ 0 means invertible\", with an extra coprimality condition.",
          "For cryptanalysis the plaintext matrix P must also be invertible, otherwise C·P⁻¹ is undefined; if the two known plaintext vectors are linearly dependent, A cannot be recovered uniquely.",
          "The 2×2 inverse formula A⁻¹ = (1/det)·[[d,−b],[−c,a]] still applies, with \"divide by det\" replaced by \"multiply by the modular inverse of det\".",
        ] },
        { h: "Why this makes a good project" },
        { ul: [
          "It uses a whole chain from the syllabus: <a href='#matops'>matrix multiplication</a> → <a href='#det'>determinants</a> → <a href='#inverse'>inverses</a>, each with a visible result.",
          "Going from \"design your own cipher\" to \"break someone else's\" is a demonstrable, complete story — more project-like than isolated exercises.",
          "Room to go deeper: larger keys, what happens when det is not coprime to 26, and why linear maps are vulnerable to known-plaintext attacks compared with modern ciphers.",
        ] },
        { tip: "Try it: put K = [[3,3],[2,5]] into the calculator and run \"Inverse\" to get (1/9)·[[5,−3],[−2,3]] over the reals; then replace 1/9 by the modular inverse 3 as above. The full assignment is in the <a href='project1-cryptography.pdf' target='_blank' rel='noopener noreferrer'>original Project PDF</a>." },
      ],
    },
    {
      id: "formulas",
      title: "Formula sheet: the whole course on one page",
      tag: "Quick reference",
      cat: "cheatsheet",
      lead: "For a last pass before the exam: formulas only, each followed by what every symbol means. No derivations, no worked examples.",
      blocks: [
        { h: "1. Matrices and operations" },
        { tex: "(AB)_{ij}=\\sum_{k=1}^{n}A_{ik}B_{kj}" },
        { ul: [
          "<b>A</b>: m×n matrix (m rows, n columns); <b>B</b>: n×p matrix",
          "<b>(AB)(i,j)</b>: entry in row i, column j of the product",
          "<b>Σ</b>: sum over k = 1…n — multiply row i of A by column j of B term by term, then add",
          "Precondition: columns of A = rows of B, otherwise the product is undefined",
        ] },
        { tex: "(A^{\\mathsf T})_{ij}=A_{ji}" },
        { ul: [
          "<b>Aᵀ</b>: transpose — rows become columns",
          "<b>A(i,j)</b>: the original entry at row i, column j; after transposing it sits at (j,i)",
          "Property: <b>(AB)ᵀ = BᵀAᵀ</b> (order reverses)",
        ] },

        { h: "2. Inverse and determinant" },
        { tex: "A^{-1}=\\frac{1}{\\det A}\\operatorname{adj}(A)\\qquad(\\det A\\neq 0)" },
        { ul: [
          "<b>A⁻¹</b>: inverse, satisfying A⁻¹A = AA⁻¹ = I",
          "<b>det A</b>: the determinant, a number; if it is 0 the inverse does not exist",
          "<b>adj(A)</b>: adjugate = transpose of the cofactor matrix",
        ] },
        { tex: "\\det(A)=\\sum_{j=1}^{n}(-1)^{i+j}a_{ij}M_{ij}" },
        { ul: [
          "<b>i</b>: whichever row you expand along (the one with most zeros is cheapest)",
          "<b>a(i,j)</b>: the entry in row i, column j",
          "<b>M(i,j)</b>: determinant of the matrix left after deleting row i and column j (the minor)",
          "<b>(−1)^(i+j)</b>: the sign, alternating like a checkerboard",
        ] },
        { tex: "\\det(AB)=\\det(A)\\det(B),\\qquad \\det(A^{\\mathsf T})=\\det(A)" },
        { ul: [
          "<b>det(AB)</b>: determinant of a product = product of determinants (not a sum)",
          "<b>det(Aᵀ)</b>: transposing does not change the determinant",
          "Corollary: <b>det(A⁻¹) = 1 / det(A)</b>",
        ] },
        { tex: "|\\det A|=\\text{area / volume scale factor},\\qquad \\operatorname{sign}(\\det A)=\\text{orientation flip or not}" },
        { tex: "x_j=\\frac{\\det(A_j)}{\\det(A)},\\qquad A_j=\\text{A with column }j\\text{ replaced by }b" },
        { ul: [
          "<b>|det A|</b>: how much the unit square / cube is stretched or compressed; det = 0 means collapsed",
          "<b>Aⱼ</b>: in Cramer's rule, A with column <b>j</b> replaced by the constant vector b (requires det(A) ≠ 0)",
        ] },

        { h: "3. Rank, nullity and linear systems" },
        { tex: "\\operatorname{rank}(A)+\\operatorname{nullity}(A)=n" },
        { ul: [
          "<b>rank(A)</b>: number of pivots = dimension of the column space",
          "<b>nullity(A)</b>: number of free variables = dim Nul(A)",
          "<b>n</b>: number of columns (unknowns)",
        ] },
        { tex: "\\operatorname{rank}(A)=\\operatorname{rank}([A\\mid \\mathbf b])=n" },
        { ul: [
          "<b>[A | b]</b>: the augmented matrix",
          "This holds exactly when <b>A x = b</b> has a unique solution",
          "Equal ranks but <b>< n</b>: infinitely many solutions; unequal ranks: no solution",
        ] },

        { h: "4. Eigenvalues and diagonalisation" },
        { tex: "A\\mathbf v=\\lambda\\mathbf v,\\qquad \\det(A-\\lambda I)=0" },
        { ul: [
          "<b>λ</b>: an eigenvalue, a number",
          "<b>v</b>: the matching eigenvector, must be nonzero",
          "<b>I</b>: identity; <b>A − λI</b> is the eigenmatrix",
          "The second equation is the characteristic equation — solve it for all λ",
        ] },
        { tex: "\\operatorname{GM}(\\lambda)=\\dim\\ker(A-\\lambda I)=n-\\operatorname{rank}(A-\\lambda I)" },
        { ul: [
          "<b>GM(λ)</b>: geometric multiplicity = dimension of the eigenspace = how many independent eigenvectors λ gives",
          "<b>AM(λ)</b>: algebraic multiplicity = how often λ repeats as a root of the characteristic polynomial",
          "Always <b>GM ≤ AM</b>; diagonalisable only when equality holds for every λ",
        ] },
        { tex: "A=PDP^{-1}" },
        { ul: [
          "<b>P</b>: columns are n linearly independent eigenvectors (any invertible matrix — no triangular requirement)",
          "<b>D</b>: diagonal, with the eigenvalues on the diagonal",
          "Diagonalisable ⟺ GM = AM for every λ ⟺ Σ GM = n",
        ] },

        { h: "5. Similarity and change of basis" },
        { tex: "B=P^{-1}AP" },
        { ul: [
          "<b>A, B</b>: two n×n matrices, called similar",
          "<b>P</b>: some invertible matrix (not unique)",
          "Similarity invariants: det, trace, rank, characteristic polynomial, eigenvalues",
        ] },
        { tex: "[\\mathbf x]_C=P_C^{-1}P_B[\\mathbf x]_B" },
        { ul: [
          "<b>[x]_B</b>: coordinates of x in basis B",
          "<b>P_B</b>: matrix whose columns are the basis vectors of B",
          "<b>P_C⁻¹P_B</b>: the change-of-basis matrix from B-coordinates to C-coordinates",
        ] },

        { h: "6. Dot product, orthogonality, projection" },
        { tex: "\\mathbf u\\cdot\\mathbf v=\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta" },
        { ul: [
          "<b>u·v</b>: dot product = sum of products of corresponding entries",
          "<b>‖u‖</b>: length (norm) = √(u·u)",
          "<b>θ</b>: angle between them; a zero dot product means perpendicular",
        ] },
        { tex: "\\operatorname{proj}_{\\mathbf u}\\mathbf v=\\frac{\\mathbf u\\cdot\\mathbf v}{\\mathbf u\\cdot\\mathbf u}\\mathbf u" },
        { ul: [
          "<b>proj_u v</b>: the projection of v onto the direction of u (parallel to u)",
          "Denominator <b>u·u</b>: squared length of u; it is 1 when u is a unit vector",
          "Perpendicular remainder: <b>v − proj_u v</b>, orthogonal to u",
        ] },
        { tex: "\\mathbf a=\\operatorname{proj}_W(\\mathbf a)+\\mathbf a^{\\perp}" },
        { ul: [
          "<b>W</b>: a subspace; <b>proj_W(a)</b>: the part of a inside W",
          "<b>a⊥</b>: the part perpendicular to W",
          "This is orthogonal decomposition: projection + perpendicular remainder, unique and orthogonal",
        ] },

        { h: "7. Gram-Schmidt and QR" },
        { tex: "\\mathbf b_k=\\mathbf a_k-\\sum_{j=1}^{k-1}\\frac{\\mathbf a_k\\cdot\\mathbf b_j}{\\mathbf b_j\\cdot\\mathbf b_j}\\,\\mathbf b_j" },
        { ul: [
          "<b>a(k)</b>: the original k-th linearly independent vector",
          "<b>b(k)</b>: the k-th orthogonalised vector (mutually perpendicular)",
          "<b>b(j)·b(j)</b>: denominator is b(j)'s own squared length",
          "First one is copied: <b>b₁ = a₁</b>",
        ] },
        { tex: "\\mathbf q_k=\\frac{\\mathbf b_k}{\\lVert\\mathbf b_k\\rVert}" },
        { ul: [
          "<b>q(k)</b>: the normalised vector, length 1",
          "<b>‖b(k)‖</b>: length of b(k)",
          "Result: q(i)·q(j) = 0 for i≠j, and ‖q(i)‖ = 1",
        ] },
        { tex: "A=QR,\\qquad Q^{\\mathsf T}Q=I" },
        { ul: [
          "<b>Q</b>: columns are the orthonormal q(k)",
          "<b>R</b>: upper triangular, R(i,k) = q(i)·a(k), diagonal R(k,k) = ‖b(k)‖",
          "Q orthogonal ⟹ Q⁻¹ = Qᵀ",
        ] },

        { h: "8. Orthogonal matrices" },
        { tex: "Q^{\\mathsf T}Q=I\\iff Q^{-1}=Q^{\\mathsf T}" },
        { ul: [
          "<b>Q</b>: square, columns mutually orthogonal and of length 1",
          "<b>QᵀQ = I</b>: equivalent to 'the columns form an orthonormal basis'",
          "Orthogonal maps preserve length, angle and inner product",
        ] },
        { tex: "\\det(Q)=\\pm 1" },
        { ul: [
          "<b>det(Q)</b>: only +1 or −1",
          "<b>+1</b>: pure rotation (no flip); <b>−1</b>: involves a reflection (flips orientation)",
          "Why: det(QᵀQ) = det(Q)² = det(I) = 1",
        ] },

        { h: "9. Least squares" },
        { tex: "A^{\\mathsf T}A\\hat{\\mathbf x}=A^{\\mathsf T}\\mathbf b" },
        { ul: [
          "<b>A</b>: m×n with m > n (more equations than unknowns)",
          "<b>x̂</b>: the least-squares solution (not an exact solution)",
          "<b>AᵀA</b>: coefficient matrix of the normal equations; when invertible, x̂ = (AᵀA)⁻¹Aᵀb",
        ] },
        { tex: "P=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}" },
        { ul: [
          "<b>P</b>: the projection matrix onto Col(A)",
          "<b>Pb</b>: projection of b onto the column space; <b>b − Pb</b> is the perpendicular error",
          "Properties: <b>P² = P</b> (projecting twice is the same) and <b>Pᵀ = P</b> (symmetric)",
        ] },

        { h: "10. SVD" },
        { tex: "A=U\\Sigma V^{\\mathsf T}" },
        { ul: [
          "<b>U</b>: m×m orthogonal matrix (left singular vectors)",
          "<b>V</b>: n×n orthogonal matrix (right singular vectors)",
          "<b>Σ</b>: m×n diagonal, entries are the singular values σ(i) ≥ 0",
          "<b>σ(i)</b>: singular value = √(eigenvalue of AᵀA)",
        ] },

        { tip: "This sheet only covers what the formulas look like and what each symbol means. The reasoning lives in the matching notes (e.g. <a href='#gram-schmidt'>Gram-Schmidt</a>, <a href='#eigen'>Eigenvalues</a>)." },
      ],
    },
    {
      id: "law-boundaries",
      title: "Law boundaries: what holds, and what only looks like it does",
      tag: "Review",
      cat: "review",
      lead: "The linear-algebra formulas that get mixed up, collected in one place: exact conditions, the correct versions, and a 2×2 counterexample whenever a law fails. In a true/false question, one concrete counterexample is enough.",
      blocks: [
        { h: "How a counterexample works" },
        "To disprove a claim that says \"for all matrices\", find one concrete choice that satisfies the hypotheses and makes the two sides unequal. Always check the hypotheses: when an inverse is involved, the matrices must be invertible; for similarity you need an invertible P; for orthogonal you need QᵀQ=I.",
        { h: "A reusable cast of 2×2 matrices" },
        { ul: [
          "<b>I</b> = [[1,0],[0,1]]; <b>U</b> = [[1,1],[0,1]] (upper shear); <b>V</b> = [[1,0],[1,1]] (lower shear). Both U and V are invertible with det = 1, yet UV ≠ VU.",
          "<b>D</b> = [[1,0],[0,0]]: singular, diagonalizable but not invertible, and D² = D.",
          "<b>P</b> = [[1,0],[0,−1]]: P² = I, but P ≠ ±I.",
          "<b>N</b> = [[0,1],[0,0]]: N² = 0, but N ≠ 0.",
          "<b>S</b> = [[0,0],[0,1]]: similar to D (swap the axes), but with a different column space.",
        ] },
        { h: "Determinant: multiplicative, not additive" },
        { ul: [
          "<b>✓ True</b>: det(AB)=det(A)det(B); det(Aᵀ)=det(A); det(A⁻¹)=1/det(A) when A is invertible; det(kA)=kⁿ det(A) for n×n A; det(ABA⁻¹)=det(B).",
          "<b>✗ det(A+B)=det(A)+det(B)</b>. Counterexample: A=B=I (2×2): LHS det(2I)=4, RHS 1+1=2.",
          "<b>✗ det(kA)=k·det(A)</b> (missing the nth power). Counterexample: A=I, k=2: LHS det(2I)=4, RHS 2·1=2.",
          "<b>✗ det(A) is the product of the main diagonal</b>. Counterexample: A=[[0,1],[1,0]]; diagonal product 0, but det(A)=−1. Only triangular/diagonal matrices allow that short cut.",
        ] },
        { h: "Inverse, transpose, products: the order reverses" },
        { ul: [
          "<b>✓ True</b>: (AB)⁻¹=B⁻¹A⁻¹; (AB)ᵀ=BᵀAᵀ; (Aᵀ)⁻¹=(A⁻¹)ᵀ; (A+B)ᵀ=Aᵀ+Bᵀ; (kA)⁻¹=(1/k)A⁻¹ for k≠0.",
          "<b>✗ (AB)⁻¹=A⁻¹B⁻¹</b> (order not reversed). Counterexample: U, V above; UV=[[2,1],[1,1]] has inverse [[1,−1],[−1,2]], while U⁻¹V⁻¹=[[2,−1],[−1,1]] — unequal.",
          "<b>✗ (A+B)⁻¹=A⁻¹+B⁻¹</b>. Counterexample: A=B=I: LHS (2I)⁻¹=½I, RHS I+I=2I. (Also, invertible A and B need not make A+B invertible: I+(−I)=0.)",
          "<b>✗ AB=BA</b>. Counterexample: U, V above: UV=[[2,1],[1,1]] but VU=[[1,1],[1,2]]; both are invertible with det 1.",
          "<b>✗ (A+B)²=A²+2AB+B²</b> (unless AB=BA). Counterexample: U, V above: (U+V)²=[[5,4],[4,5]], but U²+2UV+V²=[[6,4],[4,4]].",
          "<b>✗ AB=0 ⇒ A=0 or B=0</b>. Counterexample: D·S=0, yet neither D nor S is zero.",
          "<b>✗ AB=AC ⇒ B=C</b> (unless A is invertible). Counterexample: D=[[1,0],[0,0]], B=S=[[0,0],[0,1]], C=0: DB=DC=0 but B≠C.",
        ] },
        { h: "Rank: usually inequalities only" },
        { ul: [
          "<b>✓ True</b>: rank(AB) ≤ min(rank(A),rank(B)); rank(A+B) ≤ rank(A)+rank(B); rank(Aᵀ)=rank(A); elementary row operations preserve rank.",
          "<b>✗ rank(A+B)=rank(A)+rank(B)</b>. Counterexample: A=I, B=−I: LHS rank(0)=0, RHS 2+2=4.",
          "<b>✗ rank(AB)=min(rank(A),rank(B))</b>. Counterexample: A=D=[[1,0],[0,0]], B=[[0,0],[1,0]]: both have rank 1, but AB=0 has rank 0.",
          "<b>✗ Row operations preserve the column space</b> (they preserve relations among columns, not the space itself). Counterexample: D=[[1,0],[0,0]] becomes [[0,0],[1,0]] after swapping rows; the column space changes from span{(1,0)} to span{(0,1)}.",
        ] },
        { h: "Trace, eigenvalues, similarity: same numbers do not mean same matrix" },
        { ul: [
          "<b>✓ True</b>: tr(A+B)=tr(A)+tr(B); tr(kA)=k tr(A); tr(AB)=tr(BA) even though AB≠BA generally; sum of eigenvalues = tr(A) and product = det(A) (counted with algebraic multiplicity, over the complex numbers).",
          "<b>✗ tr(AB)=tr(A)·tr(B)</b>. Counterexample: A=B=I: tr(AB)=tr(I)=2, but tr(A)tr(B)=2×2=4.",
          "<b>✗ Eigenvalues are the main diagonal entries</b>. Counterexample: A=[[1,1],[1,1]] has diagonal 1,1, but characteristic polynomial λ(λ−2), so eigenvalues are 2 and 0. Only triangular/diagonal matrices can be read off the diagonal.",
          "<b>✓ Similarity preserves</b>: det, trace, rank, characteristic polynomial, eigenvalues, algebraic and geometric multiplicities, nullity, invertibility, diagonalizability.",
          "<b>✗ Same eigenvalues (even same characteristic polynomial) ⇒ similar</b>. Counterexample: I and U both have characteristic polynomial (λ−1)² (eigenvalues 1,1; trace 2; det 1; rank 2). But the λ=1 eigenspace of I is all of R², while for U it is only span{(1,0)}; I is diagonalizable (it is already diagonal), U is not, so they are not similar.",
          "<b>✗ Similar ⇒ same column space</b>. Counterexample: D=diag(1,0) and S=diag(0,1) satisfy PDP⁻¹=S with P=[[0,1],[1,0]], but Col(D)=span{(1,0)} and Col(S)=span{(0,1)}.",
          "<b>✗ Diagonalizable ⇒ invertible</b>. Counterexample: D=diag(1,0) is already diagonal, but det=0, so it is not invertible.",
          "<b>✗ Invertible ⇒ diagonalizable</b>. Counterexample: U=[[1,1],[0,1]], det=1 so invertible; but λ=1 has only a one-dimensional eigenspace (GM=1 &lt; AM=2), so U is not diagonalizable.",
          "<b>✗ A²=I ⇒ A=±I</b>. Counterexample: P=diag(1,−1), P²=I, but P is neither I nor −I.",
          "<b>✗ A²=0 ⇒ A=0</b>. Counterexample: N=[[0,1],[0,0]], N²=0 but N≠0.",
          "<b>✗ A²=A ⇒ A=0 or I</b>. Counterexample: D=diag(1,0), D²=D, but D is neither zero nor the identity.",
        ] },
        { h: "Orthogonal matrices and subspaces: do not check only half the definition" },
        { ul: [
          "<b>✓ True</b>: Q is orthogonal ⇔ QᵀQ=I ⇔ Q⁻¹=Qᵀ; an orthogonal matrix has det(Q)=±1 and preserves lengths, angles and inner products.",
          "<b>✗ det(Q)=±1 ⇒ Q is orthogonal</b>. Counterexample: U=[[1,1],[0,1]] has det(U)=1, but UᵀU=[[1,1],[1,2]]≠I (its columns are not perpendicular). det=±1 is only necessary.",
          "<b>✓ True</b>: the intersection of two subspaces is a subspace; the sum W₁+W₂ is a subspace; span(S) is a subspace; dim(W₁+W₂)=dim(W₁)+dim(W₂)−dim(W₁∩W₂).",
          "<b>✗ The union of two subspaces is always a subspace</b>. Counterexample: L₁=span{(1,0)} and L₂=span{(0,1)}; (1,0) and (0,1) lie in the union, but their sum (1,1) does not.",
          "<b>✗ Contains 0 and closed under scaling ⇒ subspace</b>. Counterexample: {(x,y) : xy=0} (the two coordinate axes) contains 0 and is closed under scaling, but (1,0)+(0,1)=(1,1) escapes — addition closure must still be checked.",
        ] },
        { h: "Exam-time scan order" },
        "For a true/false claim, look for formulas asserting something \"for all matrices\", then see whether the hypotheses let you build a counterexample. The 2×2 cast I, U, V, D, P, N is often enough; if the question adds a hypothesis (invertible, orthogonal, similar, diagonalizable), the counterexample must satisfy it too — otherwise it does not count. Conversely, checking a few examples never proves a general formula; a proof must follow the definitions or earlier theorems for arbitrary inputs.",
        { tip: "Try it here: press Try to load U and V and multiply them; note UV, then swap the operands to get VU — the results differ, which is the counterexample that U and V do not commute. Whenever you forget whether a formula reverses order, think of these two matrices first." },
      ],
    },
    {
      id: "glossary",
      title: "Glossary: this chapter's vocabulary, wired into one map",
      tag: "Terminology",
      cat: "glossary",
      lead: "dim / rank / nullity / span / basis / Col / Row / Nul — sorted once and for all by what kind of thing each one is.",
      blocks: [
        { h: "Sort by kind first, define second" },
        "These words turn into mush because they are really <b>four different kinds of thing</b> said in the same breath. Name the kind and each definition falls into place.",
        { ul: [
          "<b>Spaces</b>: vector space, subspace, span, Col(A), Row(A), Nul(A), {0}",
          "<b>Sets</b>: spanning set, linearly independent / dependent, pivot column, free variable",
          "<b>Numbers</b>: dimension, rank, nullity, number of pivots",
          "<b>Relations</b>: rank–nullity, full rank, the equivalence chain",
        ] },
        { h: "1 · Spaces — these are sets" },
        { ul: [
          "<b>Vector space</b>: a set with addition and scaling that never fall out of it. Examples: Rⁿ, polynomials of degree ≤ n, 2×2 matrices, function spaces.",
          "<b>Subspace</b>: a piece of a space that is itself a space. Only three things to check: contains the zero vector, closed under addition, closed under scaling.",
          "<b>span</b>: every linear combination of a set of vectors. A span is always a subspace — that is exactly why Col and Row get to be called spaces.",
          "<b>Col(A)</b>: every linear combination of the columns of A. It lives in <b>Rᵐ</b> (m = rows), because each column has m entries.",
          "<b>Row(A)</b>: every linear combination of the rows. It lives in <b>Rⁿ</b> (n = columns).",
          "<b>Nul(A)</b>: every x with Ax = 0. Also in <b>Rⁿ</b>, because x needs one entry per column.",
          "<b>{0}</b>: the space containing only the zero vector. Dimension 0, and its basis is the <b>empty set</b>.",
        ] },
        { h: "2 · Sets — these describe the state of a group of vectors" },
        { ul: [
          "<b>Spanning set</b>: a group whose span is the whole target space — sufficient, but possibly redundant.",
          "<b>Linearly independent</b>: only the all-zero coefficients build 0 — nothing is redundant.",
          "<b>Linearly dependent</b>: a nontrivial zero combination exists — equivalently, at least one vector is built from the others.",
          "<b>Pivot column</b>: a column holding a pivot after reduction. These are the columns to keep.",
          "<b>Free variable</b>: the variable of a non-pivot column — it may take any value.",
        ] },
        { h: "3 · Numbers — these answer \"how many\"" },
        { ul: [
          "<b>Dimension dim V</b>: how many vectors are in <b>any</b> basis of V (which is what makes \"dimension\" a well-defined number at all).",
          "<b>Rank rank(A)</b>: = dim Col(A) = dim Row(A) = number of pivots.",
          "<b>Nullity nullity(A)</b>: = dim Nul(A) = number of free variables.",
        ] },
        { formula: "dim belongs to a SPACE　·　rank / nullity belong to a MATRIX　·　all three count \"how many vectors in a basis\"" },
        { h: "4 · Relations — what ties them together" },
        { formula: "rank(A) + nullity(A) = n　(n = number of columns)" },
        "The first term counts the pivot columns, the second counts the free columns, and together they are all the columns. That is the entire content of rank–nullity: it is just counting.",
        { ul: [
          "<b>Full column rank</b>: rank = n ⟺ columns independent ⟺ nullity = 0 ⟺ Nul(A) = {0}.",
          "<b>Full row rank</b>: rank = m ⟺ Col(A) = Rᵐ ⟺ Ax = b is solvable for every b.",
          "<b>For a square matrix the two collapse</b>: rank = n ⟺ invertible ⟺ det ≠ 0 ⟺ columns independent.",
        ] },
        { h: "The three pairs people mix up" },
        { ul: [
          "<b>dim vs rank</b>: dim's subject is a <em>space</em>, rank's subject is a <em>matrix</em>. Same kind of number — do not drop the subject.",
          "<b>span vs basis</b>: span is \"everything you can build\" (may be redundant); basis is \"the cheapest way to build it\" (nothing extra, nothing missing).",
          "<b>null space vs nullity</b>: the null space is the <em>set</em>; the nullity is its <em>dimension</em> (a number). One is a thing, the other is a count.",
        ] },
        { h: "And one pair that runs in opposite directions: Col vs Row" },
        "Their bases are taken from opposite matrices — the single biggest trap in the chapter, in one line:",
        { formula: "Row operations preserve the row space and the column dependence pattern — but they change the column space itself." },
        { ul: [
          "Basis of Col(A): take the pivot <b>positions</b> from the reduced matrix, but the <b>vectors</b> from the original A.",
          "Basis of Row(A): take the <b>nonzero rows</b> of the reduced matrix directly (the row space is preserved exactly).",
        ] },
        { tip: "Try it here: enter any matrix, run \"Rank rank(A)\", and subtract it from the number of columns to get the nullity. Then run \"REF (row echelon form)\": count the pivots — it equals the rank, and the pivot columns are exactly the pivot columns. When those three numbers agree, the map is connected." },
      ],
    },
    {
      id: "practice",
      title: "More practice",
      tag: "Practice",
      cat: "practice",
      lead: "Verifying answers with a calculator is useful, but you only really get it once you solve problems by hand.",
      blocks: [
        { h: "LA-hw: homework and worked solutions" },
        "This repo collects linear algebra homework problems by chapter, each with a self-contained HTML solution rendered with MathJax — just open it in a browser.",
        { ul: [
          "<b>HW4</b>: determinants, cofactors &amp; adjugate, Cramer's rule (matches the det / cofactor_matrix operations on this page).",
          "Every assignment has a PDF worksheet and an HTML walkthrough. Use LA-Helper to compute a result, then compare with the solution's key steps.",
        ] },
        "<a href=\"https://github.com/Franky100-pig/LA-hw\" target=\"_blank\" rel=\"noopener noreferrer\">Go to Franky100-pig/LA-hw →</a>",
        { tip: "Suggested workflow: solve one problem in LA-Helper → screenshot or write down the steps → open the LA-hw solution HTML and check whether your row operations, signs, and simplifications line up." },
      ],
    },
    {
      id: "final-review",
      title: "Final exam self-check: all notes at a glance",
      tag: "Review",
      cat: "review",
      lead: "The whole course compressed into one searchable, collapsible sheet: a one-line idea, key formulas and bullet points per note. Use it to test yourself before the exam, then jump back to any note where you stall.",
      blocks: [
        { h: "How to use it" },
        { ul: [
          "Open the <a href='study-guide.html' target='_blank' rel='noopener noreferrer'>Final exam self-check sheet</a>: all notes grouped by topic; click a title to expand its card.",
          "The search box matches keywords and formulas: type 'eigenvalue', 'QR' or 'det' to filter live; matching cards expand automatically.",
          "Each card keeps only the essentials — one-line intuition, key formulas, bullet points. Follow the links inside to return to the full note.",
          "Single file, zero network requests — <b>works offline</b>; toggle light/dark theme at the top right.",
        ] },
        { h: "Self-check list" },
        { ul: [
          "Can you explain how det, rank, invertibility and independence imply each other, without looking?",
          "Can you connect eigenvalues, the characteristic polynomial, algebraic/geometric multiplicity and diagonalisation in one line?",
          "Do you know which problem each of projection, Gram-Schmidt, QR and least squares actually solves?",
          "Given a problem, can you pick the right family of tools before doing any arithmetic?",
        ] },
        "<a href='study-guide.html' target='_blank' rel='noopener noreferrer'>Open the self-check sheet →</a>",
        { tip: "Try this: say each note's lead out loud before expanding it; only open the ones you cannot recall. Use the calculator's step-by-step mode to turn memorised facts into usable skills." },
      ],
    },
    {
      id: "final-mock",
      title: "Final mock quiz: 15 self-check problems",
      tag: "Review",
      cat: "review",
      lead: "A small mock built on the teacher's Day 1–4 review structure: all-new numbers, work each problem on paper first, then open the solution; whatever stalls you points back to a note.",
      blocks: [
        { h: "How to use it" },
        { ul: [
          "Open the <a href='mock-exam.html' target='_blank' rel='noopener noreferrer'>final mock quiz</a>: 15 problems grouped by Day 1–4, covering systems, LU/determinants/adjugate, spaces and transformations, eigenvalues and diagonalization.",
          "Solutions are collapsed by default — finish the whole set first, then check steps one by one.",
          "All numbers verified symbolically; mistakes usually map to a classic trap (change-of-basis direction, Col basis from the original matrix, D ordering vs P).",
          "Single file, zero network requests — works offline.",
        ] },
        "<a href='mock-exam.html' target='_blank' rel='noopener noreferrer'>Open the final mock quiz →</a>",
        { tip: "Suggested timing: Day 1–2 (7 problems) in 25 minutes, Day 3–4 (8 problems) in 30 minutes — practising at exam pace beats raw volume." },
      ],
    },
  ],
};

/* ---------------------------------------------------------------------------
 * 「试一试」映射：每篇讲义底部生成一个按钮，跳到计算器并载入对应运算的示例。
 * 用 id → {op, A?, B?, det?} 统一注入，避免中英两套各写一遍（32 处）。
 * 只给 op 时，按钮回落到该运算的内置示例；给 A/B 则载入这篇讲义自己的矩阵
 * （比如 singular 用 det=0 的矩阵，点开就能看到「没有逆」）。
 * ------------------------------------------------------------------------- */
(function injectTry() {
  const TRY = {
    cofactor:      { op: "cofactor_matrix" },
    "row-reduction": { op: "rref" },
    lu:            { op: "lu", A: [["2", "1", "1"], ["4", "3", "2"], ["-2", "1", "0"]] },
    "det-geometry": { op: "det", A: [["2", "0"], ["0", "3"]] },
    cramer:        { op: "solve", A: [["2", "1"], ["1", "3"]], B: [["5"], ["6"]] },
    matmul:       { op: "multiply" },
    singular:     { op: "det", A: [["1", "2"], ["2", "4"]] },
    rank:         { op: "rank" },
    eigen:        { op: "eigen" },
    "eigen-howto": { op: "eigen", A: [["4", "1"], ["2", "3"]] },
    charpoly:     { op: "charpoly", A: [["4", "1"], ["2", "3"]] },
    "mult":       { op: "eigen", A: [["2", "1"], ["0", "2"]] },
    similar:      { op: "eigen", A: [["4", "1"], ["2", "3"]] },
    diagonalize:  { op: "eigen", A: [["1", "1"], ["0", "2"]] },
    adjugate:     { op: "cofactor_matrix" },
    orthogonal:   { op: "inverse" },
    vectorspace:  { op: "rref" },
    basis:        { op: "rref" },
    spaces:       { op: "rref" },
    "change-basis": { op: "inverse", A: [["1", "1"], ["1", "-1"]] },
    nullity:      { op: "rank" },
    "rank-nullity": { op: "rank" },
    transform:    { op: "transform" },
    glossary:     { op: "det" },
    "law-boundaries": { op: "multiply", A: [["1", "1"], ["0", "1"]], B: [["1", "0"], ["1", "1"]] },
    "dot-product": { op: "multiply", A: [["2", "1"]], B: [["1"], ["3"]] },
    projection:   { op: "multiply", A: [["1", "1"]], B: [["3"], ["1"]] },
    "gram-schmidt": { op: "gram_schmidt", A: [["2", "1"], ["1", "2"]] },
    "complex-eigen": { op: "eigen", A: [["0", "-1"], ["1", "0"]] },
    "four-spaces":   { op: "rref" },
    "orthogonal-complement": { op: "rref" },
    "orthonormal-basis": { op: "inverse", A: [["1", "1"], ["1", "-1"]] },
    "least-squares": { op: "solve", A: [["3", "3"], ["3", "5"]], B: [["5"], ["6"]] },
    "qr-decomposition": { op: "qr", A: [["1", "2"], ["1", "0"]] },
    "svd":          { op: "eigen" },
    "linsys":      { op: "rref", A: [["1", "2", "5"], ["3", "4", "11"]] },
    "lindep":      { op: "rref", A: [["1", "0", "0"], ["0", "1", "0"], ["1", "1", "0"]] },
    "ls-applications": { op: "solve", A: [["3", "3"], ["3", "5"]], B: [["6"], ["7"]] },
    "markov-chain":   { op: "eigen", A: [["0.4", "0.5"], ["0.6", "0.5"]] },
    "jordan-form": { op: "eigen", A: [["5", "1"], ["-1", "3"]] },
    "hill-cipher": { op: "inverse", A: [["3", "3"], ["2", "5"]] },
    practice:     { op: "solve" },
  };
  for (const lang of ["zh", "en"]) {
    for (const a of window.LA_NOTES[lang]) {
      if (TRY[a.id]) a.try = TRY[a.id];
    }
  }
})();

/* ---------------------------------------------------------------------------
 * 「做配套练习」：把讲义和 la-hw 的题集连起来（讲义 → 练习方向）。
 * 值是 la-hw 仓库里的 Set 编号；没有对应题集的讲义不加。
 * la-hw 的 HTML 版挂在 GitHub Pages 上，可直接打开做题。
 * ------------------------------------------------------------------------- */
(function injectPractice() {
  const PRACTICE = {
    cofactor:      1,   // Set 1：行列式、余子式结构与伴随
    adjugate:      1,
    singular:      2,   // Set 2：用 REF 看行列式、提前识别奇异
    "row-reduction": 2,
    "det-geometry": 9,   // Set 9：行列式几何意义（面积 / 定向）
    cramer:        9,   // Set 9：Cramer 法则
    "linsys":       2,   // Set 2：行变换 / 高斯消元
    basis:         3,   // Set 3：线性无关、基与维数
    "lindep":       3,   // Set 3：线性无关
    vectorspace:   4,   // Set 4：向量空间与子空间判定
    spaces:        5,   // Set 5：三大空间、秩与秩零度
    rank:          5,
    nullity:       5,
    "rank-nullity": 5,
    eigen:         6,   // Set 6：特征值与特征向量
    "eigen-howto": 6,
    charpoly:      6,
    "mult":        7,   // Set 7：相似与对角化（AM/GM 是判定核心）
    similar:       7,   // Set 7：相似与对角化
    diagonalize:   7,
    "gram-schmidt": 9,   // Set 9：Gram-Schmidt 与 QR
    "qr-decomposition": 9,
    "least-squares": 9,
  };
  for (const lang of ["zh", "en"]) {
    for (const a of window.LA_NOTES[lang]) {
      const n = PRACTICE[a.id];
      if (n) a.practice = "https://franky100-pig.github.io/LA-hw/set" + n + "/problems.html";
    }
  }
})();

/* ---------------------------------------------------------------------------
 * 自测题：每篇 2 道概念小题，答案默认折叠（<details>），先想再展开。
 * glossary（术语表）和 practice（练习说明）不适合出题，不加。
 * 结构：QUIZ[lang][id] = [{q, a}, ...]
 * ------------------------------------------------------------------------- */
(function injectQuiz() {
  const QUIZ = {
    zh: {
      cofactor: [
        { q: "adj(A) 和余子式矩阵 C 是什么关系？",
          a: "adj(A) = Cᵀ。先算每个元素的代数余子式 C(i,j) = (−1)^(i+j)·M(i,j)，再把整个矩阵转置——只算 C 不转置是常见错误。" },
        { q: "公式 A⁻¹ = adj(A)/det(A) 为什么要求 det(A) ≠ 0？",
          a: "它来自恒等式 A·adj(A) = det(A)·I，两边要同除以 det(A) 才能解出 A⁻¹；det = 0 时 A 本来就不可逆，公式没有意义。" },
      ],
      "row-reduction": [
        { q: "交换两行，行列式怎么变？",
          a: "变号。每交换一次乘一个 −1，所以 det = (−1)^s ×（化成三角阵后的主元乘积），s 是交换次数。" },
        { q: "为什么行化简能用来算行列式？",
          a: "三种初等行变换对 det 的影响都是已知的：换行变号、某行乘 c 则 det 乘 c、倍加不变。化成三角阵后 det 就是主对角线乘积，反推回去即可。" },
      ],
      lu: [
        { q: "不换行的 A = LU 里，L 和 U 的对角线分别是什么？",
          a: "L 是单位下三角，对角线固定全是 1；U 的对角线是消元时产生的主元。倍数 l_{ik} 放在 L 的 (i,k) 位置。" },
        { q: "什么情况下需要写成 PA = LU？P 必须满足什么条件？",
          a: "消元途中出现零主元（如 A=[[0,1],[1,1]]）时不换行的 LU 不存在，要先把行换好，即 PA=LU。P 是 n×n 置换矩阵：元素全为 0/1，且每行每列恰有一个 1。" },
      ],
      "det-geometry": [
        { q: "A = [[2,0],[0,3]] 的行列式为什么等于 6？",
          a: "两列分别把单位正方形拉长 2 倍和 3 倍，面积从 1 变成 6；det 就是面积缩放因子。" },
        { q: "det(A) = −1 说明矩阵做了什么？",
          a: "面积（体积）大小不变，但定向被翻面了，比如交换二维的两条坐标轴。" },
      ],
      cramer: [
        { q: "求 xⱼ 时为什么换第 j 列而不是第 j 行？",
          a: "Ax = b 按列看是 x₁a₁ + ⋯ + xₙaₙ = b，第 j 列才对应未知数 xⱼ；行列式对列的倍加不变，其余项会被消掉。" },
        { q: "Cramer 法则什么时候不能用？",
          a: "det(A) = 0 时不能用：分母为零，而且方程组要么无解、要么无穷多解，本来就没有唯一解。" },
      ],
      matmul: [
        { q: "(AB) 的第 i 行第 j 列是什么？",
          a: "A 的第 i 行点乘 B 的第 j 列。" },
        { q: "AB = BA 一般成立吗？",
          a: "一般不成立。矩阵乘法不可交换——这也是「左乘」和「右乘」要区分的原因；n×n 时 AB 和 BA 都存在但通常不相等。" },
      ],
      singular: [
        { q: "det(A) = 0 在几何上说明什么？",
          a: "变换把空间压扁了（面积/体积变成 0）：一定有非零向量被压成 0，于是 Ax = 0 有非零解，A 不可逆。" },
        { q: "[[1, 2], [2, 4]] 为什么奇异？",
          a: "两行成比例（第二行 = 2×第一行），行列式 = 0。行（列）成比例是最常见的奇异来源。" },
      ],
      rank: [
        { q: "rank(A) 数的到底是什么？",
          a: "主元个数，也就是极大线性无关行（列）的个数 = 行空间维数 = 列空间维数。" },
        { q: "3×5 矩阵的 rank 最大是多少？",
          a: "3。主元每列最多一个，所以 rank ≤ min(行数, 列数)。" },
      ],
      eigen: [
        { q: "Av = λv 里的 v 可以取零向量吗？",
          a: "不行。零向量对任何 λ 都满足等式，若允许则任何数都是特征值，谱就失去意义——定义要求 v ≠ 0。" },
        { q: "某个 λ 是复数说明什么？",
          a: "实平面上没有不动的方向：该变换在旋转。复特征值成对共轭出现（a ± bi），对应「旋转 + 缩放」。" },
      ],
      "eigen-howto": [
        { q: "为什么令 det(A − λI) = 0 就能找到 λ？",
          a: "(A − λI)v = 0 要有非零解 ⇔ A − λI 不可逆 ⇔ 它的行列式为 0。行列式是 λ 的多项式，解它就得到所有 λ。" },
        { q: "解出特征向量后，为什么必须代回验证 Av = λv？",
          a: "展开多项式和行化简都容易出错（符号、常数项、λ 和向量配错对），而 Av = λv 是定义本身，一步乘法就能查出错误。" },
      ],
      charpoly: [
        { q: "特征方程 det(A − λI) = 0 里的 λ 到底是谁？",
          a: "它是未知数：把 det(A − λI) 当成 λ 的多项式，令它等于 0，解出来的根才是特征值。别把 λ 当成矩阵里原本就有的数。" },
        { q: "AM = 2 但 GM = 1，说明什么？",
          a: "这个 λ 在特征多项式里是二重根，却只给出一条（一维）特征方向。方向不够，凑不齐 n 个线性无关特征向量 → 不可对角化；剪切矩阵 [[2,1],[0,2]] 就是这样。" },
      ],
      similar: [
        { q: "两个矩阵特征值完全相同，它们一定相似吗？",
          a: "不一定。特征多项式相同只是必要条件，还要几何重数（或 Jordan 标准形）一致。反例：I 与 [[1,1],[0,1]] 的特征值都是 1（二重），但一个可对角化、一个不可，所以不相似。" },
        { q: "相似矩阵一定相同的量有哪些？",
          a: "行列式、迹、秩、特征多项式（从而特征值及其重数）、零度、可逆性、可对角化性。改变的只是坐标——特征向量被 P 换了一组基。" },
      ],
      diagonalize: [
        { q: "3×3 矩阵有重根，是不是一定不能对角化？",
          a: "不是。重根不可怕，只要每个 λ 的 GM = AM、ΣGM = 3 就照样能。例如 [[1,3,3],[−3,−5,−3],[3,3,1]] 的 λ = −2 是二重根，却给出二维特征空间。" },
        { q: "为什么 A¹⁰⁰ 用对角化算特别快？P 和 D 的顺序能随便排吗？",
          a: "Aᵏ = PDᵏP⁻¹，中间的 P⁻¹P 全抵消，只剩把每个特征值各自取 k 次幂。顺序不能乱：P 的第 i 列必须是 D 第 i 个对角元对应的特征向量，否则 A·P = P·D 不成立。" },
      ],
      adjugate: [
        { q: "2×2 求伴随的口诀是什么？",
          a: "主对角互换、副对角变号，再除以 det(A)。" },
        { q: "伴随法和高斯消元求逆，实际用哪个？",
          a: "高斯消元。伴随法要算 n² 个 n−1 阶行列式（约 O(n·n!)），只用来理解原理和写公式，不适合真算。" },
      ],
      orthogonal: [
        { q: "QᵀQ = I 说明 Q 的列有什么性质？",
          a: "各列是单位向量且两两正交——它们构成一组标准正交基。" },
        { q: "正交矩阵的行列式一定是多少？",
          a: "±1。由 det(Qᵀ)det(Q) = det(I) = 1 得 det(Q)² = 1。det = 1 是纯旋转，det = −1 带一次翻转。" },
      ],
      vectorspace: [
        { q: "判定子空间要看哪三条？",
          a: "含零向量、对加法封闭、对数乘封闭。三条都满足才是子空间，缺一不可。" },
        { q: "过原点的直线是子空间，不过原点的为什么不是？",
          a: "不过原点就不含 0，第一条直接失败。（它对加法也不封闭：直线上两点相加会落到直线的截距之外。）" },
        { q: "题目问「这个集合配上题目新定义的运算是不是向量空间」，为什么不能只查三条？",
          a: "三条检验够用，是因为 H 沿用了已知向量空间 V 的运算，交换律、结合律、分配律等会自动继承。运算若是题目新定义的，这些公理都可能失效，必须逐条检查，并找出第一个不成立的公理和具体反例。" },
        { q: "{(x, y) : x+y≥0} 和 {(x, y) : xy=0} 分别卡在哪一条？",
          a: "前者含 0 且对加法封闭，但 (−1)·(1,0)=(−1,0) 不在集合里，卡在对数乘封闭；后者含 0 且对数乘封闭，但 (1,0)+(0,1)=(1,1) 不在集合里，卡在对加法封闭。" },
      ],
      basis: [
        { q: "一组基要同时满足哪两个条件？",
          a: "线性无关，并且张成整个空间。少了任何一个都当不了坐标系。" },
        { q: "同一个空间的不同基，有什么共同点？",
          a: "向量个数相同——这个数就是空间的维数。" },
      ],
      spaces: [
        { q: "Col(A) 和 Nul(A) 的基分别怎么取？",
          a: "Col(A) 用**原矩阵**的主元列；Nul(A) 解 Ax = 0，在化简后的矩阵上找自由变量、写出特殊解。" },
        { q: "行变换会改变 Col(A) 吗？",
          a: "会。行变换保持行空间和列之间的依赖关系，但不保持列空间本身——所以 Col 的基必须回原矩阵取。" },
      ],
      "change-basis": [
        { q: "P_{C←B} 的第 2 列是什么？",
          a: "B 的第二个基向量 b₂ 用 C 写出来的坐标 [b₂]_C。因为 [x]_B = (0,1) 时 x = b₂，矩阵乘 (0,1) 正好取出第 2 列。" },
        { q: "把 C 的基向量用 B 表示，得到的矩阵是 P_{C←B} 吗？",
          a: "不是，那是 P_{B←C} = P_B⁻¹P_C = (P_{C←B})⁻¹。基向量与坐标方向相反：用 B 表示 C，翻译的是 C 坐标 → B 坐标。" },
      ],
      nullity: [
        { q: "nullity(A) 数的是什么？",
          a: "Ax = 0 解里自由变量的个数 = 列数 n − rank(A)。" },
        { q: "5×3 矩阵的 nullity 最大是多少？",
          a: "3。自由变量最多和列数一样多（rank 最小为 0 时）。" },
      ],
      "rank-nullity": [
        { q: "秩零度定理的内容是什么？",
          a: "rank(A) + nullity(A) = n（列数）。「主元用掉的维数 + 自由变量剩下的维数 = 总维数」。" },
        { q: "4×6 矩阵 rank = 4，nullity 是多少？",
          a: "6 − 4 = 2。Nul(A) 生活在 R⁶ 里，所以是 6 不是 4。" },
      ],
      transform: [
        { q: "怎么直接写出线性变换 T 的标准矩阵？",
          a: "把 T 作用在标准基上：A = [T(e₁) … T(eₙ)]，像向量按列排好。" },
        { q: "T(x, y) = (2x + y, x − y) 的标准矩阵是什么？",
          a: "[[2, 1], [1, −1]]。第一列是 T(e₁) = (2, 1)，第二列是 T(e₂) = (1, −1)。" },
      ],
      "dot-product": [
        { q: "u·v = 0 一定说明 u 和 v 垂直吗？",
          a: "只要 u、v 都不是零向量，就说明它们正交。零向量与任何向量点积都是 0，但它没有方向、谈不上夹角，是唯一要留意的例外。" },
        { q: "为什么投影公式的分母是 u·u 而不是 ‖u‖？",
          a: "投影写成 p = c·u，垂直条件 u·(v − c·u) = 0 解出 c = (u·v)/(u·u)。分母来自 (u·v)/‖u‖ 与 u/‖u‖ 相乘时两个 ‖u‖ 约成 ‖u‖² = u·u，写成点积就不用开方。" },
      ],
      projection: [
        { q: "正交投影公式是怎么推出来的？",
          a: "设 p = c·u（因为 p 在 L 上）。要求误差 e = b − c·u 垂直于 u，即 u·(b − c·u) = 0，展开得 c = (u·b)/(u·u)，代回就是 p = ((u·b)/(u·u))u。" },
        { q: "为什么说投影 p 是直线 L 上离 b 最近的点？",
          a: "任取 L 上另一点 x，b − x = e + (p − x)，两段互相垂直，勾股定理给 ‖b−x‖² = ‖e‖² + ‖p−x‖² ≥ ‖e‖²，等号只在 x = p 时成立。" },
      ],
      "gram-schmidt": [
        { q: "为什么减掉投影之后，剩下的 b₂ 一定与 b₁ 垂直？",
          a: "b₂ = a₂ − ((a₂·b₁)/(b₁·b₁))b₁，两边点乘 b₁ 得 a₂·b₁ − ((a₂·b₁)/(b₁·b₁))(b₁·b₁) = 0。" },
        { q: "Gram-Schmidt 会改变这组向量张成的空间吗？",
          a: "不会。每一步只是从 aₖ 里减掉前面 bⱼ 的线性组合，新旧向量可以互相线性表示，所以张成空间完全相同，只是基变正交了。" },
      ],
      "complex-eigen": [
        { q: "A = [[0,−1],[1,0]] 的特征值是 ±i，说明这个变换在做什么？",
          a: "逆时针转 90°。转完之后除了零向量，没有任何向量还留在它原来那条直线上，所以没有实特征值 —— 复特征值正是在说「只有旋转，没有缩放方向」。" },
        { q: "算出 λ = 2 + 3i 之后，怎么写出实相似的标准块 C？",
          a: "取它的共轭 λ = 2 − 3i，解 (A − λI)v = 0 得 v = p + iq，则 C = [[2, −3],[3, 2]]。如果坚持用 2 + 3i 算出的向量，就必须配 [[2, 3],[−3, 2]]；两条路都对，但向量和块不能混搭。" },
      ],
      "four-spaces": [
        { q: "Col(A) 和 Nul(A) 为什么一定正交？",
          a: "x ∈ Nul(A) 即 Ax = 0，逐行读就是「A 的每一行都点乘 x 得 0」，所以 x 垂直于每一行 → x ⟂ Row(A)。同理 y ∈ Nul(Aᵀ) 即 Aᵀy = 0（等价 yᵀA = 0），说明 y 垂直于 A 的每一列 → y ⟂ Col(A)。" },
        { q: "四个子空间里哪两个互补成整个空间？",
          a: "Row(A) 与 Nul(A) 在 Rⁿ 里互补（维数 r+(n−r)=n），Col(A) 与 Nul(Aᵀ) 在 Rᵐ 里互补（维数 r+(m−r)=m）。所以只要知道秩 r，每个子空间的维数立刻就出来了。" },
      ],
      "orthogonal-complement": [
        { q: "W^⊥ 和 W 的交集里只能有什么？",
          a: "只有零向量。因为若 w ∈ W∩W^⊥，则 w 既要属于 W 又要垂直于 W 中所有向量，于是 w·w = 0，故 w = 0。" },
        { q: "为什么 (W^⊥)^⊥ = W 要假设 W 是子空间？",
          a: "两边取正交补会回到「原来的子空间」，这对有限维子空间成立；若 W 只是一组向量而非子空间，要先取 span(W) 再谈补集。" },
      ],
      "orthonormal-basis": [
        { q: "标准正交基好在哪里？",
          a: "坐标系数直接是点积：v 在第 k 个基向量下的坐标就是 v·uₖ，不用解线性方程组，因为 uᵢ·uⱼ = δᵢⱼ。" },
        { q: "QᵀQ = I 能推出什么？",
          a: "Q⁻¹ = Qᵀ，所以正交矩阵对应的变换既保持长度又保持夹角，是刚性变换。" },
      ],
      "least-squares": [
        { q: "最小二乘解 x̂ 满足的关键方程是什么？",
          a: "正规方程 AᵀAx̂ = Aᵀb。它来自把 b 投影到 Col(A) 上，误差 b−Ax̂ 垂直于 Col(A)，即 Aᵀ(b−Ax̂)=0。" },
        { q: "什么情况下最小二乘解唯一？",
          a: "A 的列线性无关时 AᵀA 可逆，x̂ = (AᵀA)⁻¹Aᵀb 唯一；列相关则 AᵀA 奇异，解不唯一。" },
      ],
      "qr-decomposition": [
        { q: "thin QR 分解里 Q 和 R 各自长什么样？",
          a: "A = QR，Q 是 m×n 标准正交列（QᵀQ = Iₙ），R 是 n×n 上三角且对角元为正；当 m = n 时就是方阵 full QR。" },
        { q: "有了 QR，正规方程为什么变成 Rx̂ = Qᵀb？",
          a: "代入 A=QR：AᵀA = RᵀR，Aᵀb = RᵀQᵀb，于是 RᵀRx̂ = RᵀQᵀb，左乘 (Rᵀ)⁻¹ 得 Rx̂ = Qᵀb，上三角回代即可。" },
      ],
      "svd": [
        { q: "SVD 把 A 写成什么？",
          a: "A = UΣVᵀ，U、V 正交，Σ 是矩形对角阵、对角线上是奇异值 σ₁≥σ₂≥…≥0。对任意矩阵（含非方阵、奇异阵）都成立。" },
        { q: "奇异值和特征值有什么关系？",
          a: "A 的奇异值是 √(AᵀA 的特征值)。若 A 对称半正定，奇异值就是其特征值；一般矩阵特征值可正可负甚至复数，而奇异值必为非负实数。" },
      ],
      "mult": [
        { q: "AM 和 GM 分别是怎么数出来的？",
          a: "AM(λ) 看特征多项式里 λ 这个根重复了几次；GM(λ) 看 Nul(A − λI) 的维数，也就是 (A − λI)x = 0 里自由变量的个数。GM = n − rank(A − λI)。" },
        { q: "GM ≤ AM 这个不等式，对角化时怎么用？",
          a: "要对角化必须每个 λ 都 GM = AM、且 ΣGM = n。只要出现一个 λ 满足 GM < AM，方向就凑不齐 n 个独立特征向量，矩阵就不可对角化——剪切矩阵 [[2,1],[0,2]] 就是这样。" },
      ],
      "linsys": [
        { q: "高斯消元把方程组化成了什么，再怎么得到解？",
          a: "先用三种行变换把增广矩阵化成（简化）行阶梯型，再从最后一行往上回代，逐个解出未知数；出现自由变量时对应无穷多解。" },
        { q: "什么情况下 Ax = b 一定无解？",
          a: "增广矩阵出现一行 [0 … 0 | c]（c ≠ 0）——前 n 个系数全为 0 但右边非 0，矛盾。等价于 rank(A) < rank([A|b])。" },
      ],
      "lindep": [
        { q: "怎么用矩阵快速判断一组向量是否线性无关？",
          a: "把它们并排排成矩阵 A（每列一个向量），rref 后数主元列。主元列数 = 向量个数就独立，少一个就相关。" },
        { q: "两个向量线性相关，几何上是什么意思？",
          a: "它们共线（在同一直线上，一个另一个是倍数）。推广到三个向量：相关 ⟺ 共面。" },
      ],
      "law-boundaries": [
        { q: "为什么 det(A+B)=det(A)+det(B) 不成立？举一个反例。",
          a: "取 A=B=I₂：det(A+B)=det(2I)=4，但 det(A)+det(B)=1+1=2。U、V 也会让 det(U+V)=3≠2。" },
        { q: "I 与 U=[[1,1],[0,1]] 的特征值都是 1（二重），为什么它们不相似？",
          a: "相似保持可对角化性与特征空间维数。I 的 λ=1 特征空间是 R²（GM=2），可对角化；U 的 U−I 秩 1，特征空间只有 span{(1,0)}（GM=1<AM=2），不可对角化，所以不相似。" },
      ],
    },
    en: {
      cofactor: [
        { q: "How is adj(A) related to the cofactor matrix C?",
          a: "adj(A) = Cᵀ. Compute each cofactor C(i,j) = (−1)^(i+j)·M(i,j), then transpose the whole matrix — forgetting the transpose is the classic mistake." },
        { q: "Why does A⁻¹ = adj(A)/det(A) require det(A) ≠ 0?",
          a: "It comes from A·adj(A) = det(A)·I; you must divide both sides by det(A). If det = 0 the matrix is not invertible and the formula says nothing." },
      ],
      "row-reduction": [
        { q: "What happens to the determinant when two rows are swapped?",
          a: "It changes sign. Each swap multiplies by −1, so det = (−1)^s × (product of pivots after reduction), with s the number of swaps." },
        { q: "Why can row reduction compute a determinant?",
          a: "All three row operations have known effects: a swap flips the sign, scaling a row by c scales det by c, and adding a multiple of one row to another changes nothing. Reduce to triangular form, where det is the diagonal product, then undo the bookkeeping." },
      ],
      lu: [
        { q: "In a no-swap A = LU, what sits on the diagonals of L and U?",
          a: "L is unit lower triangular, so its diagonal is all 1s; the pivots produced by elimination lie on the diagonal of U. Each multiplier l_{ik} goes in position (i,k) of L." },
        { q: "When do we need PA = LU, and what makes a valid P?",
          a: "When a zero pivot appears (e.g. A=[[0,1],[1,1]]) the no-swap LU does not exist, so swap rows first: PA=LU. P is an n×n permutation matrix: every entry is 0 or 1, with exactly one 1 in each row and each column." },
      ],
      "det-geometry": [
        { q: "Why is det([[2,0],[0,3]]) = 6?",
          a: "The two columns stretch the unit square by 2 and 3, so its area goes from 1 to 6. The determinant is the area-scale factor." },
        { q: "What does det(A) = −1 tell you?",
          a: "Area/volume magnitude is unchanged, but orientation is flipped — for example, the two coordinate axes were swapped." },
      ],
      cramer: [
        { q: "Why replace column j to find xⱼ?",
          a: "Ax = b means x₁a₁ + ⋯ + xₙaₙ = b column-by-column, so column j belongs to xⱼ. Determinants ignore added multiples of other columns, leaving only xⱼ·det(A)." },
        { q: "When does Cramer's rule fail?",
          a: "When det(A) = 0: the denominator vanishes, and the system has either no solution or infinitely many, so there is no unique xⱼ to compute." },
      ],
      matmul: [
        { q: "What is the (i, j) entry of AB?",
          a: "Row i of A dotted with column j of B." },
        { q: "Does AB = BA hold in general?",
          a: "No — matrix multiplication is not commutative. That is exactly why left and right multiplication are distinguished." },
      ],
      singular: [
        { q: "What does det(A) = 0 mean geometrically?",
          a: "The transformation squashes the space (area/volume becomes 0): some non-zero vector is sent to 0, so Ax = 0 has a non-zero solution and A is not invertible." },
        { q: "Why is [[1, 2], [2, 4]] singular?",
          a: "The rows are proportional (row 2 = 2 × row 1), so the determinant is 0. Proportional rows/columns are the most common source of singularity." },
      ],
      rank: [
        { q: "What does rank(A) actually count?",
          a: "The number of pivots — equivalently the size of the largest independent set of rows (or columns), i.e. the dimension of the row space." },
        { q: "What is the largest possible rank of a 3×5 matrix?",
          a: "3. Each pivot uses up one row, so rank ≤ min(rows, columns)." },
      ],
      eigen: [
        { q: "May v = 0 serve as an eigenvector in Av = λv?",
          a: "No. The zero vector satisfies the equation for every λ, which would make every number an eigenvalue. The definition requires v ≠ 0." },
        { q: "What does it mean when an eigenvalue is complex?",
          a: "No real direction stays fixed — the transformation rotates. Complex eigenvalues come in conjugate pairs a ± bi, meaning rotation plus scaling." },
      ],
      "eigen-howto": [
        { q: "Why does det(A − λI) = 0 find the eigenvalues?",
          a: "(A − λI)v = 0 has a non-zero solution exactly when A − λI is not invertible, i.e. when its determinant vanishes. That determinant is a polynomial in λ; its roots are the eigenvalues." },
        { q: "After solving for an eigenvector, why must you check Av = λv?",
          a: "Both the polynomial expansion and the row reduction can slip (signs, constants, pairing λ with the wrong vector). Av = λv is the definition itself and costs one multiplication." },
      ],
      charpoly: [
        { q: "In det(A − λI) = 0, what exactly is λ?",
          a: "The unknown. Treat det(A − λI) as a polynomial in λ, set it to zero, and its roots are the eigenvalues. λ is not a number already sitting inside the matrix." },
        { q: "What does AM = 2 with GM = 1 tell you?",
          a: "That λ is a double root of the characteristic polynomial but supplies only a one-dimensional eigenspace. Not enough directions to reach n independent eigenvectors → not diagonalisable. The shear [[2,1],[0,2]] is exactly this case." },
      ],
      similar: [
        { q: "If two matrices have exactly the same eigenvalues, are they necessarily similar?",
          a: "No. An identical characteristic polynomial is only a necessary condition; the geometric multiplicities (or Jordan form) must also match. Counterexample: I and [[1,1],[0,1]] both have eigenvalue 1 (double), but one is diagonalizable and the other is not, so they are not similar." },
        { q: "Which quantities are always the same for similar matrices?",
          a: "Determinant, trace, rank, characteristic polynomial (hence eigenvalues and their multiplicities), nullity, invertibility, and diagonalizability. Only the coordinates change — eigenvectors are re-expressed in the basis P." },
      ],
      diagonalize: [
        { q: "If a 3×3 matrix has a repeated eigenvalue, must it fail to diagonalise?",
          a: "No. Repeated roots are fine as long as GM = AM for every λ so that ΣGM = 3. For [[1,3,3],[−3,−5,−3],[3,3,1]] the eigenvalue λ = −2 is double but its eigenspace is two-dimensional." },
        { q: "Why is A¹⁰⁰ so cheap once you diagonalise? And can you order P and D any way you like?",
          a: "Aᵏ = PDᵏP⁻¹; the inner P⁻¹P cancels, leaving only one exponentiation per eigenvalue. The order is fixed: column i of P must be an eigenvector for diagonal entry i of D, or A·P = P·D fails." },
      ],
      adjugate: [
        { q: "What is the 2×2 adjugate trick?",
          a: "Swap the diagonal entries, negate the off-diagonal ones, then divide by det(A)." },
        { q: "Adjugate or Gaussian elimination — which do you actually use to invert?",
          a: "Gauss. The adjugate needs n² determinants of size n−1 (about O(n·n!)); it is for understanding the formula, not for computing." },
      ],
      orthogonal: [
        { q: "What does QᵀQ = I say about the columns of Q?",
          a: "They are unit vectors and mutually orthogonal — an orthonormal basis." },
        { q: "What values can det(Q) take for an orthogonal Q?",
          a: "±1. From det(Qᵀ)det(Q) = det(I) = 1 we get det(Q)² = 1: det = 1 is a pure rotation, det = −1 includes a flip." },
      ],
      vectorspace: [
        { q: "What three conditions define a subspace?",
          a: "Contains 0, closed under addition, closed under scalar multiplication. All three, every time." },
        { q: "Why is a line through the origin a subspace but a shifted line not?",
          a: "A shifted line does not contain 0, failing the first condition outright. (It also fails closure: adding two points on it lands off the line.)" },
        { q: "Why can't you use only the three checks when the problem defines new operations on a set?",
          a: "The three checks work when H inherits the operations of a known vector space V, because commutativity, associativity and distributivity are then automatic. With newly defined operations those axioms can fail, so you must check the axioms and name the first failure plus a concrete counterexample." },
        { q: "Which condition breaks for {(x, y) : x+y≥0}, and which for {(x, y) : xy=0}?",
          a: "The first contains 0 and is closed under addition, but (−1)·(1,0)=(−1,0) is outside — it fails scalar closure. The second contains 0 and is closed under scaling, but (1,0)+(0,1)=(1,1) is outside — it fails addition closure." },
      ],
      basis: [
        { q: "What two conditions must a basis satisfy?",
          a: "Linear independence and spanning the whole space." },
        { q: "What do all bases of one space have in common?",
          a: "The same number of vectors — that number is the dimension." },
      ],
      spaces: [
        { q: "How do you get a basis for Col(A) versus Nul(A)?",
          a: "Col(A): the pivot columns of the **original** matrix. Nul(A): solve Ax = 0, read free variables off the reduced matrix, write the special solutions." },
        { q: "Do row operations preserve Col(A)?",
          a: "No. They preserve the row space and the dependence pattern of the columns, but not the column space itself." },
      ],
      "change-basis": [
        { q: "What is the second column of P_{C←B}?",
          a: "The coordinates of b₂ (the second basis vector of B) written in C, i.e. [b₂]_C. When [x]_B = (0,1) we have x = b₂, and multiplying by (0,1) picks out exactly the second column." },
        { q: "If you express C's basis vectors in B, is that matrix P_{C←B}?",
          a: "No — that is P_{B←C} = P_B⁻¹P_C = (P_{C←B})⁻¹. Bases and coordinates run in opposite directions: expressing C in B translates C coordinates into B coordinates." },
      ],
      nullity: [
        { q: "What does nullity(A) count?",
          a: "The number of free variables in Ax = 0, which equals n − rank(A)." },
        { q: "Largest possible nullity of a 5×3 matrix?",
          a: "3 — free variables can never exceed the number of columns." },
      ],
      "rank-nullity": [
        { q: "State the rank–nullity theorem.",
          a: "rank(A) + nullity(A) = n, the number of columns. Pivots used plus free variables left equals total dimensions." },
        { q: "A 4×6 matrix has rank 4. What is its nullity?",
          a: "6 − 4 = 2. Nul(A) lives in R⁶, so the total is 6, not 4." },
      ],
      transform: [
        { q: "How do you write down the standard matrix of a transformation T directly?",
          a: "Apply T to the standard basis vectors and line up the images as columns: A = [T(e₁) … T(eₙ)]." },
        { q: "What is the standard matrix of T(x, y) = (2x + y, x − y)?",
          a: "[[2, 1], [1, −1]] — column 1 is T(e₁) = (2, 1), column 2 is T(e₂) = (1, −1)." },
      ],
      "dot-product": [
        { q: "Does u·v = 0 always mean u and v are perpendicular?",
          a: "Yes, provided neither is the zero vector. The zero vector dots to 0 with everything but has no direction, so it's the one exception worth remembering." },
        { q: "Why is the denominator u·u and not ‖u‖?",
          a: "Write p = c·u; the perpendicularity condition u·(v − c·u) = 0 gives c = (u·v)/(u·u). The two ‖u‖ factors cancel into ‖u‖² = u·u, so a dot-product denominator avoids square roots." },
      ],
      projection: [
        { q: "Where does the projection formula come from?",
          a: "Set p = c·u (p lies on L). Demand that e = b − c·u be perpendicular to u: u·(b − c·u) = 0 gives c = (u·b)/(u·u), so p = ((u·b)/(u·u))u." },
        { q: "Why is p the closest point on L to b?",
          a: "For any other x on L, b − x = e + (p − x) with the two pieces perpendicular, so ‖b−x‖² = ‖e‖² + ‖p−x‖² ≥ ‖e‖², with equality only at x = p." },
      ],
      "gram-schmidt": [
        { q: "Why is b₂ guaranteed to be perpendicular to b₁?",
          a: "b₂ = a₂ − ((a₂·b₁)/(b₁·b₁))b₁. Dot both sides with b₁: a₂·b₁ − ((a₂·b₁)/(b₁·b₁))(b₁·b₁) = 0." },
        { q: "Does Gram-Schmidt change the span of the vectors?",
          a: "No. Each step only subtracts a linear combination of earlier bⱼ from aₖ, so the old and new lists can be written in terms of each other. The space spanned is identical; only the basis becomes orthogonal." },
      ],
      "complex-eigen": [
        { q: "A = [[0,−1],[1,0]] has eigenvalues ±i. What does that say about the map?",
          a: "It is a 90° rotation. After a quarter turn no non-zero vector is still on its own line, so there is no real eigenvalue — complex eigenvalues are exactly the statement \"rotation, with no scaling direction\"." },
        { q: "After finding λ = 2 + 3i, how do you write the real block C?",
          a: "Use the conjugate λ = 2 − 3i, solve (A − λI)v = 0 for v = p + iq, and set C = [[2, −3],[3, 2]]. If you insist on the vector from 2 + 3i, then you must pair it with [[2, 3],[−3, 2]]. Both routes work; the vector and the block just may not be mixed." },
      ],
      "four-spaces": [
        { q: "Why are Col(A) and Nul(A) always orthogonal?",
          a: "x ∈ Nul(A) means Ax = 0; reading row by row, every row of A dotted with x is 0, so x ⟂ Row(A). Likewise y ∈ Nul(Aᵀ) means Aᵀy = 0, equivalently yᵀA = 0, so y is orthogonal to every column → y ⟂ Col(A)." },
        { q: "Which two of the four subspaces complement each other?",
          a: "Row(A) and Nul(A) are complementary in Rⁿ (their dimensions sum to n), and Col(A) and Nul(Aᵀ) are complementary in Rᵐ (sum to m). So every subspace's dimension follows from the rank r." },
      ],
      "orthogonal-complement": [
        { q: "What can lie in both W and W^⊥?",
          a: "Only the zero vector. If w ∈ W ∩ W^⊥ then w is in W and perpendicular to every vector in W, so w·w = 0 and thus w = 0." },
        { q: "Why does (W^⊥)^⊥ = W assume W is a subspace?",
          a: "Taking the orthogonal complement twice returns the original subspace; this holds for finite-dimensional subspaces. If W is just a set of vectors, take span(W) first." },
      ],
      "orthonormal-basis": [
        { q: "What is good about an orthonormal basis?",
          a: "Coordinates are just dot products: the k-th coordinate of v is v·uₖ, no linear system needed, because uᵢ·uⱼ = δᵢⱼ." },
        { q: "What follows from QᵀQ = I?",
          a: "Q⁻¹ = Qᵀ, so the transform preserves lengths and angles — it is a rigid motion." },
      ],
      "least-squares": [
        { q: "What equation must the least-squares solution x̂ satisfy?",
          a: "The normal equations AᵀAx̂ = Aᵀb. They come from projecting b onto Col(A); the error b − Ax̂ is perpendicular to Col(A), i.e. Aᵀ(b − Ax̂) = 0." },
        { q: "When is the least-squares solution unique?",
          a: "When the columns of A are independent, AᵀA is invertible and x̂ = (AᵀA)⁻¹Aᵀb is unique; if the columns are dependent AᵀA is singular and solutions are not unique." },
      ],
      "qr-decomposition": [
        { q: "What do Q and R look like in a thin QR?",
          a: "A = QR, Q has m×n orthonormal columns (QᵀQ = Iₙ), R is n×n upper triangular with positive diagonal; when m = n it is the square full QR." },
        { q: "Why does the normal equation become Rx̂ = Qᵀb with QR?",
          a: "Plug A = QR: AᵀA = RᵀR and Aᵀb = RᵀQᵀb, so RᵀRx̂ = RᵀQᵀb; multiply by (Rᵀ)⁻¹ to get Rx̂ = Qᵀb, then back-substitute the triangular system." },
      ],
      "svd": [
        { q: "What does the SVD write A as?",
          a: "A = UΣVᵀ where U, V are orthogonal and Σ is a rectangular diagonal matrix with singular values σ₁ ≥ σ₂ ≥ … ≥ 0. It exists for any matrix, including non-square and singular ones." },
        { q: "How are singular values related to eigenvalues?",
          a: "The singular values of A are √(eigenvalues of AᵀA). If A is symmetric positive semidefinite they equal its eigenvalues; in general eigenvalues can be negative or complex while singular values are always non-negative reals." },
      ],
      "mult": [
        { q: "How are AM and GM actually counted?",
          a: "AM(λ) counts how many times λ repeats as a root of the characteristic polynomial; GM(λ) is the dimension of Nul(A − λI), i.e. the number of free variables in (A − λI)x = 0. So GM = n − rank(A − λI)." },
        { q: "How is the inequality GM ≤ AM used for diagonalisation?",
          a: "Diagonalisation needs every λ to satisfy GM = AM, so that ΣGM = n. Whenever some λ has GM < AM, you cannot collect n independent eigenvectors and the matrix is not diagonalisable — the shear [[2,1],[0,2]] is exactly this case." },
      ],
      "linsys": [
        { q: "What does Gaussian elimination reduce the system to, and how do you get the solution?",
          a: "Use the three row operations to turn the augmented matrix into (reduced) row echelon form, then back-substitute from the last row upward to solve for each unknown; a free variable means infinitely many solutions." },
        { q: "When is Ax = b guaranteed to have no solution?",
          a: "When the augmented matrix shows a row [0 … 0 | c] with c ≠ 0 — all coefficients zero but the right side non-zero, a contradiction. Equivalently rank(A) < rank([A|b])." },
      ],
      "lindep": [
        { q: "How do you quickly tell from a matrix whether a set of vectors is linearly independent?",
          a: "Place them side by side as columns of A, rref, and count pivot columns. Pivot columns = number of vectors ⇒ independent; one short ⇒ dependent." },
        { q: "Two vectors are linearly dependent — what does that mean geometrically?",
          a: "They are collinear (on the same line, one is a scalar multiple of the other). For three vectors it generalises to coplanar." },
      ],
      "law-boundaries": [
        { q: "Why is det(A+B)=det(A)+det(B) false? Give a counterexample.",
          a: "Take A=B=I₂: det(A+B)=det(2I)=4, but det(A)+det(B)=1+1=2. Also U+V has det 3, not det U + det V = 2." },
        { q: "I and U=[[1,1],[0,1]] both have eigenvalue 1 (twice). Why are they not similar?",
          a: "Similarity preserves diagonalizability and eigenspace dimensions. For I, the λ=1 eigenspace is all of R² (GM=2) and it is diagonalizable; for U, U−I has rank 1 so the eigenspace is only span{(1,0)} (GM=1<AM=2), not diagonalizable — hence not similar." },
      ],
    },
  };
  for (const lang of ["zh", "en"]) {
    for (const a of window.LA_NOTES[lang]) {
      if (QUIZ[lang][a.id]) a.quiz = QUIZ[lang][a.id];
    }
  }
})();

/* ---------------------------------------------------------------------------
 * 共用小工具：讲义独立页（notes.html）用，主页不再渲染讲义。
 * 放在这里而不是各页各写一份，避免两处渲染逻辑漂移。
 * ------------------------------------------------------------------------- */

/** 取某个语言的讲义列表；语言未知时回落中文。 */
window.LA_NOTES.byLang = function (lang) {
  return window.LA_NOTES[lang] || window.LA_NOTES.zh;
};

/**
 * 行内数学切分：把一段文本切成 [{ text } | { tex }] 片段，只识别明确的数学 token
 * （坐标 [x]_B、下标 P_B / b₁、上标 A⁻¹ Aᵀ），中文与其它正文原样保留。
 * 纯函数，不碰 DOM，也不调 KaTeX —— 渲染层拿 tex 片段自己画，便于独立测试。
 */
window.LA_NOTES.splitInlineMath = function (text) {
  const src = String(text == null ? "" : text);
  // token 正则（按优先级）：坐标 [x]_B → P_{C←B} → P_B → b₁ → A⁻¹/Aᵀ
  const TOKEN = /\[([A-Za-z][₀₁₂₃₄ₙₖᵢⱼ]?)\]_(\{[A-Za-z]←[A-Za-z]\}|[A-Za-z])|\b([A-Za-z])_\{([A-Za-z]←[A-Za-z])\}|\b([A-Za-z])_([A-Za-z])(?![A-Za-z])|\b([A-Za-zλΣθασΔμ])([₀₁₂₃₄ₙₖᵢⱼₓᵣₘ]+)|\b([A-Za-zλΣθασΔμ])(⁻¹|ᵀ|²|ⁿ|ᵏ)/g;
  const sub = { "₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","ₙ":"n","ₖ":"k","ᵢ":"i","ⱼ":"j","ₓ":"x","ᵣ":"r","ₘ":"m" };
  const sup = { "⁻¹":"^{-1}","ᵀ":"^{\\mathsf T}","²":"^2","ⁿ":"^n","ᵏ":"^k" };
  const parts = [];
  let last = 0, m;
  const pushText = (t) => { if (t) { const p = parts[parts.length - 1]; if (p && p.text != null) p.text += t; else parts.push({ text: t }); } };
  while ((m = TOKEN.exec(src)) !== null) {
    pushText(src.slice(last, m.index));
    let tex;
    if (m[1] !== undefined) {                       // [x]_B / [x]_{C←B}
      const b = m[2].replace(/[{}]/g, "").replace("←", "\\leftarrow ");
      tex = "[" + m[1] + "]_" + (m[2].indexOf("←") >= 0 ? "{" + b + "}" : b);
    } else if (m[3] !== undefined) {                 // P_{C←B}
      tex = m[3] + "_{" + m[4].replace("←", "\\leftarrow ") + "}";
    } else if (m[5] !== undefined) {                 // P_B
      tex = m[5] + "_{" + m[6] + "}";
    } else if (m[7] !== undefined) {                 // b₁
      tex = m[7] + "_{" + m[8].split("").map((c) => sub[c] || c).join("") + "}";
    } else {                                          // A⁻¹ / Aᵀ
      tex = m[9] + sup[m[10]];
    }
    parts.push({ tex: tex });
    last = m.index + m[0].length;
  }
  pushText(src.slice(last));
  return parts;
};

/**
 * 关键词搜索：在标题 / tag / lead / blocks 文本 / 知识点名里找匹配。
 * 返回 [{ id, title, tag, lead, score }]，按相关度排序（标题命中排前面）。
 * 纯函数、不碰 DOM，tools/test_notes.js 里直接验证。
 */
// ---- 搜索展示辅助：高亮命中词 + 取正文命中片段 --------------------------
// 这几个函数单独暴露，tools/test_notes.js 无需 DOM 就能验证转义与高亮安全。
function _stripTags(s) {
  return String(s == null ? "" : s).replace(/<[^>]*>/g, " ");
}
function _decodeEntities(s) {
  return String(s == null ? "" : s)
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&rarr;/g, "→").replace(/&times;/g, "×")
    .replace(/&amp;/g, "&");
}
function _searchPlain(s) {
  return _decodeEntities(_stripTags(s)).replace(/\s+/g, " ").trim();
}
function _escHtml(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;")
    .replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function _escRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 纯文本高亮：先把文本按 HTML 转义，再用 <mark> 包住命中词（大小写不敏感）。 */
window.LA_NOTES.highlightText = function (text, query) {
  const raw = String(text == null ? "" : text);
  const q = String(query == null ? "" : query).trim();
  if (!q) return _escHtml(raw);
  const re = new RegExp(_escRe(q), "gi");
  let out = "", last = 0, m;
  while ((m = re.exec(raw))) {
    if (!m[0].length) { re.lastIndex++; continue; }
    out += _escHtml(raw.slice(last, m.index)) +
      "<mark class='search-mark'>" + _escHtml(m[0]) + "</mark>";
    last = m.index + m[0].length;
  }
  return out + _escHtml(raw.slice(last));
};

/** 带静态 HTML 标签的文本（如 lead 里的 <b>）高亮：只在文本节点里标，保留标签。 */
window.LA_NOTES.highlightHtml = function (html, query) {
  const src = String(html == null ? "" : html);
  if (!String(query == null ? "" : query).trim()) return src;
  return src.split(/(<[^>]+>)/g).map(function (part) {
    if (!part) return "";
    if (part.charAt(0) === "<" && part.charAt(part.length - 1) === ">") return part;
    return window.LA_NOTES.highlightText(part, query);
  }).join("");
};

/** 正文命中位置前后各取一段（默认 44 字符），两侧截断时加省略号。 */
window.LA_NOTES.searchSnippet = function (text, query, radius) {
  const plain = _searchPlain(text);
  const q = String(query == null ? "" : query).trim().toLowerCase();
  if (!plain || !q) return "";
  const low = plain.toLowerCase();
  const idx = low.indexOf(q);
  if (idx < 0) return "";
  const r = radius == null ? 44 : radius;
  let start = Math.max(0, idx - r);
  let end = Math.min(plain.length, idx + q.length + r);
  // 英文尽量别从单词中间切断（中文没有空格，保持原样）
  if (start > 0 && /[A-Za-z0-9]/.test(plain[start - 1]) && /[A-Za-z0-9]/.test(plain[start])) {
    const sp = plain.indexOf(" ", start);
    if (sp >= 0 && sp < idx) start = sp + 1;
  }
  if (end < plain.length && /[A-Za-z0-9]/.test(plain[end - 1]) && /[A-Za-z0-9]/.test(plain[end])) {
    const sp = plain.lastIndexOf(" ", end);
    if (sp > idx + q.length) end = sp;
  }
  return (start > 0 ? "…" : "") + plain.slice(start, end) + (end < plain.length ? "…" : "");
};

window.LA_NOTES.searchArticles = function (query, lang) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  const list = window.LA_NOTES.byLang(lang);
  // 知识点名 -> 讲义 id，方便把「地图上的名字」也算进搜索命中
  const topicName = {};
  const T = (window.LA_NOTES.TOPICS || {})[lang] || (window.LA_NOTES.TOPICS || {}).zh || [];
  for (const g of T) for (const it of (g.items || [])) if (it.id) topicName[it.id] = it.t;

  const blocksText = (blocks) => {
    let t = "";
    for (const b of blocks || []) {
      if (typeof b === "string") t += " " + _stripTags(b);
      else if (b.h) t += " " + _stripTags(b.h);
      else if (b.ul) t += " " + b.ul.map(_stripTags).join(" ");
      else if (b.formula) t += " " + b.formula;
      else if (b.tex) t += " " + b.tex;
      else if (b.tip) t += " " + _stripTags(b.tip);
    }
    return _decodeEntities(t);
  };
  // 片段优先从正文叙述里取（标题 / 段落 / 列表 / 提示），公式源码不作为展示片段。
  const proseText = (blocks) => {
    const bits = [];
    for (const b of blocks || []) {
      if (typeof b === "string") bits.push(b);
      else if (b.h) bits.push(b.h);
      else if (b.ul) bits.push.apply(bits, b.ul);
      else if (b.tip) bits.push(b.tip);
    }
    return bits.map(_searchPlain).filter(Boolean).join(" ");
  };
  const plain = (s) => _searchPlain(s).toLowerCase();
  const out = [];
  for (const a of list) {
    const title = plain(a.title), tag = plain(a.tag), lead = plain(a.lead);
    const name = plain(topicName[a.id] || "");
    const allBody = blocksText(a.blocks), body = allBody.toLowerCase();
    let score = 0;
    if (title.indexOf(q) >= 0) score += 100;
    if (name.indexOf(q) >= 0) score += 60;
    if (tag.indexOf(q) >= 0) score += 40;
    if (lead.indexOf(q) >= 0) score += 20;
    if (body.indexOf(q) >= 0) score += 10;
    if (!score) continue;
    let snippet = "";
    if (body.indexOf(q) >= 0) {
      const prose = proseText(a.blocks);
      if (prose.toLowerCase().indexOf(q) >= 0) {
        snippet = window.LA_NOTES.searchSnippet(prose, q);
      } else {
        snippet = window.LA_NOTES.searchSnippet(allBody, q);
      }
    }
    out.push({ id: a.id, title: a.title, tag: a.tag, lead: a.lead, score: score, snippet: snippet });
  }
  out.sort((x, y) => y.score - x.score);
  return out;
};

/** HTML 属性 / 文本转义：LaTeX 里常有 & < > 等字符，塞进 data-tex 前必须处理。 */
function _escAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;")
    .replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * 历史遗留的 {formula} 块是「半文本半数学」的 Unicode 串（中文说明 + 矩阵方言
 * [[a,b],[c,d]] + Unicode 上下标 + 希腊字母）。这里把它转成 LaTeX 交给 KaTeX，
 * 让老讲义的公式也能真正排版。转换规则在 tools/test_formula_tex.js 里对全部
 * 123 条唯一公式逐条验证过（KaTeX 严格模式零报错）。
 * 转换失败的概率已排除；万一 KaTeX 没加载，blocksHtml 仍保留原文兜底，不白屏。
 */
window.LA_NOTES.formulaToTex = function (src) {
  let s = String(src);
  s = s.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
  s = s.replace(/\\"/g, '"');                       // 英文引号 \" -> "（否则被当重音命令）

  // 阶段一：字符级替换（此后矩阵/根号里的内容也都已被处理，无需占位符）
  // 圆圈编号 ①②③ -> \text{1}（KaTeX 字体没有带圈字形）
  s = s.replace(/[①②③④⑤⑥]/g, (m) => "\\text{" + ("①②③④⑤⑥".indexOf(m) + 1) + "}");
  // 组合字符 x̂ / x̄ -> \hat{x} / \bar{x}
  s = s.replace(/([A-Za-z])\u0302/g, (m, c) => "\\hat{" + c + "}");
  s = s.replace(/([A-Za-z])\u0304/g, (m, c) => "\\bar{" + c + "}");

  // Unicode 上标：⁻¹ / ⁿ / ² 等；连续下标合并成一组（₂ₓ₂ -> _{2x2}，避免双下标报错）
  const sup = { "⁰":"0","¹":"1","²":"2","³":"3","ⁿ":"n","ᵏ":"k","ⁱ":"i","ᵣ":"r" };
  const sub = { "₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","ₙ":"n","ₖ":"k","ᵢ":"i","ⱼ":"j","ₓ":"x","ᵣ":"r","ₘ":"m" };
  s = s.replace(/⁻¹/g, "^{-1}").replace(/⁻(\d)/g, "^{-$1}").replace(/ᵀ/g, "^{\\mathsf T}");
  s = s.replace(/[⁰¹²³ⁿᵏⁱᵣ]/g, (m) => "^{" + (sup[m] || m) + "}");
  s = s.replace(/[₀₁₂₃₄ₙₖᵢⱼₓᵣₘ]+/g, (m) => "_{" + m.split("").map((c) => sub[c] || c).join("") + "}");

  // 希腊字母与运算符 -> LaTeX 控制序列，尾随空格避免与字母粘连（KaTeX 忽略命令后的空格）
  const sym = {
    "λ":"\\lambda ","μ":"\\mu ","Σ":"\\sum ","Π":"\\prod ","∏":"\\prod ","θ":"\\theta ","α":"\\alpha ",
    "σ":"\\sigma ","Δ":"\\Delta ","δ":"\\delta ","β":"\\beta ","ε":"\\epsilon ","φ":"\\phi ",
    "ω":"\\omega ","Ω":"\\Omega ","Γ":"\\Gamma ","γ":"\\gamma ","τ":"\\tau ","κ":"\\kappa ",
    "×":"\\times ","·":"\\cdot ","−":"-","≠":"\\ne ","≤":"\\le ","≥":"\\ge ","≪":"\\ll ","≫":"\\gg ",
    "⇒":"\\Rightarrow ","⟹":"\\Longrightarrow ","⇔":"\\iff ","⟺":"\\iff ","→":"\\to ","∈":"\\in ",
    "∉":"\\notin ","⊥":"\\perp ","∥":"\\parallel ","∩":"\\cap ","∪":"\\cup ","⊆":"\\subseteq ",
    "⊂":"\\subset ","∅":"\\emptyset ","⋯":"\\cdots ","…":"\\ldots ","∘":"\\circ ","∝":"\\propto ",
    "≈":"\\approx ","∼":"\\sim ","≅":"\\cong ","‖":"\\| ","∀":"\\forall ","∃":"\\exists ",
    "⟨":"\\langle ","⟩":"\\rangle ","⊕":"\\oplus ",
  };
  for (const k of Object.keys(sym).sort((a, b) => b.length - a.length)) s = s.split(k).join(sym[k]);
  s = s.replace(/½/g, "\\frac{1}{2} ").replace(/¼/g, "\\frac{1}{4} ").replace(/¾/g, "\\frac{3}{4} ");
  s = s.replace(/　/g, "\\quad ");                   // 全角空格 -> \quad

  // 函数名 -> \operatorname{}
  const opNames = ["nullity","diag","rank","det","adj","tr","dim","ker","im","span","proj","Nul","Col","Row","RREF","gcd"];
  opNames.forEach((f) => { s = s.replace(new RegExp("\\b" + f + "\\b", "g"), "\\operatorname{" + f + "}"); });

  // 阶段二：结构替换（矩阵 / 根号），内容已在阶段一处理完，回调里直接内联
  // 矩阵方言 [[a,b],[c,d]] -> pmatrix。原文是「外层一个 [，里面若干个 [行]」，行数不限（2/3 行都有）。
  const rowCells = (r) => r.split(",").map((x) => x.trim()).filter(Boolean).join(" & ");
  s = s.replace(/\[\s*((?:\[[^\]]*\]\s*,?\s*)+)\]/g, (m, inner) => {
    const rows = inner.match(/\[[^\]]*\]/g) || [];
    if (!rows.length) return m;
    const body = rows.map((r) => rowCells(r.slice(1, -1))).join("\\\\");
    return "\\begin{pmatrix}" + body + "\\end{pmatrix}";
  });

  // √(...) / √2 -> \sqrt{...}；平衡括号支持 √((tr A)² − 4 det A) 这种嵌套
  let out = "";
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== "√") { out += s[i]; continue; }
    let j = i + 1;
    while (j < s.length && /\s/.test(s[j])) j++;
    if (s[j] === "(") {
      let depth = 0, k = j;
      for (; k < s.length; k++) {
        if (s[k] === "(") depth++;
        else if (s[k] === ")") { depth--; if (depth === 0) break; }
      }
      if (depth === 0) { out += "\\sqrt{" + s.slice(j + 1, k) + "}"; i = k; continue; }
    }
    if (j < s.length && /[A-Za-z0-9]/.test(s[j])) { out += "\\sqrt{" + s[j] + "}"; i = j; continue; }
    out += "\\sqrt ";
  }
  return out;
};

/** 把一篇讲义的 blocks 渲染成 HTML（内容是自己写的静态文案，直接当 HTML 用）。 */
window.LA_NOTES.blocksHtml = function (blocks) {
  let html = "";
  const desmos = [];
  for (const b of blocks || []) {
    if (typeof b === "string") html += "<p>" + b + "</p>";
    else if (b.h) html += "<h4>" + b.h + "</h4>";
    else if (b.ul) html += "<ul>" + b.ul.map((x) => "<li>" + x + "</li>").join("") + "</ul>";
    // tex：交给 KaTeX 渲染的真实 LaTeX（notes-page.js 扫 [data-tex] 画出来）。
    // 和 formula 分开：formula 是历史遗留的 Unicode 手写式，直接当 LaTeX 会解析失败。
    else if (b.tex) {
      html += "<div class='note-formula note-tex' data-tex=\"" +
        _escAttr(b.tex) + "\">" + _escAttr(b.tex) + "</div>";
    }
    // formula：历史 Unicode 写法，转成 LaTeX 一起交给 KaTeX；原文留作 CDN 挂掉时的兜底。
    else if (b.formula) {
      const tex = window.LA_NOTES.formulaToTex(b.formula);
      html += "<div class='note-formula note-tex' data-tex=\"" +
        _escAttr(tex) + "\">" + _escAttr(b.formula) + "</div>";
    }
    else if (b.tip) html += "<div class='note-tip'>" + b.tip + "</div>";
    else if (b.desmos) {
      const idx = desmos.length;
      desmos.push(b.desmos);
      const cap = b.caption ? "<figcaption>" + b.caption + "</figcaption>" : "";
      html += "<figure class='desmos-fig'><div class='desmos-host' data-desmos-idx='" +
        idx + "'></div>" + cap + "</figure>";
    }
  }
  window.LA_NOTES._desmos = desmos;
  return html;
};

/* ---------------------------------------------------------------------------
 * 知识点清单（syllabus）：讲义首页那张「知识点地图」的单一数据源。
 *
 * 结构：{ zh: [组, ...], en: [组, ...] }，组 = { g: 组名, items: [知识点, ...] }，
 * 知识点 = { t: 名称, id: 对应讲义 id }，id 为 null 表示「这个知识点还没写」。
 *
 * 为什么要单独列一份，而不是直接拿文章目录当清单：
 *   目录只列「已经写了什么」，看不出「还缺什么」。这份清单按一门线代课的知识
 *   点铺开，已写的挂上 id 直接可点，缺口就显式摆在那里，读者一眼能看出覆盖面。
 *   新增讲义时把对应 id 填上即可（test_notes.js 会检查每篇文章都被清单收编）。
 *
 * 约定：id 与文章 id 一一对应、不重复；zh/en 两组结构、顺序、id 必须完全一致。
 * ------------------------------------------------------------------------- */
window.LA_NOTES.TOPICS = {
  zh: [
    { g: "Day 1 · 线性方程组与矩阵运算", items: [
      { t: "线性方程组与高斯消元", id: "linsys" },
      { t: "线性相关与线性无关", id: "lindep" },
      { t: "矩阵乘法为什么这样定义", id: "matmul" },
    ] },
    { g: "Day 2 · 行列式、可逆与 Cramer", items: [
      { t: "代数余子式与按行展开", id: "cofactor" },
      { t: "用行变换算行列式", id: "row-reduction" },
      { t: "LU 分解（含行变换 P）", id: "lu" },
      { t: "行列式的几何意义（面积 / 体积）", id: "det-geometry" },
      { t: "Cramer 法则", id: "cramer" },
      { t: "det = 0 为什么没有逆", id: "singular" },
      { t: "伴随矩阵与求逆公式", id: "adjugate" },
    ] },
    { g: "Day 3 · 向量空间、基、秩与变换", items: [
      { t: "向量空间与子空间", id: "vectorspace" },
      { t: "基与维数", id: "basis" },
      { t: "列空间 / 零空间 / 行空间", id: "spaces" },
      { t: "换基矩阵与坐标变换", id: "change-basis" },
      { t: "秩到底在说什么", id: "rank" },
      { t: "零空间与零度", id: "nullity" },
      { t: "秩-零度定理", id: "rank-nullity" },
      { t: "线性变换与矩阵表示", id: "transform" },
    ] },
    { g: "Day 4 · 特征值、重数与对角化", items: [
      { t: "特征值与特征向量的几何意义", id: "eigen" },
      { t: "特征方程", id: "charpoly" },
      { t: "代数重数 vs 几何重数", id: "mult" },
      { t: "手算特征值与特征向量", id: "eigen-howto" },
      { t: "相似矩阵", id: "similar" },
      { t: "对角化与 Aᵏ", id: "diagonalize" },
      { t: "复特征值与旋转", id: "complex-eigen" },
    ] },
    { g: "正交、最小二乘与矩阵分解", items: [
      { t: "点积、叉积与内积", id: "dot-product" },
      { t: "正交矩阵与刚性变换", id: "orthogonal" },
      { t: "正交投影与投影公式速查", id: "projection" },
      { t: "正交集与标准正交基", id: "orthonormal-basis" },
      { t: "Gram-Schmidt 正交化", id: "gram-schmidt" },
      { t: "正交补集", id: "orthogonal-complement" },
      { t: "四个基本子空间", id: "four-spaces" },
      { t: "最小二乘", id: "least-squares" },
      { t: "QR 分解", id: "qr-decomposition" },
      { t: "SVD 奇异值分解", id: "svd" },
    ] },
    { g: "拓展（不考）", items: [
      { t: "Jordan 形（拓展）", id: "jordan-form" },
      { t: "最小二乘应用实例", id: "ls-applications" },
      { t: "Markov 链与矩阵幂", id: "markov-chain" },
      { t: "Hill 密码（矩阵加密）", id: "hill-cipher" },
    ] },
    { g: "速查与复习", items: [
      { t: "公式合集：一张纸装下整门线代", id: "formulas" },
      { t: "定律边界与反例", id: "law-boundaries" },
      { t: "术语速查", id: "glossary" },
      { t: "更多练习题", id: "practice" },
      { t: "期末复习自查", id: "final-review" },
      { t: "期末模拟小测", id: "final-mock" },
    ] },
  ],
  en: [
    { g: "Day 1 · Linear systems & matrix operations", items: [
      { t: "Linear systems & Gaussian elimination", id: "linsys" },
      { t: "Linear dependence & independence", id: "lindep" },
      { t: "Why matrix multiplication works this way", id: "matmul" },
    ] },
    { g: "Day 2 · Determinants, inverses & Cramer", items: [
      { t: "Cofactors & Laplace expansion", id: "cofactor" },
      { t: "Computing det by row reduction", id: "row-reduction" },
      { t: "LU decomposition (with row-swap P)", id: "lu" },
      { t: "Geometric meaning of det (area / volume)", id: "det-geometry" },
      { t: "Cramer's rule", id: "cramer" },
      { t: "Why det = 0 kills the inverse", id: "singular" },
      { t: "Adjugate matrix & inverse formula", id: "adjugate" },
    ] },
    { g: "Day 3 · Vector spaces, bases, rank & transformations", items: [
      { t: "Vector spaces & subspaces", id: "vectorspace" },
      { t: "Basis & dimension", id: "basis" },
      { t: "Column / null / row space", id: "spaces" },
      { t: "Change-of-basis matrix & coordinates", id: "change-basis" },
      { t: "What rank really measures", id: "rank" },
      { t: "Null space & nullity", id: "nullity" },
      { t: "The rank-nullity theorem", id: "rank-nullity" },
      { t: "Linear maps & their matrices", id: "transform" },
    ] },
    { g: "Day 4 · Eigenvalues, multiplicities & diagonalization", items: [
      { t: "Geometry of eigenvalues & eigenvectors", id: "eigen" },
      { t: "The characteristic equation", id: "charpoly" },
      { t: "Algebraic vs geometric multiplicity", id: "mult" },
      { t: "Computing eigenvalues & eigenvectors", id: "eigen-howto" },
      { t: "Similar matrices", id: "similar" },
      { t: "Diagonalization & Aᵏ", id: "diagonalize" },
      { t: "Complex eigenvalues & rotations", id: "complex-eigen" },
    ] },
    { g: "Orthogonality, least squares & matrix decompositions", items: [
      { t: "Dot product, cross product & inner product", id: "dot-product" },
      { t: "Orthogonal matrices & rigid motions", id: "orthogonal" },
      { t: "Orthogonal projection", id: "projection" },
      { t: "Orthonormal sets & orthonormal bases", id: "orthonormal-basis" },
      { t: "Gram-Schmidt orthogonalization", id: "gram-schmidt" },
      { t: "Orthogonal complements", id: "orthogonal-complement" },
      { t: "The four fundamental subspaces", id: "four-spaces" },
      { t: "Least squares", id: "least-squares" },
      { t: "QR decomposition", id: "qr-decomposition" },
      { t: "SVD (singular value decomposition)", id: "svd" },
    ] },
    { g: "Enrichment (not examined)", items: [
      { t: "Jordan form (enrichment)", id: "jordan-form" },
      { t: "Least squares applications", id: "ls-applications" },
      { t: "Markov chains & matrix powers", id: "markov-chain" },
      { t: "Hill cipher (matrix encryption)", id: "hill-cipher" },
    ] },
    { g: "Reference & review", items: [
      { t: "Formula sheet: the whole course on one page", id: "formulas" },
      { t: "Law boundaries & counterexamples", id: "law-boundaries" },
      { t: "Glossary of terms", id: "glossary" },
      { t: "More practice sets", id: "practice" },
      { t: "Final exam self-check", id: "final-review" },
      { t: "Final mock quiz", id: "final-mock" },
    ] },
  ],
};
