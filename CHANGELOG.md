# Changelog

## v2.0 · dezembro de 2026 (modular)

### Fase 1: correções rápidas
* Link do GitHub definitivo (https://github.com/SantsGil).
* Metadados de SEO: description, canonical, Open Graph, Twitter Cards e JSON-LD (Person + projeto Voz Sem Alvo).
* Favicon (SVG, PNG 32 px e ícone para iPhone) com o símbolo Odo na paleta do site.
* Imagem de compartilhamento `og-cover.jpg` (1200 × 630) capturada do próprio topo do site.
* `theme-color` acompanha as 4 cores de fundo e o alto contraste.
* Lightbox sem `<img src="">`; títulos dos diálogos nunca vazios.

### Fase 2: mídia
* 87 recursos em Base64 (7,5 MB) extraídos; 51 fotos com inventário para curadoria.
* Pipeline WebP sem EXIF, com `thumbs/` (média de 35 KB) e `full/` (18% menor que os originais, nunca maior).
* Sprites em WebP sem perdas; cursor RGB redesenhado em SVG (os 138 KB de quadros PNG saíram).

### Fase 3: refatoração
* Dados em `data/albuns.json`, `data/projetos.json` e `data/trajetoria.json`.
* CSS em 4 arquivos, 5 `:root` unidos em 1, 78 seletores mortos removidos, `!important` de 15 para 8 (todos de acessibilidade), fontes locais inexistentes removidas. Estilo calculado de cada elemento conferido contra a v1.
* JavaScript em 15 ES Modules, sem `innerHTML`; galeria carrega a foto grande só ao abrir; foco preso no Lightbox e no modal de projetos.
* Reflow: sem rolagem horizontal em 320 px, inclusive com texto a 150%.

### Fases 4 e 5: segurança, LGPD e feedback
* `netlify.toml` com CSP estrita para o portfólio, CSP própria para o painel, cabeçalhos de segurança e cache.
* Contato protegido contra coleta automática.
* Seção Feedback (Netlify Forms) com nota, mensagem e identificação opcional.
* Consentimento prévio, modal Privacidade & Cookies, telemetria condicional (GA4 e Clarity) com eventos personalizados.
* Página 404, robots.txt e sitemap.xml.

## v1.0 (monólito)
Prototipação visual, identidade Cyberfavela, barra de acessibilidade, carrossel, galeria embutida e engine Canvas 2D.
