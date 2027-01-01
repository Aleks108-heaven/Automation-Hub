// The one list of content files, in load order (later files add to earlier ones), and a loader that runs them outside a browser.
// Used by build-hub.js, check-i18n.js and build-question-bank.js, so a new file only has to be added here.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC_DIR = path.join(__dirname, '..', '..', '1-learning-hub', 'source');
const DATA = ['data.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js', 'data6.js', 'data7.js'];
const i18n = (dir = SRC_DIR) => ['i18n.js', ...fs.readdirSync(path.join(dir, 'i18n')).filter(f => f.endsWith('.js')).sort().map(f => 'i18n/' + f)];
const read = (f, dir = SRC_DIR) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');

// load(['MODULES', 'TR'], { translations: true }) returns those globals after running the content files
function load(names, { translations = false, dir = SRC_DIR } = {}) {
  const ctx = vm.createContext({ console, location: { search: '' }, localStorage: { getItem: () => null }, URLSearchParams });
  for (const f of [...DATA, ...(translations ? i18n(dir) : [])]) vm.runInContext(read(f, dir), ctx, { filename: f });
  return vm.runInContext(`({${names.join(',')}})`, ctx);
}
module.exports = { SRC_DIR, DATA, i18n, read, load };
