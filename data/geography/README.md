# Malha do Brasil por UF

Fonte: Serviço de Dados do IBGE, obtido em 4 de dezembro de 2026.

- [Malha simplificada em GeoJSON](https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo+json&qualidade=minima&intrarregiao=UF), armazenada em `br-uf.geojson`.
- [Nomes, siglas e códigos das UFs](https://servicodados.ibge.gov.br/api/v1/localidades/estados), armazenados em `states.json`.
- [Documentação das malhas do IBGE](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3).

`node scripts/build-map.mjs` projeta as coordenadas em Mercator e gera os caminhos SVG de `src/data/brazil-states.js`. O mapa funciona localmente, sem consultar serviços externos durante o uso do painel.

Os dados de postagens e interações vêm da planilha do projeto. Cada postagem conta uma vez por UF mencionada nas cidades reconhecidas; uma postagem com cidades de UFs diferentes pode aparecer em mais de uma UF. Engajamento é o total de curtidas, comentários e compartilhamentos informados. A ausência de métricas não é convertida em zero. A cor apresenta o volume absoluto de interações informadas.
