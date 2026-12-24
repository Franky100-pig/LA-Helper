# LA Helper · A Local Linear Algebra Study Calculator

English | [中文](README.zh.md)

An open-source tool that runs **100% locally**, built so that while studying
linear algebra you "not only get the answer, but can follow the process".
Every matrix operation uses SymPy **exact rationals**, so `1/3` never becomes
`0.333`.

All three editions share the same `core/` engine and produce identical results.
Just pick the one that fits your workflow:

| Edition | Best for | How to use |
|---|---|---|
| 🖥 **Desktop** | Everyday homework; double-click and go | Download an installer from [Releases](https://github.com/Franky100-pig/LA-Helper/releases) — no Python, no internet |
| 🌐 **Web (local)** | You already have Python and want to tweak the code | `python web/app.py` — opens your browser |
| ☁️ **Online preview** | Demoing on a classmate's laptop or a phone | Open <https://la-helper.app.workbuddy.host/?sharecode=IHUKP7BAS4> — real Python running in the browser (keep the `?sharecode=` part) |

![The web app computing det(A) by cofactor expansion, with Show steps on so every step is listed on the right](docs/c8bd96e3a83024eb39aaea06607c4541.png)

**GitHub Pages mirror** (same static Pyodide build, auto-deployed from `main`): [Calculator](https://franky100-pig.github.io/LA-Helper/) · [Study notes](https://franky100-pig.github.io/LA-Helper/notes.html) · [Self-check guide](https://franky100-pig.github.io/LA-Helper/study-guide.html) · [Mock exam](https://franky100-pig.github.io/LA-Helper/mock-exam.html) · [AI Help](https://franky100-pig.github.io/LA-Helper/ai-help.html)

## Features
- **Interface *and* derivations in both languages** — not just the buttons: every
  step description, every error message and every recommended-article title follows
  the interface language
- Matrix input / display, transpose, addition, subtraction, **scalar multiplication**
- **Matrix multiplication** (automatic dimension checking, up to 16×16)
- **Square-matrix inverse** (Gauss-Jordan, with steps)
- **Left / right inverse** (given when full column / row rank; explains why when it is not)
- **Moore-Penrose pseudo-inverse** (general)
- **LU decomposition** (no row swaps by default, A = LU; tick the P option and supply your own permutation matrix for PA = LU; with steps)
- **Augmented-matrix solve** ([A|b] → RREF; unique / no solution / infinitely many, plus a null-space basis)
- **REF and Step-by-Step Gauss-Jordan RREF Visualizer**: Line-by-line elementary row operations (e.g. $R_2 \leftarrow R_2 - 2R_1$), intermediate matrix snapshots, pivot and row highlighting, with interactive playback
- **Eigenvalues / Eigenvectors & Step-by-Step Characteristic Polynomial Factoring**: Derives $A - \lambda I$, expanded $p(\lambda) = \det(A - \lambda I) = 0$, factored form, algebraic multiplicity (AM), eigenspace equation solving, and geometric multiplicity (GM) basis vectors
- **Matrix Diagonalization $A = P D P^{-1}$**: Automated diagonalizability testing ($\sum GM = n$ vs $AM$), modal matrix $P$ and diagonal matrix $D$ construction, $P^{-1}$ verification, and detailed defect explanation when non-diagonalizable
- **Linear Transformation $T(x) = A x$**: Row-by-row dot-product breakdown of each output component, with a companion note on the standard matrix, kernel and image
- **45 bilingual study notes** (`notes.html`, web / hosted): arranged by teaching order
  (Day 1–4 → orthogonality & decompositions → enrichment → review). Each article has
  intuition, worked examples and trap lists; many include two self-test questions, a
  one-click "Try it" deep link back to the calculator and a practice-set link.
  Full-text search (titles, topics, body) highlights matches and shows the body
  snippet around a hit; reading progress marks an article read when you scroll to the end.
- **14 interactive Desmos figures**: transformation, eigen-directions, span, change of
  basis, rotation, singular collapse, column/null spaces, similarity, characteristic
  polynomial, matrix powers, complex eigenvalues, dot product, projection and
  Gram-Schmidt. Every figure has in-graph labels and a bilingual colour legend; the
  angle figures keep equal unit scales.
- **Review aids**: an offline single-file self-check guide (`study-guide.html`, all 45
  notes as searchable cards grouped by topic, MathJax inlined), a 15-problem final mock
  (`mock-exam.html`, answers hidden until expanded) and companion practice sets on
  [LA-hw](https://github.com/Franky100-pig/LA-hw).
- **AI Help** (`ai-help.html`): linear-algebra Q&A with multiple fallback providers
  (including a no-key fallback), multi-turn context kept in page memory, and an optional
  `?ask=` prefill from a note. Personal keys stay in `localStorage`.
- **Determinant, rank, and adjugate matrix** (row-reduction and cofactor expansion)
- Every operation can toggle **"show steps"** and **decimal display**
- **Export the steps to PDF** (web / online preview): after computing, click "Export PDF" and
  pick "Save as PDF" as the destination in the print dialog. What you get is a light-themed A4
  sheet containing **only the result and the worked steps** — the palette flips to light
  automatically, the input panel and footer are excluded, and steps and matrices are never
  split across pages. No third-party library, works offline
- **Step-through playback / pivot highlighting** (web / online preview): in step mode the
  pivot cell gets an outline and modified rows a tinted highlight; supports autoplay and
  manual stepping. Exported PDFs always contain the full derivation (see
  "Step-through playback and pivot highlighting" below)
- **Import a matrix from a photo** (desktop + web / online preview): take a picture of a
  matrix (or a screenshot), have Google Gemini's vision model read it into numbers, and it
  is filled into the editor grid — just double-check it afterwards (a misread digit can
  always be corrected by hand)
- **A worked example for every operation, one click away** (all editions): pick an
  operation, press "Load example", and the matrices fill themselves in and **compute
  immediately** — no need to invent numbers, hunt through the dropdown, and pick operands
  first. There are also three one-click scenarios ("why this matrix has no inverse" /
  "determinant by cofactor expansion" / "solve a system of equations")
- **A related study note after every result** (a link under the result on the web and
  online preview; a button in the desktop app): "Want to know why? Read this" — jumping
  straight to the one note that explains what you just did
- **Remembers your progress on this device** (all editions): matrices, operation, toggles
  and the expression box are stored locally, so closing the window and coming back
  tomorrow leaves your work intact. One click clears it. Desktop keeps it in
  `~/.la_helper_settings.json` (already owner-only `0600` because it holds your API key);
  the web editions use `localStorage`. Both stay on your machine — never uploaded,
  never synced, no account.

## How to use it (two ways, identical results)

**① Operation dropdown** (the main path, available in all three editions) — choose
the operation + left operand + right operand, then press Compute.

**② Expression shortcuts** (available in all three editions) — write it on one line,
press Enter, done:

```
inv(A) * B - C        det(A * B)        3 * inv(A)        A^2        A^-1
```

Open the "shortcut guide" in the UI for the full table (each row also shows the
dropdown operation it corresponds to). Supported: `+ - *`, `/ scalar`, `^n`, and
`inv` `det` `rank` `ref` `T`/`transpose` `pinv` `lu` `solve` `eigen` (the last three
return more than one item, so they must be used on their own).

> The expression path is not a second implementation: both paths go through
> `engine.dispatch` into the same underlying code, so even the calculation steps
> come out byte-for-byte identical.

### Matrix library and input

| Capability | Web / online preview | Desktop |
|---|:--:|:--:|
| Resize without losing data | ✅ | ✅ |
| Named matrix library (add / rename / delete) | ✅ | ✅ |
| Expression shortcuts | ✅ | ✅ |
| Live side preview | ✅ | ✅ |
| Paste detection (a run of numbers becomes a matrix) | ✅ | ✅ |
| Quick single-cell editing (focus selects all / `Esc` reverts) | ✅ | — |
| Import from a photo (Gemini vision) | ✅ | ✅ |

- **Named matrices**: four empty slots (A, B, C, D) by default; add / rename /
  delete them and refer to them by name in expressions.
- **Resize without losing data**: turn a 3×3 into a 3×4 and the nine values you
  already typed stay in place (new cells are left empty, dropped cells are discarded).
- **Paste to import**: `Ctrl+V` straight from Excel or any text.
  - Tabular text with newlines → imported in its original shape;
  - A whitespace-separated run of numbers → columns are derived from the "rows" you
    already set (3 rows + 12 numbers → 3×4);
  - A single number → fills only the current cell.
- The **live side preview** shows the numbers the engine will *actually* use; `0`s
  filled in automatically are greyed out, so you can see at a glance which cells are
  still empty.
- **Quick single-cell editing**: clicking a cell selects its contents, so typing
  replaces them; `Esc` reverts that cell. Enter / arrow keys move between cells in
  row-major order.
- An empty cell counts as **0**.

- **Import a matrix from a photo** (desktop / web): click "Import from image", pick a
  photo or screenshot of a matrix, and the tool uses Google's **Gemini vision model**
  (free tier; get a key at `aistudio.google.com`) to read it into numbers, then fills
  the grid you are editing. **Always double-check the result** — the model occasionally
  misreads a digit, and you can edit it in the grid afterwards.
  - **The API key stays on your own machine**: on desktop it is written to
    `~/.la_helper_settings.json`, on the web to browser `localStorage`. Nothing is
    uploaded to any server; it is sent straight to Gemini only when you make the request.
  - Parsing uses **the same Python code** as the desktop edition
    (`core.photo.parse_matrix_response`), so both editions read a photo identically;
    when the model's reply cannot be parsed, the UI shows the raw text so you can copy
    it by hand.

### Step-through playback and pivot highlighting (web / online preview)

Once a result with a **multi-step derivation** is computed with "Show steps" on, a row
of playback controls appears above the step list (a one-step result has nothing to
play, so no controls appear):

- **All steps are still expanded by default** — if you just want to read the whole
  derivation, you don't have to touch anything
- **▶ Play**: collapses to one step at a time, advancing about every second, stopping
  automatically at the last step; press it again to replay from the start
- **⏮ ◀ ▶|**: back to the first step / previous / next, whenever you want; the counter
  shows "step n / total"
- In step-through mode, **the current step's pivot cell gets an outline and the rows it
  modifies get a tinted highlight** — you can see at a glance which row is being
  eliminated and where the pivot sits
- **"Show all steps"** leaves step mode and returns to the full list; the highlighting
  turns off with it
- **Exporting PDF ignores the playback state**: no matter which step you stopped on,
  the exported document always contains the complete derivation

---

## 🖥 Desktop (recommended for daily use)

A native window app: no browser, no internet, no Python install required.

### Direct download

Grab the archive for your operating system from the
[Releases](https://github.com/Franky100-pig/LA-Helper/releases) page:

| Your OS | File | First launch |
|---|---|---|
| macOS (Apple silicon / M-series) | `LA-Helper-macOS-arm64.zip` | Unzip, then **right-click → Open** (the build is unsigned, so a plain double-click is blocked by Gatekeeper) |
| Windows 10 / 11 (64-bit) | `LA-Helper-Windows-x64.zip` | Unzip and run `LA Helper.exe`; when SmartScreen warns, choose "More info → Run anyway" |

> Intel-based Mac users should use "Run from source" below, or run
> `bash desktop/build_mac.sh` themselves.

### Run from source

```bash
pip install sympy
python desktop/app.py
```

### Build it yourself

```bash
bash desktop/build_mac.sh      # macOS → dist/LA Helper.app
.\desktop\build_win.ps1        # Windows (PowerShell) → dist\LA Helper\LA Helper.exe
```

A Windows `.exe` **cannot be cross-compiled on macOS** — the script must run on a
Windows machine. If you don't have one, just push a `v*` tag and this repository's
[release pipeline](.github/workflows/release.yml) will build installers for both
platforms on GitHub.

---

## 🌐 Web edition

```bash
pip install -r requirements.txt
python web/app.py        # opens your browser at http://127.0.0.1:8000
```

No internet, no account. Optional flags: `--port 8123`, `--no-browser`, `--verbose`.
If the port is already taken it automatically moves on to the next free one.

The same bundle also serves the study pages (linked from the header menu on hosted editions):
- `notes.html` — 45 bilingual notes, topic map, search with highlighted snippets, reading progress and 14 Desmos figures
- `study-guide.html` — offline self-check study guide (single file, no network requests)
- `mock-exam.html` — 15-problem final mock with expandable solutions
- `ai-help.html` — AI Help page

## Input rules
Cells accept **integers, decimals and fractions** (`1/3`, `-2`, `0.5`, `1e-3`).
Anything unrecognised raises a clear error instead of being silently treated as a
variable, and no expression is ever executed (an input like `9**9**9`, which would
hang the service, is rejected).

---

## Project layout
```
la-helper/
├── core/          # pure algorithm layer (exact rationals, zero GUI/web deps, fully unit-tested)
│                  #   engine.py is the single dispatch entry point; expr.py is the expression parser
├── web/           # web edition: app.py serves index.html/app.js plus notes.html/notes.js,
│                  #   notes-page.js, progress.js, desmos.js, ai-help.js, study-guide.html, mock-exam.html
├── desktop/       # desktop edition: tkinter GUI + packaging scripts for both platforms
├── tools/         # build_preview.py (Pyodide static build), build_study_guide.py, build_mock_exam.py,
│                  #   check_all.sh (same checks as CI) and test scripts
└── tests/         # pytest (core + desktop) plus JS/Python guard checks
```
- Algorithms and UI are decoupled: `core` only computes, `web` / `desktop` only present.
- Values are exact fractions by default; tick "decimal display" to switch to
  4-decimal approximations.

## Tests
```bash
pip install -r requirements-dev.txt
pytest
bash tools/check_all.sh --fast   # i18n keys, JS guards, notes/Desmos checks, engine smoke
```

Coverage: each `core` module, the `core.engine` contract, `core.expr` expressions
(including assertions that they are equivalent to the dropdown path, and rejection
cases such as `9**9**9`), plus regression cases for input safety, singular matrices,
symbolic matrices and large matrices. JS/Python guard scripts cover i18n parity,
notes/quiz/Desmos data, and the Pyodide bridge.

## Security boundaries
The web edition only listens on `127.0.0.1`; it is not a service meant for the public
internet — do not expose it to your LAN or put it behind a reverse proxy. All matrix
computation happens inside the local process / browser sandbox and **the computation itself
sends no data**.

**Three exceptions; the first two are triggered by you and are entirely avoidable:**

1. **Importing from a photo.** When you click "Import from image", that image is sent
   directly to the Gemini (Google) API you configured for recognition. The API key is
   stored only on your machine and is sent to Google only with that request, through
   the `x-goog-api-key` header — it never passes through any third-party server and is
   never written into a URL.
2. **AI Help (web / hosted editions).** When you ask on the AI Help page, your
   question, the fixed system prompt and the last few turns kept in page memory are
   sent directly from your browser to the model provider. The page tries its bundled
   routes in order — shared endless gateway → SiliconFlow (Qwen3-8B) → GLM-4-Flash →
   Pollinations keyless fallback — until one answers. A key you enter is stored only in
   your browser's `localStorage` and is sent only to the matching provider (a
   self-hosted `omlx` endpoint is used only when an `sk-omlx-…` key is supplied); no
   intermediary server is involved.

   > **About the bundled shared routes:** public shared keys are in the front-end
   > source so you can try the page without signing up. They can be rate-limited,
   > revoked, or break when a provider changes CORS/preflight behaviour, and anyone can
   > copy them. Entering your own key under "Change key" makes yours take priority; if
   > every route fails, the page shows the last reason and suggests adding your own key.
3. **Usage counter (web edition footer only).** A "people who used it" total appears at the
   bottom of the page, supplied by a free third-party counter (Abacus). Loading the page
   sends a single anonymous visit count — no matrix content, question, or personal
   information, and no cookie; a browser that has already been counted only reads the total
   afterwards. The desktop edition has no such counter, and the footer stays hidden when the
   number can't be fetched.

If you would rather not make any network call, simply don't use the first two buttons;
every other feature remains fully offline.

## Roadmap
- [x] More factorisations (QR / SVD), Gram-Schmidt, least squares
- [x] Structured steps (per-step matrix snapshot and current pivot, with step-through / highlighting) — player and pivot highlighting are live on the web edition; the desktop playback controls are not built yet
- [x] Import a matrix from a photo (Gemini vision, desktop + web)
- [x] A worked example per operation, loadable in one click (desktop + web)
- [x] Related study note after every result ("Want to know why? Read this")
- [x] Remembers your progress on this device (desktop + web)
- [x] 45 bilingual notes with topic map, search highlighting/snippets, self-test questions and reading progress
- [x] 14 interactive Desmos figures with in-graph labels and bilingual legends
- [x] LU decomposition without row swaps by default; optional user-supplied permutation matrix `P` for `PA = LU`
- [x] Final mock exam and offline study-guide self-check sheet
- [x] Computation deep links (`#op=…&A=…&B=…&lang=…`), used by each note's "Try it" and shareable as one link
- [ ] Optional "partial pivoting" strategy for REF, defaulting to the textbook presentation
