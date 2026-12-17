/* 自学进度：纯本地（localStorage）记录读过的讲义，零账号、可随时清掉。
 *
 * 记录结构：{ read: { [noteId]: { t: 时间戳, zh: 标题, en: 标题 } } }
 * 标题双语都存一份——首页的「继续学习」条不需要加载 notes.js（主页不引它），
 * 也能按当前语言显示标题。
 *
 * 三个页面共同的使用方：
 *   - notes-page.js：renderArticle 时 markRead(id, title)
 *   - app.js（主页）：只读，渲染「继续学习」条
 * 依赖本文件的页面都必须先引 progress.js；调用方自行判断 window.LA_PROGRESS
 * 是否存在（vm 测试沙箱里不加载它）。
 */
(function () {
  "use strict";
  const KEY = "la-progress-v1";

  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const d = raw ? JSON.parse(raw) : null;
      if (d && typeof d === "object" && d.read && typeof d.read === "object") {
        return d;
      }
    } catch (e) { /* 损坏 / 隐私模式：当空白处理 */ }
    return { read: {} };
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 忽略 */ }
  }

  function isRead(id) {
    return !!(data.read && data.read[id]);
  }

  /** 标记已读；首次标记时广播 la-progress 事件（侧栏 ✓、首页进度条据此刷新）。 */
  function markRead(id, titleZh, titleEn) {
    if (!id || isRead(id)) return false;
    data.read[id] = { t: Date.now(), zh: titleZh || "", en: titleEn || "" };
    save();
    try {
      window.dispatchEvent(new CustomEvent("la-progress"));
    } catch (e) { /* 极老浏览器没有 CustomEvent，忽略即可 */ }
    return true;
  }

  /** 已读 id 列表。 */
  function readIds() {
    return Object.keys(data.read || {});
  }

  /** 最近一次读的篇目（含双语标题）；没读过返回 null。 */
  function lastRead() {
    let best = null;
    for (const id of Object.keys(data.read || {})) {
      const e = data.read[id];
      if (!best || (e.t || 0) > (best.e.t || 0)) best = { id: id, e: e };
    }
    return best ? { id: best.id, t: best.e.t, zh: best.e.zh, en: best.e.en } : null;
  }

  /**
   * 页面是否滑到文末（留 60px 容差）。抽出来是为了能脱离 DOM 单测边界值：
   * 讲义的「滑到底才打勾」靠它判定，短讲义（无滚动条）也返回 true。
   * 参数即浏览器滚动坐标，调用方从 window / documentElement 取好传进来。
   */
  function atBottom(scrollY, innerHeight, scrollHeight) {
    // 内容完全装得下（无滚动条）：一打开就算读完。
    if (scrollHeight <= innerHeight) return true;
    // 还在顶部但内容比视口高：无论如何不算读完，别让容差把「略高一屏」误判掉。
    if (scrollY <= 0) return false;
    // 有滚动空间且已滚动：留 60px 容差，避免字体/图片加载差几像素打不了勾。
    return scrollY + innerHeight >= scrollHeight - 60;
  }

  window.LA_PROGRESS = { isRead: isRead, markRead: markRead, readIds: readIds,
    lastRead: lastRead, atBottom: atBottom };
})();

/* ---------------------------------------------------------------------------
 * 学习路径：推荐的阅读顺序（不含 glossary / practice）。「下一篇」推荐和首页
 * 的进度条都按这条路径走。放在 progress.js 而不是 notes.js，是因为主页不加载
 * notes.js，但进度条要用它。顺序即教学顺序：Day 1 线性方程组与矩阵运算 →
 * Day 2 行列式、可逆与伴随 → Day 3 空间、基、秩与线性变换 →
 * Day 4 特征值、重数与对角化 → 正交、最小二乘与矩阵分解。
 * ------------------------------------------------------------------------- */
(function () {
  "use strict";
  const PATH = [
    // Day 1 · 线性方程组与矩阵运算
    "linsys", "lindep", "matmul",
    // Day 2 · 行列式、可逆与伴随
    "cofactor", "row-reduction", "lu", "det-geometry", "cramer", "singular", "adjugate",
    // Day 3 · 向量空间、基、秩与线性变换
    "vectorspace", "basis", "spaces", "change-basis",
    "rank", "nullity", "rank-nullity", "transform",
    // Day 4 · 特征值、重数与对角化
    "eigen", "charpoly", "mult", "eigen-howto", "similar", "diagonalize", "complex-eigen",
    // 正交与最小二乘、矩阵分解
    "dot-product", "orthogonal", "projection", "orthonormal-basis", "gram-schmidt",
    "orthogonal-complement", "four-spaces", "least-squares", "qr-decomposition", "svd",
  ];

  /** 路径上 id 的下一篇；路径尽头或不在路径上时返回 null。 */
  function nextInPath(id) {
    const i = PATH.indexOf(id);
    if (i < 0 || i + 1 >= PATH.length) return null;
    return PATH[i + 1];
  }

  window.LA_PROGRESS.PATH = PATH;
  window.LA_PROGRESS.nextInPath = nextInPath;
})();
