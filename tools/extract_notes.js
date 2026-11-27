/* Extract all study notes into compact JSON for the study guide builder.
 * Usage: node tools/extract_notes.js web/notes.js
 */
"use strict";
const fs = require("fs");
const vm = require("vm");

const src = fs.readFileSync(process.argv[2], "utf8");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(src, ctx);
const N = ctx.window.LA_NOTES;

// Wrap runs of CJK / full-width punctuation in \text{} so MathJax can render
// Chinese that the formula converter leaves inside an otherwise-TeX string.
function wrapCJK(tex) {
  return String(tex).replace(/[　-〿一-鿿＀-￯]+/g, m => "\\text{" + m + "}");
}

function blocksOf(a) {
  const out = [];
  for (const b of a.blocks) {
    if (typeof b === "string") continue;               // long prose: lead suffices
    if (b.tex !== undefined) out.push({ kind: "math", value: wrapCJK(b.tex) });
    else if (b.formula !== undefined)
      out.push({ kind: "math", value: wrapCJK(N.formulaToTex(b.formula)) });
    else if (b.ul !== undefined) out.push({ kind: "ul", value: b.ul });
    else if (b.h !== undefined) out.push({ kind: "h", value: b.h });
    // tip / desmos intentionally omitted from the guide
  }
  return out;
}

const articles = N.zh.map(a => ({
  id: a.id, title: a.title, tag: a.tag, cat: a.cat, lead: a.lead,
  blocks: blocksOf(a),
}));
const topics = N.TOPICS.zh.map(g => ({
  group: g.g,
  items: g.items.map(i => ({ label: i.t, id: i.id })),
}));

process.stdout.write(JSON.stringify({ articles, topics }));
