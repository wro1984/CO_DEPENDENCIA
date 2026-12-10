// Abre o pacote cifrado pelo MAPI (dependencia_app.montar_pacote, tests/fixtures/pacote.json, dados inventados, com compressão gzip)
// com a credencial como o HUB guarda no aparelho (CryptoKey não extraível derivada da chave com o salt do HUB).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { webcrypto } = require('crypto');
if (!globalThis.crypto) globalThis.crypto = webcrypto;
const K = require('../cripto.js');
const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'pacote.json'), 'utf8'));
const S = crypto.subtle, enc = new TextEncoder();
const norm = c => String(c || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase();   // normCodigo do HUB

async function credDoHub(chave = fx.hub.chave, salt = fx.hub.salt, mat = fx.hub.matricula) {
  const base = await S.importKey('raw', enc.encode(norm(chave)), 'PBKDF2', false, ['deriveKey']);
  const k = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(fx.hub.salt, 'base64'), iterations: fx.hub.iter },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const id = Buffer.from(await S.digest('SHA-256', enc.encode('hub:' + mat))).toString('hex');
  return { id, matricula: mat, chave: k, salt };
}

test('abre os dados comprimidos com a credencial do HUB', async () => {
  assert.strictEqual(fx.pacote.dados.z, 'gzip');
  const r = await K.abrir(fx.pacote, await credDoHub());
  assert.deepStrictEqual(r, fx.esperado);
  assert.strictEqual(r.v, 1);
  assert.strictEqual(r.dados.formato, 3);
  assert.strictEqual(r.dados.rl.length, r.dados.linhas);
});

test('abre também os dados sem compressão (pacote pequeno)', async () => {
  // reencripta o mesmo conteúdo sem `z`, com as mesmas chaves do HUB
  const cred = await credDoHub();
  const a = fx.pacote.hub.acessos[cred.id];
  const b64 = s => Buffer.from(s, 'base64');
  const rawK = await S.decrypt({ name: 'AES-GCM', iv: b64(a.iv) }, cred.chave, b64(a.ct));
  const k = await S.importKey('raw', rawK, 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await S.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(fx.esperado)));
  const pacote = Object.assign({}, fx.pacote, { dados: { iv: Buffer.from(iv).toString('base64'), ct: Buffer.from(ct).toString('base64') } });
  assert.deepStrictEqual(await K.abrir(pacote, cred), fx.esperado);
});

test('compressão desconhecida é recusada', async () => {
  const pacote = JSON.parse(JSON.stringify(fx.pacote));
  pacote.dados.z = 'brotli';
  assert.strictEqual((await K.abrir(pacote, await credDoHub()).catch(e => e)).code, 'formato');
});

test('a chave digitada de outro jeito no HUB dá a mesma credencial', async () => {
  const r = await K.abrir(fx.pacote, await credDoHub('LAGO VENTO PEDRA'));
  assert.strictEqual(r.referencia, fx.esperado.referencia);
});

test('sem o app no perfil, chave trocada ou errada: sem_acesso', async () => {
  const outra = await K.abrir(fx.pacote, await credDoHub(fx.hub.chave, fx.hub.salt, 'B0002')).catch(e => e);
  assert.strictEqual(outra.code, 'sem_acesso');
  assert.match(outra.message, /Dependência de Campo/);
  const salt = await K.abrir(fx.pacote, await credDoHub(fx.hub.chave, 'b3V0cm8tc2FsdC0xNmJ5dA==')).catch(e => e);
  assert.strictEqual(salt.code, 'sem_acesso');
  assert.match(salt.message, /trocada/);
  const errada = await K.abrir(fx.pacote, await credDoHub('outra-chave')).catch(e => e);
  assert.strictEqual(errada.code, 'sem_acesso');
});

test('formato desconhecido e dados adulterados são recusados', async () => {
  const outroApp = Object.assign({}, fx.pacote, { app: 'co-sust' });
  assert.strictEqual((await K.abrir(outroApp, await credDoHub()).catch(e => e)).code, 'formato');
  const adulterado = JSON.parse(JSON.stringify(fx.pacote));
  adulterado.dados.ct = Buffer.from('x'.repeat(40)).toString('base64');
  assert.strictEqual((await K.abrir(adulterado, await credDoHub()).catch(e => e)).code, 'corrompido');
});

test('nada aberto no arquivo público e sem segredo de aviso', async () => {
  const pub = JSON.stringify(fx.pacote);
  for (const t of ['Regional', 'Curitiba', 'São Paulo', 'dataRef', fx.hub.matricula]) assert.ok(!pub.includes(t), t);
  assert.ok(!('push' in fx.pacote));
  Object.values(fx.pacote.hub.acessos).forEach(a => assert.deepStrictEqual(Object.keys(a).sort(), ['ct', 'iv', 'salt']));
});
