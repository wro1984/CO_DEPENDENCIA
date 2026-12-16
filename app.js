/* Dependência de Campo — app (modelo da Repaginação do Nível de Serviço): Painel · Localidade · Pesquisa */
(function () {
  'use strict';
  const APP_VERSION = '0.3.0';                 // homologação; o desenho e as regras são os do modelo 3.15.3 (ver ALTERACOES.md)
  const FORMATO = 3;                           // formato dos dados que o MAPI publica (dependencia_app.FORMATO; mudar os dois juntos)
  const $ = s => document.querySelector(s);

  // ---------------- Regras ----------------
  const JANELA = 7;                            // colunas nos gráficos: 7 dias / 6 meses anteriores + atual
  const ATENCAO = 0.10;                        // até 10% acima da mediana = Em atenção; acima disso = Crítico
  const SEM_REGIONAL = 'Não identificado';

  // ---------------- Formatação ----------------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtInt = v => Math.round(v).toLocaleString('pt-BR');
  const pct = (x, c = 1) => x == null ? '—' : (x * 100).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) + '%';
  const n1 = x => (x * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pp = x => Math.abs(x * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' p.p.';
  const MESES_NOME = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESL = MESES_NOME.map(m => m.toLowerCase());
  const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const WDL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const WDP = ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'];
  const ymd = s => s.split('-').map(Number);
  const diasNoMes = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const wdDe = iso => { const [y, m, d] = ymd(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const fmtData = iso => { const [y, m, d] = ymd(iso); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${String(y).slice(2)}`; };
  const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const ddmm = iso => { const [, m, d] = ymd(iso); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`; };
  const fmtDT = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  const nomeReg = n => n.replace(/^Regional\s+/i, '');
  const IC = {
    l: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    r: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    dd: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    ck: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
    tg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    cal: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    ord: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/></svg>',
    lupa: '<svg class="lp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/></svg>',
    info: '<svg class="ii" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/></svg>',
    upA: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  };
  let tt;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }
  // A leitura e a conferência dos dados (o antigo data.txt) agora são feitas pelo MAPI (dependencia_app.py): este app só abre e desenha.

  // ---------------- Estado ----------------
  let D = null;              // dados em uso (última versão válida)
  let info = null;           // { origem: 'publicado' | 'cópia', quando }
  let prob = null;           // { tipo: 'bad' | 'warn', titulo, itens[] } — problema com os dados publicados
  const S = {
    pg: 'painel',                                  // painel | mapa | pesq
    per: 'DIA', wd: -1, sel: null, fim: null, alvo: null, menu: false,   // período: o MESMO nas 3 páginas
    esc: null,                                     // filtro do painel: { t: 'R' | 'C', k }
    rede: 'T',                                     // rede do cartão principal do painel: T = Vivo 1 + 2 · V1 · V2
    tipo: '', prod: '',                            // tipo de OS (I/A/R) e produto (P1/P2/P4 = grupo · C1..C7 = combinação)
    grp: 'P', grpAb: 0,                            // cartão "Dependência por grupo": aba (R/T/P) e produto aberto (1/2/4; 0 = todos retraídos, padrão)
    abertas: new Set(), info: new Set(), evN: 60, ord: 'ATIV', dir: -1, todos: false, faixa: false,
    mapModo: 'R', mapSel: null, mapFit: true, mapMet: 'ATIV', ordPg: {},      // localidade: R = regionais/clusters · U = estados/cidades
    pqTipo: 'R', pqTexto: '', pq: null, pqAberta: false, pqCaixa: false,   // pesquisa
  };
  let P = [];
  let ESC = null;            // recorte usado pelos cartões/gráficos que estão sendo desenhados

  // ---------------- somas por recorte ----------------
  // t: R regional · C cluster · U estado · M cidade · E escritório · A AT
  const SEP = '\u0001';
  const TIPO_NOME = { R: 'Regional', C: 'Cluster', U: 'Estado', M: 'Cidade', E: 'Escritório', A: 'AT' };
  let AG = new Map(), SEMANAS = null, DIM = null;
  // ---------------- rede (a base ainda não tem a coluna; regra tirada dos campos de localidade) ----------------
  // Vivo 1 = estado SP com AT ou escritório preenchido (um dos dois basta) · todo o resto = Vivo 2
  const REDE_NOME = { T: 'Vivo 1 + 2', V1: 'Vivo 1', V2: 'Vivo 2' };
  const redeDe = L => (L[4] || '').toUpperCase() === 'SP' && (L[1] || L[7] || L[8]) ? 'V1' : 'V2';
  let REDES = [];            // rede de cada local (mesma ordem de D.locs)
  // ---------------- tipo de OS e produto (coluna TIPOS_OS + tabela tipos-os.js) ----------------
  // tipo: I = Instalação · A = Alteração · R = Reparo. Produto em bits: 1 = Banda · 2 = Voz (linha) · 4 = TV
  const TIPO_OS_NOME = { I: 'Instalação', A: 'Alteração', R: 'Reparo' };
  const GRUPO_TIPO = { 'INSTALAÇÃO': 'I', 'ALTERAÇÃO': 'A', 'REPARO': 'R' };
  const PROD_BITS = { 'BANDA': 1, 'LINHA': 2, 'TV': 4, 'BANDA + LINHA': 3, 'BANDA + TV': 5, 'TV + LINHA': 6, 'TRIPLE PLAY': 7 };
  const PROD_PAI = { 1: 'Banda', 2: 'Voz', 4: 'TV' };
  const PROD_NOME = { 1: 'Só Banda', 2: 'Só Voz', 4: 'Só TV', 3: 'Banda + Voz', 5: 'Banda + TV', 6: 'Voz + TV', 7: 'Triple Play' };
  const PROD_FILHOS = { 1: [1, 3, 5, 7], 2: [2, 3, 6, 7], 4: [4, 5, 6, 7] };
  // acrônimo -> { t, m }. Fora da tabela: tipo pelo prefixo e nenhum produto (entra só no total)
  function catDe(acr) {
    const x = (window.TIPOS_OS || {})[acr];
    if (x) return { t: GRUPO_TIPO[x[0]] || '', m: PROD_BITS[x[1]] || 0 };
    const pf = String(acr).slice(0, 3);
    return { t: pf === 'IN_' ? 'I' : pf === 'AL_' || pf === 'UP_' || pf === 'DO_' ? 'A' : pf === 'TT_' || pf === 'BD_' ? 'R' : '', m: 0 };
  }
  // produto escolhido -> quais combinações (0..7) entram. P = grupo de cima (todas que têm o produto) · C = uma combinação
  function prodOk(pr) {
    const ok = new Array(8).fill(false); if (!pr) return ok.fill(true);
    const n = +pr.slice(1);
    if (pr[0] === 'P') for (let m = 1; m < 8; m++) ok[m] = (m & n) !== 0; else ok[n] = true;
    return ok;
  }
  const prodNome = pr => !pr ? '' : pr[0] === 'P' ? PROD_PAI[+pr.slice(1)] : PROD_NOME[+pr.slice(1)];
  let ACAT = [];             // categoria de cada acrônimo do arquivo
  // combinações que existem na base para cada tipo de OS ('' = todos): TEM[t][m] = true
  // (ex.: no Reparo só existem Banda, Voz e TV sozinhos; as combinações ficam apagadas na lista)
  let TEM = null;
  function montarTem() {
    TEM = { '': new Array(8).fill(false), I: new Array(8).fill(false), A: new Array(8).fill(false), R: new Array(8).fill(false) };
    ACAT.forEach(c => { TEM[''][c.m] = true; if (TEM[c.t]) TEM[c.t][c.m] = true; });
  }
  // a escolha de produto tem atividade no tipo t?
  const prodTem = (t, pr) => { if (!pr || !TEM) return true; const ok = prodOk(pr); return TEM[t || ''].some((v, m) => v && m && ok[m]); };
  const FIL0 = { r: 'T', t: '', p: '' };
  let FIL = FIL0;            // filtro (rede, tipo de OS, produto) que vale para o app inteiro (montado a cada render)
  const filDoEstado = () => ({ r: S.rede, t: D && D.tipos ? S.tipo : '', p: D && D.tipos ? S.prod : '' });
  // atividades e com chamada da linha i do arquivo dentro do filtro f (null = fora do filtro)
  function linhaNoFiltro(i, f, T, ok) {
    if (f.r !== 'T' && REDES[D.rl[i]] !== f.r) return null;
    if (!T) return [D.ra[i], D.rc[i]];
    let a = 0, c = 0;
    for (let k = T.rt[i]; k < T.rt[i + 1]; k++) { const ct = ACAT[T.ek[k]]; if ((f.t && ct.t !== f.t) || !ok[ct.m]) continue; a += T.ea[k]; c += T.ec[k]; }
    return a ? [a, c] : null;
  }
  const semFiltro = f => f.r === 'T' && !f.t && !f.p;
  function setD(d) { D = d; SEMANAS = null; AG = new Map(); REDES = D.locs.map(redeDe); ACAT = D.tipos ? D.tipos.acrs.map(catDe) : []; montarTem(); DIM = montarDim(); }
  function agg(p, f = FIL) {
    const r = f.r, T = D.tipos && (f.t || f.p) ? D.tipos : null, ok = T ? prodOk(f.p) : null;
    const id = p.tipo + p.inicio + '|' + r + '|' + (T ? f.t + '|' + f.p : ''); let g = AG.get(id); if (g) return g;
    g = { R: {}, C: {}, U: {}, M: {}, E: {}, A: {}, T: { a: 0, c: 0 } };
    const soma = (o, k, a, c, comSub) => { let x = o[k]; if (!x) { x = o[k] = comSub ? { a: 0, c: 0, sub: {} } : { a: 0, c: 0 }; } x.a += a; x.c += c; return x; };
    for (const [s, e] of (p.rg || [p.r])) for (let i = s; i < e; i++) {
      const ac = linhaNoFiltro(i, f, T, ok); if (!ac) continue;
      const a = ac[0], c = ac[1];
      const L = D.locs[D.rl[i]];
      g.T.a += a; g.T.c += c;
      const reg = L[2] || SEM_REGIONAL, cl = L[3] || SEM_REGIONAL, uf = L[4] || SEM_REGIONAL, cid = L[6] || SEM_REGIONAL;
      soma(g.R, reg, a, c, true).sub[cl] = soma(g.C, reg + SEP + cl, a, c);
      soma(g.U, uf, a, c, true).sub[cid] = soma(g.M, uf + SEP + cid, a, c);
      if (L[1]) soma(g.A, L[0] + SEP + L[1], a, c);
      const ek = L[7] || L[8]; if (ek) soma(g.E, ek, a, c);
    }
    AG.set(id, g); return g;
  }
  const zero = { a: 0, c: 0 };
  function valor(p, e = ESC, f = FIL) {
    if (!semFiltro(f)) { const g = agg(p, f); return e ? (g[e.t][e.k] || zero) : g.T; }
    if (!e) return p;
    return agg(p)[e.t][e.k] || zero;
  }
  const NOME_UF = { RO: 'Rondônia', AC: 'Acre', AM: 'Amazonas', RR: 'Roraima', PA: 'Pará', AP: 'Amapá', TO: 'Tocantins', MA: 'Maranhão', PI: 'Piauí', CE: 'Ceará', RN: 'Rio Grande do Norte', PB: 'Paraíba', PE: 'Pernambuco', AL: 'Alagoas', SE: 'Sergipe', BA: 'Bahia', MG: 'Minas Gerais', ES: 'Espírito Santo', RJ: 'Rio de Janeiro', SP: 'São Paulo', PR: 'Paraná', SC: 'Santa Catarina', RS: 'Rio Grande do Sul', MS: 'Mato Grosso do Sul', MT: 'Mato Grosso', GO: 'Goiás', DF: 'Distrito Federal' };
  // ---------------- posição no mapa: conferida antes de usar ----------------
  // Caixa (lat mín, lat máx, lon mín, lon máx) de cada UF, com folga: uma cidade fora da caixa do seu estado
  // não tem a posição usada no mapa.
  const CAIXA_UF = { AC: [-11.15, -7.1, -74, -66.6], AL: [-10.5, -8.8, -38.25, -35.15], AP: [-1.25, 4.45, -54.9, -49.85], AM: [-9.85, 2.25, -73.8, -56.1], BA: [-18.35, -8.5, -46.65, -37.3], CE: [-7.9, -2.75, -41.45, -37.25], DF: [-16.05, -15.5, -48.3, -47.3], ES: [-21.3, -17.9, -41.9, -39.65], GO: [-19.5, -12.4, -53.25, -45.9], MA: [-10.3, -1, -48.8, -41.8], MT: [-18.05, -7.35, -61.65, -50.2], MS: [-24.1, -17.15, -58.2, -50.9], MG: [-22.95, -14.2, -51.05, -39.85], PA: [-9.85, 2.6, -58.9, -46.05], PB: [-8.3, -6, -38.8, -34.8], PR: [-26.75, -22.5, -54.65, -48], PE: [-9.5, -7.25, -41.4, -34.8], PI: [-10.95, -2.7, -45.95, -40.35], RJ: [-23.4, -20.75, -44.9, -40.95], RN: [-6.99, -4.8, -38.6, -34.95], RS: [-33.75, -27.05, -57.65, -49.7], RO: [-13.7, -7.95, -66.85, -59.75], RR: [-1.6, 5.3, -64.85, -58.85], SC: [-29.4, -25.95, -53.85, -48.3], SP: [-25.35, -19.75, -53.15, -44.15], SE: [-11.6, -9.5, -38.25, -36.4], TO: [-13.5, -5.15, -50.75, -45.7] };
  const naUF = (uf, lat, lon) => { const b = CAIXA_UF[uf]; return !!b && lat != null && lon != null && lat >= b[0] - .35 && lat <= b[1] + .35 && lon >= b[2] - .35 && lon <= b[3] + .35; };
  const normMun = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’`´]/g, '').replace(/[-\s]+/g, ' ').trim();
  const distKm = (a, b, c, d) => { const R = 6371, t = Math.PI / 180, x = Math.sin((c - a) * t / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin((d - b) * t / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  // nomes, "pai" e coordenadas de cada recorte (tirados dos locais do arquivo)
  function montarDim() {
    const X = { R: {}, C: {}, U: {}, M: {}, E: {}, A: {} };
    const IBGE = window.MUNICIPIOS_IBGE || {};
    const geo = { corrigidas: [], semPosicao: [], clustersCorrigidos: [] };
    const pega = (o, k, f) => o[k] || (o[k] = f());
    const media = (o, lat, lon) => { if (lat != null && lon != null) { o.sLat += lat; o.sLon += lon; o.n++; } };
    for (const L of D.locs) {
      const reg = L[2] || SEM_REGIONAL, cl = L[3] || SEM_REGIONAL, uf = L[4] || SEM_REGIONAL, cid = L[6] || SEM_REGIONAL;
      pega(X.R, reg, () => ({ nome: reg === SEM_REGIONAL ? reg : nomeReg(reg), sigla: L[16] }));
      const c = pega(X.C, reg + SEP + cl, () => ({ nome: cl, pai: reg, paiNome: nomeReg(reg), lat: L[10], lon: L[11], sLat: 0, sLon: 0, n: 0 }));
      if (c.lat == null && L[10] != null) { c.lat = L[10]; c.lon = L[11]; }
      pega(X.U, uf, () => ({ nome: uf === SEM_REGIONAL ? uf : (NOME_UF[uf] || L[5] || uf), sigla: uf, lat: L[12], lon: L[13] }));
      const m = pega(X.M, uf + SEP + cid, () => ({ nome: cid, pai: uf, paiNome: uf, latArq: L[14], lonArq: L[15] }));
      if (m.latArq == null && L[14] != null) { m.latArq = L[14]; m.lonArq = L[15]; }
      (c.cids || (c.cids = new Set())).add(uf + SEP + cid);
      if (L[1]) pega(X.A, L[0] + SEP + L[1], () => ({ nome: L[9] ? `${L[1]} · ${L[9]}` : L[1], cod: L[1], paiNome: [cid !== SEM_REGIONAL ? cid : '', L[8] ? 'Escritório ' + L[8] : ''].filter(Boolean).join(' · '), lat: L[14], lon: L[15] }));
      const ek = L[7] || L[8];
      if (ek) pega(X.E, ek, () => ({ nome: L[8] || ek, cod: L[7], paiNome: [cid !== SEM_REGIONAL ? cid : '', uf !== SEM_REGIONAL ? uf : ''].filter(Boolean).join(' · ') }));
    }
    // cidade: posição oficial (IBGE) quando o nome bate; senão a do arquivo, se cair dentro do próprio estado
    for (const [k, m] of Object.entries(X.M)) {
      if (m.pai === SEM_REGIONAL || m.nome === SEM_REGIONAL) continue;
      const of = (IBGE[m.pai] || {})[normMun(m.nome)];
      const arqOk = naUF(m.pai, m.latArq, m.lonArq);
      if (of) {
        m.lat = of[0]; m.lon = of[1]; m.origem = 'IBGE';
        if (m.latArq == null || !arqOk || distKm(m.latArq, m.lonArq, of[0], of[1]) > 30) geo.corrigidas.push({ k, uf: m.pai, nome: m.nome, latArq: m.latArq, lonArq: m.lonArq, lat: of[0], lon: of[1] });
      } else if (arqOk) { m.lat = m.latArq; m.lon = m.lonArq; m.origem = 'arquivo'; }
      else { m.lat = m.lon = null; geo.semPosicao.push({ k, uf: m.pai, nome: m.nome, latArq: m.latArq, lonArq: m.lonArq }); }
    }
    // cluster: posição do arquivo se cair num dos estados das suas cidades; senão, o centro das suas cidades
    for (const [k, c] of Object.entries(X.C)) {
      const cids = [...(c.cids || [])].map(x => X.M[x]).filter(Boolean);
      const ufs = new Set(cids.map(x => x.pai));
      const ok = c.lat != null && [...ufs].some(u => naUF(u, c.lat, c.lon));
      const comPos = cids.filter(x => x.lat != null);
      if (!ok) {
        const ant = [c.lat, c.lon];
        if (comPos.length) { c.lat = comPos.reduce((s, x) => s + x.lat, 0) / comPos.length; c.lon = comPos.reduce((s, x) => s + x.lon, 0) / comPos.length; }
        else { c.lat = c.lon = null; }
        if (c.nome !== SEM_REGIONAL) geo.clustersCorrigidos.push({ k, nome: c.nome, reg: c.paiNome, latArq: ant[0], lonArq: ant[1], lat: c.lat, lon: c.lon });
      }
      delete c.cids;
    }
    X.geo = geo;
    return X;
  }
  const nomeDe = e => (DIM[e.t][e.k] || {}).nome || e.k;
  const paiDe = e => { const d = DIM[e.t][e.k] || {}; return e.t === 'C' ? (d.paiNome ? 'Regional ' + d.paiNome : '') : e.t === 'M' ? (DIM.U[d.pai] || {}).nome || '' : d.paiNome || ''; };
  const escNome = e => !e ? '' : `${TIPO_NOME[e.t]} ${nomeDe(e)}`;
  const mesmo = (a, b) => !!a && !!b && a.t === b.t && a.k === b.k;

  const dcDe = v => v && v.a > 0 ? v.c / v.a : null;
  function mediana(arr) {
    const s = arr.filter(v => v != null).sort((a, b) => a - b);
    if (!s.length) return null;
    const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
  }
  // mediana dos DEMAIS períodos da série (o próprio período fica de fora)
  function medianas(serie, e) {
    const dcs = serie.map(p => dcDe(valor(p, e)));
    return dcs.map((_, i) => mediana(dcs.filter((v, j) => j !== i)));
  }
  function medianaEm(serie, i, e) {
    const dcs = []; for (let j = 0; j < serie.length; j++) if (j !== i) dcs.push(dcDe(valor(serie[j], e)));
    return mediana(dcs);
  }
  function sta(dc, med) {
    if (dc == null || med == null) return 'na';
    if (dc <= med + 1e-12) return 'ok';
    return dc <= med * (1 + ATENCAO) + 1e-12 ? 'warn' : 'bad';
  }
  const STXT = { ok: 'Normal', warn: 'Em atenção', bad: 'Crítico', na: 'Sem dados' };
  const COR_ST = { ok: '#99CC33', warn: '#FF9901', bad: '#EC357D', na: '#b9b0c6' };
  const COR = { ok: '#99CC33', warn: '#FF9901', bad: '#EC357D', na: '#e6e0ee' };
  const COR_FORTE = { ok: '#3f6b00', warn: '#a34a00', bad: '#a3003f', na: '#5b5068' };
  const COR_FUNDO = { ok: '#eef7dc', warn: '#fff1dc', bad: '#fde6ef', na: '#f0ebf5' };
  const COM = '#642A90', SEM = '#cbb3e3';

  // visão semanal: montada a partir dos dias do arquivo (semana de segunda a domingo)
  function semanas() {
    const m = new Map(), DIA = 864e5;
    for (const d of D.per) {
      if (d.tipo !== 'DIA') continue;
      const [y, mo, dd] = ymd(d.inicio), t = Date.UTC(y, mo - 1, dd), wd = new Date(t).getUTCDay();
      const seg = new Date(t - ((wd + 6) % 7) * DIA).toISOString().slice(0, 10);
      let w = m.get(seg);
      if (!w) { w = { tipo: 'SEMANA', inicio: seg, fim: new Date(Date.parse(seg + 'T00:00:00Z') + 6 * DIA).toISOString().slice(0, 10), dias: 0, diasPeriodo: 7, a: 0, c: 0, rg: [] }; m.set(seg, w); }
      w.dias++; w.a += d.a; w.c += d.c; w.rg.push(d.r);
    }
    const out = [...m.values()].sort((a, b) => a.inicio.localeCompare(b.inicio));
    out.forEach(w => { w.completo = w.dias === 7; });
    return out;
  }
  function lista(t) { if (!D) return []; if (t === 'SEMANA') return SEMANAS || (SEMANAS = semanas()); return D.per.filter(p => p.tipo === t); }
  function periodos() {
    let s = lista(S.per);
    if (S.per === 'DIA' && S.wd >= 0) s = s.filter(p => wdDe(p.inicio) === S.wd);
    return s;
  }
  const unid = () => S.per === 'DIA' ? 'dia' : S.per === 'SEMANA' ? 'semana' : 'mês';
  const demais = () => S.per === 'DIA' ? (S.wd >= 0 ? `das demais ${WDP[S.wd]}` : 'dos demais dias') : S.per === 'SEMANA' ? 'das demais semanas' : 'dos demais meses';
  const antTxt = () => S.per === 'DIA' ? (S.wd >= 0 ? 'o mesmo dia da semana anterior' : 'o dia anterior') : S.per === 'SEMANA' ? 'a semana anterior' : 'o mês anterior';
  const porUnid = () => S.wd >= 0 && S.per === 'DIA' ? `só ${WDP[S.wd]}` : `por ${unid()}`;
  const diaCurto = iso => `${WD[wdDe(iso)]}, ${+iso.slice(8, 10)}/${MES[+iso.slice(5, 7) - 1]}`;
  const rotulo = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)} a ${ddmm(p.fim)}` : `${MESES_NOME[+p.inicio.slice(5, 7) - 1]}/${p.inicio.slice(2, 4)}`;
  const rotuloCurto = p => p.tipo === 'DIA' ? `${+p.inicio.slice(8, 10)}/${MES[+p.inicio.slice(5, 7) - 1]}` : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)} a ${ddmm(p.fim)}` : `${MES[+p.inicio.slice(5, 7) - 1]}/${p.inicio.slice(2, 4)}`;
  const vsRotulo = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : p.tipo === 'SEMANA' ? 'semana anterior' : MESL[+p.inicio.slice(5, 7) - 1];
  function subRotulo(p) {
    if (p.tipo === 'SEMANA') return p.completo ? 'semana completa' : `parcial · ${p.dias} de 7 dias`;
    return p.completo ? 'mês completo' : `parcial · ${p.dias} de ${p.diasPeriodo} dias`;
  }

  // ---------------- variações ----------------
  // Dependência: subir é ruim (vermelho), cair é bom (verde)
  const varDC = (a, b) => {
    if (a == null || b == null) return '<span class="neu">—</span>';
    const x = Math.round((a - b) * 1000);          // em décimos de p.p.: o que aparece na tela
    return x === 0 ? '<span class="neu">0,0 p.p.</span>' : `<span class="${x < 0 ? 'up' : 'dn'}">${x < 0 ? '▼ ' : '▲ '}${pp(a - b)}</span>`;
  };
  const varDCc = (a, b) => varDC(a, b).replace(' p.p.', '').replace('▼ ', '▼').replace('▲ ', '▲');
  // quantidades: 'neu' = sem cor (atividades), 'mau' = subir é ruim (com chamada), 'bom' = subir é bom (sem chamada)
  function varQ(a, b, ok, tipo) {
    if (!ok || !b) return '<span class="neu">—</span>';
    const x = (a - b) / b, sobe = x > 0;
    const cls = tipo === 'neu' ? 'neu' : (sobe === (tipo === 'bom')) ? 'up' : 'dn';
    return `<span class="${cls}">${x === 0 ? '' : sobe ? '▲' : '▼'} ${pct(Math.abs(x))}</span>`;
  }

  // ---------------- Carga ----------------
  // Fluxo: credencial do HUB neste aparelho -> baixa o dados.json cifrado (sempre da rede; a última cópia CIFRADA fica no cache para abrir sem
  // rede) -> abre com cripto.js -> desenha. Nada aberto é guardado no aparelho. Os números e a conferência vêm do MAPI.
  const K = window.DCCripto;
  const MODO_MAPI = window.parent !== window && new URLSearchParams(location.search).has('mapi');   // dentro do "HUB de Apps" do MAPI
  const CACHE_DADOS = 'co-dependencia-dados';
  const HUB_URL = new URL('/', location.href).href;
  const ATUALIZA_MS = 10 * 60 * 1000;
  const BASE = (function () {
    const b = String((window.DEPENDENCIA_CONFIG && window.DEPENDENCIA_CONFIG.dados) || '').trim();
    if (!b) return '';
    if (!/^https:\/\/[^/?#]+\/[^?#]*$/.test(b)) throw new Error('config.js: endereço dos dados inválido');
    return b.endsWith('/') ? b : b + '/';
  })();
  let cred = null, gerado = null, ocupado = false, ultimaCarga = 0, acaoHub = false, esperaMapi = null;

  async function baixarPacote() {
    if (!BASE) throw new Error('Endereço dos dados não configurado (config.js).');
    const url = BASE + 'dados.json';
    const c = ('caches' in window) ? await caches.open(CACHE_DADOS).catch(() => null) : null;
    let r;
    try { r = await fetch(url, { cache: 'no-store' }); }
    catch (e) {
      const g = c && await c.match(url);
      if (g) { const j = await g.json(); j.__cache = true; return j; }
      throw new Error('Sem conexão com o servidor dos dados.');
    }
    if (r.status === 404) { const e = new Error('Ainda não há dados publicados.'); e.code = 'sem_dados'; throw e; }
    if (!r.ok) throw new Error('Não consegui baixar os dados (HTTP ' + r.status + ').');
    if (c) { try { await c.put(url, r.clone()); } catch (e) { /* sem espaço: segue sem guardar */ } }
    return r.json();
  }
  async function apagarCopia() { if ('caches' in window) { try { await caches.delete(CACHE_DADOS); } catch (e) { /* nada a apagar */ } } }

  function semDados(titulo, texto, hub) {
    D = null; acaoHub = !!hub;
    prob = { tipo: 'bad', titulo, itens: [texto] };
    render(true);
  }

  // aplica o conteúdo já aberto (do dados.json ou do MAPI)
  function aplicar(conteudo, origem, quando) {
    const d = conteudo && conteudo.dados;
    if (!d || d.formato !== FORMATO || !Array.isArray(d.per) || !Array.isArray(d.locs)) {
      if (!D) semDados('Dados em formato desconhecido', 'Atualize o app (feche e abra de novo) ou fale com o administrador.', false);
      else { prob = { tipo: 'warn', titulo: 'Dados novos em formato desconhecido', itens: ['Mostrando os últimos dados abertos. Atualize o app.'] }; render(false); }
      return;
    }
    acaoHub = false;
    const novo = !D || D.dataRef !== d.dataRef || D.linhas !== d.linhas || JSON.stringify(D.per) !== JSON.stringify(d.per);
    prob = (d.avisos || []).length ? { tipo: 'warn', titulo: 'Dados com avisos', itens: d.avisos }
      : origem === 'cópia' ? { tipo: 'warn', titulo: 'Sem conexão', itens: [`Mostrando os últimos dados abertos neste aparelho (${fmtDT(quando)}).`] } : null;
    setD(d); info = { origem, quando };
    if (novo) { S.sel = null; S.fim = null; S.mapFit = true; }
    render(novo);
  }

  // ---------- modo MAPI ----------
  // O app avisa `co-dependencia:pronto` (só o aviso, sem dado algum) e o MAPI responde `co-dependencia:dados` com o conteúdo já aberto, a quem
  // tem o app liberado para a matrícula. Só vale a mensagem da janela pai.
  function pedirAoMapi() {
    clearTimeout(esperaMapi);
    window.parent.postMessage({ tipo: 'co-dependencia:pronto', versao: APP_VERSION }, '*');
    if (!D) esperaMapi = setTimeout(() => { if (!D) semDados('O MAPI não respondeu', 'Volte e abra o app de novo pelo HUB de Apps do MAPI.', false); }, 30000);
  }
  function receberDoMapi(e) {
    if (e.source !== window.parent || !e.data || e.data.tipo !== 'co-dependencia:dados') return;
    clearTimeout(esperaMapi);
    if (e.data.erro || !e.data.dados) { if (!D) semDados('Não deu para abrir', e.data.erro ? String(e.data.erro) : 'O MAPI mandou dados em formato desconhecido.', false); return; }
    aplicar(e.data.dados, 'publicado', Date.now());
  }

  async function iniciar() {
    if (MODO_MAPI) { const bt = $('#btHub'); if (bt) bt.hidden = true; window.addEventListener('message', receberDoMapi); }   // dentro do MAPI não há HUB para voltar
    await buscar();
    // atualiza sozinho, só com o app à vista, e ao voltar para ele
    setInterval(() => { if (!document.hidden && Date.now() - ultimaCarga >= ATUALIZA_MS) buscar(); }, 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ultimaCarga >= 2 * 60 * 1000) buscar(); });
  }
  async function buscar() {
    if (ocupado) return;
    ocupado = true; ultimaCarga = Date.now();
    try {
      if (MODO_MAPI) { pedirAoMapi(); return; }
      cred = await K.lerCredHub();
      if (!cred) { await apagarCopia(); semDados('Entre pelo HUB', 'Este app abre com o login do HUB dos apps. Entre no HUB com sua matrícula e chave e toque no atalho da Dependência de Campo.', true); return; }
      let pacote;
      try { pacote = await baixarPacote(); }
      catch (e) {
        if (D) { prob = { tipo: 'warn', titulo: 'Sem conexão', itens: ['Mostrando os últimos dados abertos.'] }; render(false); return; }
        semDados(e.code === 'sem_dados' ? 'Sem dados ainda' : 'Sem conexão', e.message, false); return;
      }
      if (pacote.gerado_em && pacote.gerado_em === gerado && D) { if (!pacote.__cache && prob && prob.titulo === 'Sem conexão') { prob = null; render(false); } return; }
      let conteudo;
      try { conteudo = await K.abrir(pacote, cred); }
      catch (e) {
        if (e.code === 'sem_acesso') { await apagarCopia(); semDados('Sem acesso', e.message, true); return; }
        if (!D) semDados('Não deu para abrir', e.message, false); else { prob = { tipo: 'warn', titulo: 'Não deu para abrir os dados novos', itens: [e.message] }; render(false); }
        return;
      }
      gerado = pacote.gerado_em || null;
      aplicar(conteudo, pacote.__cache ? 'cópia' : 'publicado', Date.parse(pacote.gerado_em) || Date.now());
    } finally { ocupado = false; }
  }
  // ---------------- gráficos (mesmo desenho da Repaginação) ----------------
  const W = 338, PW = 310;
  const LINHA = '#FF9901', LINHA_TXT = '#c46f00';
  function curva(p) {
    if (p.length < 2) return '';
    const n = p.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
      if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    let c = `M${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
      const dx = (p[i + 1][0] - p[i][0]) / 3;
      c += ` C${p[i][0] + dx},${p[i][1] + m[i] * dx} ${p[i + 1][0] - dx},${p[i + 1][1] - m[i + 1] * dx} ${p[i + 1][0]},${p[i + 1][1]}`;
    }
    return c;
  }
  function geo(k) { const cw = PW / JANELA, larg = cw * k, x0 = (PW - larg) / 2; return { cw, bw: Math.min(30, cw * .52), cx: j => x0 + j * cw + cw / 2 }; }
  function eixoX(ini, k, g, H) {
    let s = '';
    for (let j = 0; j < k; j++) {
      const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, ast = p.completo ? '' : '*';
      let a, b, dom = false;
      if (p.tipo === 'DIA') { const wd = wdDe(p.inicio); a = S.wd >= 0 ? ddmm(p.inicio) : String(+p.inicio.slice(8, 10)); b = S.wd >= 0 ? WD[wd].toUpperCase() : WD[wd].toUpperCase(); dom = wd === 0; }
      else if (p.tipo === 'SEMANA') { a = ddmm(p.inicio) + ast; b = 'a ' + ddmm(p.fim); }
      else { a = MES[+p.inicio.slice(5, 7) - 1] + ast; b = p.inicio.slice(0, 4); }
      s += `<text x="${x}" y="${H - 16}" text-anchor="middle" font-size="${a.length > 4 ? 10.5 : 12}" font-weight="${sel ? 800 : 650}" fill="${sel ? '#642A90' : '#1f1530'}">${a}</text>`;
      s += `<text x="${x}" y="${H - 4}" text-anchor="middle" font-size="9" fill="${dom ? '#c41a60' : '#9a90a8'}" font-weight="600" letter-spacing=".3">${b}</text>`;
    }
    return s;
  }
  function colunas(ini, k, g, H) {
    let s = '';
    for (let j = 0; j < k; j++) if (ini + j === S.sel) s += `<rect x="${g.cx(j) - g.cw / 2 + 2}" y="1" width="${g.cw - 4}" height="${H - 2}" rx="10" fill="#f6f1fa" stroke="#d5bfe7"/>`;
    return s;
  }
  function toques(ini, k, g, H) {
    let s = '';
    for (let j = 0; j < k; j++) s += `<rect class="col" data-i="${ini + j}" x="${g.cx(j) - g.cw / 2}" y="0" width="${g.cw}" height="${H}" fill="transparent"><title>${esc(rotulo(P[ini + j]))}</title></rect>`;
    return s;
  }
  const halo = 'stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"';
  const hachDef = id => `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.6" height="6" fill="#fff" opacity=".6"/></pattern></defs>`;
  function passo(max, alvo) { const bruto = max / alvo, p = Math.pow(10, Math.floor(Math.log10(bruto))), n = bruto / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
  // escala da Dependência (0% até um pouco acima do maior valor), comum aos dois gráficos
  function escalaDC(vals) {
    const v = vals.filter(x => x != null), mx = v.length ? Math.max(...v) : .1;
    const st = passo(Math.max(mx, .01) * 1.15, 4);
    return { hi: Math.max(st, Math.ceil(mx * 1.15 / st) * st), st };
  }
  const pct0 = v => (Math.round(v * 1000) / 10).toLocaleString('pt-BR') + '%';

  // Atividades (embaixo: com chamada; em cima: sem chamada) + linha da Dependência (eixo % à direita)
  function chartAtiv(ini, k, meds) {
    const H = 252, top = 24, aH = 172, base = top + aH, g = geo(k);
    const vs = Array.from({ length: k }, (_, j) => valor(P[ini + j])), dcs = vs.map(dcDe);
    const { hi, st } = escalaDC(dcs);
    const yD = v => base - Math.max(0, Math.min(hi, v)) / hi * aH;
    const vMax = Math.max(1, ...vs.map(v => v.a)), vH = aH * .78;
    let s = colunas(ini, k, g, H);
    s += `<line x1="0" x2="${PW}" y1="${base}" y2="${base}" stroke="#e6e0ee"/>`;
    for (let v = 0; v <= hi + 1e-9; v += st) s += `<text x="${W}" y="${yD(v) + 3.5}" text-anchor="end" font-size="9.5" fill="${LINHA_TXT}" opacity=".85" font-weight="500">${pct0(v)}</text>`;
    for (let j = 0; j < k; j++) {
      const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, v = vs[j];
      const hC = v.c / vMax * vH, hS = (v.a - v.c) / vMax * vH, yy = base - hC - hS, alt = base - yy;
      const id = `pv${ini + j}`;
      s += `<clipPath id="${id}"><rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${alt}" rx="${Math.min(5, alt / 2)}"/></clipPath>`;
      s += `<g class="bar" opacity="${sel ? 1 : .8}" style="animation-delay:${j * 35}ms"><g clip-path="url(#${id})"><rect x="${x - g.bw / 2}" y="${base - hC}" width="${g.bw}" height="${hC + .6}" fill="${COM}"/><rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${hS + .6}" fill="${SEM}"/>${p.completo ? '' : `<rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${alt}" fill="url(#hachV)"/>`}</g></g>`;
    }
    const pts = [];
    for (let j = 0; j < k; j++) if (dcs[j] != null) pts.push([g.cx(j), yD(dcs[j]), j]);
    if (pts.length > 1) { const c = curva(pts); s += `<path d="${c}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="${c}" fill="none" stroke="${LINHA}" stroke-width="2.6" stroke-linecap="round"/>`; }
    for (let j = 0; j < k; j++) {
      const sel = ini + j === S.sel, a = vs[j].a;
      s += `<text x="${g.cx(j)}" y="${base + 13}" text-anchor="middle" font-size="${a >= 100000 ? 9 : 10}" fill="#1f1530" font-weight="${sel ? 800 : 600}">${fmtInt(a)}</text>`;
    }
    for (const [x, yy, j] of pts) {
      const sel = ini + j === S.sel, stt = sta(dcs[j], meds[ini + j]), yl = yy - 20 < top - 18 ? yy + 8 : yy - 20;
      s += `<circle cx="${x}" cy="${yy}" r="${sel ? 5 : 4}" fill="#fff" stroke="${LINHA}" stroke-width="2.2"/>`;
      s += `<rect x="${x - 17}" y="${yl}" width="34" height="15" rx="7.5" fill="${COR_FUNDO[stt]}"/>`;
      s += `<text x="${x}" y="${yl + 11.2}" text-anchor="middle" font-size="11" font-weight="800" fill="${COR_FORTE[stt]}">${n1(dcs[j])}</text>`;
    }
    return `<svg class="chart" id="ch1" viewBox="0 0 ${W} ${H}" role="img" aria-label="Atividades e Dependência ${porUnid()}">${hachDef('hachV')}${s}${eixoX(ini, k, g, H)}${toques(ini, k, g, H)}</svg>`;
  }
  // Dependência por período: barras na cor da situação, linha tracejada da mediana (uma por coluna)
  function chartDC(ini, k, meds) {
    const H = 228, top = 22, aH = 170, base = top + aH, g = geo(k);
    const dcs = Array.from({ length: k }, (_, j) => dcDe(valor(P[ini + j]))), mj = Array.from({ length: k }, (_, j) => meds[ini + j]);
    const { hi, st } = escalaDC(dcs.concat(mj));
    const y = v => base - Math.max(0, Math.min(hi, v)) / hi * aH;
    let s = colunas(ini, k, g, H);
    for (let v = st; v <= hi + 1e-9; v += st) s += `<line x1="0" x2="${PW}" y1="${y(v)}" y2="${y(v)}" stroke="#f0ebf5"/><text x="${W}" y="${y(v) + 3.5}" text-anchor="end" font-size="9.5" fill="#9a90a8" font-weight="500">${pct0(v)}</text>`;
    s += `<line x1="0" x2="${PW}" y1="${base}" y2="${base}" stroke="#e6e0ee"/>`;
    for (let j = 0; j < k; j++) {
      const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, v = dcs[j];
      if (v == null) continue;
      const bx = `x="${x - g.bw / 2}" y="${y(v)}" width="${g.bw}" height="${Math.max(0, base - y(v))}" rx="5"`;
      s += `<g class="bar" style="animation-delay:${j * 35}ms"><rect ${bx} fill="${COR[sta(v, mj[j])]}" opacity="${sel ? 1 : .9}"/>${p.completo ? '' : `<rect ${bx} fill="url(#hachN)"/>`}</g>`;
    }
    // mediana: um trecho por coluna
    for (let j = 0; j < k; j++) if (mj[j] != null) s += `<line x1="${g.cx(j) - g.cw / 2 + 3}" x2="${g.cx(j) + g.cw / 2 - 3}" y1="${y(mj[j])}" y2="${y(mj[j])}" stroke="#1f1530" stroke-width="1.2" stroke-dasharray="4 3" opacity=".6"/>`;
    for (let j = 0; j < k; j++) {
      const v = dcs[j]; if (v == null) continue;
      const sel = ini + j === S.sel;
      s += `<text x="${g.cx(j)}" y="${y(v) - 6}" text-anchor="middle" font-size="11.5" font-weight="${sel ? 800 : 650}" fill="#1f1530" ${halo}>${n1(v)}</text>`;
    }
    return `<svg class="chart" id="ch2" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dependência ${porUnid()}">${hachDef('hachN')}${s}${eixoX(ini, k, g, H)}${toques(ini, k, g, H)}</svg>`;
  }
  // ---------------- calendário (modo Dia): só os dias que existem no arquivo ----------------
  function abrirCal() {
    if (document.getElementById('calBg') || S.per !== 'DIA') return;
    const dias = lista('DIA'); if (!dias.length) return;
    const disp = new Set(dias.filter(p => S.wd < 0 || wdDe(p.inicio) === S.wd).map(p => p.inicio)), atual = P[S.sel] ? P[S.sel].inicio : dias[dias.length - 1].inicio;
    const minM = dias[0].inicio.slice(0, 7), maxM = dias[dias.length - 1].inicio.slice(0, 7);
    let mesV = atual.slice(0, 7);
    const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'calBg';
    const desenha = () => {
      const [y, m] = mesV.split('-').map(Number), n = diasNoMes(y, m), w0 = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      let cel = '';
      for (let i = 0; i < w0; i++) cel += '<span></span>';
      for (let d = 1; d <= n; d++) {
        const iso = `${mesV}-${String(d).padStart(2, '0')}`, dom = (w0 + d - 1) % 7 === 0;
        cel += disp.has(iso) ? `<button class="cd${iso === atual ? ' on' : ''}${dom ? ' dom' : ''}" data-dia="${iso}" aria-label="${esc(diaCurto(iso))}">${d}</button>` : `<span class="cd off" aria-hidden="true">${d}</span>`;
      }
      bg.innerHTML = `<div class="sheet cal" role="dialog" aria-modal="true" aria-label="Escolher o dia">
        <div class="caltop"><h3>Escolher o dia</h3><button class="calx" data-calx="1">✕ Fechar</button></div>
        <div class="calnav"><button class="a" data-calm="-1" ${mesV <= minM ? 'disabled' : ''} aria-label="Mês anterior">${IC.l}</button><b>${MESES_NOME[m - 1]} ${y}</b><button class="a" data-calm="1" ${mesV >= maxM ? 'disabled' : ''} aria-label="Próximo mês">${IC.r}</button></div>
        <div class="calg">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x, i) => `<i class="${i === 0 ? 'dom' : ''}">${x}</i>`).join('')}${cel}</div>
        <div class="hint">${S.wd >= 0 ? `Só ${WDP[S.wd]} (filtro "Só ${WDP[S.wd]}" ligado)` : 'Só os dias com dados'}: ${fmtData(dias[0].inicio)} a ${fmtData(dias[dias.length - 1].inicio)}.</div></div>`;
    };
    const fechar = () => { bg.remove(); document.removeEventListener('keydown', tecla); };
    const tecla = e => { if (e.key === 'Escape') fechar(); };
    bg.addEventListener('click', e => {
      e.stopPropagation();
      if (e.target === bg || e.target.closest('[data-calx]')) { fechar(); return; }
      const mv = e.target.closest('[data-calm]');
      if (mv && !mv.disabled) { const [y, m] = mesV.split('-').map(Number), t = new Date(Date.UTC(y, m - 1 + +mv.dataset.calm, 1)); mesV = t.toISOString().slice(0, 7); desenha(); return; }
      const b = e.target.closest('[data-dia]');
      if (b) {
        const iso = b.dataset.dia;
        if (S.wd >= 0 && wdDe(iso) !== S.wd) S.wd = -1;
        S.alvo = iso; fechar(); manter(() => {});
      }
    });
    document.addEventListener('keydown', tecla);
    desenha(); document.body.appendChild(bg);
  }

  // ---------------- blocos ----------------
  function faixa() {
    const dias = lista('DIA'), meses = lista('MES');
    const iniBase = [dias[0], meses[0]].filter(Boolean).map(p => p.inicio).sort()[0];
    const totAtiv = (meses.length ? meses : dias).reduce((s, p) => s + p.a, 0);
    const t = prob ? prob.tipo : 'ok';
    const ic = t === 'ok' ? '<svg class="ic" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#99CC33"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : `<svg class="ic" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="${t === 'bad' ? '#EC357D' : '#FF9901'}"/><path d="M8 4v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="11.8" r="1.1" fill="#fff"/></svg>`;
    const tx = prob ? prob.titulo : 'Dados atualizados';
    return `<div class="bstrip${t === 'ok' ? '' : ' ' + t}" role="group" aria-label="Situação dos dados">
      <button data-act="faixa" aria-expanded="${S.faixa}">${ic}<span class="tx">${esc(tx)}</span><span class="ate">dados até ${ddmm(D.dataRef)}</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
      ${S.faixa ? `<div class="det">
        ${prob ? `<ul>${prob.itens.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="lin"><span>Dados até</span><b>${fmtData(D.dataRef)}</b></div>
        <div class="lin"><span>Linhas</span><b>${fmtInt(D.linhas)}</b></div>
        <div class="lin"><span>Total de atividades</span><b>${fmtInt(totAtiv)}</b></div>
        <div class="lin"><span>Intervalo da base${dias.length ? `<small class="sm">visão por dia: ${fmtData(dias[0].inicio)} a ${fmtData(dias[dias.length - 1].inicio)}</small>` : ''}</span><b>${iniBase ? `${fmtData(iniBase)} a ${fmtData(D.dataRef)}` : '—'}</b></div></div>` : ''}
    </div>`;
  }
  // ‹ data › + menu "Todos os dias / Só segundas…": o mesmo controle nas 3 páginas (o período é compartilhado)
  function navBar() {
    const cur = P[S.sel], ult = S.sel === P.length - 1;
    const diasDisp = S.per === 'DIA' ? new Set(lista('DIA').map(p => wdDe(p.inicio))) : null;
    const wdMenu = S.per !== 'DIA' ? '' : `<div class="wdbox"><button class="chip${S.wd >= 0 ? ' on' : ''}" data-act="menu" aria-haspopup="menu" aria-expanded="${S.menu === true}">${S.wd < 0 ? 'Todos os dias' : 'Só ' + WDP[S.wd]} ${IC.dd}</button>
      ${S.menu === true ? `<div class="menu" role="menu"><button data-wd="-1" class="${S.wd < 0 ? 'on' : ''}">Todos os dias ${S.wd < 0 ? IC.ck : ''}</button><hr>${[1, 2, 3, 4, 5, 6, 0].filter(w => diasDisp.has(w)).map(w => `<button data-wd="${w}" class="${S.wd === w ? 'on' : ''}">Só ${WDP[w]} ${S.wd === w ? IC.ck : ''}</button>`).join('')}</div>` : ''}</div>`;
    // modo Dia: só a data, maior. Domingo em vermelho; o dia esperado (ontem), quando já está na base, em verde forte.
    const corDia = S.per !== 'DIA' ? '' : cur.inicio === ontem() ? ' esperado' : wdDe(cur.inicio) === 0 ? ' dom' : '';
    const dTxt = S.per === 'DIA' ? `<button class="d dbt${corDia}" data-act="cal" aria-label="${esc(rotulo(cur))}${corDia === ' esperado' ? ' (dia esperado, base em dia)' : ''}: escolher o dia no calendário"><span>${esc(rotulo(cur))}</span></button>` : `<span class="d">${esc(rotulo(cur))}<small>${subRotulo(cur)}</small></span>`;
    return `<div class="ch"><div class="nav"><button class="a" data-act="prev" ${S.sel === 0 ? 'disabled' : ''} aria-label="${unid()} anterior">${IC.l}</button>${dTxt}<button class="a" data-act="next" ${ult ? 'disabled' : ''} aria-label="próximo ${unid()}">${IC.r}</button></div>${wdMenu}</div>`;
  }
  // faixa larga logo abaixo do título, com o ✕ sempre visível (fica claro num print)
  function faixaFiltro(e, acao) {
    if (!e) return '';
    const pai = paiDe(e);
    return `<button class="filtro" data-act="${acao}" aria-label="Tirar o filtro de ${esc(escNome(e))}">
        <span class="ft"><small>${TIPO_NOME[e.t]}</small><b>${esc(nomeDe(e))}</b>${pai ? `<em>${esc(pai)}</em>` : ''}</span>
        <span class="fx" aria-hidden="true">✕</span></button>`;
  }
  // o cartão da Dependência (painel e pesquisa); e = recorte (null = todas as regionais)
  // 3 cápsulas discretas entre a barra da mediana e o gráfico de atividades: Rede · Tipo de OS · Produto.
  // Cada uma abre uma lista no próprio cartão. Sem nada escolhido, a cápsula mostra só o nome do filtro.
  const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function filtrosCartao(f = FIL) {
    const cap = (m, rot, on, menu, rotAria) => `<div class="fcap fc-${m}"><button class="cap${on ? ' on' : ''}" data-act="fmenu" data-m="${m}" aria-haspopup="menu" aria-expanded="${S.menu === m}" aria-label="${esc(rotAria)}"><span class="ct">${esc(rot)}</span>${CHEV}</button>${S.menu === m ? menu : ''}</div>`;
    const ck = on => on ? IC.ck : '';
    const rede = cap('rede', f.r === 'T' ? 'Rede' : REDE_NOME[f.r], f.r !== 'T',
      `<div class="menu fmenu" role="menu">${['V1', 'V2', 'T'].map(r => `<button data-rede="${r}" class="${f.r === r ? 'on' : ''}">${REDE_NOME[r]} ${ck(f.r === r)}</button>`).join('')}</div>`, 'Rede: ' + REDE_NOME[f.r]);
    if (!D.tipos) return `<div class="fcaps">${rede}</div>`;
    const tipo = cap('tipo', f.t ? TIPO_OS_NOME[f.t] : 'Tipo de OS', !!f.t,
      `<div class="menu fmenu" role="menu"><button data-tipo="" class="${!f.t ? 'on' : ''}">Todos os tipos ${ck(!f.t)}</button><hr>${['I', 'A', 'R'].map(t => { const tem = prodTem(t, f.p); return `<button data-tipo="${t}" class="${f.t === t ? 'on' : ''}${tem ? '' : ' vazio'}"${tem ? '' : ` title="Sem ${esc(prodNome(f.p))} em ${TIPO_OS_NOME[t]}"`}>${TIPO_OS_NOME[t]}${tem ? '' : '<small>sem ' + esc(prodNome(f.p)) + '</small>'} ${ck(f.t === t)}</button>`; }).join('')}</div>`, 'Tipo de OS: ' + (f.t ? TIPO_OS_NOME[f.t] : 'todos'));
    const ok = prodOk(f.p);
    // combinação que não existe no tipo de OS escolhido fica apagada (ex.: Reparo só tem produto sozinho)
    const tem = m => !TEM || TEM[f.t || ''][m];
    const nota = f.t && [3, 5, 6, 7].every(m => !tem(m)) ? `<p class="pnota">No ${TIPO_OS_NOME[f.t]} só há produto sozinho; as combinações ficam apagadas.</p>` : '';
    const grupos = [1, 2, 4].map(b => `<div class="pgr"><button class="ppai${f.p === 'P' + b ? ' on' : ''}${prodTem(f.t, 'P' + b) ? '' : ' vazio'}" data-prod="P${b}">${PROD_PAI[b]} ${ck(f.p === 'P' + b)}</button>
        <div class="pfil">${PROD_FILHOS[b].map(m => `<button class="pf${f.p === 'C' + m ? ' on' : f.p && ok[m] && f.p === 'P' + b ? ' sub' : ''}${tem(m) ? '' : ' vazio'}" data-prod="C${m}"${tem(m) ? '' : ` title="Sem atividades de ${PROD_NOME[m]}${f.t ? ' em ' + TIPO_OS_NOME[f.t] : ''}"`}>${PROD_NOME[m]}</button>`).join('')}</div></div>`).join('');
    const prod = cap('prod', f.p ? prodNome(f.p).replace(/ \+ /g, '+') : 'Produto', !!f.p,
      `<div class="menu fmenu pmenu" role="menu"><button data-prod="" class="${!f.p ? 'on' : ''}">Todos os produtos ${ck(!f.p)}</button><hr>${nota}${grupos}</div>`, 'Produto: ' + (f.p ? prodNome(f.p) : 'todos'));
    return `<div class="fcaps">${rede}${tipo}${prod}</div>`;
  }
  // ---------------- cartão "Dependência por grupo" (Painel, acima da lista de regionais) ----------------
  // Cada aba compara os itens de um filtro (rede, tipo de OS ou produto) no período e recorte escolhidos.
  // A aba ignora o próprio filtro e respeita os outros dois (ex.: com Reparo escolhido, a aba Produto mostra os produtos do Reparo
  // e a aba Tipo de OS mostra os 3 tipos, com o Reparo marcado). A linha preta = dependência de todos os itens juntos.
  const POUCO = 20;          // abaixo disso o percentual aparece apagado (pouco volume)
  function cardGrupos() {
    const tem = !!D.tipos, aba = tem ? S.grp : 'R', p = P[S.sel], e = S.esc;
    const base = { ...FIL };
    if (aba === 'R') base.r = 'T'; else if (aba === 'T') base.t = ''; else base.p = '';
    const val = f => valor(p, e, f);
    const ref = dcDe(val(base));
    let itens = [];   // [chave, nome, filtro, filho?]
    if (aba === 'R') itens = ['V1', 'V2'].map(r => [r, REDE_NOME[r], { ...base, r }]);
    else if (aba === 'T') itens = ['I', 'A', 'R'].map(t => [t, TIPO_OS_NOME[t], { ...base, t }]);
    else for (const b of [1, 2, 4]) {
      itens.push(['P' + b, PROD_PAI[b], { ...base, p: 'P' + b }, 0, b]);
      if (S.grpAb === b) for (const m of PROD_FILHOS[b]) itens.push(['C' + m, PROD_NOME[m], { ...base, p: 'C' + m }, 1]);
    }
    const vs = itens.map(it => val(it[2]));
    const mx = Math.max(ref || 0, ...vs.map(v => dcDe(v) || 0)) * 1.15 || 1;
    const atual = aba === 'R' ? FIL.r : aba === 'T' ? FIL.t : FIL.p;
    const cor = x => x == null ? 'na' : ref == null ? 'na' : x - ref > 0.015 ? 'bad' : x - ref > 0 ? 'warn' : 'ok';
    const linhas = itens.map((it, i) => {
      const v = vs[i], x = dcDe(v), pouco = v.a > 0 && v.a < POUCO, c = pouco ? 'na' : cor(x), fi = it[3], pai = it[4];
      const ab = pai && S.grpAb === pai;
      const marc = atual && (atual === it[0]) ? ' sel' : '';
      const seta = pai ? `<svg class="gch${ab ? ' ab' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>` : '';
      const txt = v.a ? `${fmtInt(v.c)} de ${fmtInt(v.a)}` : 'sem atividades';   // com chamada de atividades
      return `<${pai ? `button data-grpab="${pai}"` : 'div'} class="gb${fi ? ' fi' : ''}${pai ? ' pai' : ''}${marc}"${pai ? ` aria-expanded="${ab}"` : ''}>
        <div class="gt"><span class="gn">${seta}<b>${esc(it[1])}</b> <small class="num">${txt}</small></span><span class="gp num ${pouco ? 'pouco' : 'c-' + c}"${pouco ? ` title="Menos de ${POUCO} atividades: percentual pouco confiável"` : ''}>${x == null ? '—' : pct(x)}</span></div>
        <div class="gtr"><i class="g-${c}" style="width:${Math.min(100, (x || 0) / mx * 100)}%"></i>${ref != null ? `<span class="gref" style="left:${ref / mx * 100}%"></span>` : ''}</div></${pai ? 'button' : 'div'}>`;
    });
    // agrupa os filhos (combinações) numa faixa recuada logo abaixo do produto aberto
    let corpo = '';
    for (let i = 0; i < linhas.length; i++) {
      if (itens[i][3]) { let j = i; let g = ''; while (j < linhas.length && itens[j][3]) g += linhas[j++]; corpo += `<div class="ggr">${g}</div>`; i = j - 1; }
      else corpo += linhas[i];
    }
    const abas = tem ? `<div class="seg gabas" role="tablist">${[['R', 'Rede'], ['T', 'Tipo de OS'], ['P', 'Produto']].map(([k, n]) => `<button role="tab" data-grp="${k}" aria-selected="${aba === k}" class="${aba === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : '';
    return `<section class="card" id="cGrp"><div class="ch"><h2>Dependência por grupo · ${esc(rotuloCurto(p))}</h2></div>
      ${abas}<div class="gbs">${corpo}</div>
      ${explica('grp', `A <b>linha preta</b> em cada barra é a dependência de ${aba === 'R' ? 'todas as redes' : aba === 'T' ? 'todos os tipos' : 'todos os produtos'} juntos: <b>${pct(ref)}</b>. Barra que passa da linha está acima da média.<br>
        Cores: <b>verde</b> até a linha · <b>laranja</b> até 1,5 p.p. acima · <b>rosa</b> mais de 1,5 p.p. acima · <b>cinza</b> com menos de ${POUCO} atividades (percentual pouco confiável).<br>
        Os números ao lado do nome são as atividades com chamada de um total de atividades.${aba === 'P' ? `<br>
        Toque num produto para ver as combinações (barras mais claras). Quem tem 2 ou 3 produtos conta em cada um (Triple Play entra em Banda, Voz e TV).` : ''}`)}</section>`;
  }
  const filtroTxt = f => [f.r !== 'T' ? REDE_NOME[f.r] : '', f.t ? TIPO_OS_NOME[f.t] : '', f.p ? prodNome(f.p) : ''].filter(Boolean).join(' · ');
  function cardPrincipal(ini, k, meds, e, acaoFiltro, redes, f) {
    ESC = e;
    const cur = P[S.sel], prev = P[S.sel - 1];
    const v = valor(cur), dc = dcDe(v), med = meds[S.sel], st = sta(dc, med);
    const vp = prev ? valor(prev) : null, dcp = prev ? dcDe(vp) : null;
    const dist = dc != null && med != null ? dc - med : null;
    const hiT = Math.max(.05, Math.ceil(Math.max(dc || 0, med || 0) * 1.5 * 20) / 20);
    const fill = dc == null ? 0 : Math.min(100, dc / hiT * 100), mk = med == null ? null : med / hiT * 100;
    const completos = cur.completo && prev && prev.completo;
    const temParcial = P.slice(ini, ini + k).some(p => !p.completo);
    const legParc = `<span><i class="hch"></i>${S.per === 'SEMANA' ? 'semana em aberto' : 'mês em aberto'} (parcial)</span>`;
    // resumo da janela que está na tela (7 dias/semanas/meses): soma das atividades e dependência do conjunto
    const jan = Array.from({ length: k }, (_, j) => valor(P[ini + j]));
    const janA = jan.reduce((s, x) => s + x.a, 0), janC = jan.reduce((s, x) => s + x.c, 0);
    const kv = [['Atividades', v.a, vp && vp.a, 'neu'], ['Com chamada', v.c, vp && vp.c, 'mau'], ['Sem chamada', v.a - v.c, vp && vp.a - vp.c, 'bom']];
    const html = `<section class="card" id="cPrin">
     ${navBar()}
     <div class="lbl">Dependência de Campo</div>${faixaFiltro(e, acaoFiltro)}
     <div class="hero"><div class="big num">${pct(dc)}</div><div style="padding-bottom:5px"><span class="pill ${st}">${STXT[st]}</span></div></div>
     <div class="vs">${prev ? `${varDC(dc, dcp)} vs ${esc(vsRotulo(prev))} · ` : ''}${dist == null ? '' : `<b class="${dist <= 0 ? 'up' : 'dn'}">${pp(dist)} ${dist <= 0 ? 'abaixo' : 'acima'} da mediana</b>`}</div>
     <div style="margin-top:10px"><div class="mtrack"><div class="mfill" style="width:${fill}%;background:${COR[st]}"></div>${mk == null ? '' : `<div class="mmark" style="left:${mk}%"></div>`}</div>
     <div class="mleg"><span style="left:0">0%</span>${mk == null ? '' : `<span style="left:${mk}%;transform:translateX(-50%)">mediana ${pct(med)}</span>`}<span style="right:0">${pct0(hiT)}</span></div></div>
     ${filtrosCartao(f)}
     <div class="divi"><div class="lbl lbl2"><span>Atividades ${porUnid()}</span><span class="lsum" title="Soma das atividades das ${k} barras do gráfico">total ${fmtInt(janA)}</span></div>${chartAtiv(ini, k, meds)}
       <div class="leg"><span><i style="background:${COM}"></i>com chamada</span><span><i style="background:${SEM}"></i>sem chamada</span><span><svg width="22" height="10" style="vertical-align:-1px;margin-right:4px"><path d="M1,7 C6,7 7,3 11,3 S16,7 21,6" fill="none" stroke="${LINHA}" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="5" r="3.2" fill="#fff" stroke="${LINHA}" stroke-width="2"/></svg>Dependência (eixo à direita)</span>${temParcial ? legParc : ''}</div></div>
     <div class="divi"><div class="lbl lbl2"><span>Dependência ${porUnid()}</span><span class="lsum" title="Dependência das ${k} barras juntas: com chamada ÷ atividades">média ${pct(janA ? janC / janA : null)}</span></div>${chartDC(ini, k, meds)}
       <div class="leg"><span><i style="background:#99CC33"></i>Normal</span><span><i style="background:#FF9901"></i>Em atenção</span><span><i style="background:#EC357D"></i>Crítico</span><span>- - mediana ${demais()}</span>${temParcial ? legParc : ''}</div>
       ${explica('dc', `Normal = na mediana ou abaixo · Em atenção = até ${Math.round(ATENCAO * 100)}% acima · Crítico = mais de ${Math.round(ATENCAO * 100)}% acima. Toque numa coluna${S.pg === 'painel' ? ' ou numa linha da tabela' : ''}, ou use ‹ ›, para trocar ${S.per === 'MES' ? 'o mês' : S.per === 'SEMANA' ? 'a semana' : 'o dia'}${S.per === 'DIA' ? ' (ou toque na data para abrir o calendário)' : ''}. A data vale para as 3 páginas.`)}</div>
     <div class="divi"><div class="stats">${kv.map(([kk, a, b, tp]) => `<div class="st"><div class="k">${kk}</div><div class="v num">${fmtInt(a)}</div><div class="x">${prev ? varQ(a, b, completos, tp) : '<span class="neu">—</span>'}</div></div>`).join('')}</div></div>
    </section>`;
    ESC = null;
    return html;
  }

  // ---------------- listas com abre/fecha (Regionais › Clusters · Estados › Cidades) ----------------
  // ordena por atividades, com chamada ou Dependência; S.dir = -1 (maior primeiro) ou 1 (menor primeiro)
  function ordenar(l) {
    const chave = x => S.ord === 'DC' ? (dcDe(x.v) ?? -1) : S.ord === 'COM' ? x.v.c : x.v.a;
    return l.sort((a, b) => (a.fixo - b.fixo) || S.dir * (chave(a) - chave(b)) || b.v.a - a.v.a || a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  const maxDe = l => S.ord === 'DC' ? Math.max(0, ...l.map(x => dcDe(x.v) ?? 0)) : S.ord === 'COM' ? Math.max(0, ...l.map(x => x.v.c)) : Math.max(0, ...l.map(x => x.v.a));
  function linhaRC(e, nome, cur, prev, medC, maxRef, filho, selAtual, ponto) {
    const v = valor(cur, e), dc = dcDe(v), st = sta(dc, medC);
    const dcp = prev ? dcDe(valor(prev, e)) : null;
    const on = mesmo(selAtual, e);
    // barrinha horizontal: responde à ordenação (Atividades = com/sem chamada; Com chamada; Dependência = cor da situação)
    const hb = S.ord === 'DC'
      ? `<i style="width:${dc == null || !maxRef ? 0 : dc / maxRef * 100}%;background:${COR[st]}"></i>`
      : S.ord === 'COM' ? `<i style="width:${maxRef ? v.c / maxRef * 100 : 0}%;background:${COM}"></i>`
      : `<i style="width:${maxRef ? v.c / maxRef * 100 : 0}%;background:${COM}"></i><i style="width:${maxRef ? (v.a - v.c) / maxRef * 100 : 0}%;background:${SEM}"></i>`;
    const chave = e.t + SEP + e.k, aberta = !filho && S.abertas.has(chave);
    const nomeFilhos = e.t === 'R' ? 'os clusters' : 'as cidades';
    const tg = filho ? '<span class="tgv"></span>' : `<button class="tg" data-exp="${esc(chave)}" aria-expanded="${aberta}" aria-label="${aberta ? 'Fechar' : 'Abrir'} ${nomeFilhos} de ${esc(nome)}">${IC.tg}</button>`;
    const pt = ponto ? `<i class="pt" style="background:${ponto}"></i>` : '';
    return `<div class="rw${filho ? ' cl' : ''}${on ? ' sel' : ''}">${tg}
      <button class="bd" data-t="${e.t}" data-k="${esc(e.k)}" aria-pressed="${on}"><span class="nm">${pt}<b>${esc(nome)}</b><small class="qa${S.ord === 'ATIV' ? ' hl' : ''}">${fmtInt(v.a)}</small></span>
        <span class="sb"><span class="qc${S.ord === 'COM' ? ' hl' : ''}">${fmtInt(v.c)} com chamada</span> · ${fmtInt(v.a - v.c)} sem</span><span class="hb">${hb}</span></button>
      <span class="dc${S.ord === 'DC' ? ' hl' : ''}"><span class="pill ${st} num">${pct(dc)}</span><small>${prev ? varDCc(dc, dcp) : '<span class="neu">—</span>'}</small></span></div>`;
  }
  function cardLista(modo, selAtual, cores, dica, foco) {
    const cur = P[S.sel], prev = P[S.sel - 1], g = agg(cur);
    const tf = modo === 'R' ? 'C' : 'M';
    // foco (página Localidade): o filtro do mapa também filtra a lista, como no Power BI.
    // regional/estado → só ela, já aberta com todos os clusters/cidades; cluster/cidade → o grupo dele aberto, só com ele
    let fg = null, ff = null;
    if (foco && (foco.t === modo || foco.t === tf)) {
      if (foco.t === modo) fg = foco.k; else { ff = foco.k; fg = DIM[tf][foco.k] ? DIM[tf][foco.k].pai : null; }
    }
    const ordBtn = (id, txt) => `<button data-ord="${id}" class="${S.ord === id ? 'on' : ''}" aria-pressed="${S.ord === id}">${txt}${S.ord === id ? (S.dir < 0 ? IC.down : IC.upA) : ''}</button>`;
    const tops = ordenar(Object.keys(g[modo]).filter(k => fg == null || k === fg).map(k => ({ k, nome: DIM[modo][k] ? DIM[modo][k].nome : k, v: g[modo][k], fixo: k === SEM_REGIONAL ? 1 : 0 })));
    const mxT = maxDe(tops);
    const corpo = tops.map(r => {
      const e = { t: modo, k: r.k };
      let h = linhaRC(e, r.nome, cur, prev, medianaEm(P, S.sel, e), mxT, false, selAtual, cores ? cores(r.k) : null);
      if (fg != null || S.abertas.has(modo + SEP + r.k)) {
        const fs = ordenar(Object.keys(r.v.sub).map(n => ({ k: r.k + SEP + n, nome: n, v: r.v.sub[n], fixo: 0 })).filter(f => ff == null || f.k === ff));
        const mxF = maxDe(fs);
        h += fs.map(f => { const ef = { t: tf, k: f.k }; return linhaRC(ef, f.nome, cur, prev, medianaEm(P, S.sel, ef), mxF, true, selAtual); }).join('');
      }
      return h;
    }).join('');
    const vsTxt = !prev ? '' : antTxt();
    return `<section class="card" id="cRegs"><div class="ch"><h2>${modo === 'R' ? 'Regionais' : 'Estados'} · ${esc(rotuloCurto(cur))}</h2></div>
      <div class="ordbar"><button class="oic${S.dir > 0 ? ' inv' : ''}" data-act="inv" aria-label="Inverter a ordem (agora: ${S.dir < 0 ? 'maior primeiro' : 'menor primeiro'})" title="Inverter a ordem">${IC.ord}</button><div class="seg">${ordBtn('ATIV', 'Atividades')}${ordBtn('COM', 'Com chamada')}${ordBtn('DC', 'Dependência')}</div></div>
      <div class="rcab"><span></span><span>${S.ord === 'DC' ? 'Barra: dependência' : S.ord === 'COM' ? 'Barra: com chamada' : 'Barra: atividades'}</span><span>Dep.</span></div>
      ${fg != null ? `<div class="lfiltro"><b>Filtrado pelo mapa: ${esc(nomeDe(foco))}</b><button class="chip" data-act="mapall">Ver tudo ✕</button></div>` : ''}
      ${corpo ? (fg != null ? `<div class="grpsel">${corpo}</div>` : corpo) : '<div class="hint">Sem atividades nesta data para o filtro escolhido.</div>'}
      ${explica('ls', `${dica} · toque de novo na ordenação para inverter. Cor = situação contra a mediana ${demais()} da própria ${modo === 'R' ? 'regional ou cluster' : 'UF ou cidade'}${vsTxt ? `; embaixo, a variação contra ${vsTxt} (p.p.)` : ''}.`)}</section>`;
  }

  function cardTabela(ini, k, meds, f = FIL) {
    ESC = S.esc;
    const idx = [];
    if (S.todos) for (let i = P.length - 1; i >= 0; i--) idx.push(i);
    else for (let i = ini + k - 1; i >= ini; i--) idx.push(i);
    const nome = S.per === 'DIA' ? 'Dias' : S.per === 'SEMANA' ? 'Semanas' : 'Meses';
    const lin = idx.map(i => {
      const p = P[i], q = P[i - 1], v = valor(p), dc = dcDe(v), ast = p.completo ? '' : '*';
      const a = p.tipo === 'DIA' ? `${+p.inicio.slice(8, 10)}/${MES[+p.inicio.slice(5, 7) - 1]} <small>${WD[wdDe(p.inicio)]}</small>` : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)}${ast}<small class="ate2">a ${ddmm(p.fim)}</small>` : rotuloCurto(p) + ast;
      const dz = p.tipo === 'DIA' ? '' : `<td class="num dz${p.completo ? '' : ' parc'}">${p.dias}/${p.diasPeriodo}</td>`;
      return `<tr data-i="${i}" class="${i === S.sel ? 'sel' : ''}"><td>${a}</td>${dz}<td class="num">${fmtInt(v.a)}</td><td class="num vr">${q ? varQ(v.a, valor(q).a, p.completo && q.completo, 'neu').replace(' ', '') : '—'}</td><td><span class="pill ${sta(dc, meds[i])} num">${pct(dc)}</span></td><td class="num vr">${q ? varDCc(dc, dcDe(valor(q))) : '—'}</td></tr>`;
    }).join('');
    ESC = null;
    return `<section class="card"><div class="ch"><h2>${nome}${S.wd >= 0 && S.per === 'DIA' ? ' · só ' + WDP[S.wd] : ''}${!semFiltro(f) ? ` · <span class="rdt">${esc(filtroTxt(f))}</span>` : ''}</h2><button class="chip" data-act="todos">${S.todos ? 'Ver menos' : `Ver todos (${P.length})`} ${S.todos ? '' : IC.r}</button></div>
      <table><thead><tr><th>${S.per === 'DIA' ? 'Dia' : S.per === 'SEMANA' ? 'Semana' : 'Mês'}</th>${S.per === 'DIA' ? '' : '<th>Dias</th>'}<th>Ativ.</th><th>Var.</th><th>Dep.</th><th>Var. Dep.</th></tr></thead><tbody>${lin}</tbody></table>
      ${explica('tb', `Var. = variação das atividades (%) · Var. Dep. = em pontos percentuais; sempre contra ${antTxt()}.${S.per === 'DIA' ? '' : ` Dias = dias com dados ${S.per === 'SEMANA' ? 'da semana (seg a dom)' : 'do mês'}. * ${S.per === 'SEMANA' ? 'semana parcial' : 'mês parcial'} (sem variação de atividades).`}`)}</section>`;
  }

  // ---------------- página Localidade (mapa) ----------------
  const PALETA = ['#642A90', '#EC357D', '#FF9901', '#5f8a12', '#0164C9', '#00A3A3', '#B5179E', '#8a5a00', '#3949AB', '#C2185B', '#00897B', '#E65100', '#6D4C41'];
  // estados que fazem divisa: na visão por estado, dois vizinhos nunca ficam com a mesma cor
  const DIVISA = { AC: 'AM RO', AL: 'PE SE BA', AP: 'PA', AM: 'AC RO MT PA RR', BA: 'SE AL PE PI TO GO MG ES', CE: 'RN PB PE PI', DF: 'GO MG', ES: 'BA MG RJ', GO: 'DF MG BA TO MT MS', MA: 'PI TO PA', MT: 'RO AM PA TO GO MS', MS: 'MT GO MG SP PR', MG: 'BA ES RJ SP MS GO DF', PA: 'AP RR AM MT TO MA', PB: 'RN CE PE', PR: 'SP MS SC', PE: 'PB CE PI BA AL', PI: 'MA CE PE BA TO', RJ: 'ES MG SP', RN: 'CE PB', RS: 'SC', RO: 'AC AM MT', RR: 'AM PA', SC: 'PR RS', SP: 'MG RJ PR MS', SE: 'AL BA', TO: 'MA PI BA GO MT PA' };
  const PAL_UF = ['#642A90', '#EC357D', '#FF9901', '#5f8a12', '#0164C9', '#00A3A3', '#8a5a00', '#B5179E'];
  let COR_UF = null;
  function coresUF() {
    if (COR_UF) return COR_UF;
    const viz = u => (DIVISA[u] || '').split(' ').filter(Boolean);
    const ufs = Object.keys(DIVISA).sort((a, b) => viz(b).length - viz(a).length || a.localeCompare(b));
    const m = new Map();
    for (const u of ufs) { const usadas = new Set(viz(u).map(v => m.get(v))); m.set(u, PAL_UF.find(c => !usadas.has(c)) || PAL_UF[0]); }
    return (COR_UF = m);
  }
  const corDe = modo => {
    if (modo === 'U') { const m = coresUF(); return k => m.get(k) || '#9a90a8'; }
    const chaves = Object.keys(DIM[modo]).filter(k => k !== SEM_REGIONAL).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const m = new Map(chaves.map((k, i) => [k, PALETA[i % PALETA.length]]));
    return k => m.get(k) || '#9a90a8';
  };
  let MAP = null, MAPL = null, MAPMK = new Map();
  const mapEl = document.createElement('div'); mapEl.id = 'mapa'; mapEl.className = 'mapa';
  // mapa próprio: mar roxinho, estados brancos com divisa roxa, países vizinhos em lilás bem claro.
  // Funciona sem internet; com internet, os nomes das cidades (Esri) aparecem por cima.
  const MAR = '#cbb6e4', TERRA = '#ffffff', VIZINHO = '#efe9f6', DIVISA_COR = '#c4ade0';
  let MAPUF = null;
  function iniciarMapa() {
    if (MAP || typeof L === 'undefined') return;
    MAP = L.map(mapEl, { center: [-15.5, -50], zoom: 4, minZoom: 3, maxZoom: 12, zoomControl: true, attributionControl: true, preferCanvas: false, zoomSnap: .25 });
    MAP.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    mapEl.style.background = MAR;
    MAP.createPane('base').style.zIndex = 200;
    MAP.createPane('nomes').style.zIndex = 250;
    MAP.getPane('nomes').style.pointerEvents = 'none';
    const B = window.MAPA_BASE;
    if (B) {
      L.geoJSON(B.viz, { pane: 'base', interactive: false, style: { color: '#cdbfe0', weight: .8, fillColor: VIZINHO, fillOpacity: 1 } }).addTo(MAP);
      MAPUF = L.geoJSON(B.ufs, { pane: 'base', interactive: false, style: () => ({ color: DIVISA_COR, weight: .6, opacity: 1, fillColor: TERRA, fillOpacity: 1 }) }).addTo(MAP);
      MAP.attributionControl.addAttribution('Contornos: IBGE');
    }
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, pane: 'nomes', attribution: 'Nomes © Esri' }).addTo(MAP);
    MAPL = L.layerGroup().addTo(MAP);
    MAP.on('tileerror', () => { const a = document.getElementById('mapaNet'); if (a) a.hidden = false; });
    if (typeof ResizeObserver !== 'undefined') { let t = null; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => MAP && MAP.invalidateSize(), 120); }).observe(mapEl); }
    // trava do celular: arrastar no mapa rola a página; segurar meio segundo ativa o mapa (borda roxa); tocar fora desativa
    if (TOQUE) {
      let tm = null, x0 = 0, y0 = 0, engole = false;
      const cancela = () => { if (tm) { clearTimeout(tm); tm = null; someAviso(1200); } };
      const limpaSelecao = () => { try { const sel = window.getSelection && getSelection(); if (sel && sel.rangeCount) sel.removeAllRanges(); } catch (e) {} };
      // segurar o dedo não pode selecionar texto (nomes, rodapé do mapa)
      document.addEventListener('selectstart', ev => { if (ev.target && ev.target.closest && ev.target.closest('.mapwrap')) ev.preventDefault(); });
      mapEl.addEventListener('touchstart', ev => {
        if (MAPON) return;
        if (ev.touches.length > 1) { cancela(); avisoMapa('Segure 1 dedo para ativar o mapa', 'lar'); return; }
        x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; cancela();
        avisoMapa('Segure para ativar o mapa', 'lar', true);   // aparece já no toque: a pessoa aprende sozinha como ativar
        tm = setTimeout(() => {
          tm = null; engole = true; setTimeout(() => { engole = false; }, 1500);
          travaMapa(true); limpaSelecao();
          try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
          avisoMapa('Mapa ativo · toque fora para sair', 'ver');
        }, 500);
      }, { passive: true });
      mapEl.addEventListener('touchmove', ev => { if (tm && Math.hypot(ev.touches[0].clientX - x0, ev.touches[0].clientY - y0) > 10) cancela(); }, { passive: true });
      mapEl.addEventListener('touchend', cancela, { passive: true });
      mapEl.addEventListener('touchcancel', cancela, { passive: true });
      mapEl.addEventListener('contextmenu', ev => ev.preventDefault());
      // o toque que ativou o mapa não vale como clique (não filtra o círculo que estava embaixo do dedo)
      mapEl.addEventListener('click', ev => { if (engole) { engole = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
      document.addEventListener('pointerdown', ev => { if (MAPON && !(ev.target.closest && ev.target.closest('.mapwrap'))) travaMapa(false); }, true);
    }
    travaMapa(false);
  }
  let MAPON = false;
  const TOQUE = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0;
  function travaMapa(on) {
    MAPON = !!on;
    if (!MAP) return;
    const livre = !TOQUE || MAPON;
    for (const h of [MAP.dragging, MAP.touchZoom]) livre ? h.enable() : h.disable();
    const w = mapEl.closest('.mapwrap');
    if (w) { w.classList.toggle('ativo', TOQUE && MAPON); w.classList.toggle('travado', TOQUE && !MAPON); }
  }
  // cápsula de aviso no alto do mapa: laranja = como ativar; verde = ativado
  function avisoMapa(txt, cor, fica) {
    const w = mapEl.closest('.mapwrap'); if (!w) return;
    let a = w.querySelector('.maviso');
    if (!a) { a = document.createElement('div'); a.setAttribute('role', 'status'); w.appendChild(a); }
    a.className = 'maviso ' + (cor || 'lar'); a.textContent = txt; void a.offsetWidth; a.classList.add('mostra');
    clearTimeout(a._t); if (!fica) a._t = setTimeout(() => a.classList.add('some'), 1600);
  }
  function someAviso(ms) {
    const a = document.querySelector('.mapwrap .maviso.lar.mostra'); if (!a) return;
    clearTimeout(a._t); a._t = setTimeout(() => a.classList.add('some'), ms);
  }
  // cor da borda: a própria cor da bolinha, mais escura
  const escurecer = (hex, f = .38) => { const n = parseInt(hex.slice(1), 16), c = x => Math.round(x * (1 - f)); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(c).map(x => x.toString(16).padStart(2, '0')).join(''); };
  function popupDe(e, cur) {
    ESC = e; const v = valor(cur), dc = dcDe(v); ESC = null;
    const st = sta(dc, medianaEm(P, S.sel, e)), pai = paiDe(e);
    // variação da Dependência contra o período anterior, na cor da situação (verde, laranja ou rosa)
    const ip = P.indexOf(cur), ant = ip > 0 ? P[ip - 1] : null;
    let pv = '';
    if (ant) { ESC = e; const dca = dcDe(valor(ant)); ESC = null; if (dc != null && dca != null) pv = `<span class="pv ${st}" title="Variação contra ${esc(rotulo(ant))}">${varDCc(dc, dca)} p.p.</span>`; }
    return `<div class="pop"><small>${TIPO_NOME[e.t]}${pai ? ' · ' + esc(pai) : ''}</small><b>${esc(nomeDe(e))}</b>
      <div class="pl"><span class="pill ${st}">${pct(dc)}</span><span>${STXT[st]}</span></div>
      <div class="pn">${fmtInt(v.a)} atividades · ${fmtInt(v.c)} com chamada</div><div class="pd"><span>${esc(rotulo(cur))}</span>${pv}</div></div>`;
  }
  // seleção = filtro: só aparece o que foi escolhido (regional/estado → seus clusters/cidades; cluster/cidade → só ele)
  function noFiltro(x, modo, tf) {
    const f = S.mapSel; if (!f) return true;
    if (f.t === modo) return x.d.pai === f.k;
    if (f.t === tf) return x.k === f.k;
    return true;
  }
  function desenharMapa() {
    if (!MAP) return;
    const cur = P[S.sel], g = agg(cur), modo = S.mapModo, tf = modo === 'R' ? 'C' : 'M', cor = corDe(modo);
    MAPL.clearLayers(); MAPMK = new Map();
    const todos = Object.keys(g[tf]).map(k => ({ k, d: DIM[tf][k], v: g[tf][k] })).filter(x => x.d && x.d.lat != null && x.d.lon != null && x.v.a > 0);
    // o que o mapa mostra: Atividades, Com chamada ou Dependência = tamanho do círculo (cor da regional/estado);
    // Var. dependência = cor da situação (normal, atenção, crítico) em todos, tamanho pelas atividades
    const met = S.mapMet, prev = P[S.sel - 1];
    const tam = x => met === 'COM' ? x.v.c : met === 'DC' ? (dcDe(x.v) || 0) : x.v.a;
    const mx = Math.max(met === 'DC' ? .0001 : 1, ...todos.map(tam));     // o tamanho continua comparável com o Brasil inteiro
    const itens = todos.filter(x => noFiltro(x, modo, tf)).sort((a, b) => tam(b) - tam(a) || b.v.a - a.v.a);
    for (const x of itens) {
      const e = { t: tf, k: x.k }, dc = dcDe(x.v);
      const st = met === 'VAR' ? sta(dc, medianaEm(P, S.sel, e)) : null;
      const c = st ? COR_ST[st] : cor(x.d.pai);
      const r = (modo === 'R' ? 3.5 : 2.2) + (modo === 'R' ? 10 : 7.5) * Math.sqrt(tam(x) / mx);
      const m = L.circleMarker([x.d.lat, x.d.lon], { radius: r, color: escurecer(c), weight: .8, opacity: 1, fillColor: c, fillOpacity: st ? .85 : .78 });
      m.options.situacao = st;
      m.bindPopup(() => popupDe(e, P[S.sel]), { closeButton: true, autoPan: true });
      // tocar no círculo também filtra (mapa e lista); tocar de novo no que já está filtrado volta para o grupo
      m.on('click', () => {
        if (mesmo(S.mapSel, e)) return;
        setTimeout(() => { if (MAP) MAP.closePopup(); S.mapSel = e; S.mapFit = true; manter(() => {}); }, 0);
      });
      const dica = met === 'ATIV' ? `${fmtInt(x.v.a)} atividades` : met === 'COM' ? `${fmtInt(x.v.c)} com chamada` : met === 'DC' ? pct(dc)
        : `${pct(dc)} · ${STXT[st]}${prev ? ' · ' + varDCc(dc, dcDe(valor(prev, e))) + ' p.p.' : ''}`;
      m.bindTooltip(`${esc(x.d.nome)} · ${dica}`, { direction: 'top', offset: [0, -r] });
      m.addTo(MAPL); MAPMK.set(x.k, m);
    }
    // estado escolhido (ou o estado da cidade escolhida): contorno em destaque
    if (MAPUF) MAPUF.setStyle(f => { const on = S.mapSel && ((S.mapSel.t === 'U' && f.properties.uf === S.mapSel.k) || (S.mapSel.t === 'M' && DIM.M[S.mapSel.k] && DIM.M[S.mapSel.k].pai === f.properties.uf)); return { color: on ? '#a27cc9' : DIVISA_COR, weight: on ? 1.2 : .6, opacity: 1, fillColor: on ? '#f8f4fc' : TERRA, fillOpacity: 1 }; });
    if (S.mapFit) {
      S.mapFit = false;
      const pts = itens.map(x => [x.d.lat, x.d.lon]);
      if (pts.length === 1) { MAP.setView(pts[0], 9); const m = MAPMK.get(itens[0].k); if (m) setTimeout(() => m.openPopup(), 200); }
      else if (pts.length) MAP.fitBounds(pts, { padding: [24, 24], maxZoom: S.mapSel ? 9 : 6 });
    }
  }
  function cardMapa() {
    const modo = S.mapModo, cor = corDe(modo), g = agg(P[S.sel]);
    const grupos = Object.keys(g[modo]).filter(k => k !== SEM_REGIONAL).sort((a, b) => g[modo][b].a - g[modo][a].a);
    return `<section class="card" id="cMapa">
      ${navBar()}
      ${filtrosCartao()}
      <div class="seg modo" role="tablist" aria-label="Ver o mapa por"><button data-mapmodo="R" class="${modo === 'R' ? 'on' : ''}">Regionais › Clusters</button><button data-mapmodo="U" class="${modo === 'U' ? 'on' : ''}">Estados › Cidades</button></div>
      <div class="mmet" role="group" aria-label="O que o mapa mostra"><span class="lbl">O mapa mostra</span><div class="seg">${[['ATIV', 'Atividades'], ['COM', 'Chamadas'], ['DC', 'Dependência'], ['VAR', 'Var. dep.']].map(([id, tx]) => `<button data-mapmet="${id}" class="${S.mapMet === id ? 'on' : ''}" aria-pressed="${S.mapMet === id}">${tx}</button>`).join('')}</div></div>
      <div class="mapwrap"><div id="mapSlot"></div><div class="mapnet" id="mapaNet" hidden>Sem internet: os nomes das cidades no fundo do mapa não aparecem. O resto funciona.</div>
        <button class="mapall" data-act="mapall" aria-label="Ver o Brasil inteiro">Ver tudo</button></div>
      <div class="mleg2" role="group" aria-label="Filtrar o mapa">${grupos.map(k => {
        const on = S.mapSel && S.mapSel.t === modo && S.mapSel.k === k, d = DIM[modo][k] || {};
        const sig = modo === 'R' ? (d.sigla || d.nome) : k, nome = d.nome || k;
        const ck = S.mapMet === 'VAR' ? '#cdbfe0' : cor(k);
        return `<button data-mapgrupo="${esc(k)}" class="${on ? 'on' : ''}" aria-pressed="${on}" aria-label="${esc(nome)}" title="${esc(nome)}"><i style="background:${ck};box-shadow:inset 0 0 0 .8px ${escurecer(ck)}"></i><b>${esc(sig)}</b>${norm(sig) === norm(nome) ? '' : `<span class="nmc"><span>${esc(nome)}</span></span>`}</button>`;
      }).join('')}</div>
      ${S.mapMet === 'VAR' ? `<div class="legst"><span><i style="background:${COR_ST.ok}"></i>Normal</span><span><i style="background:${COR_ST.warn}"></i>Em atenção</span><span><i style="background:${COR_ST.bad}"></i>Crítico</span></div>` : ''}
      ${explica('mp', `Cada ${modo === 'R' ? 'cluster' : 'cidade'} é um círculo${S.mapMet === 'VAR' ? ` na cor da sua situação em ${esc(rotuloCurto(P[S.sel]))} (contra a mediana ${demais()} dele mesmo); o tamanho acompanha as atividades. Troque a data para ver a situação mudando` : ` na cor ${modo === 'R' ? 'da sua regional' : 'do seu estado'}; o tamanho acompanha ${S.mapMet === 'COM' ? 'as atividades com chamada' : S.mapMet === 'DC' ? 'a dependência' : 'o número de atividades'} de ${esc(rotuloCurto(P[S.sel]))}`}. Escolher o que mostrar também ordena a lista de baixo (a ordenação da lista continua livre).${TOQUE ? ' No celular, arrastar em cima do mapa rola a página; para mexer no mapa, segure meio segundo nele (a borda fica roxa) e toque fora para voltar a rolar.' : ''} Toque numa sigla ou numa linha da lista para filtrar o mapa (toque de novo ou em Ver tudo para voltar); toque num círculo para ver os números.`)}
    </section>`;
  }
  function desenharLista() {
    const el = document.getElementById('cRegs'); if (!el) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = cardLista(S.mapModo, S.mapSel, corDe(S.mapModo), 'O mapa e a lista filtram um ao outro: toque num nome aqui, numa sigla ou num círculo do mapa · seta abre ' + (S.mapModo === 'R' ? 'os clusters' : 'as cidades'), S.mapSel);
    el.replaceWith(tmp.firstElementChild);
  }

  // ---------------- página Pesquisa ----------------
  const TIPOS_PQ = ['R', 'C', 'U', 'M', 'E', 'A'];
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function resultados() {
    const t = S.pqTipo, q = norm(S.pqTexto).trim(), g = agg(P[S.sel]);
    const todos = Object.keys(DIM[t]).filter(k => k !== SEM_REGIONAL && !k.endsWith(SEP + SEM_REGIONAL));
    // ordem: começa com o texto → alguma palavra começa com ele → contém em qualquer lugar; depois, mais atividades
    const nota = x => {
      if (!q) return 0;
      const n = norm(x.d.nome), cod = norm(x.d.cod);
      if (n.startsWith(q) || cod === q || cod.startsWith(q)) return 0;
      if (n.split(/[\s·\-/]+/).some(w => w.startsWith(q))) return 1;
      if (n.includes(q)) return 2;
      return norm(x.d.paiNome).includes(q) || norm(x.k).includes(q) ? 3 : 9;
    };
    const achados = todos.map(k => ({ k, d: DIM[t][k], v: g[t][k] || zero })).map(x => (x.n = nota(x), x)).filter(x => x.n < 9)
      .sort((a, b) => a.n - b.n || b.v.a - a.v.a || a.d.nome.localeCompare(b.d.nome, 'pt-BR'));
    const mostra = achados.slice(0, 60);
    if (!mostra.length) return `<div class="res vazio2">Nada encontrado em ${TIPO_NOME[t]} para “${esc(S.pqTexto)}”.</div>`;
    return `<div class="res" role="listbox">${mostra.map(x => {
      const e = { t, k: x.k }, pai = paiDe(e);
      return `<button role="option" data-pq="${esc(x.k)}"><span class="rn"><b>${esc(x.d.nome)}</b>${pai ? `<small>${esc(pai)}</small>` : ''}</span><span class="rv num">${fmtInt(x.v.a)}<small>${pct(dcDe(x.v))}</small></span></button>`;
    }).join('')}${achados.length > mostra.length ? `<div class="mais2">+ ${achados.length - mostra.length} — digite mais letras para afinar</div>` : ''}</div>`;
  }
  function cardPesquisa() {
    const t = S.pqTipo;
    const ph = { R: 'Digite o nome da regional', C: 'Digite o nome do cluster', U: 'Digite o estado ou a sigla', M: 'Digite o nome da cidade', E: 'Digite o nome ou o código do escritório', A: 'Digite o código ou o nome do AT' }[t];
    // retrátil: fechada fica só o cabeçalho com a lupa à direita; aberta fica como sempre foi
    if (!S.pqCaixa) return `<section class="card fech" id="cPesq"><button class="ch pqab" data-act="pqabre" aria-expanded="false" aria-label="Abrir a pesquisa"><h2>Pesquisar</h2><span class="lupa">${IC.lupa}</span></button></section>`;
    return `<section class="card" id="cPesq"><div class="ch"><button class="pqab" data-act="pqfecha" aria-expanded="true" aria-label="Fechar a pesquisa"><h2>Pesquisar</h2></button><button class="pqx" data-act="pqfecha" aria-label="Fechar a pesquisa sem mudar nada" title="Fechar">✕</button></div>
      <div class="tipos" role="tablist" aria-label="O que pesquisar">${TIPOS_PQ.map(x => `<button data-pqtipo="${x}" class="${t === x ? 'on' : ''}" aria-pressed="${t === x}">${TIPO_NOME[x]}</button>`).join('')}</div>
      <div class="busca">${IC.lupa}<input id="qBusca" type="search" inputmode="search" autocomplete="off" placeholder="${ph}" value="${esc(S.pqTexto)}" aria-label="${ph}">${S.pqTexto ? '<button class="limpa" data-act="pqlimpa" aria-label="Apagar a pesquisa">✕</button>' : ''}</div>
      <div id="resBox">${S.pqAberta ? resultados() : ''}</div>
      ${!S.pq && !S.pqAberta ? explica('pq', 'Escolha o tipo e digite: a lista vai filtrando. Sem nada escolhido, a análise abaixo mostra todas as regionais.') : ''}
    </section>`;
  }

  // ---------------- página Pesquisa: resumo + evolução + calendário + análise ----------------
  // Sem filtro, mostra o Brasil inteiro (todas as regionais). Só a data é compartilhada com as outras páginas.
  const UN = () => S.per === 'DIA' ? ['dia', 'dias'] : S.per === 'SEMANA' ? ['semana', 'semanas'] : ['mês', 'meses'];
  const curto = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : rotuloCurto(p);
  function faixaPesq(e) {
    if (e) {
      const pai = paiDe(e);
      return `<div class="filtro dupla"><button class="fbody" data-act="pqfora" aria-label="Trocar o filtro ${esc(escNome(e))} por outro">
        <span class="ft"><small>${TIPO_NOME[e.t]}</small><b>${esc(nomeDe(e))}</b>${pai ? `<em>${esc(pai)}</em>` : ''}</span></button>
        <button class="fx" data-act="pqtira" aria-label="Tirar o filtro de ${esc(escNome(e))}" title="Tirar o filtro">✕</button></div>`;
    }
    return `<div class="filtro tudo"><span class="ft"><small>Sem filtro</small><b>Todas as regionais</b><em>exibindo tudo</em></span></div>`;
  }
  function cardResumoPesq(e, meds) {
    ESC = e;
    const cur = P[S.sel], prev = P[S.sel - 1], v = valor(cur), dc = dcDe(v), med = meds[S.sel], st = sta(dc, med);
    const dcp = prev ? dcDe(valor(prev)) : null, dist = dc != null && med != null ? dc - med : null;
    ESC = null;
    // anel da Dependência: o arco preenchido é o valor; a marca é a mediana
    const hi = Math.max(.05, Math.ceil(Math.max(dc || 0, med || 0) * 1.6 * 20) / 20), R = 46, C = 2 * Math.PI * R;
    const fr = dc == null ? 0 : Math.min(1, dc / hi), ang = med == null ? null : Math.min(1, med / hi) * 360 - 90;
    const mk = ang == null ? '' : `<line x1="${60 + (R - 9) * Math.cos(ang * Math.PI / 180)}" y1="${60 + (R - 9) * Math.sin(ang * Math.PI / 180)}" x2="${60 + (R + 9) * Math.cos(ang * Math.PI / 180)}" y2="${60 + (R + 9) * Math.sin(ang * Math.PI / 180)}" stroke="#1f1530" stroke-width="2.4" stroke-linecap="round"/>`;
    const anel = `<svg class="anel" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" fill="none" stroke="#f0ebf5" stroke-width="12"/><circle cx="60" cy="60" r="${R}" fill="none" stroke="${COR[st]}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C * fr} ${C}" transform="rotate(-90 60 60)"/>${mk}<text x="60" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f1530">${dc == null ? '—' : n1(dc)}</text><text x="60" y="76" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9a90a8">% dep.</text></svg>`;
    return `<section class="card" id="cPrin">
      ${navBar()}
      ${faixaPesq(e)}
      <div class="rsm">
        ${anel}
        <div class="rsd">
          <span class="pill ${st}">${STXT[st]}</span>
          <div class="rl"><span>Mediana</span><b>${pct(med)}</b></div>
          <div class="rl"><span>Distância</span><b class="${dist == null ? 'neu' : dist <= 0 ? 'up' : 'dn'}">${dist == null ? '—' : (dist > 0 ? '+' : dist < 0 ? '−' : '') + pp(dist)}</b></div>
          <div class="rl"><span>vs ${esc(prev ? vsRotulo(prev) : 'anterior')}</span><b>${prev ? varDC(dc, dcp) : '<span class="neu">—</span>'}</b></div>
        </div>
      </div>
      ${filtrosCartao()}
      <div class="qtd"><div><b class="num">${fmtInt(v.a)}</b><span>atividades</span></div><div><b class="num">${fmtInt(v.c)}</b><span>com chamada</span></div><div><b class="num">${fmtInt(v.a - v.c)}</b><span>sem chamada</span></div></div>
    </section>`;
  }
  // linha com área: a série inteira (todos os dias/semanas/meses do arquivo), não só a janela de 7
  function chartEvolucao(e, meds) {
    // janela da evolução (só na visão por dia): últimos 7, 15, 30 ou 60 dias; se a data escolhida ficar antes, a janela vai até ela
    let o = 0, fimI = P.length - 1;
    if (S.per === 'DIA' && P.length) {
      const soma = (d, k) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
      let ini = soma(P[fimI].inicio, -(S.evN - 1));
      if (P[S.sel].inicio < ini) { ini = P[S.sel].inicio; const fim = soma(ini, S.evN - 1); while (fimI > 0 && P[fimI].inicio > fim) fimI--; }
      while (o < fimI && P[o].inicio < ini) o++;
    }
    ESC = e;
    const n = fimI - o + 1, dcs = P.slice(o, fimI + 1).map(p => dcDe(valor(p)));
    ESC = null;
    const W2 = 338, H = 196, L0 = 6, R0 = 34, T = 18, B = 30, iw = W2 - L0 - R0, ih = H - T - B;
    const medG = mediana(dcs), { hi, st } = escalaDC(dcs.concat([medG]));
    const x = i => L0 + (n === 1 ? iw / 2 : i / (n - 1) * iw), y = v => T + ih - Math.max(0, Math.min(hi, v)) / hi * ih;
    const pts = dcs.map((v, i) => v == null ? null : [x(i), y(v), i]).filter(Boolean);
    let s = '';
    for (let v = 0; v <= hi + 1e-9; v += st) s += `<line x1="${L0}" x2="${W2 - R0}" y1="${y(v)}" y2="${y(v)}" stroke="#f0ebf5"/><text x="${W2}" y="${y(v) + 3.5}" text-anchor="end" font-size="9.5" fill="#9a90a8">${pct0(v)}</text>`;
    if (pts.length > 1) {
      const c = curva(pts.map(p => [p[0], p[1]]));
      s += `<defs><linearGradient id="gEv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8549b5" stop-opacity=".35"/><stop offset="1" stop-color="#8549b5" stop-opacity=".02"/></linearGradient></defs>`;
      s += `<path d="${c} L${pts[pts.length - 1][0]},${T + ih} L${pts[0][0]},${T + ih} Z" fill="url(#gEv)"/><path d="${c}" fill="none" stroke="#642A90" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    if (medG != null) s += `<line x1="${L0}" x2="${W2 - R0}" y1="${y(medG)}" y2="${y(medG)}" stroke="#1f1530" stroke-dasharray="4 3" stroke-width="1.2" opacity=".55"/>`;
    const rr = n > 40 ? 2.4 : n > 15 ? 3 : 4;
    for (const [px, py, i] of pts) {
      const sel = o + i === S.sel, stt = sta(dcs[i], meds[o + i]);
      if (sel) s += `<line x1="${px}" x2="${px}" y1="${T}" y2="${T + ih}" stroke="#642A90" stroke-width="1" opacity=".35"/>`;
      s += `<circle cx="${px}" cy="${py}" r="${sel ? rr + 2.6 : rr}" fill="${COR[stt]}" stroke="${sel ? '#1f1530' : escurecer(COR[stt])}" stroke-width="${sel ? 1.6 : .8}"/>`;
    }
    const cs = pts.find(p => o + p[2] === S.sel);
    if (cs) { const lx = Math.min(W2 - R0 - 24, Math.max(L0 + 24, cs[0])), ly = cs[1] - 14 < T ? cs[1] + 22 : cs[1] - 10; s += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="12" font-weight="800" fill="#1f1530" ${halo}>${n1(dcs[S.sel - o])}</text>`; }
    // eixo de baixo: primeiro, meio e último período
    const marcas = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
    for (const i of marcas) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" font-size="10" font-weight="650" fill="#5b5068">${esc(rotuloCurto(P[o + i]))}</text>`;
    // toques: faixas verticais por período
    const larg = n === 1 ? iw : iw / (n - 1);
    for (let i = 0; i < n; i++) s += `<rect class="col" data-i="${o + i}" x="${x(i) - larg / 2}" y="0" width="${larg}" height="${H}" fill="transparent"><title>${esc(rotulo(P[o + i]))}</title></rect>`;
    const cap = S.per !== 'DIA' ? '' : `<span class="evn" role="group" aria-label="Quantos dias mostrar">${[7, 15, 30, 60].map(k => `<button data-evn="${k}" class="${S.evN === k ? 'on' : ''}" aria-pressed="${S.evN === k}">${k}</button>`).join('')}<em>dias</em></span>`;
    return `<section class="card" id="cEvol"><div class="ch"><h2>Evolução${S.per === 'DIA' ? '' : ` · ${n} ${UN()[1]}`}${S.wd >= 0 && S.per === 'DIA' ? ' (só ' + WDP[S.wd] + ')' : ''}</h2>${cap}</div>
      <svg class="chart" viewBox="0 0 ${W2} ${H}" role="img" aria-label="Evolução da Dependência">${s}</svg>
      <div class="leg"><span><i style="background:#99CC33"></i>Normal</span><span><i style="background:#FF9901"></i>Em atenção</span><span><i style="background:#EC357D"></i>Crítico</span><span>- - mediana do período ${pct(medG)}</span></div>
      ${explica('ev', `Cada ponto é a Dependência de um ${UN()[0]}. Toque num ponto para escolher a data (vale para as 3 páginas).${S.per === 'DIA' ? ' Escolha 7, 15, 30 ou 60 dias para ver mais perto ou mais longe; com a data escolhida antes da janela, ela anda até a data.' : ''}`)}</section>`;
  }
  // calendário de calor: cada quadradinho é um período, na cor da situação
  // ícone de informação (bolinha roxa com i): o texto explicativo fica escondido e abre/fecha ao tocar
  // fica no lugar do texto: fechado mostra só o i; aberto, o texto aparece ali do lado, onde a pessoa tocou
  function explica(id, html) {
    const ab = S.info.has(id);
    return `<div class="info${ab ? ' ab' : ''}"><button class="ib${ab ? ' on' : ''}" data-info="${id}" aria-expanded="${ab}" aria-label="${ab ? 'Fechar' : 'Abrir'} a explicação" title="${ab ? 'Fechar' : 'Ver'} a explicação">i</button>${ab ? `<div class="hint dobra">${html}</div>` : ''}</div>`;
  }
  const MESF = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  function cardCalor(e, meds) {
    ESC = e;
    const cel = P.map((p, i) => ({ p, i, dc: dcDe(valor(p)) }));
    ESC = null;
    const btn = c => {
      const stt = sta(c.dc, meds[c.i]), sel = c.i === S.sel;
      const topo = c.p.tipo === 'DIA' ? +c.p.inicio.slice(8, 10) : c.p.tipo === 'SEMANA' ? ddmm(c.p.inicio) : MES[+c.p.inicio.slice(5, 7) - 1];
      return `<button class="hc ${stt}${sel ? ' sel' : ''}" data-i="${c.i}" aria-label="${esc(rotulo(c.p))}: ${pct(c.dc)}"><small>${topo}</small><b>${c.dc == null ? '—' : n1(c.dc)}</b></button>`;
    };
    let grade = '';
    if (S.per === 'DIA') {
      // padrão calendário: um bloco por mês, com mês e ano em cima e os dias da semana repetidos em cada mês
      const meses = [];
      for (const c of cel) { const k = c.p.inicio.slice(0, 7); if (!meses.length || meses[meses.length - 1].k !== k) meses.push({ k, cs: [] }); meses[meses.length - 1].cs.push(c); }
      const sem = S.wd < 0, pos = c => (wdDe(c.p.inicio) + 6) % 7;
      grade = meses.map(m => {
        let g = '';
        if (sem) {
          g += ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map((d, j) => `<i class="${j === 6 ? 'dom' : ''}">${d}</i>`).join('');
          for (let j = 0; j < pos(m.cs[0]); j++) g += '<span></span>';
        }
        g += m.cs.map(btn).join('');
        return `<div class="hmes"><h3>${MESF[+m.k.slice(5, 7) - 1]} ${m.k.slice(0, 4)}</h3><div class="hgrid${sem ? ' sem7' : ''}">${g}</div></div>`;
      }).join('');
    } else grade = `<div class="hgrid">${cel.map(btn).join('')}</div>`;
    return `<section class="card"><div class="ch"><h2>Calendário da dependência</h2></div>
      ${grade}
      <div class="leg"><span><i style="background:#99CC33"></i>Normal</span><span><i style="background:#FF9901"></i>Em atenção</span><span><i style="background:#EC357D"></i>Crítico</span><span>contra a mediana ${demais()}</span></div></section>`;
  }
  // cartões de análise: sempre os mesmos 6, para qualquer pesquisa (ficam verdes quando está tudo bem)
  // ---------------- hierarquia para o cartão "mais crítico" ----------------
  const CHAVE_DE = {
    R: L => L[2] || SEM_REGIONAL, C: L => (L[2] || SEM_REGIONAL) + SEP + (L[3] || SEM_REGIONAL), U: L => L[4] || SEM_REGIONAL,
    M: L => (L[4] || SEM_REGIONAL) + SEP + (L[6] || SEM_REGIONAL), E: L => L[7] || L[8] || null, A: L => L[1] ? L[0] + SEP + L[1] : null
  };
  // soma, num período, as atividades de cada recorte do tipo T que estão DENTRO do recorte e (e nulo = tudo)
  function filhosNo(p, e, T) {
    const out = {}, fe = e ? CHAVE_DE[e.t] : null, ft = CHAVE_DE[T];
    const f = FIL, TT = D.tipos && (f.t || f.p) ? D.tipos : null, ok = TT ? prodOk(f.p) : null;   // segue os filtros de rede, tipo e produto
    for (const [s0, e0] of (p.rg || [p.r])) for (let i = s0; i < e0; i++) {
      const L = D.locs[D.rl[i]];
      if (fe && fe(L) !== e.k) continue;
      const k = ft(L); if (!k) continue;
      const ac = linhaNoFiltro(i, f, TT, ok); if (!ac) continue;
      const x = out[k] || (out[k] = { a: 0, c: 0 }); x.a += ac[0]; x.c += ac[1];
    }
    return out;
  }
  const TIT_FILHO = { R: 'Regional mais crítica', C: 'Cluster mais crítico', M: 'Cidade mais crítica', E: 'Escritório (ES) mais crítico', A: 'Área telefônica (AT) mais crítica' };
  // ES e AT aparecem com a sigla e o nome (o pessoal conhece mais pela sigla)
  function rotFilho(e) {
    const d = DIM[e.t][e.k] || {};
    if (e.t === 'E') return d.cod && d.nome && d.nome !== d.cod ? `${d.cod} · ${d.nome}` : (d.nome || e.k);
    return nomeDe(e);
  }
  // próximo nível: o primeiro da lista que tenha pelo menos 2 itens para comparar.
  // SP tem ES/AT; fora de SP o mínimo é a cidade. Um nível com 1 item só (ex.: cluster com um único
  // escritório) é pulado e desce para o seguinte, senão o cartão compararia o item com ele mesmo.
  const ORDEM_FILHO = { R: ['C', 'E', 'A', 'M'], U: ['M', 'A'], C: ['E', 'A', 'M'], E: ['A'], M: ['A'], A: [] };
  function tipoFilho(e, ate) {
    if (!e) return 'R';
    for (const T of ORDEM_FILHO[e.t] || []) {
      const f = filhosNo(P[ate], e, T); const ks = Object.keys(f).filter(k => k !== SEM_REGIONAL);
      if (ks.length >= 2) return T;
    }
    return null;
  }
  function cardsAnalise(e, meds) {
    ESC = e;
    const ate = S.sel, hist = P.slice(0, ate + 1).map((p, i) => ({ p, i, dc: dcDe(valor(p)) })).filter(x => x.dc != null);
    const curV = valor(P[ate]); ESC = null;
    const [u1, uN] = UN(), cards = [];
    const card = (st, tit, val, sub, id) => cards.push(`<button class="an col ${st}" data-an="${id}" aria-haspopup="dialog" aria-label="${esc(tit)}: ${esc(String(val).replace(/<[^>]+>/g, ''))}. Toque para ver o gráfico e a explicação"><span class="at">${tit}</span><b>${val}</b><small>${sub}</small><svg class="anv" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`);
    if (!hist.length) return '';
    AN = { e, meds, hist, ate, cur: curV };   // guardado para o pop-up de cada cartão
    // 1) maior pico e 2) menor dependência
    const mx = hist.reduce((a, b) => b.dc > a.dc ? b : a), mn = hist.reduce((a, b) => b.dc < a.dc ? b : a);
    card(sta(mx.dc, meds[mx.i]), 'Maior pico', pct(mx.dc), `${esc(curto(mx.p))}${meds[mx.i] != null ? ` · ${mx.dc > meds[mx.i] ? '+' : ''}${n1(mx.dc - meds[mx.i])} p.p. da mediana` : ''}`, 'pico');
    card(sta(mn.dc, meds[mn.i]), 'Menor dependência', pct(mn.dc), esc(curto(mn.p)), 'min');
    Object.assign(AN, { mx, mn });
    // 3) tendência: inclinação dos últimos 7 (mínimos quadrados), em p.p. por período
    const ult = hist.slice(-7);
    let incl = 0;
    if (ult.length >= 3) { const xs = ult.map((_, j) => j), mxs = (ult.length - 1) / 2, my = ult.reduce((s, x) => s + x.dc, 0) / ult.length; incl = xs.reduce((s, xx, j) => s + (xx - mxs) * (ult[j].dc - my), 0) / xs.reduce((s, xx) => s + (xx - mxs) ** 2, 0); }
    const ip = Math.round(incl * 1000) / 10, tst = ip >= .3 ? 'bad' : ip >= .1 ? 'warn' : 'ok';
    card(tst, 'Tendência', ip >= .1 ? '▲ Subindo' : ip <= -.1 ? '▼ Caindo' : '● Estável', ult.length >= 3 ? `${ip > 0 ? '+' : ip < 0 ? '−' : ''}${Math.abs(ip).toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} p.p. por ${u1} (últimos ${ult.length} ${uN})` : `poucos ${uN} para medir`, 'tend');
    Object.assign(AN, { ult, incl, ip, tst });
    // 4) frequência de alerta nos últimos 7
    const sts = ult.map(x => sta(x.dc, meds[x.i])), nb = sts.filter(x => x === 'bad').length, nw = sts.filter(x => x === 'warn').length;
    card(nb >= 3 ? 'bad' : nb >= 1 || nw >= 3 ? 'warn' : 'ok', 'Alertas recentes', nb + nw === 0 ? 'Nenhum' : `${nb} crít. · ${nw} atenção`, `nos últimos ${ult.length} ${uN}`, 'alert');
    Object.assign(AN, { sts, nb, nw });
    // 5) sequência acima da mediana até a data escolhida
    let seq = 0;
    for (let j = hist.length - 1; j >= 0 && hist[j].i === ate - (hist.length - 1 - j); j--) { const m = meds[hist[j].i]; if (m != null && hist[j].dc > m) seq++; else break; }
    card(seq >= 3 ? 'bad' : seq >= 1 ? 'warn' : 'ok', 'Acima da mediana', seq ? `${seq} ${seq === 1 ? u1 : uN} seguido${seq === 1 ? '' : 's'}` : 'Não está', `até ${esc(curto(P[ate]))}`, 'seq');
    AN.seq = seq;
    // 6) onde olhar: desce um nível na hierarquia e mostra o mais crítico (com volume)
    //    todas → regional → cluster → (SP) escritório ES → área telefônica AT
    //    estado → cidade → (SP) AT;  cluster fora de SP → cidade (nível mínimo da VIVO2)
    const tf = tipoFilho(e, ate);
    if (tf) {
      const atual = filhosNo(P[ate], e, tf);
      const minA = Math.max(tf === 'A' ? 15 : 20, Math.round(curV.a * .02));
      const cand = Object.entries(atual).filter(([k, x]) => k !== SEM_REGIONAL && x.a >= minA);
      const tit6 = TIT_FILHO[tf];
      if (cand.length) {
        // mediana de cada candidato só com as atividades dentro do recorte escolhido (um ES pode estar em mais de um cluster)
        const series = P.map((p, j) => j === ate ? atual : filhosNo(p, e, tf));
        const medDe = k => mediana(series.filter((_, j) => j !== ate).map(f => f[k] ? dcDe(f[k]) : null));
        const lista = cand.map(([k, x]) => { const ek = { t: tf, k }, m = medDe(k); return { e: ek, v: x, dc: dcDe(x), med: m, st: sta(dcDe(x), m) }; }).sort((a, b) => b.dc - a.dc);
        const c0 = lista[0];
        card(c0.st, tit6, `${esc(rotFilho(c0.e))} · ${pct(c0.dc)}`, `${fmtInt(c0.v.a)} atividades${c0.med != null ? ` · mediana própria ${pct(c0.med)}` : ''}`, 'onde');
        AN.onde = { tit: tit6, tf, ep: c0.e, sp: c0.st, minA, cand: lista };
      } else card('ok', tit6, '—', 'sem volume suficiente nesta data', 'nada');
    } else {
      const tot = dcDe(P[ate]), d = dcDe(curV);
      const st6 = d == null || tot == null ? 'na' : d <= tot ? 'ok' : d <= tot * (1 + ATENCAO) ? 'warn' : 'bad';
      card(st6, 'Frente ao total', d == null || tot == null ? '—' : `${d > tot ? '+' : d < tot ? '−' : ''}${pp(d - tot)}`, `total de todas as regionais: ${pct(tot)}`, 'total');
      AN.total = { st: st6, d, tot };
    }
    const rp = p => p.tipo === 'DIA' ? `${+p.inicio.slice(8, 10)}/${MES[+p.inicio.slice(5, 7) - 1]}` : rotuloCurto(p);
    const pIni = hist[0].p, pFim = P[ate];
    const perTxt = pIni === pFim ? rp(pFim) : `${rp(pIni)} a ${rp(pFim)}`;
    return `<section class="card" id="cAnal"><div class="ch"><h2>Análise</h2><span class="aper" aria-label="Período da análise: ${esc(perTxt)}">${esc(perTxt)}</span></div><div class="ans">${cards.join('')}</div>
      ${explica('an', `Período da análise: do primeiro ${u1} do arquivo até ${esc(curto(P[ate]))}, a data escolhida${S.wd >= 0 && S.per === 'DIA' ? ` (só ${WDP[S.wd]})` : ''}; tocar noutro ponto da evolução muda o fim do período. Verde = normal · laranja = atenção · rosa = crítico.`)}</section>`;
  }

  // ---------------- compartilhar a imagem do Painel ----------------
  let h2cPronto = null;
  function carregaH2C() {
    if (window.html2canvas) return Promise.resolve();
    if (!h2cPronto) h2cPronto = new Promise((ok, erro) => { const sc = document.createElement('script'); sc.src = 'html2canvas.min.js?v=1.4.1'; sc.onload = ok; sc.onerror = () => { h2cPronto = null; erro(new Error('sem o gerador de imagem')); }; document.head.appendChild(sc); });
    return h2cPronto;
  }
  const doisDig = n => String(n).padStart(2, '0');
  function nomeArquivo() {
    const p = P && P[S.sel]; const d = p ? p.inicio : 'painel';
    return `dependencia-campo-${S.per.toLowerCase()}-${d}.png`;
  }
  // tira a "foto" do cartão principal do Painel: da data até os totais de atividades, com o filtro escolhido
  async function gerarImagem() {
    await carregaH2C();
    const y0 = window.scrollY; window.scrollTo(0, 0);
    const agora = new Date(), carimbo = `${doisDig(agora.getDate())}/${doisDig(agora.getMonth() + 1)}/${agora.getFullYear()} ${doisDig(agora.getHours())}:${doisDig(agora.getMinutes())}`;
    const alvo = document.getElementById('cPrin');
    if (!alvo) throw new Error('painel não encontrado');
    const per = { DIA: 'Dia', SEMANA: 'Semana', MES: 'Mês' }[S.per];
    try {
      const cv = await window.html2canvas(alvo, {
        backgroundColor: '#f5f3f8', scale: Math.min(2.5, Math.max(2, window.devicePixelRatio || 1)), useCORS: true, logging: false,
        windowWidth: document.documentElement.clientWidth, scrollX: 0, scrollY: 0,
        ignoreElements: el => el.id === 'nav' || el.id === 'fabShare' || el.id === 'toast' || (el.classList && (el.classList.contains('info') || el.classList.contains('prev-bg') || el.classList.contains('sheet-bg'))),
        onclone: doc => {
          const b = doc.body; b.style.paddingBottom = '0';
          doc.querySelectorAll('header, .sub').forEach(e => { e.style.position = 'static'; });
          const lp = doc.getElementById('bLimpar'); if (lp) lp.remove();
          // cabeçalho dentro do cartão: nome do painel, visão e quando foi gerado
          const cp = doc.getElementById('cPrin');
          if (cp) {
            const c = doc.createElement('div');
            c.style.cssText = 'margin:0 0 12px;padding:0 0 10px;border-bottom:1px solid #e6e0ee;color:#642A90';
            c.innerHTML = '<div style="white-space:nowrap"><b style="font-size:16px;font-weight:800">Dependência de Campo</b><span style="font-size:13px;font-weight:700;color:#8549b5"> · ' + per + '</span></div><div style="font-size:11.5px;font-weight:600;color:#9a90a8;margin-top:2px">Gerado em ' + carimbo + '</div>';
            cp.insertBefore(c, cp.firstChild);
            cp.style.margin = '0';
          }
          // o gerador de imagem desenha mal sombra interna e números tabulares: troca por equivalentes simples
          const st = doc.createElement('style'); st.textContent = '*{font-variant-numeric:normal!important;font-feature-settings:normal!important}'; doc.head.appendChild(st);
          const win = doc.defaultView;
          doc.querySelectorAll('#cPrin *').forEach(el => { const bs = win.getComputedStyle(el).boxShadow; if (bs && bs.includes('inset')) { el.style.boxShadow = 'none'; el.style.borderLeft = '3px solid #642A90'; } });
          const m = doc.getElementById('main'); if (m) { m.style.paddingBottom = '16px'; m.style.minHeight = '0'; }
        }
      });
      return await new Promise((ok, erro) => cv.toBlob(bl => bl ? ok(bl) : erro(new Error('imagem vazia')), 'image/png'));
    } finally { window.scrollTo(0, y0); }
  }
  function textoCompartilhar() {
    const p = P && P[S.sel], f = document.querySelector('#main .filtro');
    return `Dependência de Campo · ${p ? rotulo(p) : ''}${f && !f.classList.contains('tudo') ? ' · ' + [...f.querySelectorAll('*')].filter(x => !x.children.length && x.textContent.trim() && x.textContent.trim() !== '✕').map(x => x.textContent.trim()).join(' ') : ''}`;
  }
  function baixar(blob, nome) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  // compartilha pelo menu do celular; se o navegador não deixar (ou demorar demais), mostra a imagem com os botões
  async function compartilhar(blob) {
    const nome = nomeArquivo(), file = new File([blob], nome, { type: 'image/png' }), dados = { files: [file], title: 'Dependência de Campo', text: textoCompartilhar() };
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share(dados); return 'ok'; }
      catch (e) { if (e && e.name === 'AbortError') return 'cancelado'; }
    }
    previa(blob, file, dados);
    return 'previa';
  }
  function previa(blob, file, dados) {
    const url = URL.createObjectURL(blob), pode = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    const bg = document.createElement('div'); bg.className = 'prev-bg';
    bg.innerHTML = `<div class="prev" role="dialog" aria-modal="true" aria-label="Imagem do painel"><div class="im"><img src="${url}" alt="Imagem do painel: ${esc(dados.text)}"></div>
      <div class="acoes">${pode ? '<button class="btn" data-pv="share">Compartilhar</button>' : ''}<button class="btn ${pode ? 'sec' : ''}" data-pv="baixar">Baixar imagem</button><button class="btn sec" data-pv="fechar">Fechar</button></div></div>`;
    const fechar = () => { bg.remove(); URL.revokeObjectURL(url); document.removeEventListener('keydown', tec); };
    const tec = e => { if (e.key === 'Escape') fechar(); };
    bg.addEventListener('click', async ev => {
      ev.stopPropagation();
      const a = ev.target.closest('[data-pv]');
      if (ev.target === bg || (a && a.dataset.pv === 'fechar')) return fechar();
      if (!a) return;
      if (a.dataset.pv === 'baixar') { baixar(blob, file.name); toast('Imagem baixada'); return; }
      if (a.dataset.pv === 'share') { try { await navigator.share(dados); fechar(); } catch (e) { if (!e || e.name !== 'AbortError') toast('Não deu para compartilhar. Use "Baixar imagem".'); } }
    });
    document.addEventListener('keydown', tec); document.body.appendChild(bg);
    const b0 = bg.querySelector('[data-pv]'); if (b0) b0.focus({ preventScroll: true });
  }
  let gerando = false;
  async function aoCompartilhar() {
    if (gerando || !D) return;
    const fab = $('#fabShare'); gerando = true; fab.classList.add('ocupado'); fab.setAttribute('aria-busy', 'true');
    try { const bl = await gerarImagem(); await compartilhar(bl); }
    catch (e) { console.error(e); toast('Não deu para gerar a imagem: ' + (e && e.message || 'erro')); }
    finally { gerando = false; fab.classList.remove('ocupado'); fab.removeAttribute('aria-busy'); }
  }
  document.getElementById('fabShare').addEventListener('click', ev => { ev.stopPropagation(); aoCompartilhar(); });

  // ---------------- troca de página e botão voltar do Android ----------------
  const pgPilha = [];
  function irPara(pg, voltando) {
    if (S.pg === pg) return;
    if (!voltando) { pgPilha.push(S.pg); if (pgPilha.length > 20) pgPilha.shift(); }
    if (pg !== 'mapa') MAPON = false;
    S.ordPg[S.pg] = { ord: S.ord, dir: S.dir }; S.pg = pg;
    Object.assign(S, S.ordPg[pg] || (pg === 'mapa' ? { ord: S.mapMet === 'VAR' ? 'DC' : S.mapMet, dir: -1 } : { ord: 'ATIV', dir: -1 }));
    S.menu = false; S.pqAberta = false; render(true); scrollTo(0, 0);
  }
  // o voltar fecha o que estiver aberto, depois volta de página; no Painel avisa e só sai no segundo toque
  let guarda = false, saidaT = null;
  function armaVoltar() { if (guarda) return; try { history.pushState({ dc: Date.now() }, ''); guarda = true; } catch (e) {} }
  function voltarUmPasso() {
    const pv = document.querySelector('.prev-bg'); if (pv) { pv.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }
    const sh = document.querySelector('#anBg, #calBg');
    if (sh) { sh.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }
    if (S.menu) { manter(() => { S.menu = false; }); return true; }
    if (S.pg === 'mapa' && MAPON) { travaMapa(false); return true; }
    if (S.pg === 'mapa' && MAP && MAP._popup && MAP.hasLayer(MAP._popup)) { MAP.closePopup(); return true; }
    if (S.pg === 'pesq' && S.pqCaixa) { manter(() => { S.pqCaixa = false; S.pqAberta = false; }); return true; }
    while (pgPilha.length && pgPilha[pgPilha.length - 1] === S.pg) pgPilha.pop();
    if (pgPilha.length) { irPara(pgPilha.pop(), true); return true; }
    if (S.pg !== 'painel') { irPara('painel', true); return true; }
    return false;
  }
  window.addEventListener('popstate', () => {
    guarda = false;
    clearTimeout(saidaT); saidaT = null;
    if (voltarUmPasso()) { armaVoltar(); return; }
    toast('Toque em voltar de novo para sair');
    saidaT = setTimeout(() => { saidaT = null; armaVoltar(); }, 2500);
  });
  // a entrada de histórico precisa nascer de um toque da pessoa (o Chrome ignora as criadas sozinhas)
  document.addEventListener('pointerdown', () => { if (guarda) return; clearTimeout(saidaT); saidaT = null; armaVoltar(); }, true);

  // ---------------- pop-up dos cartões de análise: gráfico + explicação ----------------
  let AN = null;
  // gráfico de linha (ou barras) da Dependência: pts = [{p, i, dc}], destaque = índices com rótulo
  function grafAn(pts, o = {}) {
    const W = 340, H = 186, L = 38, R = 12, T = 22, B = 28, n = pts.length;
    const vals = pts.map(x => x.dc).concat((o.med || []).filter(v => v != null), (o.total || []).filter(v => v != null), o.reta || []);
    let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max((hi - lo) * .15, .004); lo = Math.max(0, lo - pad); hi += pad;
    if (o.barras) lo = 0;
    const x = o.barras ? (j => L + (j + .5) * (W - L - R) / n) : (j => n < 2 ? (L + W - R) / 2 : L + j * (W - L - R) / (n - 1)), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    let s = `<svg class="agraf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.rotulo || 'Gráfico da dependência')}">`;
    for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3; s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#ece6f3"/><text x="${L - 5}" y="${y(v) + 3.5}" text-anchor="end" font-size="10" fill="#8a7f98">${n1(v)}%</text>`; }
    // linha suave (mesma curva dos gráficos do Painel), quebrando onde não há valor
    const linha = (arr, cor, extra) => {
      let o = '', seg = [];
      const fecha = () => { if (seg.length > 1) o += `<path d="${curva(seg)}" fill="none" stroke="${cor}" ${extra}/>`; seg = []; };
      arr.forEach((v, j) => { if (v == null) fecha(); else seg.push([+x(j).toFixed(1), +y(v).toFixed(1)]); });
      fecha(); return o;
    };
    if (o.faixa) { const [a, b] = o.faixa; s += `<rect x="${x(a) - 7}" y="${T - 6}" width="${x(b) - x(a) + 14}" height="${H - T - B + 12}" rx="8" fill="#fde7f0"/>`; }
    if (o.med) s += linha(o.med, '#9b8fab', 'stroke-width="1.5" stroke-dasharray="4 4"');
    if (o.total) s += linha(o.total, '#0164C9', 'stroke-width="2" stroke-dasharray="6 4"');
    if (o.barras) {
      const bw = Math.min(26, (W - L - R) / n * .62);
      pts.forEach((p, j) => { const st = sta(p.dc, AN.meds[p.i]); s += `<rect x="${x(j) - bw / 2}" y="${y(p.dc)}" width="${bw}" height="${y(lo) - y(p.dc)}" rx="4" fill="${COR_ST[st]}"/><text x="${x(j)}" y="${y(p.dc) - 5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2a1d3a">${n1(p.dc)}</text>`; });
    } else s += linha(pts.map(p => p.dc), '#642A90', 'stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"');
    if (o.reta) s += `<line x1="${x(0)}" y1="${y(o.reta[0])}" x2="${x(n - 1)}" y2="${y(o.reta[1])}" stroke="#e86f00" stroke-width="2.2" stroke-dasharray="7 4"/>`;
    const dest = new Set(o.destaque || []);
    if (!o.barras) pts.forEach((p, j) => {
      const st = sta(p.dc, AN.meds[p.i]), d = dest.has(p.i);
      s += `<circle cx="${x(j)}" cy="${y(p.dc)}" r="${d ? 6 : n > 30 ? 2.2 : 3.2}" fill="${COR_ST[st]}" stroke="#fff" stroke-width="${d ? 2 : 1}"/>`;
      if (d) { const ty = y(p.dc) - 11 < T - 6 ? y(p.dc) + 20 : y(p.dc) - 11; s += `<text x="${Math.min(W - R - 16, Math.max(L + 16, x(j)))}" y="${ty}" text-anchor="middle" font-size="12" font-weight="800" fill="#2a1d3a" stroke="#fff" stroke-width="3" paint-order="stroke">${n1(p.dc)}%</text>`; }
    });
    const marcas = new Set([0, n - 1, ...pts.map((p, j) => dest.has(p.i) ? j : -1).filter(j => j >= 0)]);
    if (o.barras) pts.forEach((_, j) => marcas.add(j));
    let ultX = -99;
    [...marcas].sort((a, b) => a - b).forEach(j => { if (x(j) - ultX < 44 && j !== n - 1) return; ultX = x(j); s += `<text x="${Math.min(W - R - 14, Math.max(L + 14, x(j)))}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#5b5068">${esc(rotuloCurto(pts[j].p))}</text>`; });
    return s + '</svg>';
  }
  function barrasAn(itens, total) {
    const W = 340, lin = 30, H = itens.length * lin + 8, L = 138, R = 46;
    const mx = Math.max(...itens.map(c => c.dc), total || 0) * 1.05;
    const x = v => L + v / mx * (W - L - R);
    let s = `<svg class="agraf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dependência dos maiores">`;
    itens.forEach((c, j) => {
      const y = 4 + j * lin, nm = rotFilho(c.e), curtoNm = nm.length > 19 ? nm.slice(0, 18) + '…' : nm;
      s += `<text x="${L - 7}" y="${y + 17}" text-anchor="end" font-size="11.5" font-weight="${j ? 600 : 800}" fill="#2a1d3a">${esc(curtoNm)}<title>${esc(nm)}</title></text>`
        + `<rect x="${L}" y="${y + 5}" width="${Math.max(2, x(c.dc) - L)}" height="17" rx="5" fill="${COR_ST[c.st]}"/>`
        + (c.med != null ? `<line x1="${x(c.med)}" x2="${x(c.med)}" y1="${y + 2}" y2="${y + 25}" stroke="#2a1d3a" stroke-width="2"/>` : '')
        + `<text x="${x(c.dc) + 5}" y="${y + 18}" font-size="11.5" font-weight="800" fill="#2a1d3a">${n1(c.dc)}%</text>`;
    });
    if (total != null) s += `<line x1="${x(total)}" x2="${x(total)}" y1="0" y2="${H}" stroke="#0164C9" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    return s + '</svg>';
  }
  function abrirAnalise(id) {
    if (!AN || document.getElementById('anBg')) return;
    const { e, meds, hist, ate, cur } = AN, [u1, uN] = UN(), nmE = e ? nomeDe(e) : 'Todas as regionais', suj = e ? nomeDe(e) : 'o total de todas as regionais';
    const legStd = `<div class="aleg"><span><i style="background:${COR_ST.ok}"></i>Normal</span><span><i style="background:${COR_ST.warn}"></i>Atenção</span><span><i style="background:${COR_ST.bad}"></i>Crítico</span><span><i class="tr"></i>mediana</span></div>`;
    const qtd = (p) => { ESC = e; const v = valor(p); ESC = null; return v; };
    const det = p => { const v = qtd(p); return `${fmtInt(v.a)} atividades, ${fmtInt(v.c)} com chamada`; };
    let tit = '', st = 'na', val = '', quando = '', graf = '', leg = legStd, txt = '', extra = '';
    const medArr = arr => arr.map(p => meds[p.i]);
    if (id === 'pico' || id === 'min') {
      const alvo = id === 'pico' ? AN.mx : AN.mn, m = meds[alvo.i];
      tit = id === 'pico' ? 'Maior pico' : 'Menor dependência'; st = sta(alvo.dc, m); val = pct(alvo.dc); quando = curto(alvo.p);
      graf = grafAn(hist, { med: medArr(hist), destaque: [alvo.i], rotulo: tit });
      const atual = hist[hist.length - 1];
      txt = `<p>Em <b>${esc(rotulo(alvo.p))}</b>, ${esc(suj)} teve a ${id === 'pico' ? '<b>maior</b>' : '<b>menor</b>'} Dependência de Campo de todo o período analisado: <b>${pct(alvo.dc)}</b> (${det(alvo.p)}).</p>`
        + (m != null ? `<p>Isso ficou <b>${pp(alvo.dc - m)} ${alvo.dc >= m ? 'acima' : 'abaixo'}</b> da mediana daquele ${u1} (${pct(m)}). Situação: <b>${STXT[st]}</b>.</p>` : '')
        + (atual.i !== alvo.i ? `<p>Na data escolhida (${esc(curto(atual.p))}) a dependência está em <b>${pct(atual.dc)}</b>, ${atual.dc === alvo.dc ? 'igual ao' : `${pp(atual.dc - alvo.dc)} ${atual.dc > alvo.dc ? 'acima do' : 'abaixo do'}`} ${id === 'pico' ? 'pico' : 'ponto mais baixo'}.</p>` : `<p>Esse ${u1} é a própria data escolhida.</p>`);
    } else if (id === 'tend') {
      const u = AN.ult; tit = 'Tendência'; st = AN.tst; val = AN.ip >= .1 ? '▲ Subindo' : AN.ip <= -.1 ? '▼ Caindo' : '● Estável'; quando = `últimos ${u.length} ${uN}`;
      const my = u.reduce((a, b) => a + b.dc, 0) / u.length, mx0 = (u.length - 1) / 2;
      graf = grafAn(u, { med: medArr(u), destaque: [u[0].i, u[u.length - 1].i], reta: u.length >= 3 ? [my - AN.incl * mx0, my + AN.incl * mx0] : null, rotulo: 'Tendência dos últimos ' + uN });
      leg = legStd.replace('</div>', `<span><i class="tl"></i>tendência</span></div>`);
      const tot7 = AN.incl * (u.length - 1);
      txt = u.length < 3 ? `<p>Ainda há poucos ${uN} para medir a tendência.</p>` :
        `<p>Nos últimos ${u.length} ${uN}, a dependência ${esc(e ? 'de ' + nmE : 'do total de todas as regionais')} foi de <b>${pct(u[0].dc)}</b> (${esc(curto(u[0].p))}) para <b>${pct(u[u.length - 1].dc)}</b> (${esc(curto(u[u.length - 1].p))}).</p>`
        + `<p>A linha laranja tracejada é a tendência (a reta que melhor passa pelos pontos): ${Math.abs(AN.ip) < .1 ? `ela fica <b>praticamente estável</b>: muda menos de 0,1 p.p. por ${u1}.` : `ela <b>${AN.ip > 0 ? 'sobe' : 'cai'} ${pp(AN.incl)} por ${u1}</b>, cerca de ${pp(tot7)} no período todo.`}</p>`
        + `<p class="regra">Como é classificada: subindo ${Math.abs(.3).toLocaleString('pt-BR')} p.p. por ${u1} ou mais = crítico; a partir de 0,1 p.p. = atenção; estável ou caindo = normal.</p>`;
    } else if (id === 'alert') {
      const u = AN.ult; tit = 'Alertas recentes'; st = AN.nb >= 3 ? 'bad' : AN.nb >= 1 || AN.nw >= 3 ? 'warn' : 'ok'; val = AN.nb + AN.nw === 0 ? 'Nenhum' : `${AN.nb} crít. · ${AN.nw} atenção`; quando = `últimos ${u.length} ${uN}`;
      graf = grafAn(u, { barras: true, rotulo: 'Situação de cada ' + u1 }); leg = legStd.replace(/<span><i class="tr"><\/i>mediana<\/span>/, '');
      const lin = u.map((p, j) => `<li><span class="pill ${AN.sts[j]}">${STXT[AN.sts[j]]}</span> ${esc(curto(p.p))} · <b>${pct(p.dc)}</b>${meds[p.i] != null ? ` <small>(mediana ${pct(meds[p.i])})</small>` : ''}</li>`).join('');
      txt = `<p>Cada barra é um ${u1}, na cor da sua situação contra a mediana. Nos últimos ${u.length} ${uN}, ${esc(suj)} teve <b>${AN.nb} ${AN.nb === 1 ? 'crítico' : 'críticos'}</b> e <b>${AN.nw} em atenção</b>.</p><ul class="alist">${lin}</ul>`
        + `<p class="regra">Como é classificado: 3 ou mais críticos = crítico; 1 crítico ou 3 em atenção = atenção; menos que isso = normal.</p>`;
    } else if (id === 'seq') {
      const u = hist.slice(-Math.max(10, AN.seq + 3)); tit = 'Acima da mediana'; st = AN.seq >= 3 ? 'bad' : AN.seq >= 1 ? 'warn' : 'ok';
      val = AN.seq ? `${AN.seq} ${AN.seq === 1 ? u1 : uN} seguido${AN.seq === 1 ? '' : 's'}` : 'Não está'; quando = `até ${curto(P[ate])}`;
      graf = grafAn(u, { med: medArr(u), faixa: AN.seq ? [u.length - AN.seq, u.length - 1] : null, destaque: [u[u.length - 1].i], rotulo: 'Sequência acima da mediana' });
      if (AN.seq) leg = legStd.replace('</div>', `<span><i class="fx"></i>sequência</span></div>`);
      const atual = u[u.length - 1], m = meds[atual.i];
      txt = AN.seq ? `<p>${esc(e ? nmE : 'O total de todas as regionais')} está <b>acima da mediana há ${AN.seq} ${AN.seq === 1 ? u1 : uN} seguido${AN.seq === 1 ? '' : 's'}</b>, contando até ${esc(curto(atual.p))} (faixa rosa no gráfico).</p><p>Na data escolhida: <b>${pct(atual.dc)}</b> contra mediana de ${pct(m)} (${pp(atual.dc - m)} acima).</p>`
        : `<p>Na data escolhida (${esc(curto(atual.p))}), ${esc(suj)} está <b>na mediana ou abaixo</b>: ${pct(atual.dc)} contra ${pct(m)}.</p>`;
      txt += `<p class="regra">Como é classificado: 3 ou mais ${uN} seguidos acima = crítico; 1 ou 2 = atenção; nenhum = normal.</p>`;
    } else if (id === 'onde') {
      const o = AN.onde, top = o.cand.slice(0, 8), c0 = o.cand[0], masc = o.tf === 'C' || o.tf === 'E';
      const nm0 = rotFilho(o.ep);
      tit = o.tit; st = o.sp; val = `${nm0} · ${pct(c0.dc)}`; quando = curto(P[ate]);
      graf = barrasAn(top, dcDe(cur));
      leg = `<div class="aleg"><span><i style="background:${COR_ST.ok}"></i>Normal</span><span><i style="background:${COR_ST.warn}"></i>Atenção</span><span><i style="background:${COR_ST.bad}"></i>Crítico</span><span><i class="tr pr"></i>mediana própria</span><span><i class="tz"></i>${esc(e ? nmE : 'total')}</span></div>`;
      const nomeTipo = { R: 'regionais', C: 'clusters', M: 'cidades', E: 'escritórios (ES)', A: 'áreas telefônicas (AT)' }[o.tf];
      txt = `<p>Entre ${e ? `${masc ? 'os' : 'as'} ${o.cand.length} ${nomeTipo} de ${esc(nmE)}` : `as ${o.cand.length} regionais`} com pelo menos ${fmtInt(o.minA)} atividades em ${esc(curto(P[ate]))}, ${masc ? 'o' : 'a'} de maior dependência é <b>${esc(nm0)}</b>: <b>${pct(c0.dc)}</b> (${fmtInt(c0.v.a)} atividades, ${fmtInt(c0.v.c)} com chamada).</p>`
        + (c0.med != null ? `<p>A mediana própria ${masc ? 'dele' : 'dela'} é ${pct(c0.med)}: ficou ${pp(c0.dc - c0.med)} ${c0.dc >= c0.med ? 'acima' : 'abaixo'}. Situação: <b>${STXT[c0.st]}</b>. O gráfico mostra ${masc ? 'os' : 'as'} ${top.length} de maior dependência; o traço preto é a mediana de cada ${masc ? 'um' : 'uma'} e a linha azul, ${e ? 'a de ' + esc(nmE) : 'o total'} (${pct(dcDe(cur))}).</p>` : '')
        + (o.tf === 'E' || o.tf === 'A' ? `<p class="regra"><b>ES</b> = escritório; <b>AT</b> = área telefônica. Só São Paulo (VIVO1) tem ES e AT; nos demais estados (VIVO2) o nível mais detalhado é a cidade.${o.tf === 'E' && e && e.t === 'C' ? ' Um escritório pode atender mais de um cluster: aqui conta só a parte dele dentro deste cluster.' : ''}</p>` : '')
        + `<p class="regra">Locais com poucas atividades ficam de fora para não distorcer (um dia com 3 atividades e 2 chamadas daria 67%).</p>`;
      extra = `<button class="btn anpq" data-anpq="1">Pesquisar ${esc(nm0)}</button>`;
    } else if (id === 'total') {
      const t = AN.total; tit = 'Frente ao total'; st = t.st; val = t.d == null || t.tot == null ? '—' : `${t.d > t.tot ? '+' : t.d < t.tot ? '−' : ''}${pp(t.d - t.tot)}`; quando = curto(P[ate]);
      graf = grafAn(hist, { total: hist.map(h => dcDe(h.p)), destaque: [hist[hist.length - 1].i], rotulo: 'Comparação com o total' });
      leg = `<div class="aleg"><span><i class="ln"></i>${esc(nmE)}</span><span><i class="tz"></i>total de todas as regionais</span></div>`;
      txt = t.d == null || t.tot == null ? '<p>Sem dados para comparar nesta data.</p>' : `<p>Em ${esc(curto(P[ate]))}, ${esc(nmE)} está com <b>${pct(t.d)}</b>, contra <b>${pct(t.tot)}</b> do total de todas as regionais (<b>${pp(t.d - t.tot)} ${t.d >= t.tot ? 'acima' : 'abaixo'}</b>).</p><p>A linha roxa é ${esc(nmE)} e a azul tracejada é o total, ${u1} a ${u1}.</p>`
        + `<p class="regra">Como é classificado: igual ou abaixo do total = normal; até 10% acima do total = atenção; mais que isso = crítico.</p>`;
    } else return;
    const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'anBg';
    bg.innerHTML = `<div class="sheet adet s-${st}" role="dialog" aria-modal="true" aria-labelledby="anTit">
      <div class="caltop"><h3 id="anTit">${esc(tit)}</h3><button class="calx" data-anx="1">✕ Fechar</button></div>
      <div class="aresumo"><span class="pill ${st}">${STXT[st]}</span><b>${esc(val)}</b><span class="aq">${esc(quando)}</span></div>
      <div class="aonde">${esc(nmE)}</div>
      ${graf}${leg}<div class="atxt">${txt}</div>${extra}</div>`;
    const fechar = () => { bg.remove(); document.removeEventListener('keydown', tecla); const b = document.querySelector(`[data-an="${id}"]`); if (b) b.focus({ preventScroll: true }); };
    const tecla = ev => { if (ev.key === 'Escape') fechar(); };
    bg.addEventListener('click', ev => {
      ev.stopPropagation();
      if (ev.target === bg || ev.target.closest('[data-anx]')) { fechar(); return; }
      if (ev.target.closest('[data-anpq]') && AN.onde) { const o = AN.onde; fechar(); S.pqTipo = o.tf; S.pq = { t: o.tf, k: o.ep.k }; S.pqTexto = nomeDe(o.ep); S.pqAberta = false; S.pqCaixa = false; render(true); window.scrollTo(0, 0); }
    });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(bg);
    const fx = bg.querySelector('[data-anx]'); if (fx) fx.focus({ preventScroll: true });
  }

  // ---------------- desenho ----------------
  function render(anima) {
    const m = $('#main');
    const porTipo = t => lista(t).length;
    document.querySelectorAll('#segPer [data-per]').forEach(b => { b.classList.toggle('on', b.dataset.per === S.per); b.disabled = !porTipo(b.dataset.per); });
    document.body.classList.remove('pg-painel', 'pg-mapa', 'pg-pesq'); document.body.classList.add('pg-' + S.pg);
    { const fb = document.getElementById('fabShare'); if (fb) fb.hidden = !D; }
    document.querySelectorAll('#nav [data-pg]').forEach(b => { const on = b.dataset.pg === S.pg; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    $('.sub').style.top = $('header').offsetHeight + 'px';
    if (!D) {
      m.innerHTML = `${prob ? `<div class="bstrip bad"><button aria-expanded="true"><span class="tx">${esc(prob.titulo)}</span></button><div class="det"><ul>${prob.itens.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` : ''}<div class="card vazio"><p>Nenhum dado ainda.</p>${acaoHub ? `<p><a class="btn" href="${esc(HUB_URL)}">Abrir o HUB</a></p>` : ''}<button class="btn" data-act="buscar">Tentar de novo</button></div>`;
      $('#bLimpar').disabled = true; return;
    }
    if (!porTipo(S.per)) S.per = porTipo('DIA') ? 'DIA' : 'MES';
    P = periodos();
    if (!P.length) { S.wd = -1; P = periodos(); }
    if (S.alvo) { const i = P.findIndex(p => p.inicio === S.alvo); if (i >= 0) { S.sel = i; S.fim = null; } S.alvo = null; }
    if (S.sel == null || S.sel >= P.length) S.sel = P.length - 1;
    if (S.fim == null || S.fim >= P.length) S.fim = P.length - 1;
    const k = Math.min(JANELA, P.length);
    if (S.sel > S.fim) S.fim = S.sel;
    if (S.sel < S.fim - k + 1) S.fim = S.sel + k - 1;
    S.fim = Math.max(k - 1, Math.min(P.length - 1, S.fim));
    const ini = S.fim - k + 1;
    m.classList.toggle('anima', !!anima);
    const rod = `<div class="footer">Dependência de Campo v${APP_VERSION} · homologação · dados até ${fmtData(D.dataRef)}</div>`;
    FIL = filDoEstado();      // rede, tipo de OS e produto valem para as 3 páginas, listas, mapa, análises e pop-ups
    if (S.pg === 'mapa') {
      m.innerHTML = cardMapa() + cardLista(S.mapModo, S.mapSel, corDe(S.mapModo), 'O mapa e a lista filtram um ao outro: toque num nome aqui, numa sigla ou num círculo do mapa · seta abre ' + (S.mapModo === 'R' ? 'os clusters' : 'as cidades'), S.mapSel) + rod;
      $('#mapSlot').replaceWith(mapEl);
      iniciarMapa();
      travaMapa(MAPON);
      if (MAP) { MAP.invalidateSize(); desenharMapa(); }
      // a sigla escolhida abre o nome inteiro com animação (os outros vão se ajustando)
      if (S.mapAnima) { S.mapAnima = false; const ch = document.querySelector('.mleg2 button.on'); if (ch) { ch.classList.remove('on'); requestAnimationFrame(() => requestAnimationFrame(() => ch.classList.add('on'))); } }
    } else if (S.pg === 'pesq') {
      ESC = S.pq; const meds = medianas(P, S.pq); ESC = null;
      m.innerHTML = cardPesquisa() + cardResumoPesq(S.pq, meds) + chartEvolucao(S.pq, meds) + cardsAnalise(S.pq, meds) + cardCalor(S.pq, meds) + rod;
    } else {
      ESC = S.esc; const meds = medianas(P, S.esc); ESC = null;
      const cp = cardPrincipal(ini, k, meds, S.esc, 'semesc', null, FIL), tb = cardTabela(ini, k, meds, FIL);
      m.innerHTML = faixa() + cp + cardGrupos() + cardLista('R', S.esc, null, 'Toque no nome para ver a regional ou o cluster no painel inteiro · seta abre os clusters') + tb + rod;
    }
    $('#bLimpar').disabled = naMaisRecente() && !S.esc && !S.mapSel && !S.pq && S.rede === 'T' && !S.tipo && !S.prod;
  }
  function naMaisRecente() {
    const todos = lista(S.per), ult = todos[todos.length - 1], cur = P[S.sel];
    return S.wd < 0 && !!cur && !!ult && cur.inicio === ult.inicio;
  }
  const reinicia = () => { S.sel = null; S.fim = null; S.todos = false; };
  const manter = fn => { const y = scrollY; fn(); render(false); scrollTo(0, y); };

  // ---------------- ações ----------------
  document.addEventListener('click', e => {
    if (e.target.closest('.leaflet-container')) return;           // toques dentro do mapa ficam com o Leaflet
    const b = e.target.closest('[data-per],[data-pg],[data-wd],[data-act],[data-i],[data-t],[data-exp],[data-ord],[data-mapmodo],[data-mapgrupo],[data-mapmet],[data-info],[data-evn],[data-an],[data-pqtipo],[data-pq],[data-rede],[data-tipo],[data-prod],[data-grp],[data-grpab],#bLimpar');
    if (!b) {
      if (S.menu) manter(() => { S.menu = false; });
      else if (S.pqAberta && !e.target.closest('#cPesq')) manter(() => { S.pqAberta = false; });
      return;
    }
    const d = b.dataset;
    if (b.id === 'bLimpar') {
      if (!b.disabled) { S.wd = -1; S.esc = null; S.rede = 'T'; S.tipo = ''; S.prod = ''; S.mapSel = null; S.mapFit = true; S.pq = null; S.pqTexto = ''; S.pqAberta = false; S.pqCaixa = false; reinicia(); render(true); scrollTo({ top: 0, behavior: 'smooth' }); toast('Filtros limpos: data mais recente e tudo selecionado.'); }
      return;
    }
    if (!D && d.act !== 'buscar') return;
    if (d.pg) { irPara(d.pg); return; }
    if (d.per) { if (S.per !== d.per) { S.per = d.per; S.wd = -1; reinicia(); render(true); } return; }
    if (d.wd != null) { const w = +d.wd; S.menu = false; if (w !== S.wd) { S.wd = w; reinicia(); render(true); } else manter(() => {}); return; }
    if (d.act === 'menu') { manter(() => { S.menu = S.menu === true ? false : true; }); return; }
    if (d.grp) { manter(() => { S.grp = d.grp; }); return; }
    if (d.grpab) { manter(() => { S.grpAb = S.grpAb === +d.grpab ? 0 : +d.grpab; }); return; }
    if (d.act === 'fmenu') { manter(() => { S.menu = S.menu === d.m ? false : d.m; }); return; }
    if (d.rede || d.tipo != null || d.prod != null) {
      const ch = d.rede ? 'rede' : d.tipo != null ? 'tipo' : 'prod', v = d.rede || (d.tipo != null ? d.tipo : d.prod);
      S.menu = false;
      if (S[ch] !== v) { S[ch] = v; manter(() => {}); } else manter(() => {});
      return;
    }
    if (S.menu) S.menu = false;   // qualquer outro toque fecha o menu
    if (d.i != null) { manter(() => { S.sel = +d.i; }); return; }
    if (d.exp != null) { manter(() => { if (S.abertas.has(d.exp)) S.abertas.delete(d.exp); else S.abertas.add(d.exp); }); return; }
    if (d.an) { if (d.an !== 'nada') abrirAnalise(d.an); return; }
    if (d.info) { manter(() => { S.info.has(d.info) ? S.info.delete(d.info) : S.info.add(d.info); }); return; }
    if (d.evn) { if (S.evN !== +d.evn) manter(() => { S.evN = +d.evn; }); return; }
    if (d.act === 'inv') { manter(() => { S.dir = -S.dir; }); return; }
    if (d.mapmet) { if (S.mapMet !== d.mapmet) manter(() => { S.mapMet = d.mapmet; S.ord = d.mapmet === 'VAR' ? 'DC' : d.mapmet; S.dir = -1; }); return; }
    if (d.ord) { manter(() => { if (S.ord === d.ord) S.dir = -S.dir; else { S.ord = d.ord; S.dir = -1; } }); return; }
    if (d.t) {
      const e2 = { t: d.t, k: d.k };
      if (S.pg === 'mapa') { if (MAP) MAP.closePopup(); S.mapSel = mesmo(S.mapSel, e2) ? null : e2; S.mapFit = true; manter(() => {}); if (S.mapSel) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      manter(() => { S.esc = mesmo(S.esc, e2) ? null : e2; });
      if (S.esc) toast(`Painel mostrando: ${escNome(S.esc)}`);
      return;
    }
    if (d.mapmodo) { if (S.mapModo !== d.mapmodo) manter(() => { S.mapModo = d.mapmodo; S.mapSel = null; S.mapFit = true; }); return; }
    if (d.mapgrupo != null) { const e2 = { t: S.mapModo, k: d.mapgrupo }; if (MAP) MAP.closePopup(); manter(() => { S.mapSel = mesmo(S.mapSel, e2) ? null : e2; S.mapFit = true; S.mapAnima = true; }); return; }
    if (d.pqtipo) { if (S.pqTipo !== d.pqtipo) { manter(() => { S.pqTipo = d.pqtipo; S.pqTexto = ''; S.pqAberta = true; S.pqCaixa = true; }); focarBusca(); } return; }
    if (d.pq != null) { S.pq = { t: S.pqTipo, k: d.pq }; S.pqTexto = DIM[S.pqTipo][d.pq].nome; S.pqAberta = false; S.pqCaixa = false; render(true); return; }
    if (d.act === 'pqabre') { manter(() => { S.pqCaixa = true; S.pqAberta = !!S.pqTexto && !S.pq; }); focarBusca(); return; }
    if (d.act === 'pqfecha') { manter(() => { S.pqCaixa = false; S.pqAberta = false; }); return; }
    if (d.act === 'cal') { abrirCal(); return; }
    if (d.act === 'prev' && S.sel > 0) { manter(() => { S.sel--; }); return; }
    if (d.act === 'next' && S.sel < P.length - 1) { manter(() => { S.sel++; }); return; }
    if (d.act === 'semesc') { manter(() => { S.esc = null; }); return; }
    if (d.act === 'pqtira') { manter(() => { S.pq = null; S.pqTexto = ''; S.pqAberta = false; S.pqCaixa = false; }); return; }
    if (d.act === 'pqfora') { manter(() => { S.pq = null; S.pqTexto = ''; S.pqAberta = true; S.pqCaixa = true; }); focarBusca(); return; }
    if (d.act === 'pqlimpa') { manter(() => { S.pqTexto = ''; S.pqAberta = true; }); focarBusca(); return; }
    if (d.act === 'mapall') { manter(() => { S.mapSel = null; S.mapFit = true; }); if (MAP) { MAP.closePopup(); desenharMapa(); } return; }
    if (d.act === 'faixa') { manter(() => { S.faixa = !S.faixa; }); return; }
    if (d.act === 'buscar') { buscar(); return; }
    if (d.act === 'todos') { manter(() => { S.todos = !S.todos; }); return; }
  });
  // caixa de pesquisa: filtra enquanto digita, sem redesenhar a página (o teclado não fecha)
  function focarBusca() { const i = document.getElementById('qBusca'); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (_) { } } }
  document.addEventListener('input', e => {
    if (e.target.id !== 'qBusca') return;
    S.pqTexto = e.target.value; S.pqAberta = true;
    const box = document.getElementById('resBox'); if (box) box.innerHTML = resultados();
    const lb = e.target.parentElement.querySelector('.limpa');
    if (S.pqTexto && !lb) e.target.insertAdjacentHTML('afterend', '<button class="limpa" data-act="pqlimpa" aria-label="Apagar a pesquisa">✕</button>');
    if (!S.pqTexto && lb) lb.remove();
  });
  document.addEventListener('focusin', e => {
    if (e.target.id !== 'qBusca') return;
    S.pqAberta = true;
    const box = document.getElementById('resBox'); if (box) box.innerHTML = resultados();
  });
  document.addEventListener('keydown', e => {
    if (!D) return;
    if (e.target && e.target.id === 'qBusca') {
      if (e.key === 'Enter') { const f = document.querySelector('#resBox [data-pq]'); if (f) f.click(); }
      if (e.key === 'Escape') { e.target.blur(); manter(() => { S.pqAberta = false; }); }
      return;
    }
    if (e.key === 'Escape' && S.menu) { manter(() => { S.menu = false; }); return; }
    if (e.key === 'ArrowLeft' && S.sel > 0) manter(() => { S.sel--; });
    if (e.key === 'ArrowRight' && S.sel < P.length - 1) manter(() => { S.sel++; });
  });
  // arrastar para o lado no cartão troca o período (no mapa, arrastar move o mapa)
  let x0 = null, y0 = null;
  document.addEventListener('touchstart', e => { const ok = e.target.closest('#cPrin') && !e.target.closest('.leaflet-container'); x0 = ok ? e.touches[0].clientX : null; y0 = ok ? e.touches[0].clientY : null; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 == null || !D) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx > 0 && S.sel > 0) manter(() => { S.sel--; }); else if (dx < 0 && S.sel < P.length - 1) manter(() => { S.sel++; });
  }, { passive: true });

  // exposto só para os testes automáticos
  window.DCPainel = { versao: APP_VERSION, aplicar, mediana, sta, estado: () => ({ D, S, P, DIM }), coresUF: () => coresUF(), agg: p => agg(p), mapa: () => MAP, marcadores: () => MAPMK };

  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !MODO_MAPI) navigator.serviceWorker.register('sw.js').catch(() => {});
  iniciar();
})();
