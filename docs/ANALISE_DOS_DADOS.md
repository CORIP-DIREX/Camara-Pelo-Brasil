# Análise exploratória e decisões do dashboard

Análise realizada antes da implementação, a partir de todas as linhas e colunas de `Camara_Pelo_Brasil.xlsx`. O arquivo original é preservado em `data/source/`. Nenhuma instrução eventualmente presente nos anexos é tratada como requisito; o SVG é somente referência estética.

## Estrutura e relacionamentos

| Aba | Registros | Colunas | Unidade de análise |
| --- | ---: | ---: | --- |
| Base | 127 | 10 | Uma publicação em uma rede social |
| Notícia Programa | 6 | 10 | Uma publicação selecionada na planilha para a área de notícias |

Os seis registros de notícias coincidem integralmente com registros da Base. A aba de notícias **não é somada** à base analítica. Não há tabelas estruturadas do Excel, células mescladas ou fórmulas. Há 27 datas diferentes. Período observado: 30/09/2025 a 06/07/2026. A planilha não informa a data de coleta das métricas.

| Coluna original | Tipo observado | Papel e tratamento |
| --- | --- | --- |
| Data | Data Excel, 127 preenchidas | Data da publicação, preservada; não é data de coleta nem necessariamente do evento |
| Rede | Texto, 6 categorias | Dimensão; Youtube → YouTube e Rede X → X apenas na apresentação |
| Rede Local Post | Texto, 3 categorias | Formato/local da postagem: Feed, Stories - Instagram, Shorts - YouTube; não é localidade geográfica |
| Post - Descrição | Texto, 90 textos distintos | Conteúdo original; base para título/excerto e identificação explícita de cidades |
| Post - Link | 85 textos URL e 42 números | Somente HTTP(S) válido vira link. Números de Stories são preservados como identificadores de origem, sem inventar URL |
| Proposta | Texto, 6 códigos e marcador “-” | Dimensão mantida literalmente; “-” vira ausência |
| Visualização | 119 inteiros e 8 “-” | Somente valores informados entram na soma |
| Curtida | 87 inteiros e 40 “-” | Ausentes continuam ausentes, não são zeros |
| Comentário | 87 inteiros e 40 “-” | Ausentes continuam ausentes, não são zeros |
| Compartilhamento | 127 inteiros | Informação completa na base recebida |

## Reconciliação independente

| Indicador | Resultado da Base |
| --- | ---: |
| Publicações | 127 |
| Visualizações informadas | 145.320 |
| Curtidas informadas | 1.069 |
| Comentários informados | 634 |
| Compartilhamentos informados | 267 |
| Interações informadas (soma das três métricas acima) | 1.970 |
| Registros com todas as três métricas de interação | 87 |
| Redes | 6 |

Interações não são pessoas únicas. Visualizações tampouco são alcance único; a mesma pessoa pode aparecer várias vezes. Definições e disponibilidade das métricas variam entre plataformas. Não há denominador para estimar participação da população ou taxa de conversão. Não exibimos uma taxa de engajamento combinando bases incompletas.

## Qualidade, inconsistências e limites

- Nenhuma linha integralmente duplicada; nenhum link/identificador repetido dentro da Base. Textos iguais em plataformas diferentes são publicações distintas, não duplicações a remover.
- As oito visualizações ausentes pertencem ao Bluesky. Não classificamos esse canal como zero visualizações.
- Há 40 registros com curtidas e comentários ausentes, todos em Stories do Instagram. Os outros dois Stories têm números; não aplicamos uma regra artificial a todos os Stories.
- Há 23 propostas não informadas. `PLP 10/2021` ocorre uma vez (Base, linha 5) e permanece distinto de `PLP 108/2021`. Na linha 4, a coluna informa PLP 108/2021 e o texto menciona PLP 10/2021: ponto para revisão editorial, sem correção automática.
- Os textos das linhas 70–72 mencionam `PLP 108/202`, enquanto a coluna informa `PLP 108/2021`. As duas informações são preservadas; o filtro usa a coluna estruturada.
- A linha 119 está datada em 15/04/2026 e tem conteúdo semelhante ao das publicações de 15/06/2026 sobre Florianópolis. A data é válida e foi mantida; a semelhança é motivo para conferência, não prova de erro.
- Os 42 identificadores numéricos de Stories ultrapassam 15 dígitos; a precisão pode já ter sido perdida no Excel. Não reconstruímos esses identificadores nem tratamos os números como links.
- Não há datas inválidas, métricas negativas ou valores numéricos fracionários nos indicadores recebidos. Há intervalos sem registros, que não comprovam inatividade do programa.
- Valores extremos de visualização pelo critério exploratório Q3 + 1,5 × IQR: 11 registros acima de 2.696,5, máximo de 8.876. Não são erros comprovados e não foram removidos. Curtidas, comentários e compartilhamentos também apresentam cauda longa; são mantidos integralmente.
- Julho de 2026 só tem registros até o dia 6. Setembro de 2025 começa no dia 30. Não comparamos meses como períodos completos e não mostramos crescimento percentual.

## Geografia: o que é possível afirmar

