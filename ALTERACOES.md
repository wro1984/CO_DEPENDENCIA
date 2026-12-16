# PWA Dependência de Campo · histórico de alterações

Este arquivo junta todas as alterações, da mais nova para a mais antiga, e vai crescendo a cada versão.

**Como usar:**
1. Veja a versão que está no seu repositório (rodapé do app ou `APP_VERSION` no `app.js`).
2. Aplique tudo o que estiver **acima** dela neste arquivo, mesmo que alguma rodada tenha sido pulada.

Os arquivos de cada versão vêm juntos no pacote. Cada item diz o que mudou e por que foi pedido.

---

## 3.15.3

### Página Painel · "Dependência por grupo": explicação no ícone (i) e combinações mais claras
- **Explicação escondida:** o texto do pé do cartão saiu da tela e foi para o **ícone de informação (i)**, igual aos outros cartões. Ao tocar no i, abre a explicação:
  - a linha preta;
  - as cores (verde, laranja, rosa e cinza);
  - o que são os números "com chamada de total";
  - na aba Produto, como abrir as combinações e o aviso de que quem tem 2 ou 3 produtos conta em cada um.
- **Combinações mais claras:** as barras das combinações (Só Banda, Banda + Voz…) continuam com a mesma cor de situação do produto, mas num tom mais claro, para diferenciar do produto de cima.

  | Situação | Produto | Combinação |
  |---|---|---|
  | Verde | #99CC33 | #cce69a |
  | Laranja | #FF9901 | #ffcc80 |
  | Rosa | #EC357D | #f7a8c6 |
  | Cinza | #cfc6da | #e4deec |

- **Por quê:** deixar o cartão mais limpo, no mesmo padrão dos outros, e separar visualmente produto e combinação.

---

## 3.15.2

### Página Painel · "Dependência por grupo" com números inteiros
- **O que mudou:** ao lado do nome de cada item, em vez de "328,1 mil ativ · 36,2 mil c/ ch.", aparece só **"36.230 de 328.130"**, ou seja, as atividades com chamada de um total de atividades, com os números inteiros.
- **Por quê:** pedido para ficar mais simples e com o número exato.

---

## 3.15.1

### Página Painel · "Dependência por grupo" abre com os produtos retraídos
- **O que mudou:** na aba Produto, Banda, Voz e TV começam todos fechados. As combinações só aparecem quando a pessoa toca no produto.
- **Antes:** Banda já vinha aberto.
- **Por quê:** pedido para Banda seguir o mesmo padrão dos outros produtos.

---

## 3.15.0

### Página Painel · cartão novo "Dependência por grupo" (acima da lista de Regionais)
- **O que mudou:** entre o cartão principal e a lista de Regionais, entrou um cartão que compara a dependência por **Rede**, **Tipo de OS** e **Produto** no período escolhido (dia, semana ou mês).
  - **Topo:** 3 abas (Rede · Tipo de OS · Produto). O app abre na aba Produto.
  - **Cada item:** nome, atividades e com chamada em letra pequena, o percentual à direita e uma barra horizontal do tamanho da dependência.
  - **Linha preta vertical:** é a dependência de todos os itens da aba juntos (ex.: "dependência de todos os produtos: 13,4%"). A barra que passa da linha está acima da média.
  - **Cor da barra e do percentual:**

    | Comparação com a linha | Cor |
    |---|---|
    | Até a linha | verde |
    | Até 1,5 p.p. acima | laranja |
    | Mais de 1,5 p.p. acima | rosa |
    | Menos de 20 atividades | cinza (percentual pouco confiável) |
    | Sem atividades | barra vazia, com "sem atividades" e "—" |

  - **Aba Produto:** mostra Banda, Voz e TV. Tocar num produto abre as combinações dele logo abaixo, recuadas e com barra mais fina (ex.: Banda → Só Banda · Banda + Voz · Banda + TV · Triple Play). Tocar de novo fecha. Só um produto fica aberto por vez, e o app abre com Banda aberto.
  - **Nota da aba Produto:** "Quem tem 2 ou 3 produtos conta em cada um (Triple Play entra em Banda, Voz e TV)".
- **Como conversa com os filtros:**
  - **Filtros que valem:** respeita o período, o filtro de regional/cluster do Painel e os filtros das cápsulas.
  - **A aba ignora o próprio filtro** para dar a comparação. Ex.: com **Reparo** escolhido, a aba Tipo de OS mostra Instalação, Alteração e Reparo (com o Reparo sublinhado em roxo), e as abas Rede e Produto mostram só os números do Reparo.
