// Exercita o script real da home sem dependências de navegador.
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const assert = require('node:assert/strict');
const source = readFileSync('index.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function select(saved, query = '', blocked = false) {
  const store = new Map(saved ? [['portfolio-theme', saved]] : []);
  const root = {dataset: {}, classList: {add() {}}};
  const context = {
    URL, location: {href: 'https://example.test/portfolio/' + query, protocol: 'https:'},
    history: {replaceState() {}}, window: {addEventListener() {}},
    document: {documentElement: root, getElementById() {return {}; }},
    localStorage: {
      getItem(key) {if (blocked) throw Error('blocked'); return store.get(key);},
      setItem(key, value) {if (blocked) throw Error('blocked'); store.set(key, value);},
    },
  };
  runInNewContext(source, context);
  return {id: root.dataset.theme, saved: store.get('portfolio-theme')};
}
assert.equal(select().id, 'padrao');
assert.equal(select('removed-theme').id, 'padrao');
assert.equal(select(undefined, '?trocar=invalid').id, 'padrao');
assert.equal(select(undefined, '', true).id, 'padrao');
const switched = select(undefined, '?trocar=padrao');
assert.notEqual(switched.id, 'padrao');
assert.equal(switched.saved, switched.id);
assert.equal(select(switched.saved).id, switched.id);
assert.notEqual(select(undefined, '?trocar=padrao', true).id, 'padrao');
console.log('Seleção inicial, troca, persistência e armazenamento bloqueado: OK.');
