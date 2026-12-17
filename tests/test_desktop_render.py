"""Headless render tests for the desktop (tkinter) edition.

The desktop UI imports tkinter, which is unavailable in CI / headless runs.
We stub the tkinter package with a recursive Stand-in so the real
``render_result`` logic can be exercised and asserted on.

These tests guarantee the desktop output stays friendly and in sync with the
web edition: stacked fractions / radicals for exact forms, a prominent decimal
``≈`` only when it actually helps, clean decimals for unwieldy exact forms, and
no raw ``sqrt`` / ``**`` / ``I`` leaking into the text.
"""
import sys
import types


class _Stub:
    """Recursive module stand-in: any attribute is a fresh class (so it can be
    used as a base class) and the top-level submodules chain further."""

    def __init__(self):
        self._c = {}

    def __getattr__(self, name):
        if name not in self._c:
            self._c[name] = type(name, (), {})
        return self._c[name]


_tk = _Stub()
sys.modules["tkinter"] = _tk
for _sub in ("font", "ttk", "scrolledtext", "simpledialog", "messagebox", "filedialog"):
    _s = _Stub()
    _tk._c[_sub] = _s
    sys.modules["tkinter." + _sub] = _s

from core import engine  # noqa: E402
import desktop.app as app_mod  # noqa: E402


class _FakeText:
    def __init__(self):
        self.lines = []

    def config(self, *a, **k):
        pass

    def delete(self, *a, **k):
        self.lines = []

    def insert(self, *a, **k):
        if a:
            self.lines.append(a[0])


class _Harness(app_mod.LAApp):
    def __init__(self, dec=False):
        self.out = _FakeText()
        self.dec_var = types.SimpleNamespace(get=lambda: dec)
        self._captured = []

    def _write(self, text, tag=None):
        self._captured.append(text)

    def _fit_result_height(self):
        pass

    def lines(self):
        return self._captured

    @classmethod
    def render(cls, A, op="eigen", dec=False, show_steps=False):
        res = engine.dispatch({"op": op, "A": A, "showSteps": show_steps})
        h = cls(dec)
        h.render_result(res)
        return h._captured


def test_readable_exact_shows_fraction_and_approx():
    out = _Harness.render([[1, 1], [1, 0]])
    text = "\n".join(out)
    assert "λ = 1/2 - √5/2" in text
    assert "≈ -0.6180" in text          # decimal shown for a radical form
    assert "1/2 + √5/2" in text


def test_pure_imaginary_unit_has_no_pointless_approx():
    out = _Harness.render([[0, -1], [1, 0]])
    text = "\n".join(out)
    assert "λ = i" in text
    assert "λ = -i" in text
    # no noisy "≈ 1.0*i" next to a value that is already clear
    assert "≈ 1.0*i" not in text
    assert "≈ -1.0*i" not in text


def test_unwieldy_exact_falls_back_to_decimal_without_sqrt_noise():
    out = _Harness.render([[3, 5, 6], [2, 6, 7], [1, 4, 7]])
    text = "\n".join(out)
    assert "λ = 1.93005" in text
    assert "λ = 13.3315" in text
    # the monster Cardano form must never reach the user as raw text
    assert "sqrt" not in text
    assert "**" not in text
    assert "I" not in text


def test_ref_steps_render_cleanly():
    out = _Harness.render([[2, 1, 1], [4, 1, 3], [-2, 2, 1]], op="ref", show_steps=True)
    text = "\n".join(out)
    assert "计算步骤" in text
    assert "R2 ← R2 − 2·R1" in text     # fractions + unicode minus, no **/sqrt
    assert "**" not in text
    # 每个步骤后面跟着"这一步做完之后的矩阵"（缩进的矩阵行）
    assert any(ln.startswith("   [") for ln in out)
    # 最后一步的快照就是 REF 结果：[2 1 1] / [0 -1 1] / [0 0 5]
    assert "5]" in text


def test_lu_matrices_show_fractions_not_sqrt():
    # Default LU does not pivot; this matrix keeps a nonzero pivot at every
    # step and still produces exact fractions (1/2) in L and U.
    out = _Harness.render([[2, 1, 1], [1, 3, 2], [4, 1, 0]], op="lu")
    text = "\n".join(out)
    assert "1/2" in text                  # exact fraction preserved
    assert "L（单位下三角）" in text


# ---------------------------------------------------------------------------
# 深 / 浅色主题：两套调色板、可切换、并持久化到设置文件。
# 只挂载主题相关方法，避免构建整个 UI（tkinter 在无显示环境下不可用）。
# ---------------------------------------------------------------------------
class _FakeRoot:
    def configure(self, **k):
        pass

    def tk_setPalette(self, **k):
        pass


class _Noop:
    def __getattr__(self, name):
        return lambda *a, **k: None


class _FakeTTK:
    def Style(self):
        return _Noop()


