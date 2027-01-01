"use strict";
/* Xgo Regex Lab v1000.0 — test suite. Run: node test.js
   Extracts the real logic from index.html and exercises it, plus file,
   copy, layout-hook and honesty checks. No dependencies. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const dir = __dirname;
let passed = 0, failed = 0;
const failures = [];
function check(name, cond) {
  if (cond) { passed++; }
  else { failed++; failures.push(name); console.log("FAIL: " + name); }
}
function eq(name, actual, expected) {
  check(name + " (got " + JSON.stringify(actual) + ", want " + JSON.stringify(expected) + ")",
    actual === expected);
}

/* ---------- Files: exactly the 9 expected ---------- */
const EXPECTED = ["index.html", "README.md", "LICENSE", "CODEOWNERS",
  "CONTRIBUTING.md", "BRANCH-PROTECTION.md", "CODE_OF_CONDUCT.md", "test.js", "icon.webp"];
const present = fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile()).sort();
eq("exactly 9 files", present.length, 9);
EXPECTED.forEach(f => check("file exists: " + f, present.includes(f)));
check("no extra files", present.every(f => EXPECTED.includes(f)));

const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
const license = fs.readFileSync(path.join(dir, "LICENSE"), "utf8");
const codeowners = fs.readFileSync(path.join(dir, "CODEOWNERS"), "utf8");
const contributing = fs.readFileSync(path.join(dir, "CONTRIBUTING.md"), "utf8");
const branch = fs.readFileSync(path.join(dir, "BRANCH-PROTECTION.md"), "utf8");
const conduct = fs.readFileSync(path.join(dir, "CODE_OF_CONDUCT.md"), "utf8");

/* ---------- Extract and load the app logic from index.html ---------- */
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
check("index.html has a script block", !!scriptMatch);
const sandbox = { module: { exports: {} }, console };
vm.createContext(sandbox);
vm.runInContext(scriptMatch[1], sandbox);
const app = sandbox.module.exports;
["runRegex", "explainPattern", "detectRisk", "applyReplace", "escapeHtml",
 "sanitiseFlags", "jsSnippet", "pySnippet", "resultsText"].forEach(fn =>
  check("exports function " + fn, typeof app[fn] === "function"));
check("exports PRESETS array", Array.isArray(app.PRESETS));
check("exports FLAG_DEFS array", Array.isArray(app.FLAG_DEFS));
eq("MAX_PATTERN is 500", app.MAX_PATTERN, 500);
eq("MAX_TEXT is 20000", app.MAX_TEXT, 20000);
eq("MAX_MATCHES is 500", app.MAX_MATCHES, 500);

/* ---------- Presets ---------- */
eq("5 presets", app.PRESETS.length, 5);
["email", "phone-au", "date", "url", "postcode"].forEach(id =>
  check("preset present: " + id, app.PRESETS.some(p => p.id === id)));
app.PRESETS.forEach(p => {
  check("preset " + p.id + " has pattern/flags/text",
    !!p.pattern && typeof p.flags === "string" && !!p.text);
  const r = app.runRegex(p.pattern, p.flags, p.text);
  check("preset " + p.id + " runs without error", r.ok && !r.error);
  check("preset " + p.id + " matches its own sample", r.matches.length >= 1);
});
const byId = id => app.PRESETS.find(p => p.id === id);
eq("email preset finds 2", app.runRegex(byId("email").pattern, byId("email").flags, byId("email").text).matches.length, 2);
eq("phone preset finds 3", app.runRegex(byId("phone-au").pattern, byId("phone-au").flags, byId("phone-au").text).matches.length, 3);
eq("date preset finds 3 (shape only)", app.runRegex(byId("date").pattern, byId("date").flags, byId("date").text).matches.length, 3);
eq("url preset finds 2", app.runRegex(byId("url").pattern, byId("url").flags, byId("url").text).matches.length, 2);
eq("postcode preset finds 4 (incl. year shape)", app.runRegex(byId("postcode").pattern, byId("postcode").flags, byId("postcode").text).matches.length, 4);
check("email preset matches a plain address",
  app.runRegex(byId("email").pattern, "g", "a.b+c@sub.example.co").matches.length === 1);
check("email preset rejects no-at-sign",
  app.runRegex(byId("email").pattern, "g", "not-an-email").matches.length === 0);
check("phone preset matches 04 mobile",
  app.runRegex(byId("phone-au").pattern, "g", "0400 123 456").matches.length === 1);
check("phone preset matches +61 mobile",
  app.runRegex(byId("phone-au").pattern, "g", "+61 400 123 456").matches.length === 1);
check("phone preset matches (07) landline",
  app.runRegex(byId("phone-au").pattern, "g", "(07) 5550 1234").matches.length === 1);
