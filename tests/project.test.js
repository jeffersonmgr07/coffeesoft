const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('el manifiesto de Apps Script es JSON válido y usa V8', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'appsscript.json'), 'utf8'));
  assert.equal(manifest.runtimeVersion, 'V8');
});

test('todos los parciales incluidos existen', () => {
  const index = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
  const includes = [...index.matchAll(/include\('([^']+)'\)/g)].map(match => match[1]);
  assert.deepEqual(includes.sort(), ['LogoBase64', 'LogoBase64', 'Scripts', 'Styles']);
  includes.forEach(name => assert.equal(fs.existsSync(path.join(root, 'src', `${name}.html`)), true));
});

test('GitHub Pages tiene index y recursos locales', () => {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(index, /assets\/github\.css/);
  assert.match(index, /assets\/config\.js/);
  assert.match(index, /assets\/github\.js/);
  ['github.css', 'config.js', 'github.js'].forEach(file => {
    assert.equal(fs.existsSync(path.join(root, 'assets', file)), true);
  });
  assert.equal(fs.existsSync(path.join(root, 'assets', 'brand', 'coffee-bucks-logo-wordmark-web.png')), true);
  assert.match(index, /coffee-bucks-logo-wordmark-web\.png/);
});

test('Apps Script integra el logotipo sin depender de una URL externa', () => {
  const index = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
  const logo = fs.readFileSync(path.join(root, 'src', 'LogoBase64.html'), 'utf8').trim();
  assert.match(index, /data:image\/png;base64/);
  assert.ok(logo.length > 1000);
  assert.match(logo, /^[A-Za-z0-9+/=]+$/);
});
