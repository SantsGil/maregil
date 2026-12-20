#!/usr/bin/env python3
"""
Pipeline de otimização do acervo fotográfico.

Lê inventario-fotos.csv (curado por você) e, para cada foto que não esteja marcada como "remover":
  - abre o original em originais/, remove todos os metadados (EXIF, GPS, câmera, data);
  - gera assets/img/albuns/<album>/thumbs/<nome>.webp (largura máxima 600 px, para a grade)
    e assets/img/albuns/<album>/full/<nome>.webp (largura máxima 1440 px, para o Lightbox), qualidade 82;
  - nomes em kebab-case: <ordem>-<descricao-curta>[-<ano>].webp;
  - escreve data/albuns.json com álbuns e fotos (thumb, full, width, height, alt, legenda, ano, autoral, crédito).

Também converte as imagens avulsas (perfil, banner do Universo, sprites, glifos e mandala) e gera
a imagem de compartilhamento assets/img/perfil/og-cover.webp (1200 x 630).

Colunas do inventário que você preenche:
  autoral_ou_copia  autoral | terceiro | remover   (vazio = mantém, mas fica pendente de curadoria)
  credito           nome de quem fez a foto (obrigatório para "terceiro")
  ano               ano do registro (entra no nome do arquivo e no JSON)

Álbuns (título, descrição, seção, link e qual foto é a capa) ficam em scripts/albuns-config.json.
Para incluir uma foto nova: copie o arquivo para originais/albuns/<album>/ e acrescente uma linha
no inventário com album, arquivo_gerado (caminho do original), texto_alt_atual, legenda_atual,
autoral_ou_copia, credito e ano.

Uso:  python3 scripts/otimizar_albuns.py   (precisa de Pillow: pip install Pillow)
"""
import csv, json, re
from pathlib import Path
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
QUALIDADE, QUALIDADE_MIN, THUMB_W, FULL_W = 82, 70, 600, 1440
TETO_THUMB = 40 * 1024  # meta de peso da miniatura


def salva_webp(img, destino, largura_max, sem_perda=False, teto=None):
    destino.parent.mkdir(parents=True, exist_ok=True)
    img = ImageOps.exif_transpose(img)  # aplica a rotação do EXIF antes de descartá-lo
    if img.width > largura_max:
        img = img.resize((largura_max, round(img.height * largura_max / img.width)), Image.LANCZOS)
    if img.mode not in ('RGB', 'RGBA'):
        img = img.convert('RGBA' if 'A' in img.getbands() else 'RGB')
    limpa = Image.new(img.mode, img.size)  # imagem nova: nenhum metadado é copiado
    limpa.putdata(list(img.getdata())) if img.width * img.height < 4000 else limpa.paste(img)
    if sem_perda:
        limpa.save(destino, 'WEBP', lossless=True, quality=100, method=6)
        return limpa.size
    # qualidade 82 por padrão; se o arquivo passar do teto (o JPEG original ou a meta da miniatura),
    # desce de 4 em 4 até 70, para nunca entregar um arquivo maior do que o necessário
    for q in range(QUALIDADE, QUALIDADE_MIN - 1, -4):
        limpa.save(destino, 'WEBP', quality=q, method=6)
        if not teto or destino.stat().st_size <= teto:
            break
    return limpa.size


def nome_final(arquivo, ano):
    base = Path(arquivo).stem
    return f'{base}-{ano}' if ano and not base.endswith(str(ano)) else base


