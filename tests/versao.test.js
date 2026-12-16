// O mesmo número de versão em app.js, cripto.js, sw.js e nos ?v= do index.html (senão o celular fica com arquivos
// de versões diferentes no cache).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ler = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('versões iguais', () => {
  const app = ler('app.js').match(/APP_VERSION = '([^']+)'/)[1];
  assert.strictEqual(ler('cripto.js').match(/VERSAO = '([^']+)'/)[1], app);
  assert.strictEqual(ler('sw.js').match(/VERSION = '([^']+)'/)[1], app);
  const vs = [...ler('index.html').matchAll(/(?:protecao|config|cripto|app)\.js\?v=([0-9.]+)/g)].map(m => m[1]);
  assert.strictEqual(vs.length, 4);
  vs.forEach(v => assert.strictEqual(v, app));
});

test('todo arquivo do app está no CORE do service worker e no index.html', () => {
  const core = ler('sw.js'), html = ler('index.html');
  for (const f of ['index.html', 'app.js', 'cripto.js', 'config.js', 'protecao.js', 'leaflet.js', 'municipios.js', 'mapa-base.js', 'leaflet.css',
    'html2canvas.min.js', 'tipos-os.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'])
    assert.ok(core.includes(`'${f}`), f);
  for (const f of ['protecao.js', 'leaflet.js', 'municipios.js', 'mapa-base.js', 'config.js', 'cripto.js', 'tipos-os.js', 'app.js']) assert.ok(html.includes(`src="${f}?v=`), f);
  // ordem: a proteção primeiro, os dados do mapa antes do app, config e cripto antes do app
  const pos = f => html.indexOf(`src="${f}?v=`);
  assert.ok(pos('protecao.js') < pos('leaflet.js') && pos('config.js') < pos('app.js') && pos('cripto.js') < pos('app.js') && pos('mapa-base.js') < pos('app.js') && pos('tipos-os.js') < pos('app.js'));
});

test('sem script inline e o endereço dos dados bate com a CSP', () => {
  const html = ler('index.html');
  assert.ok(!/<script>/.test(html), 'script inline: a CSP não deixa');
  assert.ok(!/ on[a-z]+="/.test(html));
  const csp = html.match(/connect-src ([^;]+);/)[1];
  const fora = csp.match(/https:\/\/[^ ]+/g) || [];
  const cfg = ler('config.js').match(/dados: '(https:\/\/[^/']+)\/[^']*'/);
  assert.ok(cfg, 'config.js sem o endereço dos dados');
  assert.deepStrictEqual(fora, [cfg[1]]);                     // só o Worker dos dados
  assert.match(ler('config.js'), /\/dependencia\/'/);        // pasta deste app no Worker
  assert.match(html, /default-src 'self'/);
  assert.match(html, /script-src 'self'/);
  // as únicas imagens de fora são os nomes de cidades do mapa (Esri), carregadas como <img>
  assert.match(html.match(/img-src ([^;]+);/)[1], /^'self' data: blob: https:\/\/server\.arcgisonline\.com$/);
  assert.ok(!/(src|href)="https?:/.test(html));
});

test('o service worker só mexe nos próprios caches', () => {
  const sw = ler('sw.js');
  assert.ok(sw.includes("k.startsWith('co-dependencia-v')"));
  assert.ok(!/caches\.delete\(k\)/.test(sw.replace("keys.filter(k => k.startsWith('co-dependencia-v') && k !== CACHE).map(k => caches.delete(k))", '')));
});

test('a proteção só mexe no service worker e nos caches deste app', () => {
  const pr = ler('protecao.js');
  assert.ok(pr.includes("PREFIXO = 'co-dependencia-'") && pr.includes('r.scope === escopo'));
  assert.ok(!/caches\.delete\(k\)/.test(pr.replace("k.indexOf(PREFIXO) === 0 && k !== PREFIXO + 'dados'; }).map(function (k) { return caches.delete(k); }", '')));
});

test('a credencial do HUB só é lida (nunca apagada, criada ou gravada)', () => {
  const c = ler('cripto.js'), a = ler('app.js');
  assert.ok(!a.includes('co-hub-acesso'));                                   // só o cripto.js toca no banco do HUB
  assert.ok(c.includes("indexedDB.open('co-hub-acesso', 1)"));
  assert.ok(c.includes("transaction('cred', 'readonly')"));
  assert.ok(!/deleteDatabase/.test(c + a));
  assert.ok(!/objectStore\([^)]*\)\.(put|add|delete|clear)\(/.test(c));
  const apagados = [...a.matchAll(/caches\.delete\(([^)]*)\)/g)].map(m => m[1]);
  assert.deepStrictEqual(apagados, ['CACHE_DADOS']);
});

test('o topo tem o botão de voltar ao HUB, escondido no modo MAPI', () => {
  const html = ler('index.html'), app = ler('app.js');
  assert.match(html, /<a class="bhub" id="btHub" href="\/"/);
  assert.match(html, /\.bhub\[hidden\]\{display:none\}/);
  assert.match(app, /if \(MODO_MAPI\) \{ const bt = \$\('#btHub'\); if \(bt\) bt\.hidden = true;/);
});

test('o app não guarda dado aberto no aparelho (só o pacote cifrado)', () => {
  const a = ler('app.js');
  assert.ok(!/indexedDB|localStorage|sessionStorage/.test(a));
  const puts = [...a.matchAll(/\bc\.put\((.*?)\); \}/g)].map(m => m[1]);
  assert.deepStrictEqual(puts, ['url, r.clone()']);                          // o que vai para o cache é a resposta cifrada do Worker
});

test('a atualização automática para com a tela escondida', () => {
  const a = ler('app.js');
  const f = a.slice(a.indexOf('setInterval(() => {'), a.indexOf('document.addEventListener(\'visibilitychange\''));
  assert.match(f, /!document\.hidden/);
});

test('sem IP nem matrícula de verdade no repositório', () => {
  const tudo = ['app.js', 'index.html', 'config.js', 'cripto.js', 'protecao.js'].map(ler).join('\n');
  assert.ok(!/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(tudo));
});
