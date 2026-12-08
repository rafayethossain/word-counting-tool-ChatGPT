// Dependency-free release checks for the Word Counting Tool.
// Run: node tools/verify.js
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const html = read("index.html");
const css = read("style.css");
const js = read("script.js");
const minCss = read("style.min.css");
const minJs = read("script.min.js");
const ambient = read("ambient.js");

const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const ORIGINAL_IDS = [
  "text-area", "word-count", "character-count", "character-count-without-spaces",
  "top-keywords-block", "top-keywords-title", "top-keywords-list",
  "clear-btn", "file-upload", "download-btn"
];
const NEW_IDS = [
  "ambient-canvas", "theme-toggle", "sound-toggle", "choose-btn", "empty-message", "status-message", "sr-summary",
  "tool-word-count", "tool-compare-text", "word-count-mode", "compare-mode", "compare-heading", "compare-original",
  "compare-changed", "compare-clear-btn", "compare-summary", "diff-original", "diff-changed",
  "sentence-count", "unique-word-count", "reading-time"
];
[...ORIGINAL_IDS, ...NEW_IDS].forEach((id) => {
  const count = (html.match(new RegExp(`id="${id}"`, "g")) || []).length;
  check(`HTML id ${id} appears exactly once`, count === 1, `found ${count}`);
});

