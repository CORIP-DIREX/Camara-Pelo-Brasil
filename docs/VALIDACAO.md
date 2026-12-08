# Validação da entrega

## Revisão atual — 08/12/2026

- Fonte atual reimportada de `Z:\Fale Conosco\Camara_Pelo_Brasil.xlsx`, preservando os bytes no projeto. SHA-256: `8c6deaae3c3d36f24f3b025b578d2ffda32cab724e4aedb51a2823de8db618c4`.
- 211 postagens diretas e 59 indiretas; linha vazia 61 de Notícia Programa ignorada. Leitura integral de 217 textos distintos e conferência das 270 classificações contra expectativas registradas por assinatura do texto.
- 183 diretas e 46 indiretas com UF; 28 e 13, respectivamente, em branco. Somente a primeira referência válida determina a UF, excluindo partidos e UFs de deputados.
- 12 testes Python aprovados, incluindo ordem e renomeação das abas. 42 testes JavaScript aprovados, sem falhas; um teste de totais da fonte inicial foi corretamente ignorado porque a fonte mudou.
- Reconciliação independente de todos os textos e das quatro métricas com o XLSX. Auditoria CSV relida: 270 registros, identidades, abas, linhas, UFs e evidências conferidos. Posições das evidências verificadas contra as descrições originais.
- Mapa e ranking testados para uma única UF por postagem, estados sem cidade explícita, primeira cidade antes de outras UFs, exclusão de identificações políticas, ausências e zeros.
- Primeira aba do Excel vinculada a Do Programa e segunda a Sobre o Programa, independentemente do nome. Os nomes e posições efetivos são registrados em `meta.sourceSheets` e conferidos com a origem.
- Build local concluído em `dist/`, versão `fa00f7c4b6961da4`. Nenhuma publicação externa realizada. A revisão atual da interface foi coberta pelos testes de renderização HTML; a inspeção de navegador abaixo pertence à entrega histórica.
- Resultados, comparação com o critério anterior e lista de casos em branco em [Análise dos dados](ANALISE_DOS_DADOS.md).

## Registro histórico da entrega inicial

Os números e as verificações abaixo pertencem à fonte inicial; não representam a base atual.

Verificações realizadas em 04/12/2026. A aplicação foi executada localmente, sem publicação externa. Runtime de verificação: Node.js 24.22.3 e openpyxl 3.1.5.

## Fonte e reconciliação

- A cópia do XLSX no projeto tem o mesmo SHA-256 do arquivo fornecido: `f0529426f4caf3fab93029a47a280420acdda29cdfec0180af2ca60234772c75`.
- `scripts/verify_data.py` conferiu as 127 linhas da Base e as seis linhas de Notícia Programa, comparando descrições, rede original, proposta e as quatro métricas.
- Totais conferidos por leitura independente do XLSX: 145.320 visualizações, 1.069 curtidas, 634 comentários e 267 compartilhamentos; 1.970 interações informadas.
- A Base não é concatenada com as notícias. Os seis itens de notícias correspondem a publicações já presentes na Base.
- O CSV baixado pela interface foi lido novamente: 127 linhas, soma de visualizações de 145.320 e oito campos de visualização vazios. Ausências continuaram vazias na exportação.

## Testes automatizados

- **11 testes JavaScript aprovados**, sem falhas ou testes ignorados na fonte inicial.
- **3 testes Python aprovados**, sem falhas.
- Testes cobrem: partições por rede/mês, totais iniciais, filtros combinados para cada registro, ausência versus zero, seleção vazia, intervalos mensais, menções a múltiplas cidades, agrupamento/edição/ocultação de notícias, datas inválidas, URLs e escape de textos.
- Sintaxe do ponto de entrada verificada com `node --check src/app.js`.
- Build estático concluído e executado pelo servidor em modo `--production`.

## Verificação no navegador

| Cenário | Resultado observado |
| --- | --- |
| Panorama inicial | 127 publicações, 145.320 visualizações, 1.970 interações |
| Rede Bluesky | 8 publicações; visualizações “Não informado”, sem substituir ausência por zero |
| Bluesky + julho/2026 | Estado vazio com ação de limpar filtros |
| Cidade Porto Alegre | 27 publicações |
| Proposta PLP 10/2021 | 1 publicação, 4.188 visualizações; código permanece distinto de PLP 108/2021 |
| Limpar filtros | Retorna ao panorama integral |
| Notícias iniciais | 5 conteúdos correspondendo a 6 publicações de origem |
| Notícias agrupadas | Links de Instagram e Facebook e seus diferentes códigos de proposta preservados nos detalhes |
| Busca por Rio de Janeiro | Retorna as publicações com essa expressão; filtro por YouTube restringe às duas correspondentes |
| Busca sem resultado | Mensagem de seleção vazia e ação para limpar |
| Stories sem URL | Mensagem de link indisponível; nenhum link construído a partir do identificador numérico |
| Detalhe do maior destaque | Base, linha 66; 8.876 visualizações, 73 curtidas, 71 comentários e 7 compartilhamentos |
| Próxima página | Registros 6–10 de 127 |
| Ordenar por visualizações | Primeira publicação com 8.876 visualizações |
| Metodologia | Diálogo abre e fecha mantendo a navegação em duas abas |
| Exportação | Download CSV concluído e reconciliado |