- **Arquivo antigo** (sem a coluna TIPOS_OS): o cartão aparece só com a comparação de Rede, sem abas.
- **Por quê:** pedido para ver, na primeira tela, o volume e a dependência por Rede, Tipo de OS e Produto, com as combinações dentro de Produto. Foi a sugestão nº 2 das 3 apresentadas.

---

## 3.14.1

### Página Painel · total e média da janela nos títulos dos gráficos
- **O que mudou:** nos dois gráficos de barras do cartão principal, o título ganhou um número na ponta direita, alinhado à direita, na mesma cor e no mesmo estilo do título, sem destaque.
  - **"Atividades por dia/semana/mês":** mostra o **total** de atividades das barras na tela, ex.: "TOTAL 106.597", que é a soma das 7 barras.
  - **"Dependência por dia/semana/mês":** mostra a **média** da dependência dessas mesmas barras, ex.: "MÉDIA 9,8%".
- **Como a média é calculada:** é a dependência das barras juntas: total com chamada ÷ total de atividades das 7 barras. Não é a média simples dos 7 percentuais, então um dia com pouco movimento não pesa igual a um dia cheio.
- **Acompanha tudo:**
  - **Janela:** muda ao andar com ‹ › ou ao tocar numa barra, quando a janela de 7 se move.
  - **Visão:** vale para Dia, Semana e Mês.
  - **Filtros:** segue os filtros de rede, tipo de OS e produto, e o filtro de regional/cluster.
- **Por quê:** dar uma noção rápida do volume e da dependência média do período que está na tela, enquanto a pessoa navega pelas datas.

---

## 3.14.0

### App todo · os filtros de Rede, Tipo de OS e Produto valem para tudo
- **O que mudou:** os 3 filtros agora valem para o app inteiro, e não só para o cartão principal:
  - **Painel:** cartão principal, lista de Regionais/Clusters e tabela de dias/semanas/meses.
  - **Localidade:** mapa (círculos, tamanhos, cores e balões), siglas e lista embaixo do mapa.
  - **Pesquisa:** busca (números de cada item), cartão do resumo, Evolução, os 6 cartões da Análise (inclusive o "mais crítico", que compara os filhos já com o filtro), pop-ups da Análise e calendário de calor.
  - **Medianas e situação** (Normal, Atenção, Crítico): calculadas com o filtro, ou seja, comparam a dependência do Reparo com o histórico do próprio Reparo, e assim por diante.
- **Onde aparecem:** as 3 cápsulas aparecem nas 3 páginas, sempre com a mesma escolha.
  - **Painel:** entre a barra da mediana e o gráfico.
  - **Localidade:** logo abaixo da data, acima de "Regionais › Clusters".
  - **Pesquisa:** dentro do cartão do resumo, abaixo do anel da dependência.
  - **Trocar em qualquer página** muda nas outras.
- **Por quê:** com o filtro só no cartão, o cartão mostrava zero (ex.: Reparo + TV) e a lista de Regionais continuava com números de tudo. A pessoa precisa analisar a situação de um reparo, de uma alteração ou de um produto específico em todas as telas.
- **Rede:** a cápsula agora é sempre escolhível, mesmo num filtro de regional que só tem uma rede (antes mostrava o nome apagado). Se a rede escolhida não existe no recorte, os números ficam zerados, o que mostra a realidade.
- **Conferência:** com qualquer filtro, a soma das regionais da lista bate com o cartão principal, e o total da Pesquisa e o do mapa batem com o Painel. O botão Limpar filtros (funil) volta tudo ao total.
- **Arquivo antigo** (sem a coluna TIPOS_OS): só a cápsula de Rede aparece, nas 3 páginas.

---

## 3.13.1

### Página Painel · cápsulas de filtro com a mesma largura
- **O que mudou:** as 3 cápsulas (Rede · Tipo de OS · Produto) ficaram com a mesma largura e ocupam a linha toda do cartão, da margem esquerda à direita, alinhadas com a barra da mediana. O texto fica centralizado.
  - **Combinação na cápsula:** aparece sem espaços ("Banda+TV", "Banda+Voz"), para caber. Na lista continua "Banda + TV".
  - **Telas de até 340 px:** a letra fica um pouco menor.
  - **Testado em 320, 360 e 412 px:** nenhum nome cortado em nenhuma escolha.
- **Por quê:** pedido para as cápsulas terem a mesma largura e preencherem a horizontal.