check("date preset captures day/month/year",
  JSON.stringify(app.runRegex(byId("date").pattern, "g", "28/12/2026").matches[0].groups) === '["28","12","2026"]');
check("postcode preset ignores 3 digits",
  app.runRegex(byId("postcode").pattern, "g", "abc 123 def").matches.length === 0);

/* ---------- Core matching ---------- */
let r = app.runRegex("\\d+", "g", "a12 b345 c");
eq("global digit matches", r.matches.length, 2);
eq("first match text", r.matches[0].match, "12");
eq("first match index", r.matches[0].index, 1);
eq("second match index", r.matches[1].index, 5);
r = app.runRegex("\\d+", "", "a12 b345");
eq("without g only first match", r.matches.length, 1);
r = app.runRegex("hello", "gi", "Hello HELLO hello");
eq("i flag ignores case", r.matches.length, 3);
r = app.runRegex("^b", "gm", "a\nb\nb");
eq("m flag anchors per line", r.matches.length, 2);
r = app.runRegex("a.b", "gs", "a\nb");
eq("s flag dot matches newline", r.matches.length, 1);
r = app.runRegex("a.b", "g", "a\nb");
eq("without s dot skips newline", r.matches.length, 0);
r = app.runRegex("(\\w+)@(\\w+)", "g", "moelzy@xgo");
eq("group count", r.groupCount, 2);
eq("group 1", r.matches[0].groups[0], "moelzy");
eq("group 2", r.matches[0].groups[1], "xgo");
r = app.runRegex("(?<word>\\w+)!", "g", "hey!");
eq("named group captured", r.matches[0].named.word, "hey");
r = app.runRegex("(a)|(b)", "g", "b");
check("non-participating group is null", r.matches[0].groups[0] === null && r.matches[0].groups[1] === "b");
r = app.runRegex("zzz", "g", "abc");
check("no matches is ok, not error", r.ok && r.matches.length === 0 && !r.error);
r = app.runRegex("", "g", "abc");
check("empty pattern is ok with no matches", r.ok && r.matches.length === 0);
r = app.runRegex("x*", "g", "abx");
check("zero-length matches terminate", r.ok && r.matches.length >= 1 && r.matches.length <= 5);
r = app.runRegex("\\b\\d{4}\\b", "g", "in 2026 and 12345");
eq("word boundary + {4}", r.matches.length, 1);

/* ---------- Highlighting & escaping ---------- */
r = app.runRegex("\\d+", "g", "a<12> & 34");
check("highlight wraps matches in <mark>", r.highlightedHtml.includes("<mark>12</mark>"));
check("highlight escapes < in text", r.highlightedHtml.includes("&lt;"));
check("highlight escapes & in text", r.highlightedHtml.includes("&amp;"));
check("highlight has no raw injected tag", !r.highlightedHtml.includes("<12>"));
eq("escapeHtml escapes all five", app.escapeHtml(`<a href="x">&'</a>`),
  "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;");
eq("escapeHtml passes plain text", app.escapeHtml("plain 123"), "plain 123");

/* ---------- Error handling & guards ---------- */
r = app.runRegex("(", "g", "abc");
check("unclosed group is an error", !r.ok && /Invalid pattern/.test(r.error));
r = app.runRegex("[a-", "g", "abc");
check("bad character class is an error", !r.ok && !!r.error);
r = app.runRegex("a".repeat(501), "g", "abc");
check("pattern over 500 chars refused", !r.ok && /500/.test(r.error));
r = app.runRegex("a".repeat(500), "g", "abc");
check("pattern at exactly 500 chars allowed", r.ok);
r = app.runRegex("a", "g", "a".repeat(25000));
check("huge text truncated flag set", r.truncatedText === true);
eq("searched chars capped at 20000", r.searchedChars, 20000);
check("match list capped flag set", r.cappedMatches === true);
eq("matches capped at 500", r.matches.length, 500);
eq("sanitiseFlags drops junk", app.sanitiseFlags("gixz g"), "gi");
eq("sanitiseFlags dedupes", app.sanitiseFlags("gggii"), "gi");
eq("sanitiseFlags handles empty", app.sanitiseFlags(""), "");
eq("sanitiseFlags handles null", app.sanitiseFlags(null), "");

/* ---------- Catastrophic-pattern warnings ---------- */
check("nested quantifier (a+)+ warned", app.detectRisk("(a+)+$").length >= 1);
check("nested quantifier (\\w*)* warned", app.detectRisk("(\\w*)*").length >= 1);
check("repeated .*.* warned", app.detectRisk(".*.*x").length >= 1);
check("safe pattern not warned", app.detectRisk("\\b\\d{4}\\b").length === 0);
check("safe group repeat not warned", app.detectRisk("(?:ab)+").length === 0);
check("warning mentions backtracking", /backtracking/i.test(app.detectRisk("(a+)+")[0]));
r = app.runRegex("(a+)+$", "g", "aaa");
check("risky pattern still runs on short text, with warning", r.ok && r.warnings.length >= 1);

