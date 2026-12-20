# Roteiro de QA (antes de divulgar)

Marque cada item depois de publicar no Netlify (`https://maregil.netlify.app`).

## 1. Lighthouse (Chrome > DevTools > Lighthouse, celular e computador)

| Categoria | Celular antes | Celular depois | Computador antes | Computador depois |
|---|---|---|---|---|
| Desempenho | 32 | 88 a 93 | 56 | 98 a 99 |
| Acessibilidade | 97 | 100 | 97 | 100 |
| Boas Práticas | 96 | 100 | 96 | 100 |
| SEO | 91 | 100 | 91 | 100 |

Valores medidos em servidor local. Depois de publicar, rode de novo em aba anônima e anote aqui.

## 2. Teclado (sem mouse)

* [ ] Tab a partir do topo: o primeiro foco é "Ir para o conteúdo".
* [ ] Alt + 1, Alt + 2 e Alt + 4 levam ao conteúdo, ao menu e ao rodapé.
* [ ] Menu no nome abre com Enter e fecha com Esc.
* [ ] Carrossel: setas esquerda e direita trocam de projeto; "Ver detalhes técnicos" abre o modal, o foco fica dentro dele e Esc devolve o foco ao botão.
* [ ] Fotografias: Enter no banner abre o tema; Enter na foto abre o Lightbox; setas trocam de foto; Esc fecha e devolve o foco.
* [ ] Competências e Trajetória: setas trocam de aba e de experiência.
* [ ] Universo Cultural: o foco fica no painel; com uma foto aberta, Esc fecha só a foto.
* [ ] Feedback: setas escolhem a nota; enviar sem mensagem mostra o erro e foca o campo.
* [ ] Privacidade & Cookies: o foco fica no modal; Esc fecha.

## 3. Responsividade (sem rolagem horizontal)

* [ ] 320 px, 768 px e 1440 px.
* [ ] 320 px com o texto em 150% (Ajustes > A+ três vezes).
* [ ] Aviso de privacidade não cobre os controles principais e os botões têm pelo menos 44 × 44 px.

## 4. Consentimento e métricas (depois de colar os IDs em `js/telemetry.js`)

* [ ] Aba anônima > DevTools > Network: nenhuma requisição para `clarity.ms` ou `google-analytics.com` antes de aceitar.
* [ ] "Apenas essenciais", recarregar: o aviso não volta e nada é carregado.
* [ ] "Aceitar métricas", trocar a cor, clicar no Sankofa: eventos aparecem no Tempo real do GA4 e no Clarity.
* [ ] No Clarity, a própria sessão mostra o texto do feedback mascarado (`***`).

## 5. Formulário em produção

* [ ] Envio real no domínio publicado; a resposta aparece em Netlify > Forms > feedback-portfolio.
* [ ] Notificação por email ativada em Netlify > Forms > Form notifications.

## 6. Versionamento (Conventional Commits)

```bash
git init
git add .gitignore && git commit -m "chore: estrutura do projeto e .gitignore"
git add scripts/ inventario-fotos.csv assets/ && git commit -m "feat(midia): extrai Base64 e gera WebP thumbs e full sem EXIF"
git add data/ && git commit -m "feat(dados): camada de dados em JSON"
git add css/ && git commit -m "refactor(css): divide em tokens, base, components e sections"
git add js/ && git commit -m "refactor(js): ES Modules sem innerHTML"
git add index.html 404.html robots.txt sitemap.xml && git commit -m "feat(seo): metadados, Open Graph, JSON-LD e favicon"
git add netlify.toml && git commit -m "feat(seguranca): CSP, cabeçalhos e cache no Netlify"
git add README.md CHANGELOG.md docs/ && git commit -m "docs: README técnico, changelog e roteiro de QA"
git remote add origin https://github.com/SantsGil/portfolio-gil-santana.git
git push -u origin main
```

Use branches `feat/`, `fix/` e `refactor/` para as próximas mudanças e abra Pull Requests descritivos.