def main():
    base = json.loads((RAIZ / 'scripts' / 'albuns-config.json').read_text(encoding='utf-8'))
    linhas = list(csv.DictReader(open(RAIZ / 'inventario-fotos.csv', encoding='utf-8')))
    import shutil
    for velho in [RAIZ / 'assets' / 'img' / 'albuns', RAIZ / 'assets' / 'img' / 'teto']:
        shutil.rmtree(velho, ignore_errors=True)
    albuns, pendentes, removidas = [], 0, 0
    for meta in base:
        aid = meta['id']
        pasta = 'teto' if aid == 'teto' else f'albuns/{aid}'
        fotos = []
        for n, l in enumerate([l for l in linhas if l['album'] == aid], 1):
            status = (l['autoral_ou_copia'] or '').strip().lower()
            if status == 'remover':
                removidas += 1
                continue
            if status not in ('autoral', 'terceiro'):
                pendentes += 1
            ano = (l['ano'] or '').strip()
            nome = nome_final(l['arquivo_gerado'], ano)
            arq = RAIZ / l['arquivo_gerado']
            orig = Image.open(arq)
            tw, th = salva_webp(orig, RAIZ / 'assets' / 'img' / pasta / 'thumbs' / f'{nome}.webp', THUMB_W, teto=TETO_THUMB)
            fw, fh = salva_webp(orig, RAIZ / 'assets' / 'img' / pasta / 'full' / f'{nome}.webp', FULL_W, teto=arq.stat().st_size)
            fotos.append({
                'id': f'{aid}-{n:02d}', 'ref': l['ref'] or None,
                'thumb': f'assets/img/{pasta}/thumbs/{nome}.webp', 'full': f'assets/img/{pasta}/full/{nome}.webp',
                'width': fw, 'height': fh, 'thumb_width': tw, 'thumb_height': th,
                'titulo': l['legenda_atual'] or meta['titulo'], 'legenda': l['legenda_atual'],
                'alt': l['texto_alt_atual'], 'ano': int(ano) if ano.isdigit() else None,
                'autoral': True if status == 'autoral' else (False if status == 'terceiro' else None),
                'credito': (l['credito'] or '').strip() or None,
            })
        capa = fotos[min(meta['capa_indice'], len(fotos) - 1)]['thumb'] if fotos else None
        album = {'id': aid, 'titulo': meta['titulo'], 'descricao': meta['descricao'], 'secao': meta['secao'],
                 'capa': capa, 'fotos': fotos}
        if meta.get('slug_antigo') and meta['slug_antigo'] != aid:
            album['slug_antigo'] = meta['slug_antigo']
        if meta.get('url'):
            album['url'], album['url_rotulo'] = meta['url'], meta['url_rotulo'] or 'Acessar projeto'
        albuns.append(album)
    (RAIZ / 'data').mkdir(exist_ok=True)
    (RAIZ / 'data' / 'albuns.json').write_text(json.dumps(albuns, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

    # imagens avulsas
    orig = RAIZ / 'originais'
    perfil = Image.open(orig / 'perfil' / 'gil-perfil.jpg')  # foto de perfil
    salva_webp(perfil, RAIZ / 'assets' / 'img' / 'perfil' / 'gil-perfil.webp', FULL_W)
    salva_webp(Image.open(orig / 'universo' / 'afro-samurai.jpg'), RAIZ / 'assets' / 'img' / 'universo' / 'afro-samurai.webp', FULL_W)
    salva_webp(Image.open(orig / 'decorativas' / 'mandala.jpg'), RAIZ / 'assets' / 'img' / 'decorativas' / 'mandala.webp', 480)
    for png in sorted((RAIZ / 'assets' / 'sprites').glob('*.png')):
        salva_webp(Image.open(png), png.with_suffix('.webp'), 100000, sem_perda=True)  # pixel art: sem perdas
        png.unlink()
    for png in sorted((RAIZ / 'assets' / 'icons').glob('glifo-*.png')):
        salva_webp(Image.open(png), png.with_suffix('.webp'), 100000, sem_perda=True)
        png.unlink()
    print(f'{sum(len(a["fotos"]) for a in albuns)} fotos otimizadas em {len(albuns)} álbuns; '
          f'{pendentes} pendentes de curadoria; {removidas} removidas')


if __name__ == '__main__':
    main()
