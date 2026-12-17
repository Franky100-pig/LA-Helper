"""Dispatch an operation to the core modules; produce a JSON-friendly result."""
from .matrix import Matrix
from . import i18n
from . import ops, inverse as inv_mod, lu as lu_mod, solve, det_rank, eigen as eig_mod, transform as transform_mod, ortho

# Hard upper bound on input size: exact arithmetic on a 100x100 would happily
# burn the (single-threaded) server for minutes.
MAX_DIM = 16


def _mat(M):
    return M.to_list()


def _parse(name, data, allow_symbols=False):
    """Parse + validate one matrix. Returns (Matrix, error_message)."""
    try:
        M = Matrix(data, allow_symbols=allow_symbols)
    except Exception as e:
        return None, i18n.tr("err.engine.parse", name=name, detail=e)
    if M.is_empty():
        return None, i18n.tr("err.engine.empty", name=name)
    if M.rows > MAX_DIM or M.cols > MAX_DIM:
        return None, i18n.tr("err.engine.too_big", name=name,
                             rows=M.rows, cols=M.cols, limit=MAX_DIM)
    return M, None


def dispatch(req):
    """Single entry point shared by the local server and the Pyodide bridge.

    A request either carries ``op`` (the dropdown path) or ``expr`` (the
    expression shortcut). Both funnel into the same underlying operations, so
    the two paths can never drift apart.

    ``req["lang"]`` ("zh" / "en") decides the language of every step and error
    this call produces. It is read here, once, before any work starts — see
    core/i18n.py for why the language is module-level rather than a parameter.
    Callers that omit it get the previous behaviour (Chinese).
    """
    if not isinstance(req, dict):
        return {"ok": False, "error": i18n.tr("err.engine.bad_request")}
    i18n.set_lang(req.get("lang"))
    show_steps = bool(req.get("showSteps", True))
    if req.get("expr"):
        from . import expr as expr_mod          # local import: expr imports us
        return expr_mod.evaluate(req["expr"], req.get("matrices") or {},
                                 show_steps=show_steps)
    return compute(req.get("op"), req.get("A"), req.get("B"), show_steps)


