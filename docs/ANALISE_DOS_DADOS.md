# Análise dos dados e remapeamento geográfico — 08/12/2026

A revisão abrangeu as **270 postagens preenchidas** da planilha atualizada: **211 da Base** e **59 de Notícia Programa**. Foram lidos integralmente os **217 textos distintos**, mantendo todos os registros por rede. A linha 61 de Notícia Programa está vazia e foi ignorada.

O painel, o mapa, o ranking por UF, o detalhe das postagens e a exportação CSV foram atualizados. A classificação usa somente a descrição da postagem. O original da unidade de rede foi apenas lido, e sua cópia local preserva os mesmos bytes.

## Critério de classificação

A primeira referência geográfica válida, na ordem do texto, determina **uma única UF**. Uma cidade é convertida em seu estado. Nomes completos de estados, siglas explícitas, “Minas”, “BH” e o gentílico “capixaba” são reconhecidos. Partidos e UFs de deputados são ignorados, conforme orientação do usuário; perfis, links e o sobrenome “Da Vitoria” também não determinam UF. Sem referência suficiente, o campo fica em branco.

Referências explícitas em entidades, como FECOMÉRCIO-SC e SEBRAE-SP, contam como menção ao estado. Isso não comprova o local do evento. “FIESC”, sem nome do estado ou sigla separada, não foi expandida. A cidade de Porto União é reconhecida mesmo na identificação da vice-prefeita, pois é uma cidade expressamente citada.

As demais menções permanecem na auditoria e no filtro de cidades, mas não geram contagem adicional no mapa nem mudam a UF principal quando um filtro é aplicado. O cadastro de cidades foi revisado para esta base; futuras cidades fora do dicionário exigem revisão, especialmente homônimos.

## Resultado da revisão

| Visão | Postagens | Com UF | UF em branco | Somente identificação política | Visualizações | Interações |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Do Programa | 211 | 183 | 28 | 4 | 275.285 | 5.448 |
| Sobre o Programa | 59 | 46 | 13 | 5 | 70.114 | 2.033 |

São **229 postagens com UF (84,8%)** e **41 em branco (15,2%)**. Das 41 em branco, nove apresentam apenas identificação política descartada e 32 não contêm referência geográfica reconhecível. Essa divisão serve à auditoria; os indicadores das duas visões continuam separados.

| UF | Estado | Do Programa | Sobre o Programa | Interações diretas | Interações indiretas |
| --- | --- | ---: | ---: | ---: | ---: |
| MG | Minas Gerais | 38 | 9 | 818 | 140 |
| RS | Rio Grande do Sul | 27 | 3 | 536 | 7 |
| SP | São Paulo | 21 | 9 | 834 | 1.010 |
| SC | Santa Catarina | 25 | 4 | 706 | 44 |
| AM | Amazonas | 19 | 4 | 621 | 32 |
| BA | Bahia | 15 | 3 | 318 | 31 |
| PB | Paraíba | 9 | 5 | 325 | 114 |
| ES | Espírito Santo | 7 | 6 | 573 | 92 |
| CE | Ceará | 10 | 3 | 74 | 11 |
| RJ | Rio de Janeiro | 6 | 0 | 83 | 0 |
| MA | Maranhão | 6 | 0 | 220 | 0 |

Os números representam postagens e interações informadas, não eventos, pessoas únicas ou cobertura territorial do programa. Valores ausentes continuam ausentes; as somas não estimam métricas faltantes.

## O que mudou na base

A comparação por identidade de postagem com o JSON anterior, importado em 2026-12-04, encontrou **13 postagens transferidas entre abas**: sete de Sobre o Programa para Do Programa e seis no sentido inverso. A versão anterior tinha 210 diretas e 60 indiretas; a atual tem 211 e 59. Nenhuma identidade foi acrescentada ou retirada do conjunto das duas abas. Foram encontradas 0 alterações nas quatro métricas por identidade.

As mudanças nos totais de cada visão decorrem da reorganização da fonte. O remapeamento geográfico altera a distribuição por UF, preservando os textos e os valores da planilha.