class _ThemeHarness:
    _style = app_mod.LAApp._style
    apply_theme = app_mod.LAApp.apply_theme
    _refresh_widget_colors = app_mod.LAApp._refresh_widget_colors
    _sync_theme_btn = app_mod.LAApp._sync_theme_btn
    toggle_theme = app_mod.LAApp.toggle_theme

    def __init__(self):
        self.root = _FakeRoot()
        self._btn = None
        self.theme_btn_var = types.SimpleNamespace(
            set=lambda v: setattr(self, "_btn", v))


def test_theme_has_both_palettes_with_white_light(monkeypatch, tmp_path):
    monkeypatch.setattr(app_mod, "ttk", _FakeTTK())
    monkeypatch.setattr(app_mod, "CONFIG_PATH", str(tmp_path / "s.json"))
    h = _ThemeHarness()
    h._style()
    pal = h._palettes
    assert set(pal) == {"dark", "light"}
    for p in pal.values():
        for key in ("bg", "panel", "text", "muted", "accent", "field"):
            assert key in p
    # 浅色 = 纯白底；文本框底色要略深一点，否则白底白框看不见
    assert pal["light"]["bg"] == "#ffffff"
    assert pal["light"]["field"] != "#ffffff"
    assert pal["light"]["text"] != "#000000"


def test_theme_defaults_dark_then_toggles_and_persists(monkeypatch, tmp_path):
    import json
    monkeypatch.setattr(app_mod, "ttk", _FakeTTK())
    cfg = tmp_path / "s.json"
    monkeypatch.setattr(app_mod, "CONFIG_PATH", str(cfg))

    h = _ThemeHarness()
    h._style()
    assert h.theme == "dark"
    assert h.colors["bg"] == "#1e262e"
    assert h._btn == "浅色"                       # 深色时按钮提示可切到浅色

    h.toggle_theme()
    assert h.theme == "light"
    assert h.colors["bg"] == "#ffffff"
    assert h._btn == "深色"
    assert json.loads(cfg.read_text())["theme"] == "light"   # 已持久化

    h.toggle_theme()
    assert h.theme == "dark"
    assert json.loads(cfg.read_text())["theme"] == "dark"


def test_theme_restored_from_settings(monkeypatch, tmp_path):
    monkeypatch.setattr(app_mod, "ttk", _FakeTTK())
    cfg = tmp_path / "s.json"
    cfg.write_text('{"theme": "light"}', encoding="utf-8")
    monkeypatch.setattr(app_mod, "CONFIG_PATH", str(cfg))
    h = _ThemeHarness()
    h._style()
    assert h.theme == "light"
    assert h.colors["bg"] == "#ffffff"


# ---------------------------------------------------------------------------
# 行列式的算法选择：下拉框里仍是「行列式」，旁边的算法下拉决定发哪个 op。
# 只挂「下拉 -> op」这段纯逻辑，避免构建窗口。
# ---------------------------------------------------------------------------
class _FakeVar:
    def __init__(self, v):
        self._v = v

    def get(self):
        return self._v


class _DetHarness:
    _op_key = app_mod.LAApp._op_key
    _det_op = app_mod.LAApp._det_op
    _det_label = app_mod.LAApp._det_label
    compute_dropdown = app_mod.LAApp.compute_dropdown
    save_progress = app_mod.LAApp.save_progress

    def __init__(self, method):
        self.op_cb = types.SimpleNamespace(
            current=lambda: [k for k, _ in app_mod.OPS].index("det"))
        self.det_method_var = _FakeVar(method)
        self.steps_var = _FakeVar(True)
        self.left_var = _FakeVar("A")
        self.right_var = _FakeVar("A")
        self.model = app_mod.LibraryModel()

    def render_result(self, res):
        pass


def _catch_payload(monkeypatch):
    seen = {}
    # 进度保存会写 ~/.la_helper_settings.json，测试里必须挡掉 —— 否则每次跑测试
    # 都在动开发者真实的设置文件（还会顺手抹掉 theme / api_key）。
    monkeypatch.setattr(app_mod, "save_settings", lambda d: None)
    monkeypatch.setattr(app_mod, "load_settings", lambda: {})

    def fake_dispatch(payload):
        seen.clear()
        seen.update(payload)
        return {"ok": True, "type": "scalar", "value": "0", "steps": []}

    monkeypatch.setattr(app_mod.engine, "dispatch", fake_dispatch)
    return seen


def test_det_method_dropdown_selects_the_op(monkeypatch):
    seen = _catch_payload(monkeypatch)
    _DetHarness("代数余子式展开").compute_dropdown()
    assert seen["op"] == "det_cofactor"
    _DetHarness("行变换法（推荐）").compute_dropdown()
    assert seen["op"] == "det"


def test_det_op_falls_back_to_row_reduction():
    assert _DetHarness("代数余子式展开")._det_op() == "det_cofactor"
    assert _DetHarness("行变换法（推荐）")._det_op() == "det"
    assert _DetHarness("??")._det_op() == "det"      # 未知文本退回默认

