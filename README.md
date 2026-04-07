# EdTech Frontend Test

Landing page responsiva para um teste tecnico de frontend em uma EdTech.
O projeto foi desenvolvido com HTML5, CSS e JavaScript Vanilla, seguindo o layout
fornecido e mantendo as interacoes principais sem frameworks de UI.

## Como rodar

Instale as dependencias:

```powershell
npm.cmd install
```

Rode em modo desenvolvimento, com build automatico e live reload:

```powershell
npm.cmd run dev
```

Acesse:

```text
http://localhost:4173
```

Para gerar a versao minificada:

```powershell
npm.cmd run build
```

Para servir a build gerada sem watch:

```powershell
npm.cmd run serve
```

## Decisoes tecnicas

- Stack: HTML5, CSS e JavaScript Vanilla, sem React, Vue, Bootstrap, Tailwind
  ou frameworks semelhantes.
- Build: usei `esbuild` para manter os arquivos fonte separados durante o
  desenvolvimento e entregar `1 CSS` e `1 JS` minificados em `dist/`.
- Servidor local: o projeto inclui um servidor Node simples para rodar em
  `localhost`, com live reload no modo dev e suporte a `Range requests` para o
  player de audio.
- Slider: usei `Swiper` apenas nos carrosseis, porque o guia permitia plugin
  para esse tipo de componente e ele resolve bem loop, navegacao e acessibilidade
  basica.
- Atividades: a atividade discursiva e a objetiva foram implementadas do zero,
  com estado persistido em `sessionStorage`.
- Midia: o player de video usa poster customizado e injeta o iframe do YouTube
  no clique; o player de audio usa `<audio>` nativo por baixo e uma interface
  customizada por cima.
- Hero: a ilustracao do dashboard foi mantida em SVG para permitir animacoes
  leves diretamente nos elementos do grafico, sem JavaScript extra e respeitando
  `prefers-reduced-motion`.
- CSS: os estilos foram separados por responsabilidade, com arquivos globais
  para base/layout e arquivos por secao para facilitar revisao.

## Funcionalidades

- Hero responsiva com CTA e efeito visual no background.
- Player de video funcional com embed do YouTube.
- Bloco de imagem lateral com texto.
- Slider de imagens com navegacao, bullets, hover, disabled e foco visivel.
- Cards interativos em carrossel com destaque do card ativo.
- Player de audio custom com play/pause, seek, volume, mute e velocidade de reproducao.
- Atividade discursiva com resposta, feedback, edicao e persistencia em `sessionStorage`.
- Atividade objetiva com checkbox, alternativa correta, feedback positivo/negativo e persistencia.
- FAQ em accordion com `<details>`/`<summary>` e comportamento de um item aberto por vez.
- Footer com ano atual preenchido via JavaScript.

## Nota de UX

Na secao de cards interativos, optei por ajustar um ponto do fluxo em relacao
ao Figma. No layout de referencia, o usuario precisava clicar no card lateral
para centraliza-lo e depois clicar em `Abrir` para ver o conteudo. Na
implementacao, ao clicar em um card lateral, ele ja e centralizado com o texto
aberto.

Essa escolha reduz um passo da interacao, deixa o comportamento mais direto no
desktop e no mobile, e preserva a intencao visual da secao: destacar o card ativo
e revelar seu conteudo.

## Estrutura

```text
.
|-- assets/
|   |-- icons/
|   |-- images/
|   `-- media/
|-- dist/
|   |-- app.min.css
|   `-- app.min.js
|-- scripts/
|   |-- activities/
|   |-- components/
|   |-- utils/
|   |-- app.js
|   `-- main.js
|-- styles/
|   |-- sections/
|   |-- app.css
|   |-- base.css
|   |-- components.css
|   |-- layout.css
|   |-- reset.css
|   |-- sections.css
|   |-- tokens.css
|   `-- utilities.css
|-- tools/
|   |-- build.mjs
|   |-- dev.mjs
|   `-- server.mjs
|-- index.html
|-- package.json
`-- README.md
```

## Observacoes

- O projeto deve ser aberto via `localhost`, nao diretamente por `file://`, para
  garantir o funcionamento correto do embed do YouTube e do seek do audio.
- O conteudo textual segue o material de referencia do teste, com textos
  placeholder onde o layout original tambem utiliza Lorem Ipsum.
