#!/usr/bin/env node
// Builds 1-learning-hub/automation-hub.html from source/: node tools/build-hub.js [--check] [--artifact <file>]
//   --check            fail if the committed HTML differs from a fresh build
//   --artifact <file>  write a copy without the Content-Security-Policy, for hosts that wrap the page and set their own (Claude artifacts)
// The policy allows exactly one script: the SHA-256 of the script block below. Injected markup cannot run code even if escaping ever failed.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { SRC_DIR, DATA, i18n, read } = require('./lib/sources');
const OUT = path.join(SRC_DIR, '..', 'automation-hub.html');

const shell = read('part1.html'), cut = shell.indexOf('</style>') + '</style>'.length;
const script = '\n' + [...DATA, ...i18n(), 'app.js'].map(f => read(f)).join('\n');
if (/<\/script|<!--/i.test(script)) throw new Error('the sources contain "</script" or "<!--", which would end or change the script block');

const hash = crypto.createHash('sha256').update(script, 'utf8').digest('base64');
const csp = ["default-src 'none'", `script-src 'sha256-${hash}'`, "style-src 'unsafe-inline' https://fonts.googleapis.com", 'font-src https://fonts.gstatic.com',
  'img-src data:', "base-uri 'none'", "form-action 'none'"].join('; ');
// what the artifact gallery's search reads; only the artifact copy carries it
const ABOUT = '<meta name="claude:search" content="A self-study hub about test automation for QA engineers, in English, Ukrainian, Polish and Spanish. It has short modules with quizzes, timed mock exams, flashcards, a bug-finding lab, a tool picker, a framework checklist and a study path, and it remembers progress in the browser. A course or learning site with a side menu, cards and light and dark themes.">';
const page = policy => '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
  + (policy ? `<meta http-equiv="Content-Security-Policy" content="${policy}">` : '') + '<meta name="referrer" content="no-referrer">\n'
  + (policy ? shell.slice(0, cut) : shell.slice(0, cut).replace('</title>', () => '</title>\n' + ABOUT)) + '\n</head><body>' + shell.slice(cut) + `<script>${script}</script></body></html>\n`;

const args = process.argv.slice(2), at = args.indexOf('--artifact');
if (at >= 0) {
  if (!args[at + 1]) throw new Error('--artifact needs a file name');
  fs.writeFileSync(args[at + 1], page(null)); console.log(`Built ${args[at + 1]} (no CSP)`);
} else if (args.includes('--check')) {
  const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') === page(csp);
  console.log(same ? 'up to date  1-learning-hub/automation-hub.html' : 'STALE  1-learning-hub/automation-hub.html: run "npm run build" and commit the result');
  process.exitCode = same ? 0 : 1;
} else { fs.writeFileSync(OUT, page(csp)); console.log('Built 1-learning-hub/automation-hub.html'); }
