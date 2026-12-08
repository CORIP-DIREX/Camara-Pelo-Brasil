# Câmara pelo Brasil — painel de comunicação

Projeto completo para abrir no VS Code. Contém exatamente duas abas principais: **Do Programa** e **Sobre o Programa**. A planilha original e os dados já processados estão incluídos; não há dados fictícios na aplicação.

O painel descreve **publicações nas redes sociais**, que são a unidade de análise disponível. Não estima pessoas únicas, eventos realizados ou municípios atendidos. As cidades são identificadas como **menções explícitas nos textos**. A metodologia também pode ser consultada dentro da interface.

A navegação e os filtros compartilham uma ilha que acompanha a rolagem. Use **Filtros** para abrir ou recolher as caixas. Cada caixa permite marcar várias opções: as escolhas de uma mesma caixa são somadas, e os filtros de caixas diferentes são combinados. Os indicadores, gráficos, mapa, ranking e exportação CSV acompanham a seleção. As duas visões mantêm filtros e totais próprios na mesma ilha.

O build publica os estilos e módulos em uma pasta identificada pelo conteúdo da versão. Isso evita misturar o HTML novo com arquivos da interface anterior que ainda estejam em cache. O GitHub Actions executa os testes antes de publicar.

## Mapa de engajamento por UF

O mapa usa a malha das 27 UFs do IBGE e acompanha os filtros do painel. Tons mais escuros indicam um total maior de curtidas, comentários e compartilhamentos informados. Passe o mouse ou toque em um estado para consultar postagens e engajamento; pelo teclado, use Tab para entrar no mapa e as setas para navegar.

Clique ou toque em uma UF (ou pressione Enter com o estado em foco) para exibir no ranking apenas as publicações daquele estado, mantendo os filtros de período, rede, cidade e proposta. O estado permanece selecionado enquanto esses filtros mudam. Para voltar ao ranking geral da seleção, clique novamente na UF, use Escape no mapa ou remova a indicação do estado no ranking.

Cada postagem conta em uma única UF: a primeira referência geográfica da descrição, seja estado, sigla ou cidade convertida em UF. Partidos e UFs de deputados são ignorados. Sem referência suficiente, a UF fica em branco e a postagem fica fora do mapa. A UF e o trecho usado na classificação aparecem no detalhe e no CSV exportado. A auditoria integral é regenerada em `data/geography-audit.csv`. Estados sem postagens, métricas ausentes e engajamento zero têm tratamentos distintos. A fonte geográfica e a geração do SVG estão em [data/geography/README.md](data/geography/README.md).

## Executar no VS Code

Requisito para visualizar: **Node.js 22 ou superior**, com npm, e um navegador atualizado. Abra esta pasta (`dashboard`) no VS Code e use o terminal integrado:

```sh
npm run dev
```

Abra **http://127.0.0.1:4173**. Para encerrar, pressione `Ctrl+C` no terminal. No Windows, também é possível executar `INICIAR.cmd`.

**Não é necessário instalar dependências JavaScript.** O servidor, o build e os testes usam apenas módulos nativos do Node.js. `npm install` é opcional e não adiciona bibliotecas. O dashboard já funciona com o JSON incluído, sem Python e sem conexão à internet. Não abra `index.html` por duplo clique: módulos e leitura de JSON exigem um servidor HTTP.

Se a porta estiver ocupada, no PowerShell:

```powershell
$env:PORT = '4180'
npm run dev
```

O servidor aceita conexões somente de `127.0.0.1`. Ele é uma ferramenta local de desenvolvimento, não um servidor público de produção. Não é necessário conta, token ou chave de API.

## Tecnologias e organização

- HTML semântico, CSS responsivo e JavaScript em módulos ES.
- Componentes reutilizáveis e funções puras para agregações e filtros.
- Gráficos de barras construídos com HTML/CSS, com rótulos acessíveis e valores explícitos.
- Node.js: servidor local, build estático e testes.
- Python 3.10+ e openpyxl: **somente para atualizar a planilha**, com leitura tipada de datas e números.

Não há framework de interface ou biblioteca de gráficos para instalar. Essa escolha mantém a aplicação pequena e facilita sua manutenção para o volume fornecido. Navegadores precisam suportar módulos ES, `dialog` e `Map.groupBy`; use versões recentes de Chrome, Edge, Firefox ou Safari.