## Erros corrigidos no mapeamento

A comparação abaixo aplica o **critério anterior à base atual**, para separar o efeito da nova regra do efeito da mudança de aba. Antes, só nove cidades eram reconhecidas e uma postagem podia contar em várias UFs.

| Visão | Sem UF antes | Sem UF agora | Postagens com associação corrigida | Associações UF antes | Associações UF agora |
| --- | ---: | ---: | ---: | ---: | ---: |
| Do Programa | 65 | 28 | 42 | 149 | 183 |
| Sobre o Programa | 22 | 13 | 10 | 38 | 46 |

Exemplos conferidos no texto integral:

| Aba/linha atual | Problema anterior | Resultado revisado |
| --- | --- | --- |
| Base 19, 21 e 26 | Espírito Santo e Vitória ausentes do cadastro; Salvador posterior levava a BA | ES, pela primeira menção “Espírito Santo” |
| Base 18 e 22 | Belo Horizonte e Salvador geravam MG e BA | MG, pela primeira cidade “Belo Horizonte” |
| Base 54 | Florianópolis antecedia Belo Horizonte no dicionário; ambas entravam no mapa | MG, pois “BELO HORIZONTE” aparece primeiro no texto |
| Base 55, 68, 74, 97, 104 e 107 | São Luís não era reconhecida | MA |
| Base 92 e 111 | SP sem nome de cidade ficava fora | SP |
| Base 181 | Porto União não era reconhecida | SC |
| Notícia Programa 19 | São Paulo e Porto Alegre geravam SP e RS | SP, primeira referência |
| Notícia Programa 45 | BH não era reconhecida | MG |
| Base 66, 132, 147 e 150 | Só há UF de deputado/partido | Em branco |
| Notícia Programa 5 | “Da Vitoria” é sobrenome | Em branco |

## Postagens mantidas em branco

A lista completa contém texto integral e justificativa em [geography-audit.csv](../data/geography-audit.csv). Abaixo estão todas as linhas sem UF, para revisão direta na fonte.

### Base