## Responsividade e apresentação

- Inspeção visual das duas abas em desktop (viewport 1440 × 1000) e celular (390 × 844), além de conferência na largura de 320 px.
- Na largura de 320 px, documento e área útil tinham 305 px devido à barra de rolagem do navegador: **sem transbordamento horizontal da página** nas duas abas após ajuste.
- A série mensal pode rolar horizontalmente dentro do próprio gráfico em telas pequenas, mantendo rótulos legíveis e acesso por teclado. Os meses foram separados visualmente do ano para evitar sobreposição.
- Cards, listas, controles, detalhes e notícias mudam de composição conforme a largura. Campos têm rótulos, controles nativos, foco visível e diálogos com fechamento por botão/Escape.
- Paleta e composição comparadas visualmente ao SVG renderizado. Nenhum número, gráfico, imagem ou assinatura do relatório de referência foi reutilizado.
- Nenhum erro ou aviso de aplicação apareceu nos logs consultados do navegador durante a verificação final.

## Limites da verificação

A conferência não certifica a veracidade externa das publicações, a situação atual das proposições legislativas ou a disponibilidade futura de cada link. Não houve auditoria de acessibilidade com leitores de tela de terceiros nem teste em todos os navegadores/dispositivos. Foram verificados comportamento, semântica de controles, layout responsivo, integridade dos dados e execução local/produção. Não há fotografias na fonte; o suporte a imagens editoriais foi implementado, mas nenhum asset externo fictício foi carregado como notícia real.

As observações deste documento descrevem a versão entregue. Após atualizar fontes, conteúdos ou componentes, execute as verificações documentadas no README e revise os resultados relevantes.

## Revisão de UX e alteração visual — 05/12/2026

A revisão substituiu o fundo verde escuro `#17383e` por um cinza esverdeado intermediário `#b8cbc5`. A composição anterior alternava grandes áreas escuras com cards claros; a nova paleta reduz essa diferença e concentra o destaque no indicador principal e na aba selecionada. Esta é uma avaliação da interface, sem pesquisa com usuários.

| Aspecto | Decisão e efeito esperado |
| --- | --- |
| Hierarquia | Fundo intermediário, cards `#f0f4f1` e campos `#fafcf9` distinguem contexto, informação e interação. Sombras mais suaves delimitam os cards. |
| Navegação | A ilha de filtros passa a ser clara; a aba ativa usa verde escuro com texto branco, com contraste de 7,42:1. |
| Leitura | Títulos externos têm contraste de 8,51:1 e textos de apoio de 5,19:1 sobre o fundo. Legendas, notas, rodapé, busca e diálogos receberam cores coerentes com as novas superfícies. |
| Controles | Bordas dos campos e botões de apoio têm contraste de pelo menos 3:1 com as superfícies adjacentes. O contorno de foco foi escurecido para acompanhar o novo fundo. |
| Gráficos | Barras comuns foram escurecidas; seu contraste com a trilha do ranking é de 3,52:1. Valores e rótulos continuam disponíveis para interpretar os gráficos. |

Verificações desta revisão:

- 40 testes JavaScript aprovados, nenhum com falha e um controle histórico ignorado pela própria suíte porque a fonte foi atualizada.
- Build estático gerado com os estilos atualizados.
- Inspeção visual no Chrome das duas abas em 1440 × 1080 e 390 × 844; dimensões do documento também conferidas em 768 e 320 px, sem transbordamento horizontal da página.
- Filtros abertos, seleção de rede, diálogo de métricas e busca sem resultados exercitados em desktop e celular.
- Verificação dos estilos computados dos textos HTML visíveis nas duas abas e nesses estados, sem combinações abaixo de 4,5:1 para texto comum ou 3:1 para texto grande. A checagem considera fundos sólidos opacos; não equivale a uma auditoria completa de acessibilidade, não cobre todos os estados possíveis nem os rótulos internos do SVG.
- Nenhuma exceção JavaScript da aplicação registrada durante esses cenários.