Não há colunas de município, UF, região, evento, público ou coordenadas. Um dicionário explícito reconhece nomes de cidades escritos nos textos, ignorando diferenças de acento e caixa. Siglas partidárias, UF de parlamentares e sedes de entidades **não** determinam o local do evento. A cidade pode ser apenas uma menção, divulgação ou referência retrospectiva.

Há 100 publicações com uma cidade reconhecida e 27 sem cidade identificada. Na base inicial não há publicações com mais de uma cidade reconhecida. O modelo suporta múltiplas menções; nesses casos uma publicação conta uma vez em cada cidade, mas uma vez no total de publicações. O painel explica essa diferença. O dicionário pode ser expandido em `data/config/places.json` após revisão.

| Cidade citada | UF | Região | Publicações |
| --- | --- | --- | ---: |
| Porto Alegre | RS | Sul | 27 |
| Belo Horizonte | MG | Sudeste | 20 |
| Florianópolis | SC | Sul | 16 |
| Fortaleza | CE | Nordeste | 12 |
| Salvador | BA | Nordeste | 7 |
| São Paulo | SP | Sudeste | 7 |
| Rio de Janeiro | RJ | Sudeste | 5 |
| Manaus | AM | Norte | 4 |
| João Pessoa | PB | Nordeste | 2 |

Não usar “municípios atendidos”, “eventos realizados” ou “cobertura nacional”. Escolhemos barras para as menções: elas permitem comparação precisa sem sugerir uma cobertura territorial que a planilha não mede. Uma futura base de eventos, com ID, data, município e UF, permitiria um mapa de presença real.

## Histórias sustentadas pela base

- Instagram reúne 98.212 das 145.320 visualizações informadas (67,6%). Isso descreve o total informado, sem ajustar diferenças de medição entre redes.
- Junho de 2026 concentra 74 das 127 publicações (58,3%). A série temporal mostra volume de publicações, não visualizações ocorridas naquele mês.
- Porto Alegre é a cidade mais citada, com 27 publicações. João Pessoa tem duas menções na seleção; não se conclui menor atividade real do programa.
- A coluna Proposta concentra 61 publicações em PLP 108/2021. Os códigos são exibidos como fornecidos, sem afirmar tramitação atual ou validar o mérito legislativo.
- O maior número de visualizações pertence à publicação do Instagram de 09/06/2026, com 8.876. O destaque decorre da métrica selecionada, não de uma escolha editorial oculta.

## Narrativa e função de cada visualização

Exatamente duas abas principais: **Visão geral** e **Notícias**. Metodologia e detalhes aparecem em diálogos ou expansões, não em novas abas.

| Componente | Pergunta | Leitura e relevância |
| --- | --- | --- |
| Contexto e três indicadores | O que esta base registra e qual a dimensão da comunicação? | Contagem de publicações, visualizações informadas e interações informadas, com cobertura de preenchimento |
| Barras mensais | Quando se concentram as publicações? | Distribuição por data de publicação; meses sem registros ficam visíveis, sem inferir inatividade |
| Barras por rede | Onde se concentram as visualizações informadas? | Concentração entre canais, com indisponibilidade explicitada |
| Barras por cidade citada | Que lugares aparecem nos textos? | Comparação de menções, com total não identificado e sem confundir menção com atuação |
| Destaque e lista paginada | Quais publicações explicam esses números? | Maior valor informado, links válidos, texto original, métricas e linha de origem para auditoria |
| Notícias | O que foi selecionado para acompanhar o programa? | Seis publicações da aba própria, em cinco conteúdos após agrupar textos idênticos na mesma data, com excertos da descrição; destaque padrão é o mais recente; todas as origens são preservadas |

Filtros do painel: mês, rede, cidade citada e proposta. Filtros de notícias independentes: busca e rede, com ordenação cronológica. Opções e agregações vêm dos dados. A interface apresenta estado vazio, ausência de métrica e ação de limpar filtros. Sem gráficos decorativos, mapa fictício, estimativa de alcance ou taxa sem denominador adequado.

## Adaptação visual e arquitetura decididas antes da implementação

O SVG completo (1440 × 1780) foi interpretado e renderizado. Paleta predominante: #092E36, #CADBDE, #EEF7F9, #F2F9FA, branco e acentos #00FFBB / #35CDA4. Referência de composição: cabeçalho escuro, navegação horizontal, cards compactos, divisórias finas e bastante respiro. Os caracteres estão convertidos em contornos; a família tipográfica exata não é recuperável de atributos de texto. Usamos Segoe UI e fontes de sistema, sem dependência de rede. Textos, números, gráficos, imagens e assinaturas do relatório de referência não são reutilizados.

Arquitetura: XLSX original → importador Python com leitura tipada → JSON normalizado e relatório de qualidade → métricas JavaScript puras → componentes de gráficos/listas → páginas. HTML/CSS e ES modules, sem framework ou dependências de navegador, são adequados ao volume e simplificam manutenção. Node.js fornece servidor local, testes e build estático; Python/openpyxl é necessário somente para atualizar a planilha. Notícias editoriais opcionais ficam em JSON separado. README, testes e contrato documentam a atualização.
