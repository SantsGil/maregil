# Portfólio Cyberfavela · Gil Santana

URL de produção: https://maregil.netlify.app
Autor: Gil Santana · Analista de Sistemas | Suporte Técnico e Dados | Fotógrafo Documental
**Versão da arquitetura:** 2.0 (modular)

## 1. Visão geral

Site de portfólio pessoal com estética Cyberfavela (paletas Água, Caatinga, Terra e Palha). Reúne apresentação profissional, projetos de tecnologia e comunicação crítica (como a campanha Voz Sem Alvo / ESPOCC), atuação voluntária (TETO Brasil), galeria fotográfica documental, um espaço cultural interativo e uma arte em Canvas 2D (hélice cósmica afro-brasileira) que acompanha a rolagem.

Feito sem frameworks: HTML5 semântico, CSS3 com design tokens, JavaScript em ES Modules e dados em JSON. Acessibilidade alinhada à WCAG 2.1 AA e ao Guia de Boas Práticas para Acessibilidade Digital (gov.br).

## 2. Stack e decisões de arquitetura

* **Interface:** HTML5 semântico, CSS3 em 4 arquivos com variáveis (custom properties), JavaScript vanilla (ES Modules) e Canvas 2D (`js/cosmic-helix.js`).
* **Dados:** `data/albuns.json`, `data/projetos.json` e `data/trajetoria.json`. O conteúdo fica separado do código.
* **Mídia:** WebP em duas resoluções (`thumbs/` para a grade e `full/` só ao abrir a foto), gerado por `scripts/otimizar_albuns.py`.
* **Hospedagem:** Netlify, com segurança e cache declarados em `netlify.toml`.

### Estrutura

```text
portfolio-gil-santana/
├── index.html               HTML enxuto, sem Base64 (64 KB; antes 7,95 MB)
├── 404.html                 página de erro no visual do site
├── painel-voz-sem-alvo.html painel completo da campanha (aberto pelo resumo em Projetos)
├── netlify.toml             CSP, cabeçalhos de segurança, cache e bloqueio de pastas internas
├── robots.txt, sitemap.xml
├── css/
│   ├── tokens.css           um único :root (antes eram 5)
│   ├── base.css             fundação, cabeçalho legado, hero, painéis e Sobre
│   ├── components.css       carrossel, modal, abas, lightbox, galeria, TETO, Universo, cursores, selos
│   └── sections.css         camada Cyberfavela, cores de fundo, ajustes da v2, LGPD e Feedback
├── js/
│   ├── main.js              ponto de entrada (type="module")
│   ├── utils.js             utilitários e criação segura de elementos (sem innerHTML)
│   ├── a11y.js              tamanho do texto, contraste, pausa de animações, cor de fundo
│   ├── nav.js               menu no nome, atalhos eMAG, Ajustes, Ver só arte, seção atual
│   ├── gallery.js           álbuns via JSON e Lightbox com foco preso
│   ├── carousel.js          projetos via JSON, filtros e modal de detalhes
│   ├── trajetoria.js        competências, formação e trajetória via JSON
│   ├── universo.js          painel Universo Cultural
│   ├── cosmic-helix.js      engine Canvas 2D (pausa com a aba inativa)
│   ├── cursor.js            cursores Future, RGB (SVG gerado) e padrão
│   ├── contato.js           email, telefone e WhatsApp montados no navegador
│   ├── consent.js           consentimento LGPD e modal Privacidade & Cookies
│   ├── telemetry.js         GA4 e Clarity só depois do aceite
│   ├── feedback.js          formulário com Netlify Forms
│   └── tema-inicial.js      aplica a cor salva antes do primeiro desenho
├── data/                    albuns.json, projetos.json, trajetoria.json
├── assets/
│   ├── icons/               favicon, ícones das competências, glifos Adinkra, camadas da mandala
│   ├── cursors/             cursor Future
│   ├── sprites/             pixel art do Universo (WebP sem perdas)
│   └── img/                 perfil, og-cover, projetos (SVG), albuns/<album>/{thumbs,full}, teto/{thumbs,full}
├── scripts/
│   ├── extrair_base64.py    extração única do monólito antigo
│   ├── otimizar_albuns.py   pipeline WebP + data/albuns.json (use sempre que mudar fotos)
│   ├── albuns-config.json   título, descrição, link e capa de cada álbum
│   └── conversao/           registro da conversão v1 para v2 (não rodar de novo)
├── originais/               fotos originais extraídas (fora do Git; guarde o backup)
├── inventario-fotos.csv     curadoria das fotos
└── docs/                    roteiro de QA, métricas e links UTM
```

### Como testar no computador

