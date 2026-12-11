# PWA Dependência de Campo · histórico de alterações

Este arquivo junta todas as alterações, da mais nova para a mais antiga, e vai crescendo a cada versão.

**Como usar:**
1. Veja a versão que está no seu repositório (rodapé do app ou `APP_VERSION` no `app.js`).
2. Aplique tudo o que estiver **acima** dela neste arquivo, mesmo que alguma rodada tenha sido pulada.

Os arquivos de cada versão vêm juntos no pacote. Cada item diz o que mudou e por que foi pedido.

---

## 3.11.1

### Página Pesquisa · cartões da Análise sem quebra de linha
- **O que mudou:** os 6 cartões da Análise agora têm o mesmo desenho, em três linhas inteiras: o título em cima, o valor grande no meio e o detalhe embaixo.
- **Por quê:** com nomes longos (ex.: "DM · DEMARCHI · 41,7%"), o valor ocupava quase toda a largura e espremia o título e o detalhe, que quebravam em várias linhas. Agora cada parte usa a largura toda do cartão e os seis ficam padronizados.

### Pacote · este arquivo
- **O que mudou:** o pacote passa a trazer este `ALTERACOES.md` fixo, que vai acumulando todas as versões.
- **Por quê:** quem replica as mudanças no repositório oficial pode não pegar uma rodada. Com tudo num arquivo só, basta aplicar o que estiver acima da versão que já tem.

---

## 3.11.0

### Página Pesquisa · ✕ para fechar a caixa de pesquisa
- **O que mudou:** a caixa de pesquisa aberta tem um ✕ no canto superior direito, que fecha sem mudar nada.
- **Por quê:** antes só dava para fechar pelo botão voltar do Android.

### Página Pesquisa · o ✕ da faixa de filtro só tira o filtro
- **O que mudou:** a faixa do filtro escolhido tem duas funções separadas:
  - **Tocar no ✕:** tira o filtro e volta para "Todas as regionais", sem abrir a pesquisa.
  - **Tocar no nome:** abre a caixa para escolher outro item, como já fazia.
- **Por quê:** quem toca no ✕ quer só remover o filtro. Abrir a pesquisa junto atrapalhava.

### Página Pesquisa · cartão "mais crítico" segue a hierarquia
- **O que mudou:** o cartão desce um nível conforme o filtro:

  | Filtro escolhido | O cartão investiga |
  |---|---|
  | Nenhum | Regional |
  | Regional | Cluster |
  | Estado | Cidade |
  | Cluster de SP | Escritório (ES) |
  | Cluster fora de SP | Cidade |
  | Escritório | Área telefônica (AT) |
  | Cidade de SP | AT |
  | Cidade fora de SP ou AT | Comparação com o total |

- **Sigla e nome:** ES e AT aparecem com os dois (ex.: "RP · Ribeirão Preto"), e o pop-up explica o que é cada um.
- **Por quê:** o cartão só investigava regional, cluster e cidade. Só SP (VIVO1) tem ES e AT; fora de SP (VIVO2) a cidade é o nível mínimo.

### Página Pesquisa · regras extras da hierarquia (vistas nos dados)
- **Nível com um item só é pulado:** 8 dos 21 clusters de SP têm um único escritório (ex.: Campinas). Nesses, o cartão vai direto para a AT, para não comparar o escritório com ele mesmo.
- **Último nível compara com o total:** 74 cidades de SP têm uma AT só.
- **Escritório em mais de um cluster:** 5 escritórios estão nessa situação. Dentro do cluster, conta só a parte do escritório que fica nele.
- **Volume mínimo:** locais com poucas atividades no dia ficam de fora, para não distorcer. Para AT, o mínimo é 15 atividades.

### Página Pesquisa · linhas suaves nos pop-ups
- **O que mudou:** os gráficos de linha que abrem ao tocar nos cartões da Análise ficaram com linha curva e suave.
- **Por quê:** fica igual aos outros gráficos do app e mais fácil de ler a tendência.

### Página Pesquisa · seletor 7 · 15 · 30 · 60 dias maior
- **O que mudou:** a cápsula ficou mais larga e os botões maiores.
- **Por quê:** estava pequena demais para tocar no celular.

---

## 3.10.0

### Página Painel · botão de compartilhar a imagem
- **O que mudou:** um botão roxo redondo no canto inferior direito, só no Painel, gera uma imagem do cartão principal e abre o compartilhar do celular (WhatsApp, Teams, e-mail…).
  - **O que a imagem pega:** vai da data até os totais de atividades, com o filtro, a visão (Dia/Semana/Mês) e "Gerado em dd/mm/aaaa hh:mm".
  - **Sem compartilhar no navegador:** quando o navegador não deixa compartilhar, mostra a imagem com o botão "Baixar imagem".
- **Arquivo novo:** `html2canvas.min.js` (biblioteca de licença livre MIT), usado para gerar a imagem.
- **Por quê:** facilitar mandar a situação do dia para os grupos sem precisar de print manual.

---

## 3.9.1

### App todo · botão voltar do Android
- **O que mudou:** o voltar do Android não fecha mais o app de cara.
  - **Primeiro fecha o que estiver aberto:** pop-up, calendário, menu, mapa ativo, balão do mapa e caixa de pesquisa.
  - **Depois volta de página:** Pesquisa → Localidade → Painel.
  - **No Painel:** avisa "Toque em voltar de novo para sair".
- **Por quê:** o app fechava ao primeiro toque no voltar, e a pessoa perdia o que estava vendo.

---

## 3.9.0

### Página Pesquisa · pop-up nos cartões da Análise
- **O que mudou:** cada cartão da Análise abre um pop-up com um gráfico próprio, a explicação dos números e a regra de classificação (normal, atenção, crítico).
- **Por quê:** os cartões mostravam só o resultado. Faltava entender de onde vinha cada número.
