#!/usr/bin/env python3
"""
Extração única do monólito antigo (index.html com mídias em Base64).

O que faz:
  1. Salva cada foto embutida em <img> na pasta do seu álbum, em originais/
     (fora do site publicado e fora do Git; veja .gitignore).
  2. Salva sprites, cursores, glifos e a mandala embutidos no CSS em assets/.
  3. Gera inventario-fotos.csv para a curadoria manual (autoral ou de terceiros, crédito, ano).
  4. Gera scripts/albuns-config.json (título, descrição e capa de cada álbum) e scripts/conversao/mapa-midias.json, que liga cada Data URI ao arquivo gerado
     (usado por modularizar.py para trocar o Base64 por caminhos relativos).

Uso (só uma vez, a partir do index.html antigo da v1):
      python3 scripts/extrair_base64.py caminho/do/monolito.html
Atenção: rodar de novo recria originais/, inventario-fotos.csv e albuns-config.json a partir do arquivo antigo.
"""
import base64, csv, hashlib, json, re, sys, unicodedata
from pathlib import Path
from bs4 import BeautifulSoup

RAIZ = Path(__file__).resolve().parent.parent
ORIG = RAIZ / 'originais'
ASSETS = RAIZ / 'assets'

# id do álbum = nome da pasta; o slug antigo continua aceito no endereço (#fotografias/<slug>)
ALBUNS = {
    'registros': 'registros-culturais',
    'voz-sem-alvo': 'voz-sem-alvo',
    'retratos': 'retratos',
    'olhar-documental': 'olhar-documental',
    'territorio': 'territorio-paisagem',
}
EXT = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif'}
PALAVRAS_VAZIAS = {'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'um', 'uma', 'com', 'a', 'o', 'as', 'os',
                   'na', 'no', 'nas', 'nos', 'para', 'por', 'ao', 'que', 'sob', 'sobre', 'entre'}


def kebab(texto, max_palavras=5):
    t = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode().lower()
    palavras = [p for p in re.findall(r'[a-z0-9]+', t) if p not in PALAVRAS_VAZIAS]
    return '-'.join(palavras[:max_palavras]) or 'imagem'


def decodifica(uri):
    m = re.match(r'data:([a-z/+]+);base64,(.+)$', uri, re.S)
    return m.group(1), base64.b64decode(m.group(2))