### Página Painel · combinações que não existem ficam apagadas
- **O que se viu:** com Reparo + Banda + Voz (ou Banda + TV, Voz + TV, Triple Play), o cartão ficava zerado.
- **Explicação (não é erro):** na base, o Reparo só tem produto sozinho (TT_B, TT_L e TT_TV). Não existe reparo de combinação, então esses filtros dão zero mesmo.
- **O que mudou:** as listas agora mostram o que existe na base.
  - **Lista de Produto:** as combinações que não existem no tipo de OS escolhido ficam apagadas, com borda tracejada. Quando é o caso do Reparo, aparece o aviso "No Reparo só há produto sozinho; as combinações ficam apagadas."
  - **Lista de Tipo de OS:** o tipo que não tem o produto escolhido fica apagado, com "sem …" embaixo (ex.: Reparo "sem Banda + TV").
  - **Itens apagados:** continuam tocáveis, só avisam que vão dar zero.
- **Combinações que existem hoje na base:**

  | Tipo de OS | Combinações que existem |
  |---|---|
  | Instalação | Banda, TV, Banda + Voz, Banda + TV, Voz + TV, Triple Play (não tem Só Voz) |
  | Alteração | Banda, Voz, TV, Banda + Voz, Banda + TV, Triple Play (não tem Voz + TV) |
  | Reparo | Banda, Voz, TV (sem combinações) |

- **Cálculo:** o app calcula isso sozinho a partir do data.txt. Se um dia aparecer reparo de combinação, ele deixa de ficar apagado.

---

## 3.13.0

### Página Painel · filtros de Rede, Tipo de OS e Produto no cartão principal
- **O que mudou:** o seletor de rede saiu do lado do percentual. Agora são **3 cápsulas** lado a lado, num roxo bem clarinho, entre a barra da mediana e o gráfico "Atividades por dia": **Rede**, **Tipo de OS** e **Produto**.
  - **Sem nada escolhido:** cada cápsula mostra só o nome do filtro.
  - **Com algo escolhido:** a cápsula mostra a escolha (ex.: "Vivo 1", "Instalação", "Banda") e fica um pouco mais forte.
  - **Escolher:** tocar abre a lista no próprio cartão.
- **Por quê:** pedido para filtrar a Dependência por tipo de OS e por produto, junto com a rede, num lugar só e discreto.

**Rede:** Vivo 1, Vivo 2 ou Vivo 1 + 2. A regra é a mesma da 3.12.0: Vivo 1 = SP com AT ou escritório; o resto é Vivo 2.

**Tipo de OS:** Todos, Instalação, Alteração ou Reparo. Filtra normalmente.

**Produto:** é em dois níveis. Banda, Voz e TV ficam em cima, e as combinações ficam embaixo de cada um.

| Em cima | Embaixo (combinações) |
|---|---|
| **Banda** | Só Banda · Banda + Voz · Banda + TV · Triple Play |
| **Voz** | Só Voz · Banda + Voz · Voz + TV · Triple Play |
| **TV** | Só TV · Banda + TV · Voz + TV · Triple Play |

- **Tocar no de cima** (ex.: Banda) pega todas as combinações de baixo, que ficam marcadas. Banda = Só Banda + Banda + Voz + Banda + TV + Triple Play.
- **Tocar numa combinação** filtra só ela.
- **"Voz" é a LINHA** da base. O nome de cima é só o nome do produto, sem "total".
- **Combinação repetida:** quem tem dois produtos aparece nos dois grupos. Triple Play aparece nos três.
- **Produtos fora de Banda, Voz e TV:** DG, Casa Inteligente e acrônimos sem produto, como o AL_MT, entram só em "Todos os produtos".

**O que segue os filtros:** o cartão principal inteiro (percentual, situação, mediana, gráficos e totais) e a tabela de dias/semanas/meses logo abaixo. O título da tabela mostra os filtros, ex.: "Dias · Vivo 1 · Instalação · TV". A lista de Regionais e as páginas Localidade e Pesquisa continuam sem esses filtros.

**Outros comportamentos:**
- **Combinação:** os 3 filtros valem juntos (ex.: Vivo 1 + Reparo + Banda).
- **Limpar filtros** (funil do topo) zera os 3.
- **Fechar a lista:** fecha ao escolher, ao tocar fora, no Esc ou no voltar do Android.

