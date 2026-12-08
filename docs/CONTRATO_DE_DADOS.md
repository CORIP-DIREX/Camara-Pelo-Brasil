# Contrato de dados e transformações

## Fonte preservada

O XLSX em `data/source/` é a fonte principal, mantido byte a byte na entrega. A interface não lê células por coordenadas fixas: o importador encontra as colunas pelos dez cabeçalhos obrigatórios. `sourceSheet` e `sourceRow` permitem localizar cada registro. Não há chave de evento ou de pessoa na planilha.

O importador usa openpyxl em modo de leitura tipada: datas Excel → datas de calendário; inteiros → números; textos → textos; vazios/marcadores → ausências explícitas. Não há edição ou exportação do XLSX. Datas numéricas sem formatação de data, fórmulas, erros Excel, métricas fracionárias, negativas ou strings numéricas ambíguas são rejeitados. A equipe deve revisar esses casos na fonte.

## Duas visões independentes

**Do Programa** representa as publicações diretas da primeira aba do Excel (atualmente `Base`). **Sobre o Programa** representa as publicações indiretas da segunda aba do Excel (atualmente `Notícia Programa`), que citam, comentam ou repercutem o Câmara pelo Brasil. A posição da aba na planilha define a visão, independentemente do nome; abas posteriores não são importadas; não há classificação automática pelo texto. Os conjuntos não são somados em um indicador conjunto.

Ambas as visões usam as mesmas funções de agregação, com filtros independentes. Cada linha permanece uma publicação, mesmo que seu texto se repita em outra rede. A segunda visão acrescenta busca sobre seus próprios registros e usa engajamento como ordenação inicial da lista.

## JSON normalizado (schemaVersion 1)

- `meta`: nome e SHA-256 da fonte, instante UTC da importação, menor e maior data de publicação, data de coleta das métricas (`null` quando desconhecida) e `sourceSheets`, com nome e posição (base 1) da aba que alimenta cada coleção.
- `quality`: contagens de preenchimento, totais informados, outliers por IQR, links não navegáveis, propostas ausentes, divergências entre código estruturado e texto, linhas totalmente vazias ignoradas e relação entre notícias/Base.
- `records`: somente os registros da primeira aba do Excel.
- `news`: somente os registros da segunda aba do Excel, sem inclusão adicional em `records`.

