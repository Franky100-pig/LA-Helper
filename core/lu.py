"""LU decomposition without row swaps by default, or PA = LU with a supplied P.

The calculator's default is deliberately the textbook ``A = L U`` case: no
automatic pivoting. If a zero pivot appears the decomposition does not exist
without row exchanges, and the caller is told so. When the user supplies a
permutation matrix P, we validate it and factor ``P A = L U`` without any
further swaps.
"""
from .matrix import Matrix, fmt_expr, step
from .solve import format_eliminate_step
from . import i18n
import sympy as sp


class LuError(ValueError):
    """A user-fixable LU problem (not square, bad P, zero pivot)."""


def _pick_pivot(U, k, n):
    """Index of the pivot row for column k (only used when pivot=True).

    Partial pivoting needs a magnitude comparison, which is only meaningful
    for numbers. With symbolic entries we fall back to "first non-zero row"
    instead of crashing on ``Abs(c) > Abs(a)``.
    """
    if all(U[i][k].is_number for i in range(k, n)):
        return max(range(k, n), key=lambda i: abs(U[i][k]))
    for i in range(k, n):
        if not U[i][k].equals(0):
            return i
    return k


def _perm_rows(P, n):
    """Validate P as an n×n permutation matrix and return its row mapping.

    A permutation matrix has entries in {0, 1} with exactly one 1 in every
    row and every column. Anything else is a type mismatch, not a valid P.
    """
    if not P.is_square() or P.rows != n:
        raise LuError(i18n.tr(
            "err.lu.p_shape", n=n, rows=P.rows, cols=P.cols))
    rows = []
    for i in range(n):
        one_col = -1
        for j in range(n):
            v = P.data[i][j]
            if v.equals(1):
                if one_col >= 0:
                    raise LuError(i18n.tr("err.lu.p_not_perm"))
                one_col = j
            elif not v.equals(0):
                raise LuError(i18n.tr("err.lu.p_not_perm"))
        if one_col < 0:
            raise LuError(i18n.tr("err.lu.p_not_perm"))
        rows.append(one_col)
    if len(set(rows)) != n:
        raise LuError(i18n.tr("err.lu.p_not_perm"))
    return rows


def lu_decomposition(A, pivot=True, record_steps=True, P_in=None):
    """Factor square A into P·A = L·U (L unit-lower-triangular, U upper).

    ``P_in`` (optional) is a user-supplied permutation matrix. When given it
    is validated, multiplied into A, and the remaining elimination runs
    without swaps (``pivot`` is ignored — no *additional* row swaps happen).
    Without ``P_in`` the default ``pivot=True`` keeps the historical partial
    pivoting used by the determinant explainer; the calculator passes
    ``pivot=False`` for the default no-swap LU.

    Returns (P, L, U, swap_count, steps).
    """
    if not A.is_square():
        raise LuError(i18n.tr(
            "err.lu.not_square", rows=A.rows, cols=A.cols))
    n = A.rows
    if P_in is not None:
        perm = _perm_rows(P_in, n)
        # Left-multiplying a permutation matrix just reorders the rows.
        U = [A.data[perm[i]][:] for i in range(n)]
        Pm = P_in
        swaps = 0
        pivot = False
    else:
        U = [row[:] for row in A.data]
        perm = list(range(n))
        swaps = 0
        Pm = None
    L = [[sp.Integer(1 if i == j else 0) for j in range(n)] for i in range(n)]
    steps = []
    if P_in is not None and record_steps:
        steps.append(step(i18n.tr("lu.apply_p"), op="note"))

    for k in range(n):
        if pivot:
            piv = _pick_pivot(U, k, n)
            if piv != k:
                U[k], U[piv] = U[piv], U[k]
                perm[k], perm[piv] = perm[piv], perm[k]
                for j in range(k):
                    L[k][j], L[piv][j] = L[piv][j], L[k][j]
                swaps += 1
                if record_steps:
                    steps.append(step(
                        i18n.tr("step.swap_pivot", a=k + 1, b=piv + 1), U,
                        op="swap", pivot={"row": k, "col": k, "value": None},
                        rows=[k, piv]))
        if U[k][k].equals(0):
            if P_in is not None:
                raise LuError(i18n.tr("err.lu.zero_pivot_pa", k=k + 1))
            raise LuError(i18n.tr("err.lu.zero_pivot", k=k + 1))
        for i in range(k + 1, n):
            factor = sp.simplify(U[i][k] / U[k][k])
            L[i][k] = factor
            for j in range(k, n):
                U[i][j] = sp.simplify(U[i][j] - factor * U[k][j])
            # Do not rely on exact cancellation to produce the structural zero.
            U[i][k] = sp.Integer(0)
            if record_steps and not factor.equals(0):
                steps.append(step(
                    format_eliminate_step(i + 1, k + 1, factor), U,
                    op="eliminate",
                    pivot={"row": k, "col": k, "value": fmt_expr(U[k][k])},
                    rows=[i]))
    Lm = Matrix([[L[i][j] for j in range(n)] for i in range(n)])
    Um = Matrix([[U[i][j] for j in range(n)] for i in range(n)])
    if Pm is None:
        Pm = _perm_matrix(perm, n)
    return Pm, Lm, Um, swaps, steps


def _perm_matrix(perm, n):
    P = [[sp.Integer(0) for _ in range(n)] for _ in range(n)]
    for i, p in enumerate(perm):
        P[i][p] = sp.Integer(1)
    return Matrix(P)
