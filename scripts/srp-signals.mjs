// Single Responsibility signals per source file. Candidates only: a signal says "read this file", not "this file is wrong".
//
//   node srp-signals.mjs <repo> <evidence-dir> [roots,comma,separated]
//
// For every non-test .ts/.tsx under the given roots:
//   lines, exported symbols, top-level functions/components, imported modules, state/effect hooks,
//   and which CONCERNS the file touches, detected by what it imports or calls:
//     render   JSX / React hooks
//     data     the Supabase client, rpc(), functions.invoke
//     http     fetch(
//     rules    domain-rule words (sanitise/ground/quota/price/charge) or imports of a domain core; tune RULES for your project
//     copy     non-ASCII string literals (user-facing text in a non-English UI; adjust for yours)
//     format   Intl / toLocale / number/date formatting
//     storage  localStorage / sessionStorage
//     css      a CSS module import
// A file touching many concerns AND large AND with many exports is ranked first.
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative } from "node:path";

const [repo, out] = process.argv.slice(2);
if (!repo || !out) {
  console.error("usage: node srp-signals.mjs <repo> <evidence-dir> [roots,comma,separated]");
  process.exit(2);
}

// Source roots, relative to the repository. Pass your own as a comma list: node srp-signals.mjs <repo> <out> src,server
const ROOTS = (process.argv[4] ?? "src").split(",");
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (name === "node_modules") continue;
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.|\.d\.ts$/.test(name)) files.push(p);
  }
};
for (const r of ROOTS) walk(join(repo, r));

const SIGNALS = {
  render: /<[A-Z][A-Za-z]*[\s/>]|\buse(State|Effect|Memo|Callback|Ref|Reducer)\(/,
  data: /from ["'][./]*data\/|supabase\.(rpc|from|functions|auth)|\brpc(<[^>]*>)?\(/,
  http: /\bfetch\(/,
  rules: /from ["'][./]*(core|domain|lib\/rules)\/|\b(sanitise|sanitize|validate|quota|charge|price|ceiling|headroom|permission)[A-Z_(]/,
  copy: /["'`][^"'`\n]*[^\x00-\x7F][^"'`\n]*["'`]/,
  format: /\bIntl\.|toLocale(String|DateString|TimeString)\(/,
  storage: /\b(localStorage|sessionStorage)\b/,
  css: /\.module\.css["']/,
};

const rows = files.map((p) => {
  const src = readFileSync(p, "utf8");
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const lines = src.split("\n").length;
  const exports = (code.match(/^export\s+(default\s+)?(async\s+)?(function|const|class|interface|type|enum)\s/gm) ?? []).length;
  const fns = (code.match(/^(export\s+)?(default\s+)?(async\s+)?function\s+\w+|^(export\s+)?const\s+\w+\s*=\s*(async\s*)?\(/gm) ?? []).length;
  const imports = (code.match(/^import\s/gm) ?? []).length;
  // JSX only exists in .tsx; in a .ts file `<Foo>` is a generic, not a render.
  const concerns = Object.entries(SIGNALS)
    .filter(([k, re]) => (k === "render" ? p.endsWith(".tsx") && re.test(code) : re.test(code)))
    .map(([k]) => k);
  const hooks = (code.match(/\buse(State|Effect|Reducer)\(/g) ?? []).length;
  // css and copy alone are normal for a component; they weigh less.
  const weight = concerns.filter((c) => !["css", "copy"].includes(c)).length;
  const score = weight * 3 + Math.floor(lines / 150) + Math.floor(exports / 6) + Math.floor(fns / 8) + Math.floor(hooks / 6);
  return { file: relative(repo, p), lines, exports, fns, imports, hooks, concerns: concerns.join(" "), score };
});

rows.sort((a, b) => b.score - a.score || b.lines - a.lines);
mkdirSync(out, { recursive: true });
const table = [
  "score lines exp fns imp hooks  file  [concerns]",
  ...rows.map((r) => `${String(r.score).padStart(5)} ${String(r.lines).padStart(5)} ${String(r.exports).padStart(3)} ${String(r.fns).padStart(3)} ${String(r.imports).padStart(3)} ${String(r.hooks).padStart(5)}  ${r.file}  [${r.concerns}]`),
].join("\n");
writeFileSync(join(out, "srp-signals.txt"), table + "\n");
console.log(`✓ srp-signals.txt (${rows.length} files)`);
console.log(table.split("\n").slice(0, 41).join("\n"));