```text
dashboard/
├── README.md
├── INICIAR.cmd
├── package.json
├── requirements.txt
├── index.html
├── .vscode/tasks.json
├── assets/mark.svg                 # Símbolo vetorial próprio, sem usar a imagem do SVG de referência
├── data/
│   ├── source/Camara_Pelo_Brasil.xlsx # Cópia intacta da planilha fornecida
│   ├── config/source.json          # Arquivo, abas e destino da importação
│   ├── config/places.json          # Dicionário revisável de cidades citadas
│   └── quality-report.json         # Diagnóstico gerado na importação
├── public/
│   ├── config.json                 # Fontes JSON lidas pelo navegador
│   └── data/
│       └── dashboard.json          # Gerado a partir do XLSX; não editar manualmente
├── src/
│   ├── app.js                      # Estado, navegação e eventos
│   ├── components/                 # Filtros, cards, listas, ícones e diálogos
│   ├── pages/                      # Comunicação direta e repercussão
│   ├── charts/                     # Barras mensais, redes e cidades
│   ├── data/                       # Métricas, filtros e seleção por visão
│   ├── services/data.js            # Carregamento e validação das duas fontes
│   ├── utils/format.js             # Formatação, escape e CSV
│   └── styles/main.css             # Design, responsividade e impressão
├── scripts/                        # Importação, conferência, servidor e build
├── tests/                          # Métricas, integridade, notícias e importador
├── docs/
│   ├── ANALISE_DOS_DADOS.md         # Análise exploratória e decisões anteriores à implementação
│   ├── CONTRATO_DE_DADOS.md         # Esquema, transformações e fórmulas
│   └── VALIDACAO.md                 # Evidências da verificação da entrega
└── dist/                           # Versão de produção já gerada
```

Fluxo: **XLSX original → transformação Python → JSON validado → métricas → gráficos/componentes → interface**. Os valores dos indicadores não são inseridos manualmente nos componentes.

## Atualizar a planilha

Para usar uma planilha de outra pasta do computador ou de uma unidade de rede, copie `data/config/source.local.example.json` para `data/config/source.local.json` e preencha `workbook` com o caminho completo. Essa configuração é local e não é enviada ao GitHub. Opcionalmente, informe `python` nesse arquivo para escolher um executável; a variável `PYTHON` tem prioridade.

Com a fonte local configurada, `npm run data:update` lê esse arquivo, valida as abas e colunas e atualiza os dados do painel. Após a validação, mantém uma cópia idêntica da planilha em `data/source/Camara_Pelo_Brasil.xlsx` para conferência e reprodução da versão publicada. O arquivo externo é apenas lido. Se o caminho estiver indisponível ou a planilha for inválida, a importação falha sem usar silenciosamente a base antiga. Para uma importação pontual, `npm run data:update -- --source "C:\Dados\Outra_base.xlsx"` tem prioridade sobre a configuração local.

Depois da importação, execute as verificações e publique os arquivos atualizados no repositório. O GitHub Pages recebe os dados importados; não acessa diretamente a unidade de rede do computador.

Instale Python 3.10+ e, uma única vez, a dependência de importação:

```sh
python -m pip install -r requirements.txt
```

No Windows, se o executável for `py`, use `py -3 -m pip install -r requirements.txt`. Em Linux/macOS, geralmente é `python3`. Uma opção é instalar em ambiente virtual; se usar um, ative-o antes de executar a importação e defina `PYTHON` para seu executável quando necessário.

1. Guarde um backup da fonte anterior.
2. Substitua `data/source/Camara_Pelo_Brasil.xlsx` pelo novo arquivo. **Não altere a estrutura só para atender ao painel.** Se o caminho do arquivo mudar, ajuste a configuração da fonte. O vínculo com o relatório segue a posição das abas do Excel, independentemente de seus nomes.
3. A **primeira aba do Excel** alimenta **Do Programa** e a **segunda** alimenta **Sobre o Programa**. Atualmente elas se chamam `Base` e `Notícia Programa`. Renomear uma aba não muda seu destino; reordená-las muda o destino. Abas posteriores não alimentam o relatório. Mantenha cabeçalhos na linha 1 e registros a partir da linha 2. As dez colunas obrigatórias são:

```text
Data | Rede | Rede Local Post | Post - Descrição | Post - Link | Proposta |
Visualização | Curtida | Comentário | Compartilhamento
```

4. Use datas reais do Excel, `AAAA-MM-DD` ou `DD/MM/AAAA`; indicadores numéricos inteiros e não negativos; `-` ou célula vazia para valores ausentes. Zero significa um zero efetivamente informado. Fórmulas e erros do Excel são rejeitados: forneça valores calculados para evitar caches desatualizados.
5. Execute:

```sh
npm run data:update
npm test
python scripts/verify_data.py
```

6. Confira `data/quality-report.json`, abra o painel e recarregue a página. Se a versão publicada usar `dist/`, gere um novo build.

O importador mantém os originais, valida a estrutura, rejeita indicadores inválidos e identidades de publicações repetidas. Uma falha não substitui o JSON anterior. Ele aceita colunas em outra ordem, exige cabeçalhos únicos e ignora colunas adicionais; as colunas extras continuam no XLSX original. Linhas totalmente vazias são ignoradas e registradas no diagnóstico. Não são removidas publicações por texto repetido em redes distintas.