Cada registro inclui:

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id` | string | Primeiros 16 caracteres do SHA-256 de data/rede/link original/descrição; estável se esses campos não mudarem |
| `sourceSheet`, `sourceRow` | string, inteiro | Rastreabilidade para a origem |
| `date` | string ISO | Data da publicação; sem conversão de fuso |
| `network`, `originalNetwork` | string | Nome apresentado e nome original |
| `format` | string | Rede Local Post |
| `description` | string | Texto original integral |
| `url` | string ou null | Somente HTTP(S), com hostname, sem espaço ou credencial embutida |
| `rawLink` | string ou null | Valor original para rastreabilidade; números não viram links |
| `proposal` | string ou null | Código original aparado nas extremidades; sem correção de código |
| `views`, `likes`, `comments`, `shares` | inteiro ou null | Ausente nunca vira zero |
| `places` | array | Cidades mencionadas, na ordem do texto, com UF e região; não determina a contagem por UF |
| `geography` | objeto | UF única (`uf`, ou `null`), estado, situação, primeira evidência com posição no texto, todas as menções e identificações políticas ignoradas |

Uma identidade repetida dentro da mesma aba interrompe a importação, para revisão humana; o importador não decide qual publicação excluir. Igualdade entre abas é permitida e não produz dupla contagem. Não há deduplicação por descrição na base analítica.

## Transformações explícitas

1. Marcadores `-`, espaços vazios e células vazias passam a `null` em campos opcionais. Texto da descrição não é alterado.
2. Datas Excel ou textos em formatos permitidos passam para `AAAA-MM-DD`. Não se usa data de publicação para inferir coleta.
3. `Youtube` → `YouTube`, `Rede X` → `X` apenas na dimensão de exibição. Nome original também é guardado. Categorias novas aparecem automaticamente.
4. Links textuais HTTP(S) são navegáveis; identificadores numéricos não são reconstruídos. O JSON mantém o valor recebido em `rawLink`, sem prometer recuperar precisão já perdida pelo Excel.
5. A primeira referência geográfica da descrição determina `geography.uf`: nome de estado, sigla explícita, cidade ou alias revisado. As 27 UFs são reconhecidas e as cidades constam de `data/config/places.json`. Partidos e UFs de deputados, perfis e links são ignorados. Sem referência suficiente, `uf` e `evidence` ficam `null`. Referências posteriores não alteram a atribuição. Estados em entidades contam como menção, sem inferir o local de evento. O classificador conserva as posições e o trecho original; a auditoria CSV é regenerada em cada importação. A ordem do dicionário não define a UF. “Para” como preposição e “Da Vitoria” como sobrenome não são localidades.
6. Títulos de notícias vêm da primeira sentença, limitada a 145 caracteres em fronteira de palavra. O resumo usa o restante do texto, limitado a 300 caracteres. O texto completo permanece disponível. Imagem não é inferida a partir do link.
7. Na interface, cada registro da planilha permanece uma publicação. A contagem, os totais e a lista indireta usam os registros individuais, sem redução por textos idênticos. Campos editoriais externos não alteram esses conjuntos analíticos.
8. A exportação CSV contém a seleção normalizada e usa vazio para `null`, ponto e vírgula, UTF-8 com BOM, aspas e proteção de prefixos interpretáveis como fórmula. A exportação não modifica os dados carregados.

## Métricas

Seja S o conjunto de registros que satisfaz **todos** os filtros.

- Publicações = quantidade de linhas em S.
- Visualizações = soma de `views` não nulos; se todos forem nulos, resultado `null` e exibição “Não informado”.
- Interações informadas = soma dos valores conhecidos de `likes`, `comments` e `shares`. Ausências não geram valores artificiais; a interface informa quantos registros têm as três métricas completas.
- Cobertura de preenchimento = registros com informação / registros selecionados, exibida como contagem, sem estimar valores faltantes.
- Participação da rede nas visualizações = soma conhecida da rede / soma conhecida da seleção, somente com denominador positivo.
- Publicações mensais = contagem por mês da data de publicação; inclui meses intermediários sem registros. A comparação mensal mantém os outros filtros e exibe o intervalo próprio da visão; o mês selecionado fica destacado.
- Publicações por UF = número de registros cujo `geography.uf` corresponde ao estado. O engajamento segue a mesma partição; postagens sem UF ficam fora do mapa.
- Publicações por cidade = número de registros que citam a cidade ao menos uma vez. Um mesmo registro pode entrar em mais de uma cidade e uma única vez no total geral.
- Ranking de engajamento = soma conhecida de curtidas, comentários e compartilhamentos por publicação, em ordem decrescente, com desempate por data e identidade. No mapa da visão direta, a seleção de UF restringe o ranking aos registros atribuídos àquela UF, pela primeira referência. Uma postagem entra em no máximo uma UF, sem duplicar interações. Na visão indireta, a lista inicia ordenada por engajamento.

Não calculamos crescimento mensal, taxa de engajamento sobre denominador incompleto, alcance único, número de eventos, participantes, impacto social ou cobertura da população. As métricas entre plataformas não têm garantia de equivalência metodológica.

## Separação de responsabilidades

`scripts/import_data.py` é responsável por validar e normalizar a fonte. `src/services/data.js` carrega e verifica o contrato de interface e os conteúdos editoriais. `src/data/metrics.js` calcula indicadores e filtros sem acessar o DOM. `src/data/news.js` seleciona as publicações indiretas sem alterar as métricas. `src/charts/` e `src/components/` recebem dados prontos. `src/pages/` define a narrativa. `src/app.js` controla navegação e eventos. `src/styles/` define somente a apresentação.

Uma futura camada de eventos deverá ter identidade e relacionamento explícitos. Não acrescente métricas de eventos às publicações sem controlar essa granularidade: isso pode duplicar quantidades e induzir interpretações incorretas.