def main(monolito):
    html = Path(monolito).read_text(encoding='utf-8')
    sopa = BeautifulSoup(html, 'html.parser')
    mapa, inventario = {}, []

    def registra(uri, destino):
        mapa[hashlib.sha1(uri.encode()).hexdigest()] = str(destino.relative_to(RAIZ)).replace('\\', '/')

    def salva(uri, destino):
        _, dados = decodifica(uri)
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_bytes(dados)
        registra(uri, destino)
        return dados

    # 1) fotos dos álbuns de #fotografias
    for grupo in sopa.select('#fotografias .gal-group'):
        slug_antigo = grupo['data-slug']
        album = ALBUNS.get(slug_antigo, slug_antigo)
        for i, fig in enumerate(grupo.select('figure'), 1):
            img = fig.find('img')
            mime, _ = decodifica(img['src'])
            nome = f"{i:02d}-{kebab(img.get('alt', ''))}.{EXT[mime]}"
            dados = salva(img['src'], ORIG / 'albuns' / album / nome)
            cap = fig.find('figcaption')
            inventario.append({
                'album': album, 'arquivo_gerado': f'originais/albuns/{album}/{nome}',
                'ref': img.get('data-foto', ''), 'largura': img.get('width', ''), 'altura': img.get('height', ''),
                'tamanho_kb': round(len(dados) / 1024, 1), 'texto_alt_atual': img.get('alt', ''),
                'legenda_atual': cap.get_text(' ', strip=True) if cap else '',
                'autoral_ou_copia': '', 'credito': '', 'ano': '',
            })

    # metadados de cada álbum (título, descrição, link e foto de capa), lidos do HTML antigo
    capas = [3, 0, 0, 1, 2]  # mesma escolha de capa que o script antigo fazia (coverPick)
    base = []
    for n, grupo in enumerate(sopa.select('#fotografias .gal-group')):
        slug_antigo = grupo['data-slug']
        base.append({'id': ALBUNS.get(slug_antigo, slug_antigo), 'slug_antigo': slug_antigo,
                     'titulo': grupo.find('h3').get_text(strip=True), 'descricao': grupo.get('data-desc', ''),
                     'url': grupo.get('data-url', ''), 'url_rotulo': grupo.get('data-url-label', ''),
                     'capa_indice': capas[n] if n < len(capas) else 0, 'secao': 'fotografias'})
    teto = sopa.select_one('#teto-campo')
    base.append({'id': 'teto', 'slug_antigo': '', 'titulo': teto.find('h3').get_text(strip=True),
                 'descricao': teto.select_one('.teto-intro').get_text(' ', strip=True), 'url': '', 'url_rotulo': '',
                 'capa_indice': 0, 'secao': 'atuacao'})
    (RAIZ / 'scripts' / 'albuns-config.json').write_text(json.dumps(base, indent=1, ensure_ascii=False), encoding='utf-8')

    # 2) TETO Brasil (Trajetória)
    for i, fig in enumerate(sopa.select('#tetoGrid figure'), 1):
        img = fig.find('img')
        mime, _ = decodifica(img['src'])
        nome = f"{i:02d}-{kebab(img.get('alt', ''))}.{EXT[mime]}"
        dados = salva(img['src'], ORIG / 'teto' / nome)
        cap = fig.find('figcaption')
        inventario.append({
            'album': 'teto', 'arquivo_gerado': f'originais/teto/{nome}', 'ref': '',
            'largura': img.get('width', ''), 'altura': img.get('height', ''),
            'tamanho_kb': round(len(dados) / 1024, 1), 'texto_alt_atual': img.get('alt', ''),
            'legenda_atual': cap.get_text(' ', strip=True) if cap else '',
            'autoral_ou_copia': '', 'credito': 'TETO Brasil (registro coletivo) [VALIDAR]', 'ano': '',
        })

    # 3) imagens avulsas: perfil, banner do Universo e camadas da mandala do selo
    perfil = sopa.select_one('#sobre img[src^="data:"]')
    if perfil:
        salva(perfil['src'], ORIG / 'perfil' / 'gil-perfil.jpg')
    banner = sopa.select_one('#afroBanner img[src^="data:"]')
    if banner:
        salva(banner['src'], ORIG / 'universo' / 'afro-samurai.jpg')
    for k, el in zip('abc', sopa.select('svg.odo-svg mask image')):
        salva(el['href'], ASSETS / 'icons' / f'mandala-camada-{k}.png')

    # 4) recursos do CSS: sprites, cursores Future, glifos e mandala
    css = sopa.style.string
    for sel, decl in regras_css(css):
        for m in re.finditer(r'([-\w]+)\s*:\s*url\(\s*["\']?(data:[a-z/+]+;base64,[A-Za-z0-9+/=]+)["\']?\s*\)', decl):
            trata_css(sel, m.group(1), m.group(2), mapa, salva)

    with open(RAIZ / 'inventario-fotos.csv', 'w', newline='', encoding='utf-8') as f:
        campos = list(inventario[0].keys())
        w = csv.DictWriter(f, fieldnames=campos)
        w.writeheader()
        w.writerows(inventario)
    (RAIZ / 'scripts' / 'conversao' / 'mapa-midias.json').write_text(json.dumps(mapa, indent=1, ensure_ascii=False), encoding='utf-8')
    print(f'{len(inventario)} fotos no inventário, {len(mapa)} mídias extraídas')


def regras_css(css):
    """Devolve (seletor, declarações) de cada regra, inclusive dentro de @media, sem se perder em url(data:...)."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    pilha, inicio, sel = [], 0, ''
    i = 0
    while i < len(css):
        c = css[i]
        if c == '{':
            pilha.append(css[inicio:i].strip())
            inicio = i + 1
        elif c == '}':
            if pilha:
                sel = pilha.pop()
                yield sel, css[inicio:i]
            inicio = i + 1
        i += 1


def trata_css(sel, prop, uri, mapa, salva):
    """Decide a pasta de cada recurso embutido no CSS pelo seletor e pela propriedade."""
    mime, _ = decodifica(uri)
    if 'data-cursor="rgb"' in sel:
        return  # primeiro quadro do cursor RGB: substituído por SVG gerado em js/cursor.js
    if sel.startswith('.sprite-'):
        destino = ASSETS / 'sprites' / f"{sel[len('.sprite-'):]}.{EXT[mime]}"
    elif prop.startswith('--cur-'):
        destino = ASSETS / 'cursors' / f"future-{prop[len('--cur-'):]}.{EXT[mime]}"
    elif prop.startswith('--glyph-'):
        destino = ASSETS / 'icons' / f"glifo-{prop[len('--glyph-'):]}.{EXT[mime]}"
    elif prop == '--mandala-img':
        destino = ORIG / 'decorativas' / f'mandala.{EXT[mime]}'
    else:
        destino = ASSETS / 'icons' / f'recurso-{hashlib.sha1(uri.encode()).hexdigest()[:8]}.{EXT[mime]}'
    if hashlib.sha1(uri.encode()).hexdigest() not in mapa:
        salva(uri, destino)

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'index.html')
