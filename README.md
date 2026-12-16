# CO Dependência de Campo (homologação)

Atividades com e sem chamada e a **Dependência de Campo** (atividades com chamada ÷ atividades) por **Dia, Semana e Mês**, por regional, cluster, estado e cidade, com mapa e pesquisa. Aberto pelo **HUB** dos apps.

É a versão de homologação do app modelo (PWA "Painel - Dependência de Campo", hoje na 3.15.3): **o mesmo desenho e as mesmas regras**, com os dados vindo do MAPI, cifrados, em vez de um `data.txt` público.

## Como funciona

1. O MAPI roda o SELECT no Oracle IPTBM (só leitura), **confere os números** (as mesmas regras que o modelo conferia no aparelho: formato, com chamada ≤ atividades, sem duplicidade de CNL/AT, soma dos dias = mês) e publica o `dados.json` **cifrado** no Worker da Cloudflare. Dado com erro **não é publicado**: o app segue com os últimos válidos.
2. O arquivo é **público e cifrado**: a chave dos dados vai embrulhada para cada pessoa com o app no perfil do HUB. O app abre com a credencial que o HUB guardou no aparelho (sem chave própria, sem pedir senha de novo).
3. Sem internet, abre a última cópia **cifrada** guardada no aparelho (nenhum dado aberto fica gravado).

No MAPI, o mesmo app abre num quadro em **modo MAPI** (`?mapi`): recebe os dados por `postMessage`, só da janela que o abriu.

## O que o app tem (igual ao modelo)

- **Painel**: Dia, Semana (segunda a domingo, parciais hachuradas) e Mês; cartão com a Dependência, situação (Normal / Em atenção / Crítico contra a **mediana dos demais períodos**), variação, gráficos, Regionais que abrem os clusters, tabela de períodos, filtro "Só segundas…", calendário só com os dias que existem e botão de compartilhar a imagem do painel.
- **Localidade**: mapa (Regionais › Clusters ou Estados › Cidades) com Atividades, Chamadas, Dependência ou **Var. dep.**, filtrado em conjunto com a lista de baixo.
- **Pesquisa**: Regional, Cluster, Estado, Cidade, Escritório ou AT, com resumo, evolução (7·15·30·60 dias), seis cartões de análise com pop-up e o calendário da dependência.

Detalhes das telas e das regras de situação: ver o `LEIAME.md` do modelo. O histórico de mudanças do modelo está em `ALTERACOES.md` (copiado dele; aplicar o que estiver acima da versão do modelo que este app já traz).

## Versões

| Versão | O que mudou |
|---|---|
| 0.1.0 | Primeira versão de homologação: o modelo 3.10.0 com dados cifrados do MAPI (HUB), modo MAPI, sem `data.txt`, sem dado aberto no aparelho, CSP e service worker próprios |
| 0.1.1 | Botão **voltar ao HUB** no topo (escondido dentro do MAPI) |
| 0.1.2 | O "Recarregar o app" só limpa o service worker e os caches deste app (antes apagava os de todos os apps do mesmo endereço) |
| 0.1.3 | Ícone de 192 px refeito a partir do de 512 (o do modelo tinha o fundo roxo incompleto e aparecia branco e cortado no tile do HUB) |
| 0.3.0 | Traz as mudanças do modelo 3.12.0 a 3.15.3: filtros de **Rede** (Vivo 1 / Vivo 2), **Tipo de OS** (Instalação, Alteração, Reparo) e **Produto** (Banda, Voz, TV e as combinações) valendo para o app inteiro (Painel, Localidade, Pesquisa, medianas e situação); total e média da janela nos gráficos; cartão **Dependência por grupo** (Rede · Tipo de OS · Produto). Os dados ganharam o bloco `tipos` (coluna TIPOS_OS do SELECT v3, conferida no MAPI); a tabela de acrônimos fica em `tipos-os.js`. Sem `tipos` (MAPI antigo), só a cápsula de Rede aparece |
| 0.2.0 | Traz as mudanças do modelo 3.11.0 e 3.11.1 (Pesquisa com ✕, filtro que só remove, hierarquia ES/AT no cartão "mais crítico", cartões da Análise em três linhas, linhas suaves nos pop-ups). Detalhes em `ALTERACOES.md` |

## Desenvolvimento

```
npm test                                           # node --test (cripto, versão/CSP, modo MAPI)
MAPI_DIR=/caminho/do/mapi5 python3 tests/gerar_fixture.py   # recria a fixture com as funções do MAPI
```

Os dados da fixture e dos testes são **inventados** (o repositório é público).

## Publicação

GitHub Pages (`main`, raiz). Arquivos soltos na raiz, sem build. O endereço dos dados está em `config.js`; no Worker da Cloudflare, a pasta `dependencia` precisa estar na variável `APPS`.