/* ---------- Explainer ---------- */
const explain = p => app.explainPattern(p).map(t => t.token + " :: " + t.meaning).join("\n");
check("explain \\d", /digit/.test(explain("\\d")));
check("explain \\w", /word character/.test(explain("\\w")));
check("explain \\s", /whitespace/.test(explain("\\s")));
check("explain \\b", /word boundary/.test(explain("\\b")));
check("explain escaped literal \\.", /literal character/.test(explain("\\.")));
check("explain character class", /in the set A-Z/.test(explain("[A-Z]")));
check("explain negated class", /NOT in the set/.test(explain("[^0-9]")));
check("explain capture group", /capture group/.test(explain("(ab)")));
check("explain non-capturing group", /non-capturing/.test(explain("(?:ab)")));
check("explain named group", /named capture group/.test(explain("(?<year>\\d{4})")));
check("explain lookahead", /lookahead/.test(explain("a(?=b)")));
check("explain negative lookahead", /must NOT match/.test(explain("a(?!b)")));
check("explain anchors", /start of the text/.test(explain("^a")) && /end of the text/.test(explain("a$")));
check("explain dot", /any single character/.test(explain(".")));
check("explain alternation", /OR/.test(explain("cat|dog")));
check("explain + quantifier", /one or more/.test(explain("a+")));
check("explain * quantifier", /zero or more/.test(explain("a*")));
check("explain ? quantifier", /optional/.test(explain("a?")));
check("explain lazy quantifier", /lazy/.test(explain("a+?")));
check("explain {2,4}", /between 2 and 4/.test(explain("a{2,4}")));
check("explain {4}", /exactly 4/.test(explain("a{4}")));
check("explain {2,}", /2 or more/.test(explain("a{2,}")));
check("explain literal run", /literal text/.test(explain("hello")));
check("explain backreference", /backreference to capture group 1/.test(explain("(a)\\1")));
check("explain empty pattern", app.explainPattern("").length === 1);
check("explain email preset has many tokens", app.explainPattern(byId("email").pattern).length >= 8);
check("explain handles trailing backslash", /incomplete escape/.test(explain("a\\")));

/* ---------- Replace ---------- */
let rep = app.applyReplace("\\d+", "g", "a12 b3", "[$&]");
check("replace whole match", rep.ok && rep.text === "a[12] b[3]");
rep = app.applyReplace("(\\w+)@(\\w+)", "g", "moelzy@xgo", "$2/$1");
eq("replace with groups", rep.text, "xgo/moelzy");
rep = app.applyReplace("(", "g", "abc", "x");
check("replace invalid pattern errors cleanly", !rep.ok && !!rep.error);
rep = app.applyReplace("", "g", "abc", "x");
check("replace empty pattern is identity", rep.ok && rep.text === "abc");

/* ---------- Snippets & results text ---------- */
check("JS snippet has regex literal", app.jsSnippet("\\d+", "gi").includes("/\\d+/gi"));
check("JS snippet escapes slashes", app.jsSnippet("a/b", "g").includes("a\\/b"));
check("JS snippet mentions matchAll", app.jsSnippet("\\d+", "g").includes("matchAll"));
check("Python snippet imports re", app.pySnippet("\\d+", "g").includes("import re"));
check("Python snippet maps i flag", app.pySnippet("a", "gi").includes("re.IGNORECASE"));
check("Python snippet maps m flag", app.pySnippet("a", "gm").includes("re.MULTILINE"));
check("Python snippet maps s flag", app.pySnippet("a", "gs").includes("re.DOTALL"));
check("Python snippet notes flag differences", /no direct Python equivalent/.test(app.pySnippet("a", "g")));
const rt = app.resultsText(app.runRegex("(\\d+)", "g", "a12"));
check("results text lists match and group", rt.includes('"12"') && rt.includes("$1="));
eq("results text no matches", app.resultsText(app.runRegex("z", "g", "abc")), "No matches.");
check("results text pattern error", /error/i.test(app.resultsText(app.runRegex("(", "g", "abc"))));

