"use strict";
/* Interactive Desmos figures inside the study notes.
 *
 * The figure definitions live on window.LA_NOTES._desmos (filled by notes.js'
 * blocksHtml) and each DOM node points at one of them via data-desmos-idx.
 *
 * The drawing engine is Desmos; the key comes from web/desmos-config.js.
 * Local preview (file:// or localhost) reuses Desmos' public demo key, but a
 * deployed site must supply its own free key.
 */
(function () {
  // Desmos' public demo key — for development / local preview only.
  // Production deployments must replace it with their own (desmos.com/my-api).
  var DEMO_KEY = "dcb31709b452b1cf9dc26972add0fda6";
  var apiPromise = null;

  function resolveKey() {
    var k = (window.LA_DESMOS_KEY || "").trim();
    if (k) return k;
    // Local preview (file:// or localhost) uses the demo key so you can see the
    // figures immediately; a real https deploy requires your own key.
    var proto = location.protocol, host = location.hostname;
    if (proto === "file:" || host === "localhost" || host === "127.0.0.1") {
      return DEMO_KEY;
    }
    return "";
  }

  function ensureApi() {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise(function (resolve, reject) {
      var key = resolveKey();
      if (!key) { reject(new Error("no-key")); return; }
      if (window.Desmos) { resolve(window.Desmos); return; }
      var s = document.createElement("script");
      s.src = "https://www.desmos.com/api/v1.5/calculator.js?apiKey=" +
        encodeURIComponent(key);
      s.async = true;
      s.onload = function () { resolve(window.Desmos); };
      s.onerror = function () { reject(new Error("load-failed")); };
      document.head.appendChild(s);
    });
    return apiPromise;
  }

  function t(key, fallback) {
    return (window.LA_I18N && window.LA_I18N.t)
      ? window.LA_I18N.t(key) : fallback;
  }

  // Desmos 会把 setMathBounds 给的数学范围直接铺满容器。当数学范围的宽高比
  // 与容器不一致时，x/y 单位长度就不等 —— 讲旋转、垂直、正交的图会把直角
  // 画成锐角。squareUnits:true 的图按容器实际宽高比重算横向范围，保持单位
  // 是正方形；纵向范围（也就是视野的「高度」）不动，内容不会被裁掉。
  function mathBounds(def, host) {
    var vp = def && def.viewport;
    if (!vp) return null;
    var b = {
      left: vp.xmin, right: vp.xmax,
      bottom: vp.ymin, top: vp.ymax
    };
    if (!def.squareUnits) return b;
    var r = host.getBoundingClientRect ? host.getBoundingClientRect() : null;
    var w = r && r.width, h = r && r.height;
    if (!w || !h) return b;                       // 隐藏元素：退回写死的范围
    var ySpan = b.top - b.bottom;
    var xSpan = ySpan * w / h;
    var cx = (b.left + b.right) / 2;
    var cy = (b.bottom + b.top) / 2;
    return {
      left: cx - xSpan / 2, right: cx + xSpan / 2,
      bottom: cy - ySpan / 2, top: cy + ySpan / 2
    };
  }

  function applyViewport(calc, def, host) {
    var b = mathBounds(def, host);
    if (b) calc.setMathBounds(b);
  }

  // 「↺ 重置示例」：把所有滑块恢复成初始值，并复位视窗。随便拖乱了，一键回到示例。
  function addReset(host, calc, def) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "desmos-reset";
    btn.textContent = t("desmos.reset", "↺ Reset");
    btn.setAttribute("title", t("desmos.resetTitle", "Reset to the example"));
    btn.addEventListener("click", function () {
      (def.expressions || []).forEach(function (e) {
        if (!e.slider) return;                         // 只有滑块需要复位
        var init = Object.assign({}, e);
        init.sliderBounds = init.slider;
        delete init.slider;
        calc.setExpression(init);                      // latex 里就是初始值，如 "b=1"
      });
      applyViewport(calc, def, host);
      btn.blur();
    });
    host.appendChild(btn);
  }

  // 图例：颜色条 + 一句话，紧贴在图形下方、正文说明上方，先告诉读者「什么颜色是什么」。
  function addLegend(host, def) {
    var lg = def && def.legend;
    if (!lg) return;
    var lang = (window.LA_I18N && window.LA_I18N.get) ? window.LA_I18N.get() : "zh";
    var items = lg[lang] || lg.zh;
    if (!items || !items.length) return;
    var fig = host.parentNode;
    if (!fig) return;
    var box = document.createElement("div");
    box.className = "desmos-legend";
    items.forEach(function (it) {
      var item = document.createElement("span");
      item.className = "desmos-legend-item";
      var sw = document.createElement("i");
      sw.className = "desmos-legend-swatch";
      var color = it[0], text = it[1], dashed = it[2];
      if (dashed) sw.style.borderTop = "3px dashed " + color;
      else sw.style.background = color;
      item.appendChild(sw);
      item.appendChild(document.createTextNode(text));
      box.appendChild(item);
    });
    var cap = fig.querySelector ? fig.querySelector("figcaption") : null;
    if (cap && cap.parentNode === fig) fig.insertBefore(box, cap);
    else fig.appendChild(box);
  }

  function mount(host) {
    var idx = parseInt(host.getAttribute("data-desmos-idx"), 10);
    var list = window.LA_NOTES && window.LA_NOTES._desmos;
    var def = list && list[idx];
    if (!def) {
      host.classList.add("desmos-empty");
      host.textContent = t("desmos.noData", "(figure data missing)");
      return;
    }
    ensureApi().then(function (Desmos) {
      var opts = Object.assign({
        keypad: false,
        expressions: true,
        settingsMenu: false,
        zoomButtons: true,
        lockViewport: false,
        border: true,
        expressionsTopbar: false,
        pointsOfInterest: false,
        expressionsCollapsed: true,
        qwertyKeyboard: false
      }, def.options || {});
      var calc = Desmos.GraphingCalculator(host, opts);
      (def.expressions || []).forEach(function (e, i) {
        var expr = Object.assign({ id: "e" + i }, e);
        if (expr.slider) { expr.sliderBounds = expr.slider; delete expr.slider; }
        calc.setExpression(expr);
      });
      applyViewport(calc, def, host);
      host._desmosCalc = calc;
      addReset(host, calc, def);
      addLegend(host, def);
    }).catch(function (err) {
      host.classList.add("desmos-missing");
      var msg = (err && err.message === "no-key")
        ? t("desmos.noKey", "Desmos API key not set.")
        : t("desmos.loadFail", "Desmos failed to load.");
      host.textContent = msg;
    });
  }

  function mountAll(root) {
    (root || document).querySelectorAll(".desmos-host[data-desmos-idx]")
      .forEach(function (host) {
        if (host._desmosCalc) return;
        mount(host);
      });
  }

  window.LA_DESMOS = {
    ensureApi: ensureApi,
    mountAll: mountAll,
    mount: mount
  };
})();
