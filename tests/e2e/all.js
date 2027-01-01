#!/usr/bin/env node
// Runs the browser suites side by side (each has its own browser) and fails if any of them fails: node tests/e2e/all.js
const { spawn } = require('child_process');
const path = require('path');
const run = (name, ...args) => new Promise(done => {
  const p = spawn(process.execPath, [path.join(__dirname, name + '.js'), ...args]); let out = '';
  p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
  p.on('close', code => { console.log(`\n=== ${[name, ...args].join(' ')}: ${code ? 'FAILED' : 'passed'}\n${out.trim()}`); done(code); });
});
Promise.all([run('smoke'), run('practice'), run('mobile', '--no-timing'), run('integrity')])
  .then(async codes => [...codes, await run('mobile', '--timing')])   // timing needs a quiet machine
  .then(codes => process.exit(codes.some(Boolean) ? 1 : 0));