/* ---------- Page structure: rail, controls, honesty, offline ---------- */
check("title names app and version", html.includes("<title>Xgo Regex Lab v1000.0</title>"));
check("left icon rail present", html.includes('class="rail"'));
check("rail scrolls vertically", /\.rail\{[^}]*overflow-y:auto/.test(html));
check("rail is fixed left", /\.rail\{[^}]*position:fixed/.test(html));
["lab", "presets", "matches", "explain", "replace", "snippets", "limits"].forEach(id => {
  check("section #" + id + " exists", html.includes('id="' + id + '"'));
  check("rail button goes to #" + id, html.includes('data-go="' + id + '"'));
});
["pattern", "testText", "replacement", "runBtn", "copyPatternBtn",
 "copyResultsBtn", "clearBtn", "copyReplaceBtn", "useReplaceBtn",
 "copyJsBtn", "copyPyBtn", "railTop", "presetGrid", "flags",
 "highlightOut", "matchList", "explainList", "errorBox", "warnBox"].forEach(id =>
  check("control #" + id + " exists", html.includes('id="' + id + '"')));
["runBtn", "copyPatternBtn", "copyResultsBtn", "clearBtn", "copyReplaceBtn",
 "useReplaceBtn", "copyJsBtn", "copyPyBtn", "railTop"].forEach(id =>
  check("button #" + id + " is wired", html.includes('$("' + id + '").addEventListener')));
check("pattern input live-updates", html.includes('patternEl.addEventListener("input", update)'));
check("text input live-updates", html.includes('textEl.addEventListener("input", update)'));
check("viewport meta for phone-first", html.includes('name="viewport"'));
check("dark terminal background", html.includes("--bg:#070b0a"));
check("phone breakpoint present", html.includes("@media(max-width:380px)"));
check("suggested A$20/month shown", html.includes("A$20/month"));
check("honest limits section present", html.includes("Honest limits"));
check("catastrophic pattern note present", /Catastrophic patterns/.test(html) && /ReDoS/.test(html));
check("local/offline claim present", /runs locally|Local \/ offline/i.test(html));
check("no external scripts", !/<script[^>]+src=/.test(html));
check("no external stylesheets", !/<link[^>]+stylesheet/.test(html));
check("no fetch/XHR network calls", !/fetch\(|XMLHttpRequest|WebSocket/.test(html));
check("no external URLs in page chrome except Stripe/PayPal subscription links", !/(src|href)="https?:/.test(html.replace(/href="https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^"]+"/g, 'href=""')));
check("copyright footer present", html.includes("Joel Garland / Xgo"));
check("all 6 flags defined", app.FLAG_DEFS.length === 6 &&
  app.FLAG_DEFS.map(f => f.flag).join("") === "gimsuy");

/* ---------- Docs ---------- */
check("README names version", readme.includes("v1000.0"));
check("README shows A$20/month", readme.includes("A$20/month"));
check("README honest limits", /Honest limits/.test(readme) && /ReDoS/.test(readme));
check("README test command", readme.includes("node test.js"));
check("LICENSE All Rights Reserved", license.includes("All Rights Reserved"));
check("LICENSE names Joel Garland / Xgo", license.includes("Joel Garland") && license.includes("Xgo"));
check("CODEOWNERS has owner rule", /^\*\s+@/.test(codeowners.trim().split("\n").pop()));
check("CONTRIBUTING ask-first", /ask first/i.test(contributing));
check("CONTRIBUTING PR-only", /pull request only/i.test(contributing));
check("CONTRIBUTING moelzy merges", /moelzy merges/i.test(contributing));
check("BRANCH-PROTECTION requires PR + approval",
  /Require a pull request/.test(branch) && /approval/i.test(branch));
check("BRANCH-PROTECTION blocks force pushes", /force push/i.test(branch));
check("CODE_OF_CONDUCT present and substantive",
  /Code of Conduct/.test(conduct) && conduct.length > 500);

/* Xgo style + picture guide */
check("style: watermark", html.includes("xgo-watermark"));
check("style: embedded icon data URI (favicon + watermark)", (html.match(/data:image\/webp;base64,/g)||[]).length >= 2);
check("style: AI-generated illustration label", html.includes("AI-generated illustration"));
check("style: diagram", html.includes("xgo-diagram"));
check("style: picture guide", html.includes("How it works — picture guide"));
check("style: diagram steps", html.includes("Write pattern") && html.includes("Copy pattern"));
check("style: smaller clearer font 15.5px", html.includes("font-size:15.5px"));

console.log("\n" + passed + " passed, " + failed + " failed, " + (passed + failed) + " total");
if (failed) { console.log("Failures:\n- " + failures.join("\n- ")); process.exit(1); }
console.log("All Xgo Regex Lab checks passed.");

// regression: sample phone numbers must stay in the ACMA fictional range (0491 570 xxx / 5550 landline), never a real person's number
{const _pdFs=require('fs');const _pd=_pdFs.readFileSync(__dirname+'/index.html','utf8');const _mobiles=_pd.match(/\b04\d{2} \d{3} \d{3}\b/g)||[];if(_mobiles.some(n=>!n.startsWith('0491 570')))throw new Error('sample mobile outside fictional range');}
