# Validação da entrega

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
