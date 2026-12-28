# Portfólio · Gil Santana

🌐 **Acesse em produção:** [maregil.netlify.app](https://maregil.netlify.app)  
💼 **LinkedIn:** [linkedin.com/in/gilsants](https://www.linkedin.com/in/gilsants/)  
👤 **Autor:** Gil Santana — Analista de Sistemas (ADS) · Graduando em Gestão de TI · Fotógrafo Documental  
📦 **Versão atual:** `2.0` (Arquitetura Modular)

---

## 1. Sobre o projeto

Este portfólio é um projeto vivo que conecta **tecnologia, comunicação crítica, fotografia documental e memória afro-brasileira e indígena**.

Ele nasceu originalmente como **produto de conclusão de curso na ESPOCC (Escola Popular de Comunicação Crítica)** e evoluiu como continuidade prática da minha graduação em **Análise e Desenvolvimento de Sistemas (ADS)** — agora também orientado pela minha formação em andamento em **Gestão da Tecnologia da Informação (Gestão de TI)**, com foco em governança, performance, acessibilidade, segurança e boas práticas de entrega.

A direção visual e conceitual do site propõe uma rota autoral baseada em referências nacionais e contracoloniais:

* **Identidade visual territorial:** 4 paletas intercambiáveis inspiradas em cores e paisagens brasileiras e indígenas (*Água*, *Caatinga*, *Terra* e *Palha*), combinadas a símbolos **Adinkra** e elementos vetoriais abstratos de matriz afro-brasileira.
* **Movimento helicoidal (*começo, meio e começo*):** arte generativa em Canvas 2D com perspectiva 3D que acompanha a rolagem da página, inspirada na circularidade e nas confluências do pensamento de **Nêgo Bispo**.
* **Projetos & Comunicação Crítica:** portfólio técnico, painel completo da campanha *Voz Sem Alvo* (ESPOCC) e iniciativas de impacto social como o voluntariado na *TETO Brasil*.
* **Fotografia Documental & Universo Cultural:** galeria interativa com Lightbox acessível e espaço autoral de referências culturais.

---

## 2. Stack e decisões de arquitetura

Construído propositalmente **sem frameworks**, priorizando controle total de performance, semântica e manutenibilidade:

* **Front-end:** HTML5 semântico, CSS3 modular com Design Tokens (`custom properties`), JavaScript Vanilla em ES Modules e Canvas 2D.
* **Desacoplamento de dados:** projetos, trajetória e álbuns fotográficos gerenciados via arquivos JSON em `data/`.
* **Otimização de mídia:** imagens servidas em **WebP** em duas resoluções (`thumbs/` para a grade e `full/` sob demanda no Lightbox).
* **Hospedagem e entrega:** deploy contínuo na **Netlify**, com cabeçalhos de segurança e política de cache declarados em `netlify.toml`.

### Estrutura do repositório

```text
maregil/
├── index.html                  # Página principal (HTML enxuto e semântico)
├── painel-voz-sem-alvo.html    # Painel completo da campanha Voz Sem Alvo (ESPOCC)
├── 404.html                    # Página de erro personalizada
├── netlify.toml                # CSP, cabeçalhos HTTP de segurança e regras de cache
├── robots.txt / sitemap.xml    # Indexação e SEO técnico
├── css/                        # Tokens de design, base, componentes e seções
├── js/                         # Módulos ES6 (navegação, galeria, a11y, Canvas 2D, LGPD, feedback)
├── data/                       # Conteúdo desacoplado (projetos, trajetória e álbuns em JSON)
├── assets/                     # Ícones, glifos Adinkra, sprites, cursores e imagens WebP
└── scripts/                    # Pipeline em Python para otimização de imagens
```

---

## 3. Acessibilidade, segurança e privacidade (LGPD)

Projetado desde a base seguindo princípios de qualidade de software, governança e inclusão digital:

* **Acessibilidade (WCAG 2.1 AA e eMAG):** links de salto (`Alt + 1`, `Alt + 2`, `Alt + 4`), painel de ajustes salvos no navegador (texto de 100% a 150%, alto contraste, pausa de animações, troca de tema e cursor), suporte a `prefers-reduced-motion`, foco preso em modais com fechamento via `Esc` e alvos de toque mínimos de `44 × 44 px`.
* **Segurança Front-end e HTTP:** construção segura de DOM sem `innerHTML`, proteção de dados de contato no navegador, remoção de metadados EXIF das fotografias e cabeçalhos rígidos (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`).
* **Privacidade e LGPD:** telemetria condicionada a consentimento prévio explícito (*opt-in*), respeito a sinais *Global Privacy Control (GPC)* e *Do Not Track*, formulário de feedback assíncrono com identificação opcional e mascaramento de dados sensíveis.

---

## 4. Evolução de performance (v1 → v2)

Na refatoração da versão `1.0` (monólito com imagens em Base64) para a versão `2.0` (arquitetura modular + WebP), os ganhos medidos com **Lighthouse 12** foram:

| Métrica | v1.0 (Monólito Base64) | v2.0 (Modular + WebP) | Ganho |
| :--- | :---: | :---: | :---: |
| **Tamanho do `index.html`** | 7,95 MB | 64 KB | **99% menor** |
| **Peso total da primeira visita** | 7.760 KiB | 752 KiB | **90% menor** |
| **Lighthouse Desempenho (Celular)** | 32 | 88 – 93 | **+56 pts** |
| **Lighthouse Desempenho (Desktop)** | 56 | 98 – 99 | **+43 pts** |
| **Lighthouse Acessibilidade** | 97 | **100** | **+3 pts** |
| **Lighthouse Boas Práticas** | 96 | **100** | **+4 pts** |
| **Lighthouse SEO** | 91 | **100** | **+9 pts** |
| **First Contentful Paint (Celular)** | 40,2 s | 2,1 – 2,5 s | **~16× mais rápido** |
| **Largest Contentful Paint (Celular)** | 40,7 s | 2,3 – 3,1 s | **~14× mais rápido** |

---

## 5. Executar localmente

Por utilizar **ES Modules** e leitura de arquivos **JSON** via `fetch`, execute o projeto por meio de um servidor HTTP local:

```bash
python -m http.server 8000
# Acesse http://localhost:8000
```

---

## 6. Histórico de versões e contato

* **Changelog:** as mudanças detalhadas entre versões estão registradas em [`CHANGELOG.md`](./CHANGELOG.md).
* **LinkedIn:** [linkedin.com/in/gilsants](https://www.linkedin.com/in/gilsants/)
* **Portfólio online:** [maregil.netlify.app](https://maregil.netlify.app)