def compute(op, A_data, B_data=None, show_steps=True, allow_symbols=False):
    """Run one dropdown operation and return a JSON-friendly result dict.

    The desktop app calls this directly (it has no language switcher, so the
    engine keeps its default Chinese); the web editions go through
    :func:`dispatch`, which sets the language from the request first.

    Never raises: a bad matrix or a failed operation comes back as
    ``{"ok": False, "error": …}``, because every caller is a UI.
    """
    try:
        A, err = _parse("A", A_data, allow_symbols)
        if err:
            return {"ok": False, "error": err}

        need_B = op in ("add", "sub", "multiply", "solve", "scalar", "transform")
        if need_B and B_data is None:
            return {"ok": False, "error": i18n.tr("err.engine.needs_b")}

        def B_matrix():
            return _parse("B", B_data, allow_symbols)

        if op in ("add", "sub", "multiply"):
            B, err = B_matrix()
            if err:
                return {"ok": False, "error": err}
            R = {"add": ops.add, "sub": ops.sub, "multiply": ops.mul}[op](A, B)
            return {"ok": True, "type": "matrix", "data": _mat(R), "steps": []}
        elif op == "scalar":
            B, err = B_matrix()
            if err:
                return {"ok": False, "error": err}
            if B.shape != (1, 1):
                return {"ok": False,
                        "error": i18n.tr("err.engine.scalar_needs_1x1")}
            R = ops.scalar_mul(A, B.data[0][0])
            return {"ok": True, "type": "matrix", "data": _mat(R), "steps": []}
        elif op == "transpose":
            R = ops.transpose(A)
            return {"ok": True, "type": "matrix", "data": _mat(R), "steps": []}
        elif op == "inverse":
            # 奇异矩阵没有逆。这不是「出错」，而是一个值得讲清楚的结果，
            # 所以走和 left/right inverse 一样的 inverse_status 通道，
            # 而不是把 ValueError 的英文原文抛给界面。
            # 用 determinant 判奇异（方阵 det=0 等价于不可逆），不新增公开 API。
            if not A.is_square():
                return {"ok": False,
                        "error": i18n.tr("err.engine.inverse_needs_square",
                                       rows=A.rows, cols=A.cols)}
            d, _ = det_rank.determinant(A, record_steps=False)
            if d == 0:
                return {"ok": True, "type": "inverse_status", "exists": False,
                        "note": i18n.tr("note.engine.det_zero"),
                        "steps": []}
            R, steps = inv_mod.inverse(A, record_steps=show_steps)
            return {"ok": True, "type": "matrix", "data": _mat(R), "steps": steps}
        elif op == "left_inverse":
            R, note = inv_mod.left_inverse(A, record_steps=show_steps)
            if R is None:
                return {"ok": True, "type": "inverse_status",
                        "exists": False, "note": note, "steps": []}
            return {"ok": True, "type": "matrix", "data": _mat(R),
                    "steps": (note if show_steps else [])}
        elif op == "right_inverse":
            R, note = inv_mod.right_inverse(A, record_steps=show_steps)
            if R is None:
                return {"ok": True, "type": "inverse_status",
                        "exists": False, "note": note, "steps": []}
            return {"ok": True, "type": "matrix", "data": _mat(R),
                    "steps": (note if show_steps else [])}
        elif op == "pseudo_inverse":
            R, steps = inv_mod.pseudo_inverse(A, record_steps=show_steps)
            return {"ok": True, "type": "matrix", "data": _mat(R), "steps": steps}
        elif op == "lu":
            P_in = None
            if B_data is not None:
                P_in, err = _parse("P", B_data, allow_symbols)
                if err:
                    return {"ok": False, "error": err}
            try:
                P, L, U, swaps, steps = lu_mod.lu_decomposition(
                    A, pivot=False, record_steps=show_steps, P_in=P_in)
            except lu_mod.LuError as e:
                return {"ok": False, "error": str(e)}
            return {"ok": True, "type": "lu",
                    "P": _mat(P), "L": _mat(L), "U": _mat(U), "steps": steps}
        elif op == "solve":
            B, err = B_matrix()
            if err:
                return {"ok": False, "error": err}
            sol = solve.solve_augmented(A, B, record_steps=show_steps)
            return {"ok": True, "type": "solve",
                    "status": sol["status"],
                    "particular": _mat(sol["particular"]) if sol["particular"] is not None else None,
                    "null_basis": [_mat(v) for v in sol["null_basis"]],
                    "free_vars": sol["free_vars"],
                    "steps": sol["steps"]}
        elif op == "transform":
            B, err = B_matrix()
            if err:
                return {"ok": False, "error": err}
            # Accept x as a column vector, or as a row vector (auto-transpose).
            X = B.transpose() if (B.rows == 1 and B.cols > 1) else B
            if X.cols != 1:
                return {"ok": False,
                        "error": i18n.tr("err.transform.needs_vector",
                                       rows=B.rows, cols=B.cols)}
            if A.cols != X.rows:
                return {"ok": False,
                        "error": i18n.tr("err.transform.dim",
                                       ar=A.rows, ac=A.cols, xr=X.rows)}
            Y, steps = transform_mod.apply(A, X, record_steps=show_steps)
            return {"ok": True, "type": "matrix", "data": _mat(Y),
                    "steps": steps}
        elif op == "ref":
            M, steps = det_rank.ref_wrap(A, record_steps=show_steps)
            return {"ok": True, "type": "matrix", "data": _mat(M), "steps": steps}
        elif op == "rref":
            M, steps, pivot_cols = solve.rref(A, record_steps=show_steps)
            return {"ok": True, "type": "matrix", "data": _mat(M), "steps": steps, "pivot_columns": pivot_cols}
        elif op == "det":
            d, steps = det_rank.determinant(A, record_steps=show_steps)
            return {"ok": True, "type": "scalar", "value": str(d), "steps": steps}
        elif op == "det_cofactor":
            d, steps = det_rank.determinant(A, record_steps=show_steps,
                                            method="cofactor")
            return {"ok": True, "type": "scalar", "value": str(d), "steps": steps}
        elif op == "cofactor_matrix":
            C, adj, det, steps = det_rank.cofactor_matrix(
                A, record_steps=show_steps)
            return {"ok": True, "type": "cofactor",
                    "C": _mat(Matrix(C)), "adj": _mat(Matrix(adj)),
                    "det": str(det), "steps": steps}
        elif op == "rank":
            r = det_rank.rank(A)
            return {"ok": True, "type": "scalar", "value": str(r), "steps": []}
        elif op == "eigen":
            res_eigen = eig_mod.eigen(A, record_steps=show_steps)
            pairs, steps = res_eigen if show_steps else (res_eigen, [])
            return {"ok": True, "type": "eigen",
                    "pairs": [{"value": p["value"], "exact": p["exact"],
                               "approx": p["approx"],
                               "multiplicity": p["multiplicity"],
                               "geometric": p["geometric"],
                               "defective": p["defective"],
                               "vectors": [_mat(v) for v in p["vectors"]]}
                              for p in pairs], "steps": steps}
        elif op == "diagonalize":
            res = eig_mod.diagonalize(A, record_steps=show_steps)
            diag_ok = res["diagonalizable"]
            return {
                "ok": True,
                "type": "diagonalize",
                "diagonalizable": diag_ok,
                "P": _mat(res["P"]) if diag_ok else None,
                "D": _mat(res["D"]) if diag_ok else None,
                "P_inv": _mat(res["P_inv"]) if diag_ok else None,
                "pairs": [{"value": p["value"], "exact": p["exact"],
                           "approx": p["approx"],
                           "multiplicity": p["multiplicity"],
                           "geometric": p["geometric"],
                           "defective": p["defective"],
                           "vectors": [_mat(v) for v in p["vectors"]]}
                          for p in res["pairs"]],
                "steps": res["steps"],
                "note": res["note"],
            }
        elif op == "charpoly":
            info = eig_mod.characteristic_polynomial(A, record_steps=show_steps)
            return {"ok": True, "type": "charpoly", "poly": info["poly_str"],
                    "factored": info["factored_str"], "steps": info["steps"]}
        elif op == "gram_schmidt":
            info = ortho.gram_schmidt(A, record_steps=show_steps)
            return {"ok": True, "type": "gram_schmidt",
                    "B": _mat(info["B"]), "Q": _mat(info["Q"]),
                    "steps": info["steps"]}
        elif op == "qr":
            info = ortho.qr(A, record_steps=show_steps)
            return {"ok": True, "type": "qr",
                    "Q": _mat(info["Q"]), "R": _mat(info["R"]),
                    "steps": info["steps"]}
        else:
            return {"ok": False, "error": i18n.tr("err.engine.unknown_op", op=op)}
    except Exception as e:
        return {"ok": False, "error": f"{type(e).__name__}: {e}"}