const referenced = [...js.matchAll(/(?:querySelector\(|getElementById\()["']#?([\w-]+)["']\)/g)].map((m) => m[1]);
const missing = [...new Set(referenced)].filter((id) => !html.includes(`id="${id}"`));
check(`All ${new Set(referenced).size} JS element references resolve`, missing.length === 0, missing.join(", ") || "none");

const formulas = [
  ['text.trim().split(/\\s+/).filter(w => w.length > 0).length', "word count"],
  ['text.length', "character count"],
  ['text.replace(/\\s/g, "").length', "characters without spaces"],
  ['text.toLowerCase().match(/\\b\\w+\\b/g) || []', "keyword tokens"],
  ['.slice(0, topN)', "top-N limit"],
  ['debounce(updateCounts, 100)', "100ms debounce"]
];
formulas.forEach(([snippet, label]) => {
  check(`${label} formula preserved`, js.includes(snippet));
});

const stopwordMatch = js.match(/new Set\(\[([^\]]+)\]\)/);
const stopwordCount = stopwordMatch ? stopwordMatch[1].split(",").length : 0;
check("Stopword list preserved (43 words)", stopwordCount === 43, `found ${stopwordCount}`);
check("Download filename preserved", js.includes('a.download = "word-count-text.txt"') && html.includes('id="download-btn"'));

check("Sound toggle is keyboard-operable with state", html.includes('id="sound-toggle"') && html.includes('aria-pressed="true"') && js.includes('soundToggle.addEventListener("click"'));
check("Sound preference guarded and persisted", js.includes('STORE_SOUND = "word-counting-tool.sound"') && js.includes('storedSound !== "off"') && (js.match(/catch \(error\)/g) || []).length >= 3);
check("Keypress audio is synthesized, not downloaded", /AudioContext \|\| window\.webkitAudioContext/.test(js) && js.includes("createBuffer(1, length") && !/\.mp3|\.wav|new Audio\(/.test(js + html));
check("Sound is throttled and failure-safe", js.includes("now - lastSoundAt < 18") && js.includes("// Sound is optional; never interrupt typing."));
check("Sound plays only on textarea keydown", js.includes('textArea.addEventListener("keydown"') && js.includes('event.key.length === 1 || isHeavy'));
check("Theme tooltip matches its state", js.includes("themeToggle.title ="));
check("Meta description claim matches visible behavior", !html.includes("frequency of each word") && html.includes("top keywords"));
check("Owner footer credit preserved", html.includes("Made with ❤️ by"));
check("Stat values align on one baseline", css.includes("justify-content: space-between") && css.includes("margin-top: auto"));
check("Comparison is local and capped", js.includes("MAX_COMPARE_WORDS = 400") && js.includes("new Uint16Array") && !js.includes("fetch(") && !js.includes("XMLHttpRequest"));
check("Diff render uses textContent, not innerHTML", js.includes("span.textContent = `${op.value} `") && !js.includes("diffOriginal.innerHTML") && !js.includes("diffChanged.innerHTML"));
check("Tool selector switches modes", html.includes('aria-controls="word-count-mode"') && html.includes('aria-controls="compare-mode"') && js.includes("setTool(") && js.includes("wordCountMode.hidden = !isWordCount") && js.includes("compareMode.hidden = isWordCount"));
check("Compare result is announced politely", html.includes('id="compare-summary"') && html.includes('role="status"') && js.includes("compareSummary.textContent ="));
check("Detail metrics use documented heuristics", js.includes("countSentences") && js.includes("countUniqueWords") && js.includes("readingTimeLabel") && js.includes("/ 200") && html.includes("200 words per minute"));
check("No blocking alert() calls remain", !js.includes("alert(") && !minJs.includes("alert("));
check("File input still accepts .txt", html.includes('accept=".txt,text/plain"'));
check("Live summary and inline status present", html.includes('aria-live="polite"') && html.includes('id="status-message"'));
check("Reduced motion honored in CSS and ambient layer", css.includes("prefers-reduced-motion: reduce") && ambient.includes("prefers-reduced-motion: reduce"));
check("three.js pinned to r186 and guarded", ambient.includes("three@0.186.0/build/three.module.js") && ambient.includes("catch (error)") && ambient.includes("canvas.remove()"));
check("Ambient layer does not block the app", (ambient.match(/canvas\.remove\(\)/g) || []).length >= 2);
check("Page loads source assets", html.includes('href="style.css"') && html.includes('src="script.js"'));
check("Minified assets regenerated and non-empty", minCss.length > 1000 && minJs.length > 1000);
check("Minified assets carry core hooks", minCss.includes("--accent") && minJs.includes("word-count-text.txt"));
check("Minified assets include sound and compare hooks", minJs.includes("sound-toggle") && minJs.includes("tool-word-count") && minCss.includes("icon-sound-off") && minCss.includes("diff-added"));
["script.js", "script.min.js", "ambient.js"].forEach((file) => {
  const run = spawnSync(process.execPath, ["--check", path.join(root, file)], { encoding: "utf8" });
  check(`JS syntax OK: ${file}`, run.status === 0, run.status === 0 ? "" : (run.stderr || "").trim().slice(0, 160));
});

const block = (selector) => {
  const start = css.indexOf(selector);
  if (start < 0) return "";
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
};
const tokens = (source) => Object.fromEntries(
  [...source.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]])
);
const light = tokens(block(":root {"));
const dark = tokens(block(':root[data-theme="dark"] {'));
const luminance = (hex) => {
  const channels = hex.slice(1).match(/../g).map((h) => parseInt(h, 16) / 255)
    .map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};
const ratio = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};
const pairs = {
  light: [
    ["ink/surface", "ink", "surface"], ["muted/surface", "muted", "surface"],
    ["muted/surface-soft", "muted", "surface-soft"], ["accent-ink/accent", "accent-ink", "accent"],
    ["ink/accent-soft", "ink", "accent-soft"], ["accent/accent-soft", "accent", "accent-soft"],
    ["muted/bg", "muted", "bg"], ["error-ink/error-bg", "error-ink", "error-bg"],
    ["success-ink/success-bg", "success-ink", "success-bg"]
  ],
  dark: [
    ["ink/surface", "ink", "surface"], ["muted/surface", "muted", "surface"],
    ["muted/surface-soft", "muted", "surface-soft"], ["accent-ink/accent", "accent-ink", "accent"],
    ["ink/accent-soft", "ink", "accent-soft"], ["accent/accent-soft", "accent", "accent-soft"],
    ["muted/bg", "muted", "bg"], ["error-ink/error-bg", "error-ink", "error-bg"],
    ["success-ink/success-bg", "success-ink", "success-bg"]
  ]
};
Object.entries(pairs).forEach(([theme, list]) => {
  const set = theme === "light" ? light : dark;
  list.forEach(([label, fg, bg]) => {
    const value = set[fg] && set[bg] ? ratio(set[fg], set[bg]) : 0;
    check(`${theme} contrast ${label} >= 4.5:1`, value >= 4.5, `${value.toFixed(2)}:1`);
  });
});

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) process.exitCode = 1;
