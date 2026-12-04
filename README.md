# Câmara Pelo Brasil — Dashboard Analítico

Dashboard analítico desenvolvido para transformar dados do programa **Câmara Pelo Brasil** em informações claras, acessíveis e relevantes para o cidadão.

O projeto combina **análise de dados, storytelling, visualização interativa e design institucional**, permitindo explorar os principais indicadores e padrões do programa de forma simples, intuitiva e visualmente organizada.

## Objetivo

O projeto tem como objetivo aproximar os dados públicos do cidadão.

Em vez de apresentar apenas tabelas e números, o dashboard organiza os dados em uma narrativa visual que permite compreender:

- O panorama geral do programa;
- Sua distribuição pelo território brasileiro;
- Principais indicadores e tendências;
- Comparações relevantes;
- Destaques identificados nos dados;
- Notícias e informações relacionadas ao programa.

## Estrutura

O dashboard está organizado em duas áreas principais:

### Câmara Pelo Brasil

Área dedicada à análise dos dados do programa, utilizando indicadores, gráficos, rankings, distribuições e outras visualizações que ajudam a contextualizar as informações.

### Notícias

Área destinada à apresentação de notícias e conteúdos relacionados ao programa, organizada para facilitar o acesso e a compreensão das informações.

## Princípios do projeto

O desenvolvimento do dashboard segue alguns princípios fundamentais:

**Clareza**  
Informações apresentadas de forma simples, mesmo para usuários sem conhecimento técnico em análise de dados.

**Storytelling de dados**  
Cada visualização possui uma função dentro da narrativa e busca responder a uma pergunta específica.

**Rigor analítico**  
Os indicadores e visualizações são construídos a partir dos dados disponíveis, evitando interpretações ou informações não sustentadas pela base.

**Simplicidade**  
A interface prioriza as informações mais relevantes, evitando excesso de gráficos, filtros e elementos visuais.

**Manutenibilidade**  
A arquitetura foi pensada para permitir atualizações futuras dos dados sem a necessidade de reconstruir toda a aplicação.

**Design institucional**  
A identidade visual utiliza como referência o material fornecido para o projeto, adaptando seus princípios visuais à experiência de um dashboard digital.

## Arquitetura

O projeto busca manter uma separação clara entre:

```text
Dados
  ↓
Tratamento
  ↓
Métricas
  ↓
Visualizações
  ↓
Interface
```

Essa organização facilita a manutenção, atualização e evolução do dashboard.

## Tecnologias

As tecnologias utilizadas no projeto estão documentadas no `package.json` e na estrutura da aplicação.

A arquitetura prioriza:

- Componentização;
- Reutilização de código;
- Visualizações interativas;
- Responsividade;
- Separação entre dados e apresentação;
- Facilidade de manutenção.

## Atualização dos dados

O projeto foi estruturado para permitir a atualização futura da base de dados.

As instruções para substituição, tratamento e atualização dos dados estão disponíveis na documentação do projeto.

## Execução local

Clone o repositório:

```bash
git clone <URL_DO_REPOSITORIO>
```

Entre na pasta:

```bash
cd <NOME_DO_PROJETO>
```

Instale as dependências:

```bash
npm install
```

Execute o projeto:

```bash
npm run dev
```

Depois, acesse a URL indicada pelo ambiente de desenvolvimento.

## Projeto

Este projeto foi desenvolvido com foco em **dados públicos, transparência, acessibilidade da informação e comunicação de dados para o cidadão**.

Mais do que apresentar números, a proposta é transformar dados em **informação compreensível e útil para a sociedade**.
