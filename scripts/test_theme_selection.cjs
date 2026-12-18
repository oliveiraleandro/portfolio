// Garante que nenhuma preferência ou rota antiga disponibilize outro tema.
const {readFileSync, readdirSync, existsSync} = require('node:fs');
const assert = require('node:assert/strict');
const home = readFileSync('index.html', 'utf8');
assert.match(home, /data-theme="padrao"/);
assert.match(home, /href="themes\/padrao\/theme.css\?v=[a-f0-9]{12}"/);
assert.match(home, /src="themes\/padrao\/motion.js\?v=/);
assert.doesNotMatch(home, /portfolio-theme|localStorage|selectedTheme|data-theme id=|name="trocar"|Trocar tema/);
const active = readFileSync('themes/padrao/index.html', 'utf8');
assert.doesNotMatch(active, /name="trocar"|Trocar tema/);
let redirects = 0;
for (const theme of readdirSync('themes')) {
  if (theme === 'padrao' || !existsSync(`themes/${theme}/index.html`)) continue;
  const page = readFileSync(`themes/${theme}/index.html`, 'utf8');
  assert.match(page, /http-equiv="refresh" content="0;url=\.\.\/\.\.\/index.html"/);
  assert.doesNotMatch(page, /theme.css|name="trocar"/);
  assert(!home.includes(`themes/${theme}/`));
  redirects++;
}
assert.equal(redirects, 14);
console.log(`Tema Padrão exclusivo; botão e seleção removidos; ${redirects} rotas antigas redirecionadas: OK.`);
