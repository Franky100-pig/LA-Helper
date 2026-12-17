"use strict";
/* LA Helper 中英双语：字典 + 一键切换。
 *
 * 被 index.html 与 ai-help.html 共同加载，必须在 app.js / ai-help.js 之前。
 *
 * 用法：
 *   HTML:  data-i18n="key"                       -> 填 textContent
 *          data-i18n-html="key"                  -> 填 innerHTML（值里可带标签）
 *          data-i18n-attrs="title:k,placeholder:k" -> 填属性
 *   JS:    t("key")            /  t("key", {n: 3})   （{n} 会被替换）
 *
 * 约定：
 *   - 默认跟随浏览器语言；用户点过切换后以选择为准（localStorage["la-lang"]）。
 *   - 某个 key 在目标语言里缺失时回落到中文并 console.warn，绝不显示空白。
 */
window.LA_I18N = (function () {
  var STORE = "la-lang";
  var FALLBACK = "zh";

  var DICT = {
    zh: {
      // ---- 顶栏 ----
      "app.title": "LA Helper · 线性代数小算",
      "app.tagline": "本地运行 · 精确分数 · 可看计算步骤 · 学线代更顺手",
      "app.aiHelp": "AI Help",
      "app.langTip": "切换中文 / English",
      // 「更多工具」下拉：讲义 / AI 答疑 / 练习题库，各自独立页面
      "tools.label": "更多工具",
      "tools.notes": "线代小讲义",
      "tools.notesTip": "难点精讲与练习，独立页面",
      "tools.ai": "AI 答疑",
      "tools.aiTip": "用 AI 解答线代问题",
      "tools.practice": "练习题（LA-hw）",
      "tools.practiceTip": "带完整解答的线代作业题（新窗口打开 GitHub）",
      "theme.toLight": "浅色",
      "theme.toDark": "深色",
      "theme.tip": "切换深色 / 浅色模式",

      // ---- 操作区 ----
      "op.label": "操作",
      "op.multiply": "矩阵乘法 A×B",
      "op.add": "加法 A+B",
      "op.sub": "减法 A−B",
      "op.transpose": "转置 Aᵀ",
      "op.scalar": "标量乘 k·A（k 填在 B 左上角）",
      "op.inverse": "方阵求逆 A⁻¹",
      "op.left_inverse": "左逆",
      "op.right_inverse": "右逆",
      "op.pseudo_inverse": "伪逆 A⁺",
      "op.lu": "LU 分解",
      "op.solve": "增广矩阵求解 Ax=b",
      "op.transform": "线性变换 T(x) = A·x（x 填在 B）",
      "op.ref": "REF 行阶梯形",
      "op.rref": "RREF 最简行阶梯形",
      "op.det": "行列式 det(A)",
      "op.cofactor_matrix": "余子式矩阵 C &amp; 伴随矩阵 adj(A)",
      "op.rank": "秩 rank(A)",
      "op.eigen": "特征值 / 特征向量",
      "op.charpoly": "特征多项式 p(λ) = det(A − λI)",
      "op.gram_schmidt": "Gram-Schmidt 正交化",
      "op.qr": "QR 分解 A=QR",
      "op.diagonalize": "对角化 A=PDP⁻¹",
      "result.diagonalize": "对角化 A = P·D·P⁻¹",
      "result.diagP": "P（特征向量可逆阵）",
      "result.diagD": "D（特征值对角阵）",
      "result.diagPInv": "P⁻¹（逆矩阵）",
      "result.notDiagonalizable": "不可对角化：特征值几何重数不足",
      "detMethod.label": "det 算法",
      "detMethod.row_reduction": "行变换法（推荐）",
      "detMethod.cofactor": "代数余子式展开",
      "operand.left": "左操作数",
      "operand.right": "右操作数",
      "opt.showSteps": "显示步骤",
      "opt.showDecimals": "小数显示",
      "opt.luPivot": "用置换矩阵 P 做行变换（P 填在右操作数）",
      "btn.compute": "计算",

      // ---- 表达式 ----
      "expr.label": "表达式",
      "expr.placeholder": "inv(A) * B   或   det(A)   A^2   2*A - B",
      "btn.runExpr": "运行",
      "expr.available": "可用矩阵：{names}",

      // ---- 快捷键指南 ----
      "guide.summary": "快捷键指南（点开）",
      "guide.thSyntax": "写法",
      "guide.thMeaning": "含义",
      "guide.thOp": "下拉框里对应的操作",
      "guide.note": "可以连着写：<code>inv(A) * B - C</code>、<code>det(A * B)</code>、<code>3 * inv(A)</code>。<code>lu</code> / <code>solve</code> / <code>eigen</code> 的结果不止一项，只能单独使用。上面每一行都对应下拉框里的同一个操作，两条路算出来的结果完全一致。",
      "guide.rows": [
        ["A + B / A - B", "矩阵加减", "加法 / 减法"],
        ["A * B", "矩阵乘法", "矩阵乘法"],
        ["2 * A　A / 2", "标量乘 · 除以标量", "标量乘（k 写在式子里，不用填 B）"],
        ["inv(A)　A^-1", "方阵求逆", "方阵求逆"],
        ["A^2　A^0", "矩阵幂（A^0 为单位阵）", "—"],
        ["det(A)", "行列式（行变换法）", "行列式"],
        ["cofactor(A)", "行列式（代数余子式展开）", "行列式 + det 算法选「代数余子式展开」"],
        ["rank(A)", "秩", "秩"],
        ["ref(A)", "行阶梯形", "REF 行阶梯形"],
        ["T(A)　transpose(A)", "转置", "转置"],
        ["pinv(A)", "伪逆", "伪逆"],
        ["lu(A)　lu(A, P)", "LU 分解（默认不换行；给出 P 时算 PA=LU）", "LU 分解（不勾选＝不换行；勾选行变换后在右操作数填 P）"],
        ["solve(A, b)", "解 Ax = b", "增广矩阵求解"],
        ["eigen(A)", "特征值 / 特征向量", "特征值 / 特征向量"],
      ],

      // ---- 矩阵库 ----
      "lib.label": "矩阵库",
      "btn.settings": "设置",
      "btn.settingsTip": "设置 Gemini API Key",
      "btn.addMat": "＋ 新增",
      "settings.h3": "设置（Gemini API Key 仅存于本机浏览器）",
      "settings.apiKey": "API Key",
      "settings.apiKeyPh": "粘贴 aistudio.google.com 免费获取的 key",
      "settings.model": "模型",
      "settings.modelDefault": "gemini-2.5-flash（默认）",
      "btn.save": "保存",
      "settings.hint": "免费获取：https://aistudio.google.com → 左侧「Get API key」。密钥只存在你本地浏览器，不会上传到任何服务器（计算时仅直接发给 Google）。",

      // ---- 矩阵编辑面板 ----
      "mat.editing": "正在编辑",
      "btn.importImage": "从图片导入",
      "btn.rename": "改名",
      "btn.clear": "清空",
      "btn.delete": "删除",
      "dims.rows": "行",
      "dims.cols": "列",
      "dims.hint": "可从 Excel / 文本直接粘贴一整块数字",
      "preview.title": "预览",
      "preview.hint": "空格按 0 计算，灰字就是自动补的 0",

      // ---- 讲义 ----
      "notes.label": "线代难点小讲义",
      "notes.openAll": "查看全部讲义 →",
      "notes.pageTagline": "把最容易卡住的概念讲清楚；点左侧标题切换，链接可直接分享。",
      "notes.back": "← 返回计算器",
      "notes.listTitle": "全部讲义",
      "notes.catsTitle": "按知识点分类",
      "notes.backToCats": "← 返回分类",
      "notes.catHint": "选一个分类，只看这一类下的文章。",
      "notes.searchPh": "搜索讲义 / 知识点…",
      "notes.searchTitle": "搜索结果",
      "notes.searchClear": "清除搜索",
      "notes.searchCount": "找到 {n} 篇讲义",
      "notes.searchEmpty": "没有匹配的讲义，换个词试试。",
      "notes.searchHint": "搜标题、知识点、正文关键词",
      "notes.welcome": "欢迎查看小讲义！用最简单的语言讲述最抽象的知识",
      "notes.welcomeHint": "左侧选一个分类开始；每篇讲义的链接都可以直接分享。",
      "notes.oneArticle": "1 篇",
      "notes.nArticles": "篇",
      "notes.notFound": "没有这一篇（链接可能过时了）。",
      "notes.tryIt": "试一试 →",
      "notes.practice": "做配套练习 →",
      "notes.quizTitle": "自测：先自己想，再展开看答案",
      "notes.readCount": "已读 {n}/{m} 篇（按推荐路径）",
      "notes.readHint": "滑到文末自动打勾 ✓",
      "notes.readDone": "✓ 已读完，进度已保存",
      "notes.next": "下一篇：",
      // 首页「知识点地图」：已读 / 未读 / 待补三种状态 + 筛选
      "notes.mapNav": "知识点地图",
      "notes.mapTitle": "知识点清单：已写了什么、还缺什么",
      "notes.mapHint": "绿色 ✓ = 已读；虚线 = 还没写讲义。点任意知识点直接打开对应文章。",
      "notes.mapStats": "已覆盖 {n}/{m} 个知识点 · {u} 篇还没读 · {p} 个待补",
      "notes.mapComplete": "全部知识点已写完 · 慢慢读，读完打勾 ✓",
      "notes.mapAll": "全部",
      "notes.mapUnread": "还没读",
      "notes.mapPlanned": "待补",
      "notes.mapPlannedTip": "这个知识点还没写讲义",
      "notes.mapRead": "已读",
      "notes.mapSuggest": "想优先补哪一篇？提 Issue →",
      "notes.mapBack": "← 知识点地图",
      "desmos.noKey": "Desmos API key 未配置：在 web/desmos-config.js 填入你的免费 key（desmos.com/my-api），本地预览（file:// 或 localhost）可免 key 先看效果。",
      "desmos.loadFail": "Desmos 加载失败：需要联网，或检查 key 是否正确。",
      "desmos.noData": "（图形数据缺失）",
      "desmos.reset": "↺ 重置示例",
      "desmos.resetTitle": "回到这张图的初始示例",
      "learn.title": "我的学习进度",
      "learn.count": "学习路径已读 {n}/{m} 篇",
      "learn.resume": "继续读：{title} →",
      "learn.start": "从第一篇开始 →",
      "learn.done": "推荐路径已全部读完 ✓",
      "notes.askIssue": "这篇有疑问？提 Issue",
      "notes.askAi": "这篇有疑问？问 AI 助手",
      "notes.askAiPre": "我在读《{title}》这篇讲义，有个地方没懂：",
      "notes.issueTitle": "疑问 / 纠错",
      "notes.issueBody": "关于这篇讲义：\n\n",

      // ---- 常用计算 / 社区答疑 ----
      "home.quickTitle": "常用计算",
      "home.quickSub": "一键载入示例并算出结果",
      "footer.note": "遇到算不对、看不懂、或发现错误？",
      "footer.issue": "遇到问题或想纠错？在 LA-Helper 提 Issue →",
      "footer.issueLaHw": "作业相关？去 LA-hw 提 Issue →",

      // ---- 结果区 ----
      "splitter.tip": "拖动调整左右两栏宽度",
      "empty.lead": "填好矩阵，写个算式，或从上面选操作",
      "empty.sub": "结果会在这里显示，勾选“显示步骤”可看详细推导",
      "result.title": "结果",
      "result.steps": "计算步骤",
      "note.complexEigen": "复特征值：旋转藏在实矩阵里",
      "step.play": "播放",
      "step.pause": "暂停",
      "step.next": "下一步",
      "step.prev": "上一步",
      "step.first": "回到第一步",
      "step.showAll": "显示全部步骤",
      "result.lu": "LU 分解 &nbsp; P·A = L·U（默认 P = I，不做行变换）",
      "result.luP": "P（置换）",
      "result.luL": "L（单位下三角）",
      "result.luU": "U（上三角）",
      "result.solve": "求解结果：",
      "solve.unique": "唯一解",
      "solve.none": "无解",
      "solve.infinite": "无穷多解",
      "result.particular": "特解 x*",
      "result.nullBasis": "零空间基（自由变量：{vars}）",
      "result.computing": "计算中…",
      "result.noneOutput": "计算完成，无额外输出。",
      "result.timeout": "⚠️ 计算超时（>{sec}s），请减小矩阵规模或关闭「显示步骤」。",
      "result.failed": "⚠️ 请求失败：{err}",
      "inverse.none": "不存在：{note}",
      "cofactor.title": "余子式矩阵 C（C(i,j) = (−1)^(i+j)·M(i,j)）",
      "cofactor.adj": "伴随矩阵 adj(A) = Cᵀ",
      "cofactor.detHint": "det(A) = {det}；{tail}",
      "cofactor.invertible": "当 det(A) ≠ 0 时，A⁻¹ = adj(A) / det(A)。",
      "cofactor.singular": "（det = 0，矩阵不可逆，A⁻¹ 不存在）。",

      // ---- 新手引导 ----
      "guide.title": "第一次用？先载入一个示例",
      "guide.hint": "选好运算后点「载入示例」，矩阵会自动填好，直接点计算就能看到推导过程。",
      "btn.loadExample": "载入示例",
      "btn.loadExampleTip": "把当前运算的示例矩阵填进编辑区",
      "example.loaded": "已载入示例，改数字或直接点计算都行。",
      "startSingular": "为什么这个矩阵没有逆",
      "startCofactor": "用余子式算行列式",
      "startSolve": "解一个方程组",
      "btn.clear": "清空",
      "btn.clearTip": "清空编辑区（不影响已保存的进度设置）",

      // ---- 算完之后的讲义推荐 ----
      "article.why": "想知道为什么？读这篇有更深的理解",
      "article.read": "看讲义",
      "btn.resetProgress": "清空我的进度",
      "btn.resetProgressTip": "删掉这台设备上保存的矩阵与设置，回到全新状态",
      "progress.resetDone": "已清空本机保存的进度。",
      "eigen.title": "特征值 / 特征向量",
      "eigen.algebraic": "（代数重数 {n}",
      "eigen.geometric": "，几何重数 {n} → <span class=\"warn\">不可对角化</span>",
      "eigen.closeParen": "）",
      "eigen.block": "特征值",
      "eigen.exact": "精确值",
      "eigen.exactForm": "精确形式：{v}",
      "eigen.notDiag": "（不可对角化）",
      "result.charpoly": "特征多项式",
      "result.charpolyPoly": "展开形式 p(λ)",
      "result.charpolyFactored": "因式分解形式",
      "result.gramSchmidt": "Gram-Schmidt 正交化",
      "result.orthogonalBasis": "正交基 B（两两垂直）",
      "result.orthonormalQ": "标准正交基 Q（长度为 1）",
      "result.qr": "QR 分解",
      "result.qrQ": "Q：标准正交列",
      "result.qrR": "R：上三角矩阵",

      // ---- 引擎状态（静态预览版） ----
      "engine.loading": "正在加载计算引擎（首次约需十几秒，之后秒回）…",
      "engine.busy": "计算引擎加载中，请稍候…",
      "engine.trying": "正在连接计算引擎源（{host}）…",
      "engine.sympy": "引擎核心已连接，正在加载 SymPy 包（首次约 6 MB）…",
      "engine.ready": "计算引擎已就绪 · 本地 Python/SymPy（WebAssembly）",
      "engine.fail": "引擎加载失败：",
      "engine.allfail": "所有引擎源都连不上（{err}）。请检查网络后点下方按钮重试。",
      "engine.retry": "重新加载引擎",
      "engine.local": "本站",

      // ---- 编辑提示 / 报错 ----
      "msg.pasteShape": "已按粘贴内容识别为 {rows}×{cols}，共 {n} 个数",
      "msg.noNumbers": "剪贴板里没找到数字",
      "msg.pasteMismatch": "读到 {n} 个数：排不满当前的 {rows} 行，也不是方阵。请先在上面设置行列，或粘贴带换行的矩阵",
      "msg.pasteFilled": "已识别为 {rows}×{cols}，共 {n} 个数",
      "msg.noApiKey": "尚未配置 Gemini API Key，请点「设置」填入（免费，aistudio.google.com 获取）。",
      "msg.readFail": "读取失败",
      "msg.badModel": "模型名不合法：{model}（只允许字母、数字、. _ -）",
      "msg.network": "网络 / CORS 错误（{err}）。若浏览器拦截跨域请求，请改用桌面版。",
      "msg.http": "HTTP {status}：{detail}",
      "msg.geminiFormat": "Gemini 返回格式异常：{data}",
      "msg.badImageFmt": "不支持的图片格式：{ext}",
      "msg.engineNotReady": "计算引擎尚未就绪，请稍候再试（图片识别需在 Pyodide 静态版中使用）。",
      "msg.recognizing": "正在识别图片…",
      "msg.readImageFail": "读取图片失败：{err}",
      "msg.geminiFail": "调用 Gemini 失败：{err}",
      "photo.parseFail": "识别失败：解析异常",
      "photo.rawHint": "模型返回的原始文本（可据此手动填入）：",
      "photo.cannotParse": "无法解析出矩阵（请手动核对原始返回）",
      "msg.imported": "已从图片导入 {rows}×{cols} 矩阵，请核对后计算",
      "msg.added": "已新增 {name}",
      "msg.keepOne": "至少要保留一个矩阵",
      "msg.deleted": "已删除 {name}",
      "msg.cleared": "已清空 {name}",
      "msg.badName": "名称要以字母开头，最多 8 位字母或数字",
      "msg.dupName": "已经有一个叫 {name} 的矩阵了",
      "msg.renamed": "已改名为 {name}",
      "msg.settingsSaved": "设置已保存",
      "msg.resizedKeep": "已改为 {rows}×{cols}，原有数据保留",
      "msg.resized": "已改为 {rows}×{cols}",

      // ---- AI Help 页 ----
      "ai.title": "AI Help · 线代小助手",
      "ai.tagline": "免费模型直连答疑（Pollinations / Qwen3-8B / GLM-4-Flash 多线自动切换）· Key 只存本机",
      "ai.back": "← 返回",
      "ai.keyTitle": "先填 API Key",
      "ai.keyIntro": "现在<b>开箱即用</b>：内置公共线路，还配了一条免 Key 备用线路，<b>不用填 Key 就能直接提问</b>。想更稳定、更快或更私密，才需要填自己的 Key——支持 <b>sk-</b>（<a href=\"https://cloud.siliconflow.cn\" target=\"_blank\" rel=\"noopener\">SiliconFlow</a> 免费注册）和 GLM（<a href=\"https://open.bigmodel.cn\" target=\"_blank\" rel=\"noopener\">智谱</a>）两种。Key 只存在你本机浏览器，不上传任何服务器。",
      "ai.keyRoutes": "已内置多条线路并自动切换（SiliconFlow / GLM / 免 Key 备用），一条临时不可用会自动换下一条。想用自己的群共享线路：sk-endless-…（公网 endless）或 sk-omlx-…（校园局域网 aoody-oss-120b）。注意：没开 CORS 的网关、或 https 页面调 http 内网地址，浏览器会拦截，这类线路请用命令行工具。",
      "ai.keyPh": "选填：自己的 API Key（sk- 或 GLM，留空则用内置线路）",
      "ai.saveKey": "保存",
      "ai.noKey": "请先粘贴 Key。",
      "ai.askPh": "用中文问一个线代问题，例如：为什么 det(AB)=det(A)det(B)？",
      "ai.changeKey": "更换 Key",
      "ai.send": "提问",
      "ai.thinking": "AI 正在思考…",
      "ai.badKey": "Key 无效或已过期（{msg}），请重新填入。",
      "ai.rateLimited": "免费额度被限流了（429），稍等几秒再试一次。",
      "ai.error": "出错了：{msg}",
      "ai.allDown": "所有免费线路暂时都不可用（{msg}）。可以稍后再试，或点「更换 Key」填入自己的 Key。",
      "ai.corsHint": "提示：自建或群共享网关需要在响应里带 CORS 头（Access-Control-Allow-Origin）才能被网页直连，curl 调得通不代表浏览器能读。",
      "ai.mixedContent": "当前页面是 https，浏览器会拦截 http 的局域网接口（混合内容）。请改用本地 http 预览页打开。",
      "ai.empty": "（模型没有返回内容）",
      "ai.netError": "网络错误：{msg}（若网络正常仍失败，通常是该地址当前不可达，或平台没有开放 CORS）",
      "ai.storageWarn": "注意：当前浏览器无法长期保存 Key（可能是隐私模式或用 file:// 打开）。本次会话内可正常使用，刷新页面后需重新填写。",
      "ai.keyCleared": "已清除本机 Key，请重新填入。",
      "ai.sharedNote": "已内置公共 Key，还配了一条免 Key 的备用线路，直接用即可；三家线路会自动切换，想用自己申请的，点「更换 Key」。",
      "ai.sharedKeyDead": "公共 Key 暂时失效了（{msg}）。请填入你自己的免费 Key：cloud.siliconflow.cn → API Keys（sk- 开头），或 open.bigmodel.cn 的 GLM Key。",
      "ai.sharedRateLimited": "公共 Key 的免费额度暂时被打满了。稍等几分钟再试，或填入你自己的 Key。",
      "ai.count": "{n} / 500",
      "ai.newChat": "新话题",
      "ai.ctxHint": "已记住最近 {n}/{m} 轮对话，可继续追问",
      "ai.you": "你",
      "ai.aiLabel": "AI",
      "ai.systemPrompt": "你是 LA Helper 的线代学习小助手，面向高中生和大学生。用简洁、准确、循序渐进的中文回答线代问题，尽量给出关键步骤与直觉，必要时用 LaTeX 风格公式（行内 $...$，独立公式 $$...$$）。先给结论，再展开推导；除非用户要求更详细，否则回答控制在 600 字以内。",

      // ---- 使用人数页脚 ----
      "count.line": "{n} 人用 LA-Helper 学习线代",
      "count.lineOne": "{n} 人用 LA-Helper 学习线代",

      // ---- 导出 PDF ----
      "btn.exportPdf": "导出 PDF",
      "btn.exportPdfTip": "导出为 PDF：在打印对话框里把「目标 / 打印机」选成「存储为 PDF」，再点保存。",
      "print.brand": "LA Helper · 线性代数小算",
    },

    en: {
      // ---- header ----
      "app.title": "LA Helper · Linear Algebra Calculator",
      "app.tagline": "Runs locally · Exact fractions · Step-by-step · Made for learning",
      "app.aiHelp": "AI Help",
      "app.langTip": "Switch 中文 / English",
      // "More tools" dropdown: notes / AI help / practice, each on its own page
      "tools.label": "More tools",
      "tools.notes": "Study notes",
      "tools.notesTip": "Short articles on the tricky concepts",
      "tools.ai": "AI help",
      "tools.aiTip": "Ask an AI about linear algebra",
      "tools.practice": "Practice (LA-hw)",
      "tools.practiceTip": "Homework problems with full solutions (opens GitHub)",
      "theme.toLight": "Light",
      "theme.toDark": "Dark",
      "theme.tip": "Switch dark / light mode",

      // ---- operations ----
      "op.label": "Operation",
      "op.multiply": "Matrix product A×B",
      "op.add": "Addition A+B",
      "op.sub": "Subtraction A−B",
      "op.transpose": "Transpose Aᵀ",
      "op.scalar": "Scalar multiply k·A (k in B's top-left)",
      "op.inverse": "Inverse A⁻¹",
      "op.left_inverse": "Left inverse",
      "op.right_inverse": "Right inverse",
      "op.pseudo_inverse": "Pseudo-inverse A⁺",
      "op.lu": "LU decomposition",
      "op.solve": "Solve Ax=b (augmented)",
      "op.transform": "Linear transformation T(x) = A·x (x in B)",
      "op.ref": "REF (row echelon form)",
      "op.rref": "RREF (reduced row echelon form)",
      "op.det": "Determinant det(A)",
      "op.cofactor_matrix": "Cofactor matrix C &amp; adjugate adj(A)",
      "op.rank": "Rank rank(A)",
      "op.eigen": "Eigenvalues / eigenvectors",
      "op.charpoly": "Characteristic polynomial p(λ) = det(A − λI)",
      "op.gram_schmidt": "Gram-Schmidt orthogonalisation",
      "op.qr": "QR decomposition A=QR",
      "op.diagonalize": "Diagonalization A=PDP⁻¹",
      "result.diagonalize": "Diagonalization A = P·D·P⁻¹",
      "result.diagP": "P (modal matrix)",
      "result.diagD": "D (diagonal eigenvalue matrix)",
      "result.diagPInv": "P⁻¹ (inverse matrix)",
      "result.notDiagonalizable": "Not diagonalizable: deficient geometric multiplicity",
      "detMethod.label": "det method",
      "detMethod.row_reduction": "Row reduction (recommended)",
      "detMethod.cofactor": "Cofactor expansion",
      "operand.left": "Left operand",
      "operand.right": "Right operand",
      "opt.showSteps": "Show steps",
      "opt.showDecimals": "Show decimals",
      "opt.luPivot": "Use a permutation matrix P for row swaps (enter P as the right operand)",
      "btn.compute": "Compute",

      // ---- expression ----
      "expr.label": "Expression",
      "expr.placeholder": "inv(A) * B   or   det(A)   A^2   2*A - B",
      "btn.runExpr": "Run",
      "expr.available": "Matrices available: {names}",

      // ---- shortcut guide ----
      "guide.summary": "Shortcut guide (click to expand)",
      "guide.thSyntax": "Syntax",
      "guide.thMeaning": "Meaning",
      "guide.thOp": "Matching dropdown operation",
      "guide.note": "You can chain them: <code>inv(A) * B - C</code>, <code>det(A * B)</code>, <code>3 * inv(A)</code>. <code>lu</code> / <code>solve</code> / <code>eigen</code> return more than one thing, so use them on their own. Every row above maps to the same dropdown operation — both paths give identical results.",
      "guide.rows": [
        ["A + B / A - B", "Matrix add / subtract", "Addition / Subtraction"],
        ["A * B", "Matrix product", "Matrix product"],
        ["2 * A　A / 2", "Scalar multiply · divide by scalar", "Scalar multiply (k goes in the expression, no need to fill B)"],
        ["inv(A)　A^-1", "Inverse of a square matrix", "Inverse"],
        ["A^2　A^0", "Matrix power (A^0 is the identity)", "—"],
        ["det(A)", "Determinant (row reduction)", "Determinant"],
        ["cofactor(A)", "Determinant (cofactor expansion)", "Determinant + det method \"Cofactor expansion\""],
        ["rank(A)", "Rank", "Rank"],
        ["ref(A)", "Row echelon form", "REF (row echelon form)"],
        ["T(A)　transpose(A)", "Transpose", "Transpose"],
        ["pinv(A)", "Pseudo-inverse", "Pseudo-inverse"],
        ["lu(A)　lu(A, P)", "LU decomposition (no swaps by default; with P it computes PA=LU)", "LU decomposition (ticked row-swap option = enter P as right operand)"],
        ["solve(A, b)", "Solve Ax = b", "Solve Ax=b (augmented)"],
        ["eigen(A)", "Eigenvalues / eigenvectors", "Eigenvalues / eigenvectors"],
      ],

      // ---- matrix library ----
      "lib.label": "Matrix library",
      "btn.settings": "Settings",
      "btn.settingsTip": "Set the Gemini API key",
      "btn.addMat": "＋ New",
      "settings.h3": "Settings (the Gemini API key stays in this browser only)",
      "settings.apiKey": "API key",
      "settings.apiKeyPh": "Paste the free key from aistudio.google.com",
      "settings.model": "Model",
      "settings.modelDefault": "gemini-2.5-flash (default)",
      "btn.save": "Save",
      "settings.hint": "Get one free: https://aistudio.google.com → \"Get API key\" in the left sidebar. The key lives only in your browser and is never uploaded anywhere (it is sent straight to Google when computing).",

      // ---- matrix editor ----
      "mat.editing": "Editing",
      "btn.importImage": "Import from image",
      "btn.rename": "Rename",
      "btn.clear": "Clear",
      "btn.delete": "Delete",
      "dims.rows": "Rows",
      "dims.cols": "Cols",
      "dims.hint": "You can paste a whole block of numbers straight from Excel / text",
      "preview.title": "Preview",
      "preview.hint": "Blanks count as 0 — the grey digits are the auto-filled zeros",

      // ---- study notes ----
      "notes.label": "Linear algebra study notes",
      "notes.openAll": "Browse all articles →",
      "notes.pageTagline": "The concepts people get stuck on, explained. Click a title on the left to switch — links are shareable.",
      "notes.back": "← Back to calculator",
      "notes.listTitle": "All articles",
      "notes.catsTitle": "Browse by topic",
      "notes.backToCats": "← All topics",
      "notes.catHint": "Pick a topic to see only the articles under it.",
      "notes.searchPh": "Search notes / topics…",
      "notes.searchTitle": "Search results",
      "notes.searchClear": "Clear search",
      "notes.searchCount": "{n} notes found",
      "notes.searchEmpty": "No matching notes — try another word.",
      "notes.searchHint": "Search titles, topics, and body text",
      "notes.welcome": "Welcome! The most abstract ideas, told in the simplest language.",
      "notes.welcomeHint": "Pick a topic on the left to start — every article has a shareable link.",
      "notes.oneArticle": "1 article",
      "notes.nArticles": "articles",
      "notes.notFound": "No such article (the link may be out of date).",
      "notes.tryIt": "Try it →",
      "notes.practice": "Do the practice set →",
      "notes.quizTitle": "Self-check: think first, then expand for the answer",
      "notes.readCount": "{n}/{m} notes read (recommended path)",
      "notes.readHint": "Scroll to the end to mark it read ✓",
      "notes.readDone": "✓ Finished — progress saved",
      "notes.next": "Next: ",
      // Landing-page knowledge map: read / unread / planned states + filters
      "notes.mapNav": "Knowledge map",
      "notes.mapTitle": "Topic checklist: what's here, what's missing",
      "notes.mapHint": "A green ✓ means read; dashed = no article yet. Click any topic to open its article.",
      "notes.mapStats": "{n}/{m} topics covered · {u} unread · {p} planned",
      "notes.mapComplete": "All topics written · read them at your own pace, tick as you go ✓",
      "notes.mapAll": "All",
      "notes.mapUnread": "Not read yet",
      "notes.mapPlanned": "Planned",
      "notes.mapPlannedTip": "No article for this topic yet",
      "notes.mapRead": "Read",
      "notes.mapSuggest": "Which topic should come next? Open an Issue →",
      "notes.mapBack": "← Knowledge map",
      "desmos.noKey": "Desmos API key not set: put your free key in web/desmos-config.js (desmos.com/my-api). Local preview (file:// or localhost) works without a key.",
      "desmos.loadFail": "Desmos failed to load: check your internet connection or the API key.",
      "desmos.noData": "(figure data missing)",
      "desmos.reset": "↺ Reset",
      "desmos.resetTitle": "Reset to this figure's initial example",
      "learn.title": "My learning progress",
      "learn.count": "Learning path: {n}/{m} notes read",
      "learn.resume": "Continue: {title} →",
      "learn.start": "Start the path →",
      "learn.done": "Recommended path completed ✓",
      "notes.askIssue": "Stuck? Open an Issue",
      "notes.askAi": "Questions? Ask the AI tutor",
      "notes.askAiPre": "I am reading the note \"{title}\" and got stuck on:",
      "notes.issueTitle": "Question / correction",
      "notes.issueBody": "About this article:\n\n",

      // ---- common calculations / community Q&A ----
      "home.quickTitle": "Common calculations",
      "home.quickSub": "One tap: load an example and compute",
      "footer.note": "Something wrong, confusing, or a mistake you spotted?",
      "footer.issue": "Found a bug or have a question? Open an Issue on LA-Helper →",
      "footer.issueLaHw": "Homework? Open an Issue on LA-hw →",

      // ---- results ----
      "splitter.tip": "Drag to resize the two columns",
      "empty.lead": "Fill in a matrix, type an expression, or pick an operation above",
      "empty.sub": "Results appear here — tick \"Show steps\" to see the full derivation",
      "result.title": "Result",
      "result.steps": "Steps",
      "note.complexEigen": "Complex eigenvalues: rotation hiding in a real matrix",
      "step.play": "Play",
      "step.pause": "Pause",
      "step.next": "Next step",
      "step.prev": "Previous step",
      "step.first": "Back to first step",
      "step.showAll": "Show all steps",
      "result.lu": "LU decomposition &nbsp; P·A = L·U (default P = I, no row swaps)",
      "result.luP": "P (permutation)",
      "result.luL": "L (unit lower triangular)",
      "result.luU": "U (upper triangular)",
      "result.solve": "Solution: ",
      "solve.unique": "unique solution",
      "solve.none": "no solution",
      "solve.infinite": "infinitely many solutions",
      "result.particular": "Particular solution x*",
      "result.nullBasis": "Null-space basis (free variables: {vars})",
      "result.computing": "Computing…",
      "result.noneOutput": "Done — nothing extra to display.",
      "result.timeout": "⚠️ Timed out (>{sec}s). Try a smaller matrix or turn off \"Show steps\".",
      "result.failed": "⚠️ Request failed: {err}",
      "inverse.none": "Does not exist: {note}",
      "cofactor.title": "Cofactor matrix C (C(i,j) = (−1)^(i+j)·M(i,j))",
      "cofactor.adj": "Adjugate adj(A) = Cᵀ",
      "cofactor.detHint": "det(A) = {det}; {tail}",
      "cofactor.invertible": "when det(A) ≠ 0, A⁻¹ = adj(A) / det(A).",
      "cofactor.singular": "(det = 0 — the matrix is singular, so A⁻¹ does not exist).",
      "eigen.title": "Eigenvalues / eigenvectors",
      "eigen.algebraic": "(algebraic multiplicity {n}",
      "eigen.geometric": ", geometric multiplicity {n} → <span class=\"warn\">not diagonalisable</span>",
      "eigen.closeParen": ")",
      "eigen.block": "Eigenvalues",
      "eigen.exact": "Exact value",
      "eigen.exactForm": "Exact form: {v}",
      "eigen.notDiag": "(not diagonalisable)",
      "result.charpoly": "Characteristic polynomial",
      "result.charpolyPoly": "Expanded form p(λ)",
      "result.charpolyFactored": "Factored form",
      "result.gramSchmidt": "Gram-Schmidt orthogonalisation",
      "result.orthogonalBasis": "Orthogonal basis B (mutually perpendicular)",
      "result.orthonormalQ": "Orthonormal basis Q (unit length)",
      "result.qr": "QR decomposition",
      "result.qrQ": "Q: orthonormal columns",
      "result.qrR": "R: upper triangular",

      // ---- onboarding ----
      "guide.title": "First time here? Load an example",
      "guide.hint": "Pick an operation, then press \"Load example\" — the matrices fill themselves in, so you can hit Compute and watch the steps straight away.",
      "btn.loadExample": "Load example",
      "btn.loadExampleTip": "Fill the editor with a worked example for the selected operation",
      "example.loaded": "Example loaded. Tweak the numbers or just hit Compute.",
      "startSingular": "Why this matrix has no inverse",
      "startCofactor": "Determinant by cofactor expansion",
      "startSolve": "Solve a system of equations",
      "btn.clear": "Clear",
      "btn.clearTip": "Empty the editor (saved progress is not affected)",

      // ---- related article after a result ----
      "article.why": "Want to know why? Read this for a deeper insight",
      "article.read": "Read the note",
      "btn.resetProgress": "Reset my progress",
      "btn.resetProgressTip": "Delete the matrices and settings saved on this device and start fresh",
      "progress.resetDone": "Saved progress cleared.",

      // ---- engine status (static preview) ----
      "engine.loading": "Loading the compute engine (first time takes ~10s, then it is instant)…",
      "engine.busy": "Compute engine is still loading, please wait…",
      "engine.trying": "Connecting to a compute engine source ({host})…",
      "engine.sympy": "Engine core connected, loading SymPy (~6 MB first time)…",
      "engine.ready": "Engine ready · local Python/SymPy (WebAssembly)",
      "engine.fail": "Engine failed to load: ",
      "engine.allfail": "None of the engine sources are reachable ({err}). Check your network and retry with the button below.",
      "engine.retry": "Retry loading engine",
      "engine.local": "this site",

      // ---- editor messages / errors ----
      "msg.pasteShape": "Recognised {rows}×{cols} from the pasted block — {n} numbers",
      "msg.noNumbers": "No numbers found in the clipboard",
      "msg.pasteMismatch": "Read {n} numbers: they don't fill the current {rows} rows, and it isn't a square either. Set the rows/cols above first, or paste a matrix with line breaks.",
      "msg.pasteFilled": "Recognised {rows}×{cols} — {n} numbers",
      "msg.noApiKey": "No Gemini API key yet — click \"Settings\" and paste one (free from aistudio.google.com).",
      "msg.readFail": "Read failed",
      "msg.badModel": "Invalid model name: {model} (only letters, digits, . _ - allowed)",
      "msg.network": "Network / CORS error ({err}). If the browser blocks the cross-origin call, use the desktop edition instead.",
      "msg.http": "HTTP {status}: {detail}",
      "msg.geminiFormat": "Unexpected Gemini response: {data}",
      "msg.badImageFmt": "Unsupported image format: {ext}",
      "msg.engineNotReady": "The compute engine isn't ready yet — try again in a moment (image import needs the Pyodide static build).",
      "msg.recognizing": "Reading the image…",
      "msg.readImageFail": "Could not read the image: {err}",
      "msg.geminiFail": "Gemini call failed: {err}",
      "photo.parseFail": "Recognition failed: parsing error",
      "photo.rawHint": "Raw text returned by the model (fill it in by hand from this):",
      "photo.cannotParse": "No matrix could be parsed (check the raw response manually)",
      "msg.imported": "Imported a {rows}×{cols} matrix from the image — please check it before computing",
      "msg.added": "Added {name}",
      "msg.keepOne": "You need to keep at least one matrix",
      "msg.deleted": "Deleted {name}",
      "msg.cleared": "Cleared {name}",
      "msg.badName": "Names must start with a letter — up to 8 letters or digits",
      "msg.dupName": "There is already a matrix called {name}",
      "msg.renamed": "Renamed to {name}",
      "msg.settingsSaved": "Settings saved",
      "msg.resizedKeep": "Resized to {rows}×{cols} — existing values kept",
      "msg.resized": "Resized to {rows}×{cols}",

      // ---- AI Help page ----
      "ai.title": "AI Help · Linear algebra tutor",
      "ai.tagline": "Answers via free-tier models (Pollinations / Qwen3-8B / GLM-4-Flash, auto-fallback) · your key stays on this device",
      "ai.back": "← Back",
      "ai.keyTitle": "Enter your API key first",
      "ai.keyIntro": "Works <b>out of the box</b>: shared routes and a keyless backup line are built in — <b>you can ask right away without a key</b>. Only add your own key if you want it faster, steadier or more private — both <b>sk-</b> (free at <a href=\"https://cloud.siliconflow.cn\" target=\"_blank\" rel=\"noopener\">SiliconFlow</a>) and GLM (<a href=\"https://open.bigmodel.cn\" target=\"_blank\" rel=\"noopener\">Zhipu</a>) work. Your key stays in this browser and is never uploaded.",
      "ai.keyRoutes": "Several routes are built in and switch over automatically (SiliconFlow / GLM / keyless backup) — if one is down, the next is tried. To use your own group routes: sk-endless-… (public endless) or sk-omlx-… (campus LAN aoody-oss-120b). Note: browsers block gateways without CORS, and http LAN addresses on an https page — use the command-line tool for those.",
      "ai.keyPh": "Optional: your own key (sk- or GLM; leave blank for built-in routes)",
      "ai.saveKey": "Save",
      "ai.noKey": "Please paste a key first.",
      "ai.askPh": "Ask a linear algebra question, e.g. why is det(AB) = det(A)det(B)?",
      "ai.changeKey": "Change key",
      "ai.send": "Ask",
      "ai.thinking": "Thinking…",
      "ai.badKey": "Key is invalid or expired ({msg}) — please enter it again.",
      "ai.rateLimited": "Free-tier rate limit hit (429) — try again in a few seconds.",
      "ai.error": "Something went wrong: {msg}",
      "ai.allDown": "Every free route is temporarily unavailable ({msg}). Try again later, or press \"Change key\" and paste your own.",
      "ai.corsHint": "Note: a self-hosted or shared gateway must send CORS headers (Access-Control-Allow-Origin) for browser calls — working in curl does not mean a web page can read the response.",
      "ai.mixedContent": "This page is https, so the browser blocks plain-http LAN endpoints (mixed content). Open the local http preview instead.",
      "ai.empty": "(the model returned nothing)",
      "ai.netError": "Network error: {msg} (if your network is fine, the endpoint is usually unreachable or missing CORS headers)",
      "ai.storageWarn": "Note: this browser can't save the key permanently (private mode, or opened via file://). It works for this session, but you'll need to paste it again after a reload.",
      "ai.keyCleared": "Saved key cleared — please paste it again.",
      "ai.sharedNote": "A shared public key plus a keyless backup route are built in — just start asking. Routes switch over automatically; prefer your own? Press \"Change key\".",
      "ai.sharedKeyDead": "The shared public key stopped working ({msg}). Paste your own free key from cloud.siliconflow.cn → API Keys (starts with sk-), or a GLM key from open.bigmodel.cn.",
      "ai.sharedRateLimited": "The shared key's free quota is temporarily used up. Try again in a few minutes, or paste your own key.",
      "ai.count": "{n} / 500",
      "ai.newChat": "New topic",
      "ai.ctxHint": "Remembering the last {n}/{m} turns — keep asking",
      "ai.you": "You",
      "ai.aiLabel": "AI",
      "ai.systemPrompt": "You are LA Helper's linear algebra tutor for high-school and university students. Answer in English, concisely and accurately, building up step by step. Give the key steps and the intuition, and use LaTeX-style formulas when they help (inline $...$, display $$...$). Lead with the result, then show the derivation; unless asked for more detail, keep answers under 600 words.",

      // ---- usage footer ----
      "count.line": "{n} people used LA-Helper to learn LA",
      "count.lineOne": "{n} person used LA-Helper to learn LA",

      // ---- PDF export ----
      "btn.exportPdf": "Export PDF",
      "btn.exportPdfTip": "Export as PDF: in the print dialog choose \"Save as PDF\" as the destination, then save.",
      "print.brand": "LA Helper · Linear Algebra Calculator",
    },
  };

  function norm(l) { return l === "en" ? "en" : "zh"; }

  function stored() {
    try { return localStorage.getItem(STORE); } catch (_) { return null; }
  }

  /** 没手动选过时才跟随浏览器语言。 */
  function detect() {
    try {
      var nav = (navigator.languages && navigator.languages[0]) ||
                navigator.language || "";
      return /^zh/i.test(nav) ? "zh" : "en";
    } catch (_) { return FALLBACK; }
  }

  function get() {
    var s = stored();
    return (s === "zh" || s === "en") ? s : detect();
  }

  function set(l) {
    l = norm(l);
    try { localStorage.setItem(STORE, l); } catch (_) { /* 存不了就只本次生效 */ }
    return l;
  }

  function t(key, vars) {
    var lang = get();
    var s = DICT[lang] ? DICT[lang][key] : undefined;
    if (s == null) {
      s = DICT[FALLBACK][key];
      if (s != null && window.console) {
        console.warn("[i18n] missing '" + lang + "' translation for: " + key);
      }
    }
    if (s == null) { return key; }
    if (vars) {
      for (var k in vars) {
        s = s.split("{" + k + "}").join(String(vars[k]));
      }
    }
    return s;
  }

  function apply(root) {
    root = root || document;
    var lang = get();
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    document.documentElement.setAttribute("data-lang", lang);

    var nodes = root.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute("data-i18n"));
    }
    var htmlNodes = root.querySelectorAll("[data-i18n-html]");
    for (var j = 0; j < htmlNodes.length; j++) {
      htmlNodes[j].innerHTML = t(htmlNodes[j].getAttribute("data-i18n-html"));
    }
    var attrNodes = root.querySelectorAll("[data-i18n-attrs]");
    for (var k = 0; k < attrNodes.length; k++) {
      var spec = attrNodes[k].getAttribute("data-i18n-attrs") || "";
      var pairs = spec.split(",");
      for (var p = 0; p < pairs.length; p++) {
        var bits = pairs[p].split(":").map(function (x) { return x.trim(); });
        if (bits[0] && bits[1]) attrNodes[k].setAttribute(bits[0], t(bits[1]));
      }
    }
  }

  // 语言切换后需要重画动态内容（讲义 chips、结果区等）的回调。
  var listeners = [];
  function onChange(fn) { listeners.push(fn); }

  function switchTo(l) {
    l = set(l);
    apply(document);
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](l); } catch (e) { if (window.console) console.error(e); }
    }
    return l;
  }

  function toggle() { return switchTo(get() === "zh" ? "en" : "zh"); }

  /** 切换按钮上显示的是「点了会变成的那一种」。 */
  function toggleLabel() { return get() === "zh" ? "EN" : "中文"; }

  /**
   * 同步浏览器标签页标题。
   *
   * `<title>` 不是普通元素，apply() 扫不到它，所以切语言时不会跟着变 ——
   * 英文界面下标签页仍写着「LA Helper · 线性代数小算」。标题挂在标签上，
   * 一眼就能看到，比页面里任何一处文案都显眼，所以值得单独接。
   *
   * 讲义页会传自己的 key（标题随当前文章变化，见 notes-page.js）。
   */
  function syncDocTitle(key) {
    var s = key ? t(key) : "";
    if (s) document.title = s + " · LA Helper";
  }

  return {
    dict: DICT,
    get: get,
    set: set,
    t: t,
    apply: apply,
    onChange: onChange,
    switchTo: switchTo,
    toggle: toggle,
    toggleLabel: toggleLabel,
    syncDocTitle: syncDocTitle,
  };
})();