| Linha | Motivo | Texto inicial |
| ---: | --- | --- |
| 4 | Sem referência suficiente | Câmara pelo Brasil |
| 13 | Sem referência suficiente | Câmara pelo Brasil - 30/09/25 |
| 23 | Sem referência suficiente | CÂMARA PELO BRASIL: AMPLIAÇÃO DA CODEVASF HOJE 26/03, ÀS 15H |
| 58 | Sem referência suficiente | CÂMARA PELO BRASIL, CID QUEIROZ REPÓRTER |
| 66 | Somente partido/UF de deputado | CÂMARA PELO BRASIL. ESCALA 6X1DEP. RUBENS PEREIRA JÚNIOR PT - MA |
| 81 | Sem referência suficiente | CÂMARA PELO BRASIL, MÔNICA DONATO JORNALISTA |
| 103 | Sem referência suficiente | Fim da escala 6x1: Paulo Pimenta destaca ampliação do debate no Câmara pelo Brasil - 15/05 #shorts |
| 119 | Sem referência suficiente | As mudanças nas regras do Microempreendedor Individual (MEI) e de enquadramento das micro e pequenas empresas [PLP 108/2021] vão ser debatidas em vári… |
| 125 | Sem referência suficiente | As mudanças nas regras do Microempreendedor Individual (MEI) e de enquadramento das micro e pequenas empresas [PLP 108/2021] vão ser debatidas em vári… |
| 132 | Somente partido/UF de deputado | ATUALIZAÇÃO DO MEI E DO SIMPLES, DEP. JORGE GOETTEN REPUBLICANOS - SC |
| 139 | Sem referência suficiente | CÂMARA PELO BRASIL ALFREDO COTAIT NETO PRESIDENTE DA CONFED. ASSOCIAÇÕES COMERCIAIS E EMPRESARIAIS DO BRASIL |
| 140 | Sem referência suficiente | CÂMARA PELO BRASIL. MODERNIZAÇÃO E AMPLIAÇÃO DO LIMITE DO MEI E DO SIMPLES NACIONAL. ROSE DEDEKIND, VICE-PRESIDENTE DA CONAMPE, (CONFEDERAÇÃO NACIONAL… |
| 141 | Sem referência suficiente | CÂMARA PELO BRASIL, COMBATE À MISOGINIA, RACHEL RIPANI REPRESENTANTE DO LEVANTE MULHERES VIVAS |
| 142 | Sem referência suficiente | CÂMARA pelo Brasil Comissão Especial sobre o Novo Enquadramento do Microempreendedor Individual (MEI) - PL 108/2021 |
| 145 | Sem referência suficiente | CÂMARA PELO BRASIL ANA CLÁUDIA COTAIT PRESIDENTE DO CONSELHO DA MULHER EMPREENDEDORA E DA CULTURA |
| 147 | Somente partido/UF de deputado | ATUALIZAÇÃO DO MEI E DO SIMPLES, DEP. DOMINGOS SÁVIO PL -MG |
| 149 | Sem referência suficiente | AS MUDANÇAS NAS REGRAS DO MICROEMPREENDEDOR INDIVIDUAL (MEI) E DE ENQUADRAMENTO DAS MICRO E PEQUENAS EMPRESAS [PLP 108/2021] VÃO SER DEBATIDAS EM VÁRI… |
| 150 | Somente partido/UF de deputado | CÂMARA PELO BRASIL DEP. JORGE GOETTEN REPUBLICANOS-SC |
| 152 | Sem referência suficiente | CÂMARA PELO BRASIL, COMBATE À MISOGINIA, DJAMILA RIBEIRO FILISOFA, PROFESSORA E ESCRITORA |
| 155 | Sem referência suficiente | CÂMARA PELO BRASIL. MODERNIZAÇÃO E AMPLIAÇÃO DO LIMITE DO MEI E DO SIMPLES NACIONAL. PABLO BITTENCOURT, ECONOMISTA-CHEFE DA FIESC |
| 156 | Sem referência suficiente | CÂMARA PELO BRASIL COMBATE À MISOGINIA RACHEL RIPANI REPRESENTANTE D OLEVANTE MULHERES VIVAS |
| 159 | Sem referência suficiente | CÂMARA PELO BRASIL. MODERNIZAÇÃO E AMPLIAÇÃO DO LIMITE DO MEI E DO SIMPLES NACIONAL. PAULO PEREIRA, MINISTRO DO EMPREENDEDORISMO, DA MICROEMPRESA E DA… |
| 161 | Sem referência suficiente | As mudanças nas regras do Microempreendedor Individual (MEI) e de enquadramento das micro e pequenas empresas [PLP 108/2021] vão ser debatidas em vári… |
| 172 | Sem referência suficiente | As mudanças nas regras do Microempreendedor Individual (MEI) e de enquadramento das micro e pequenas empresas [PLP 108/2021] vão ser debatidas em vári… |
| 184 | Sem referência suficiente | Câmara pelo Brasil: uma iniciativa que aproxima o Parlamento das realidades regionais - 19/06/2026 |
| 187 | Sem referência suficiente | Deputados comentam modernização do MEI e do Simples Nacional no Câmara pelo Brasil - 26/06/2026 |
| 193 | Sem referência suficiente | Modernização do MEI e do Simples Nacional - Comissão Novo Enquadramento do MEI - 06/07/26 |
| 212 | Sem referência suficiente | Câmara pelo Brasil discute a atualização do limite do faturamento do MEI e do Simples - 23/06/2026 |

### Notícia Programa

| Linha | Motivo | Texto inicial |
| ---: | --- | --- |
| 2 | Sem referência suficiente | O presidente da Câmara, Hugo Motta, lançou o programa Câmara pelo Brasil, que busca aproximar a Câmara dos Deputados de gestores estaduais e municipai… |
| 3 | Sem referência suficiente | O presidente da Câmara, @HugoMottaPB , lançou o programa Câmara pelo Brasil, que busca aproximar a Câmara dos Deputados de gestores estaduais e munici… |
| 4 | Sem referência suficiente | Câmara pelo Brasil: coordenador fala das expectativas do programa - 30/09/2025 #paineleletrônico |
| 5 | Sem referência suficiente | Deputado Da Vitoria explica como será coordenado o programa - Câmara pelo Brasil - 21/10/25 |
| 6 | Sem referência suficiente | Programa Câmara pelo Brasil quer ampliar diálogo do Legislativo com a sociedade - 20/10/25 |
| 7 | Sem referência suficiente | Câmara pelo Brasil: confira o 1º encontro do programa - 26/02/2026 #shorts |
| 8 | Sem referência suficiente | O presidente da Câmara, @hugomottapb , lançou o programa Câmara pelo Brasil, que busca aproximar a Câmara dos Deputados de gestores estaduais e munici… |
| 33 | Sem referência suficiente | Câmara pelo Brasil: porque a democracia não pode parar! |
| 34 | Somente partido/UF de deputado | Governo apresentará proposta para modernizar as regras do MEI, afirma ministro em reunião do programa Câmara pelo Brasil. O relator da proposta em aná… |
| 38 | Somente partido/UF de deputado | Governo apresentará proposta para modernizar as regras do MEI, afirma ministro em reunião do programa Câmara pelo Brasil. O relator da proposta em aná… |
| 43 | Somente partido/UF de deputado | Governo apresentará proposta para modernizar as regras do MEI, afirma ministro em reunião do programa Câmara pelo Brasil. O relator da proposta em aná… |
| 53 | Somente partido/UF de deputado | Está lançado o Câmara pelo Brasil! O objetivo do programa é aproximar a Câmara dos Deputados da população, dos gestores estaduais e municipais e das o… |
| 54 | Somente partido/UF de deputado | Está lançado o Câmara pelo Brasil! O objetivo do programa é aproximar a Câmara dos Deputados da população, dos gestores estaduais e municipais e das o… |

## Qualidade e rastreabilidade

| Visão | Sem visualizações | Sem curtidas | Sem comentários | Sem compartilhamentos | Sem URL navegável | Sem proposta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Do Programa | 10 | 67 | 67 | 0 | 69 | 55 |
| Sobre o Programa | 7 | 0 | 0 | 0 | 0 | 17 |

Não foram reconstruídos links numéricos, corrigidos códigos de propostas ou preenchidos indicadores ausentes. A data é a da publicação, não a da coleta das métricas.

- Fonte atual: `Z:\Fale Conosco\Camara_Pelo_Brasil.xlsx`; SHA-256 `8c6deaae3c3d36f24f3b025b578d2ffda32cab724e4aedb51a2823de8db618c4`.
- Fonte anterior: SHA-256 `c8836be118472026285f44de007e2fae9764c65f69006fcc98b7777d3baacd0d`.
- Período das publicações: 30/09/2025 a 06/07/2026.
- Cada registro conserva aba, linha, identidade, descrição integral, primeira evidência e demais menções.
- O arquivo `tests/fixtures/geography-review.json` registra as 217 expectativas revisadas por assinatura do texto; os testes conferem as 270 postagens.
- Reconciliação independente: todos os textos e as quatro métricas comparados linha a linha com o XLSX; assinatura da cópia local conferida.
- Verificação de contagem: a soma das postagens por UF corresponde às postagens com UF, sem duplicação entre estados.
- Cadastro geográfico: [Vitória/ES — IBGE](https://www.ibge.gov.br/cidades-e-estados/es/vitoria.html), [São Luís/MA — IBGE](https://www.ibge.gov.br/cidades-e-estados/ma/sao-luis) e [Porto União/SC — mapa municipal IBGE](https://geoftp.ibge.gov.br/cartas_e_mapas/mapas_municipais/colecao_de_mapas_municipais/2022/SC/porto_uniao/A0_4213609_MM.pdf).