Os módulos e os arquivos JSON não funcionam abrindo o `index.html` com dois cliques (o navegador bloqueia por segurança). Use um servidor local:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## 3. Como adicionar ou atualizar fotos

1. Guarde os originais fora do repositório ou em `originais/albuns/<album>/` (essa pasta não vai para o Git).
2. No `inventario-fotos.csv`, preencha uma linha por foto: `album`, `arquivo_gerado` (caminho do original), `texto_alt_atual`, `legenda_atual`, `autoral_ou_copia` (`autoral`, `terceiro` ou `remover`), `credito` e `ano`.
3. Rode `python3 scripts/otimizar_albuns.py` (precisa de Pillow).
4. Confira os arquivos em `assets/img/albuns/<album>/thumbs/` e `full/` e os textos em `data/albuns.json`.
5. Teste com o servidor local e abra a foto no Lightbox.

Para criar ou renomear um álbum, edite `scripts/albuns-config.json`. Fotos marcadas como `terceiro` mostram o crédito na grade e no Lightbox.

**[VALIDAR] Curadoria pendente:** as 51 fotos estão com `autoral_ou_copia` em branco. O site continua mostrando todas até você marcar.

## 4. Acessibilidade

* Links de salto (Alt + 1 conteúdo, Alt + 2 menu, Alt + 4 rodapé), seguindo o padrão eMAG.
* Painel de Ajustes: texto de 100% a 150%, alto contraste, pausa de animações, 4 cores de fundo e 3 cursores, com as escolhas salvas no navegador.
* `prefers-reduced-motion` respeitado; a arte pausa sozinha quando a aba fica inativa.
* Lightbox, modal de projetos, painel Universo e modal de Privacidade com foco preso, Esc para fechar e retorno do foco ao botão de origem.
* Alvos de toque de 44 × 44 px, contraste mínimo de 4,5:1 em todas as cores, sem rolagem horizontal em 320 px mesmo com texto a 150%.

## 5. Segurança, telemetria ética e LGPD

* **Sem `innerHTML`:** a interface é montada com `createElement` e `textContent` (`h()` em `js/utils.js`).
* **Contato protegido:** o HTML não traz email nem telefone em texto puro; `js/contato.js` monta os links no navegador.
* **Feedback:** Netlify Forms com envio assíncrono, campo isca contra robôs, mensagem de até 600 caracteres e identificação opcional.
* **Métricas só com consentimento (consentimento prévio):** GA4 e Microsoft Clarity só são carregados depois de "Aceitar métricas", e só depois da abertura. "Apenas essenciais" tem o mesmo peso visual. Sinais GPC e Do Not Track valem como recusa. Revogar apaga os cookies das ferramentas e recarrega a página.
* **Mascaramento:** o formulário tem `data-clarity-mask="true"`. No painel do Clarity, use o modo Strict ou Balanced.
* **Cabeçalhos HTTP:** CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy e HSTS em `netlify.toml`.
* **Fotos sem EXIF:** o pipeline remove GPS, modelo do aparelho e data.

### Para ligar as métricas

1. Crie as contas gratuitas no Google Analytics 4 e no Microsoft Clarity.
2. Cole os IDs no topo de `js/telemetry.js` (`GA4_ID` e `CLARITY_ID`). Com os dois vazios, nada é carregado e o aviso de privacidade não aparece.
3. Publique e faça o checklist de `docs/qa.md`.

## 6. Performance: antes e depois

Medido com Lighthouse 12 (celular com rede e processador simulados; computador sem limitação), mesmo servidor local para as duas versões. As fontes do Google foram bloqueadas no ambiente de medição, igualmente nas duas versões.

| Métrica | Antes (monólito Base64) | Depois (modular + WebP) | Ganho |
|---|---|---|---|
| Tamanho do index.html | 7,95 MB | 64 KB | 99% menor |
| Peso total da primeira visita | 7.760 KiB | 752 KiB | 90% menor |
| Lighthouse Desempenho (celular) | 32 | 88 a 93 (pico isolado de 76) | +56 |
| Lighthouse Desempenho (computador) | 56 | 98 a 99 | +43 |
| Lighthouse Acessibilidade | 97 | 100 | +3 |
| Lighthouse Boas Práticas | 96 | 100 | +4 |
| Lighthouse SEO | 91 | 100 | +9 |
| Primeira pintura (celular) | 40,2 s | 2,1 a 2,5 s | |
| Maior pintura (celular) | 40,7 s | 2,3 a 3,1 s | |

O desempenho no celular varia por causa da abertura animada no processador lento simulado. O próximo ganho viria de uma qualidade adaptativa da arte em aparelhos lentos.

## 7. Changelog

Veja `CHANGELOG.md`.
