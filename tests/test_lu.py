import pytest

from core.matrix import Matrix
from core import lu, ops, engine, i18n


def test_lu_reconstruct_with_pivoting():
    A = Matrix([[2, 1, 1], [4, -6, 0], [-2, 7, 2]])
    P, L, U, swaps, _ = lu.lu_decomposition(A, pivot=True)
    PA = ops.mul(P, A)
    LU = ops.mul(L, U)
    assert PA.to_list() == LU.to_list()


def test_lu_reconstruct_no_pivot_needed():
    # non-singular, no pivoting required in natural order
    A = Matrix([[1, 2, 3], [0, 4, 5], [1, 0, 6]])
    P, L, U, swaps, _ = lu.lu_decomposition(A, pivot=True)
    PA = ops.mul(P, A)
    LU = ops.mul(L, U)
    assert PA.to_list() == LU.to_list()


def test_lu_no_pivot_default_gives_a_eq_lu():
    A = Matrix([[2, 1, 1], [4, 3, 2], [-2, 1, 0]])
    P, L, U, swaps, _ = lu.lu_decomposition(A, pivot=False, record_steps=False)
    assert swaps == 0
    assert P.to_list() == [["1", "0", "0"], ["0", "1", "0"], ["0", "0", "1"]]
    assert ops.mul(L, U).to_list() == A.to_list()
    assert L.to_list()[1][0] == "2" and L.to_list()[2][0] == "-1" and L.to_list()[2][1] == "2"


def test_lu_no_pivot_zero_pivot_is_rejected():
    A = Matrix([[0, 1], [1, 1]])
    with pytest.raises(lu.LuError) as e:
        lu.lu_decomposition(A, pivot=False, record_steps=False)
    assert "主元" in str(e.value)


def test_lu_user_supplied_permutation_gives_pa_eq_lu():
    A = Matrix([[0, 1], [1, 1]])
    P_in = Matrix([[0, 1], [1, 0]])
    P, L, U, swaps, _ = lu.lu_decomposition(A, pivot=False, P_in=P_in, record_steps=False)
    assert P.to_list() == P_in.to_list()
    assert swaps == 0
    assert ops.mul(P, A).to_list() == ops.mul(L, U).to_list()
    assert L.to_list() == [["1", "0"], ["0", "1"]]
    assert U.to_list() == [["1", "1"], ["0", "1"]]


@pytest.mark.parametrize("bad", [
    [[0, 1, 0], [1, 0, 0], [0, 1, 0]],       # duplicate 1 in a column
    [[0, 1], [0, 1]],                        # duplicate 1 in a column
    [[1, 0], [0, 0]],                        # zero row
    [[1, 2], [0, 1]],                        # entry not 0/1
    [[1, 1], [0, 1]],                        # two 1s in a row
])
def test_lu_rejects_matrix_that_is_not_a_valid_permutation(bad):
    A = Matrix([[1, 0], [0, 1]])
    with pytest.raises(lu.LuError):
        lu.lu_decomposition(A, pivot=False, P_in=Matrix(bad), record_steps=False)


def test_lu_rejects_wrong_shape_p():
    A = Matrix([[1, 0], [0, 1]])
    with pytest.raises(lu.LuError) as e:
        lu.lu_decomposition(A, pivot=False, P_in=Matrix([[1]]), record_steps=False)
    assert "矩阵类型不符" in str(e.value)


def test_lu_bad_p_error_is_localized_english():
    from core import engine, i18n
    i18n.set_lang("en")
    try:
        out = engine.compute("lu", [["1", "0"], ["0", "1"]], [["1", "2"], ["0", "1"]])
    finally:
        i18n.set_lang("zh")
    assert not out["ok"] and "wrong matrix type" in out["error"]


def test_engine_lu_default_is_no_swap_a_eq_lu():
    out = engine.compute("lu", [["2", "1", "1"], ["4", "3", "2"], ["-2", "1", "0"]])
    assert out["ok"] and out["type"] == "lu"
    assert out["P"] == [["1", "0", "0"], ["0", "1", "0"], ["0", "0", "1"]]
    assert out["L"] == [["1", "0", "0"], ["2", "1", "0"], ["-1", "2", "1"]]
    assert out["U"] == [["2", "1", "1"], ["0", "1", "0"], ["0", "0", "1"]]


def test_engine_lu_with_user_p_computes_pa_eq_lu():
    out = engine.compute("lu", [["0", "1"], ["1", "1"]], [["0", "1"], ["1", "0"]])
    assert out["ok"] and out["type"] == "lu"
    assert out["P"] == [["0", "1"], ["1", "0"]]
    assert out["L"] == [["1", "0"], ["0", "1"]]
    assert out["U"] == [["1", "1"], ["0", "1"]]


def test_engine_lu_zero_pivot_reports_clean_error_not_exception():
    out = engine.compute("lu", [["0", "1"], ["1", "1"]])
    assert out["ok"] is False and "主元" in out["error"] and "P" in out["error"]
    assert not out["error"].startswith("ValueError")


def test_engine_lu_invalid_p_reports_type_mismatch():
    out = engine.compute("lu", [["1", "0"], ["0", "1"]], [["1", "2"], ["0", "1"]])
    assert out["ok"] is False and "语法错误，矩阵类型不符" in out["error"]


def test_engine_lu_p_still_zero_pivot_after_pa():
    # P doesn't put a nonzero entry in the first pivot position.
    out = engine.compute("lu", [["0", "1"], ["1", "1"]], [["1", "0"], ["0", "1"]])
    assert out["ok"] is False and "仍为 0" in out["error"]
