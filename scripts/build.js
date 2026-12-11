const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const publicFiles = [
  'index.html',
  'admin.html',
  'style.css',
  'admin.css',
  'script.js',
  'admin.js',
  'portfolio-data.js'
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const relative of publicFiles) {
  const source = path.join(root, relative);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
    throw new Error(`Required public asset is missing: ${relative}`);
  }
  fs.copyFileSync(source, path.join(output, relative));
}
const assets = path.join(root, 'assets');
if (fs.existsSync(assets)) fs.cpSync(assets, path.join(output, 'assets'), { recursive: true });
console.log(`Prepared public site in ${path.relative(root, output)}; server code and setup files are not included.`);
