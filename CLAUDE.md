# CO Dependência de Campo — guia para agentes e mantenedores

- **Repositório público**: nunca coloque dados reais, IP, nome de máquina, matrícula, segredo ou URL com assinatura. Fixtures e testes usam números inventados (as cidades da fixture são de verdade, só para o mapa achar a posição; regionais, clusters, ATs e quantidades são inventados).
- **Origem do app**: é o PWA modelo "Painel - Dependência de Campo" (versão 3.10.0), com o mesmo desenho e as mesmas regras. A diferença é só a origem dos dados: o modelo lia um `data.txt` público; este lê o `dados.json` **cifrado** que o MAPI publica (`dependencia_app.py` no MAPI). Mudou regra de tela do modelo? Leve para cá com cuidado; mudou regra de número (conferência, situação, mediana)? A conferência mora no MAPI (`montar_dados`), a situação e a mediana moram no `app.js`.
- **Versão única**: `APP_VERSION` (`app.js`), `VERSAO` (`cripto.js`), `VERSION` (`sw.js`) e os `?v=` do `index.html` andam juntos (o `tests/versao.test.js` confere). Mudou arquivo servido, suba a versão para o service worker trocar o cache.
- **Cripto**: AES-GCM + PBKDF2 do HUB (600 mil). Não reduza a força sem decisão do TI/Segurança. O app só **lê** a credencial do HUB (`co-hub-acesso`), nunca grava nela. Os dados vão comprimidos (gzip) antes de cifrar quando passam de ~300 KB (`z: "gzip"`).
- **Nada aberto no aparelho**: só o pacote cifrado fica no cache (`co-dependencia-dados`). Sem IndexedDB, localStorage nem sessionStorage com dado.
- **Formato dos dados** (`dados.dados`): o mesmo que o modelo guardava no aparelho (`FORMATO` 3: `per`, `locs`, `rl`, `ra`, `rc`, `dataRef`, `linhas`, `avisos`). `FORMATO` aqui e `FORMATO` em `dependencia_app.py` (MAPI) mudam juntos.
- **Modo MAPI** (`?mapi`): manda `co-dependencia:pronto` ao pai e só aceita `co-dependencia:dados` de `window.parent`. Nunca aceite mensagem de outra origem/janela.
- **CSP** em `index.html`: `connect-src` só o Worker de `config.js` (endereço novo = mudar os dois); `img-src` aceita só `server.arcgisonline.com` (nomes de cidades do mapa); sem script inline (a proteção de "app não iniciou" é o `protecao.js`).
- **Apps vizinhos**: moram no mesmo endereço (wro1984.github.io). `protecao.js` e `sw.js` só mexem no escopo e nos caches `co-dependencia-`; nunca desregistre service worker nem apague cache dos outros.
- `setInterval`/atualização para quando `document.hidden`.
- Testes: `npm test`. A fixture é gerada com as funções do MAPI: `MAPI_DIR=/caminho/do/mapi5 python3 tests/gerar_fixture.py`.