### Dados · coluna nova TIPOS_OS no data.txt (SELECT v3)
- **O que mudou:** o SELECT ganhou uma última coluna, **TIPOS_OS**, que conta as atividades da linha por acrônimo (tipo de OS + produto), no formato `ACRÔNIMO:atividades:com_chamada;...` (ex.: `IN_B:3:0;TT_B:22:1`).
- **Por quê:** sem ela não dá para filtrar tipo de OS e produto. Uma linha por acrônimo deixaria o arquivo 6 a 8 vezes maior; assim cresce só uns 40% (9,5 MB para 13 MB).
- **Conferência:** o app confere que a soma da TIPOS_OS bate com QTD_ATIVIDADES e QTD_ATIVIDADES_COM_CHAMADA de cada linha. Se não bater, o arquivo é recusado e fica a última cópia boa.
- **Arquivo sem a coluna:** um data.txt antigo continua aceito. Só aparecem as cápsulas de Rede.
- **Importante para o repositório oficial:** os filtros de Tipo de OS e Produto só aparecem se o data.txt publicado vier do SELECT v3 (com a coluna TIPOS_OS).

### Arquivo novo · tipos-os.js (tabela de acrônimos)
- **O que é:** a tabela TIPO_OS_ACRONIMO (55 acrônimos), embutida no app. Cada acrônimo tem o tipo de OS e o produto. Fica num arquivo separado e pequeno (5 KB) para ser fácil de ajustar.
- **Como o app lê:**

  | Na tabela | No app |
  |---|---|
  | Tipo de OS (TIPO_OS_GRUPO) | INSTALAÇÃO, ALTERAÇÃO, REPARO |
  | Produto BANDA / LINHA / TV | Banda / Voz / TV |
  | Produto BANDA + LINHA / BANDA + TV / TV + LINHA | Banda + Voz / Banda + TV / Voz + TV |
  | Produto TRIPLE PLAY | Banda + Voz + TV |

- **Acrônimo fora da tabela** (hoje só o AL_MT): o tipo vem do começo do nome (IN_ = Instalação; AL_/UP_/DO_ = Alteração; TT_/BD_ = Reparo), e ele fica sem produto.
- **Arquivos do app:** `index.html` carrega o `tipos-os.js` antes do `app.js`, e o `sw.js` guarda ele para uso offline.

---

## 3.12.0

### Página Painel · seletor de rede no cartão principal (Vivo 1 / Vivo 2 / Vivo 1 + 2)
- **O que mudou:** no espaço vazio à direita do percentual em destaque, há um controle discreto em roxo com uma setinha para baixo. Ao tocar, abre uma listinha com **Vivo 1**, **Vivo 2** e **Vivo 1 + 2**, e o próprio cartão troca para a rede escolhida.
- **Por quê:** a base ainda não tem a coluna de rede, mas os campos de localidade já permitem separar as duas, e é preciso ver a Dependência de cada rede.

**Regra para saber a rede de cada linha da base** (vale até a coluna REDE chegar no SELECT):
- **Vivo 1:** o estado é **SP** e a linha tem **AT ou escritório** preenchido (basta um dos dois).
- **Vivo 2:** todas as outras linhas (fora de SP, ou de SP sem AT e sem escritório).

**O que muda quando se escolhe uma rede:**

| Parte da tela | Segue a rede escolhida? |
|---|---|
| Percentual, situação (Normal/Atenção/Crítico), "vs dia anterior" e mediana | Sim |
| Gráficos "Atividades por dia" e "Dependência por dia" do cartão | Sim |
| Atividades, Com chamada e Sem chamada do cartão | Sim |
| Tabela de dias/semanas/meses logo abaixo | Sim, e o título ganha "· Vivo 1" ou "· Vivo 2" |
| Lista de Regionais/Clusters | Não, continua com as duas redes |
| Páginas Localidade e Pesquisa | Não, continuam com as duas redes |

- **A mediana é da própria rede:** a situação compara a rede com o histórico dela mesma, não com o total.

**Detalhes de comportamento:**
- **Padrão:** o app abre em **Vivo 1 + 2**, que é o mesmo número de antes. Assim nada muda para quem não mexer no controle.
- **Recorte com uma rede só:** se o filtro do painel só tem uma rede (ex.: uma regional sem SP só tem Vivo 2), o controle mostra o nome dela, apagado e sem seta, porque não há o que escolher.
- **Limpar filtros:** o botão de limpar filtros (funil no topo) volta para **Vivo 1 + 2**.
- **Fechar a lista:** fecha ao escolher, ao tocar fora, no Esc ou no voltar do Android.
- **Aviso:** um aviso rápido confirma a troca (ex.: "Cartão principal: Vivo 1.").
- **Compartilhar:** a imagem do botão de compartilhar mostra a rede escolhida, porque o controle fica dentro do cartão.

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