O lançamento de Python tenta `py -3` e `python` no Windows, `python3` e `python` nos demais sistemas. Para escolher outro executável no PowerShell:

```powershell
$env:PYTHON = 'C:\caminho\para\python.exe'
npm run data:update
```

O classificador em `scripts/geography.py` reconhece as 27 UFs e ordena as referências pela posição no texto. Para expandir o reconhecimento de cidades, revise `data/config/places.json`, acrescente somente nomes e aliases inequívocos e execute a importação novamente. Não use UF de parlamentares como local do evento. Esse dicionário não é um cadastro de presença do programa.

## As duas visões do Programa

- **Do Programa** usa exclusivamente as linhas da primeira aba do Excel (atualmente `Base`): publicações produzidas diretamente no âmbito do Câmara pelo Brasil. Inclui indicadores, distribuição mensal e por rede, mapa por UF, ranking geográfico e exploração das publicações.
- **Sobre o Programa** usa exclusivamente as linhas da segunda aba do Excel (atualmente `Notícia Programa`): postagens indiretas que citam, comentam ou repercutem o Programa. Apresenta um panorama mais simples com os mesmos três indicadores, distribuição mensal, interações por rede e lista ordenada por engajamento.

A classificação entre as visões vem da posição da aba da planilha. As duas abas usam o mesmo critério geográfico: primeira referência válida, sem partidos ou UFs de deputados, e UF em branco quando não identificada. Cada linha é uma publicação; textos iguais e redes diferentes não reduzem sua contagem. As duas visões aplicam as mesmas fórmulas e mantêm filtros independentes de período, rede, cidade e proposta. A busca da segunda aba também filtra seus indicadores e gráficos. Trocar de aba preserva a seleção de cada visão.

Publicações são contagens de registros; visualizações somam valores informados; interações somam curtidas, comentários e compartilhamentos conhecidos. Ausências permanecem ausências, e zero informado continua sendo zero. Os gráficos mensais e de redes mantêm os demais filtros para permitir comparação. Os períodos disponíveis são calculados a partir dos registros de cada visão.

Para atualizar, edite a aba correspondente da planilha e execute `npm run data:update`. O carregamento analítico usa apenas `public/data/dashboard.json`; a antiga configuração editorial em `public/data/news.json` não alimenta os indicadores nem substitui as publicações da planilha. As exportações CSV identificam a visão, o engajamento informado e a aba/linha de origem.

## Build e produção

```sh
npm run build
npm run preview
```

O build copia a interface, os assets e os dados públicos para `dist/`. A prévia usa a mesma porta padrão, portanto encerre `npm run dev` antes. Publique o **conteúdo** de `dist/` em hospedagem estática. Nenhum serviço foi publicado automaticamente nesta entrega.

Os caminhos são relativos, permitindo hospedagem sob uma subpasta. O build não reimporta o XLSX automaticamente: execute `npm run data:update` primeiro quando a planilha mudar. Para trocar as fontes normalizadas, ajuste `public/config.json`; preserve o contrato em `docs/CONTRATO_DE_DADOS.md`. Fontes remotas precisam permitir CORS. As duas coleções são carregadas juntas uma vez ao abrir a página, sem atualização periódica automática.

`dist/` já está incluído. Para publicar versões sucessivas, substitua o diretório da hospedagem por completo; isso evita manter assets antigos que você removeu do projeto.

## Verificações e manutenção

```sh
npm test
python -m unittest discover -s tests -p "test_*.py"
python scripts/verify_data.py
```

Os testes JavaScript cobrem agregações, ausência versus zero, filtros combinados, intervalos sem registros, múltiplas cidades, separação entre comunicação direta e repercussão, filtros independentes e validação de links/textos. Os testes Python cobrem o importador. A conferência independente compara cada publicação e seus quatro indicadores com o XLSX e verifica a assinatura SHA-256.

O teste com totais históricos da primeira entrega só é aplicado quando a assinatura da fonte é a mesma; ele é ignorado após uma atualização legítima. As verificações gerais continuam válidas. Depois de atualizar a base, revise as observações históricas de `docs/ANALISE_DOS_DADOS.md`; esse documento não é reescrito automaticamente.

Manutenção sugerida: versionar o projeto, revisar o relatório de qualidade em toda atualização, testar seleção vazia e dados ausentes, conferir desktop/celular e manter as duas abas. O código escapa textos de origem, admite somente links HTTP(S) e protege a exportação CSV contra interpretação de textos como fórmulas. A disponibilidade externa dos links não é monitorada.

Os resultados da revisão de 08/12/2026, as correções por UF e os casos em branco estão em [Análise dos dados](docs/ANALISE_DOS_DADOS.md). As evidências de execução estão em [Validação](docs/VALIDACAO.md).
