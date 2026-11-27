#!/usr/bin/env python3
"""Genera los datos del sitio a partir de los tres archivos del proyecto (carpeta de arriba).

  python3 herramientas/extraer.py            # planilla + informe + diapositivas
  python3 herramientas/extraer.py planilla   # solo la planilla
Requiere: openpyxl, LibreOffice (soffice), poppler (pdftoppm, pdftotext) e ImageMagick (magick).
Cuando cambie el Excel, el Word o el PPTX, se vuelve a correr y se suben los archivos generados.
"""
import json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

import openpyxl

RAIZ = Path(__file__).resolve().parent.parent
FUENTE = RAIZ.parent
XLSX = FUENTE / 'LugarYa_Excel_Final_Entrega_2026.xlsx'
DOCX = FUENTE / 'LugarYa_TFI_Economia_2026_Final.docx'
PPTX = FUENTE / 'TFI - Economía.pptx'
SALIDA = RAIZ / 'src' / 'archivos'
IMAGENES = RAIZ / 'imagenes'


# ---------- Planilla ----------
def miles(n, dec):
    s = f'{abs(n):,.{dec}f}'.replace(',', '_').replace('.', ',').replace('_', '.')
    return s


def formatear(v, fmt):
    """Reproduce lo que muestra Excel con los formatos que usa la planilla (convención es-AR)."""
    if v is None:
        return ''
    if isinstance(v, bool):
        return 'VERDADERO' if v else 'FALSO'
    if not isinstance(v, (int, float)):
        return str(v)
    fmt = re.sub(r'\[\$-[0-9A-Fa-f]+\]', '', fmt)  # [$-409] es la configuración regional, no el signo $
    seccion = fmt.split(';')[0]
    if v == 0 and re.search(r';\\?-$|;0$', fmt):
        return '-' if fmt.endswith('-') else '0'
    dec = len(m.group(1)) if (m := re.search(r'\.(0+)', seccion)) else 0
    parentesis = '(' in fmt.split(';')[1] if ';' in fmt else False
    if '%' in seccion:
        cuerpo = miles(v * 100, dec) + ' %'
        signo = '+' if seccion.startswith('\\+') and v > 0 else ''
    elif 'USD' in seccion:
        cuerpo, signo = 'USD ' + miles(v, dec), ''
    elif '$' in seccion:
        cuerpo, signo = '$' + miles(v, dec), ''
    elif fmt == 'General':
        if float(v).is_integer():
            cuerpo = miles(v, 0)
        else:
            cuerpo = miles(v, 4).rstrip('0').rstrip(',')
        signo = ''
    else:
        cuerpo, signo = miles(v, dec), ''
    if v < 0:
        return f'({cuerpo})' if parentesis else '−' + cuerpo
    return signo + cuerpo


FUNCIONES = {'SUMPRODUCT': 'SUMAPRODUCTO', 'COUNTIF': 'CONTAR.SI', 'COUNTA': 'CONTARA', 'IFERROR': 'SI.ERROR', 'ISNUMBER': 'ESNUMERO',
             'SUM': 'SUMA', 'NPV': 'VNA', 'IRR': 'TIR', 'IF': 'SI', 'ROUND': 'REDONDEAR', 'AND': 'Y', 'INDEX': 'INDICE', 'MATCH': 'COINCIDIR'}


def en_castellano(f):
    """Muestra la fórmula como en un Excel en español: nombres de funciones, ';' entre argumentos y ',' decimal."""
    partes = f.split('"')
    for i in range(0, len(partes), 2):  # solo fuera de los textos entre comillas
        p = re.sub(r'\b(' + '|'.join(FUNCIONES) + r')\(', lambda m: FUNCIONES[m.group(1)] + '(', partes[i])
        p = re.sub(r'(?<=\d)\.(?=\d)', '\0', p).replace(',', ';').replace('\0', ',')
        partes[i] = p
    return '"'.join(partes)


assert en_castellano('=IFERROR(IRR(B81:G81),"no, existe")') == '=SI.ERROR(TIR(B81:G81);"no, existe")'
assert en_castellano('=0.8*12.4/B14+SUM(A1,B2)') == '=0,8*12,4/B14+SUMA(A1;B2)'

ESTILO = {'FF1F4E78': 'cab', 'FF18314F': 'cab', 'FFFFFF00': 'decision', 'FFE2EFDA': 'clave', 'FFDDEBF7': 'total', 'FFFFF2CC': 'decision'}


def tipo(c, formula):
    relleno = c.fill.fgColor.rgb if c.fill and c.fill.fill_type else None
    if relleno in ESTILO:
        return ESTILO[relleno]
    if formula:
        return 'vinculo' if '!' in formula else 'formula'
    color = c.font.color.rgb if c.font and c.font.color and isinstance(c.font.color.rgb, str) else None
    if color == 'FF0000FF':
        return 'dato'
    return 'negrita' if c.font and c.font.b else ''


def planilla():
    wf = openpyxl.load_workbook(XLSX)
    wv = openpyxl.load_workbook(XLSX, data_only=True)
    hojas = []
    for ws in wf:
        valores = wv[ws.title]
        celdas = {}
        filas, cols = 0, 0
        for fila in ws.iter_rows():
            for c in fila:
                if c.value is None:
                    continue
                f = c.value if isinstance(c.value, str) and c.value.startswith('=') else None
                v = valores[c.coordinate].value if f else c.value
                if f and f.startswith('=HYPERLINK('):
                    f = None  # los links de la hoja Playas no aportan a la defensa
                celda = {'v': formatear(v, c.number_format)}
                if f:
                    celda['f'] = en_castellano(f)
                t = tipo(c, f)
                if t:
                    celda['t'] = t
                celdas[c.coordinate] = celda
                filas, cols = max(filas, c.row), max(cols, c.column)
        anchos = {k: round(d.width) for k, d in ws.column_dimensions.items() if d.width}
        hojas.append({'nombre': ws.title, 'filas': filas, 'cols': cols, 'anchos': anchos, 'celdas': celdas})
    (SALIDA / 'planilla.js').write_text(
        '// Generado por herramientas/extraer.py desde ' + XLSX.name + '. No editar a mano.\n'
        'export const HOJAS = ' + json.dumps(hojas, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print('planilla:', len(hojas), 'hojas')


# ---------- PDF → imágenes ----------
def entorno_fuentes():
    """Las diapositivas usan Arimo y DM Serif Display (Canva); Arimo = Liberation Sans en métricas."""
    conf = RAIZ / 'herramientas' / 'fuentes.conf'
    env = dict(os.environ)
    if conf.exists():
        env['FONTCONFIG_FILE'] = str(conf)
    return env


def a_pdf(origen, tmp):
    subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, str(origen)],
                   check=True, capture_output=True, env=entorno_fuentes())
    return Path(tmp) / (origen.stem + '.pdf')


def a_imagenes(pdf, carpeta, ancho):
    if carpeta.exists():
        shutil.rmtree(carpeta)
    carpeta.mkdir(parents=True)
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['pdftoppm', '-png', '-scale-to-x', str(ancho), '-scale-to-y', '-1', str(pdf), f'{t}/p'], check=True)
        png = sorted(Path(t).glob('p-*.png'))
        for i, p in enumerate(png, 1):
            subprocess.run(['magick', str(p), '-quality', '72', str(carpeta / f'{i:03d}.webp')], check=True)
    return len(png)


def informe(tmp):
    pdf = a_pdf(DOCX, tmp)
    n = a_imagenes(pdf, IMAGENES / 'informe', 1100)
    # Página real de cada título: se busca el título al comienzo de una línea, salteando el índice
    texto = [subprocess.run(['pdftotext', '-layout', '-f', str(i), '-l', str(i), str(pdf), '-'],
                            capture_output=True, text=True).stdout for i in range(1, n + 1)]
    secciones, inicio_cuerpo = [], 5
    patron = re.compile(r'^\s*((Paso \d+)\. .+|(\d+\.\d+)\. .+|Bibliografía|Anexo A\. .+)$')
    vistos = set()
    for i, pag in enumerate(texto, 1):
        if i < inicio_cuerpo or re.search(r'\.{5,}', pag):
            continue
        for linea in pag.splitlines():
            m = patron.match(linea)
            if m:
                titulo = linea.strip()
                clave = titulo.split(' ')[0] + (titulo.split(' ')[1] if titulo.startswith('Paso') else '')
                if clave not in vistos and len(titulo) < 90:
                    vistos.add(clave)
                    secciones.append({'titulo': titulo, 'pagina': i})
    (SALIDA / 'informe.js').write_text(
        '// Generado por herramientas/extraer.py desde ' + DOCX.name + '. No editar a mano.\n'
        f'export const PAGINAS = {n};\n'
        'export const SECCIONES = ' + json.dumps(secciones, ensure_ascii=False, separators=(",", ":")) + ';\n', encoding='utf-8')
    print('informe:', n, 'páginas,', len(secciones), 'secciones')


def diapositivas(tmp):
    pdf = a_pdf(PPTX, tmp)
    n = a_imagenes(pdf, IMAGENES / 'diapositivas', 1600)
    print('diapositivas:', n)


if __name__ == '__main__':
    for f in (XLSX, DOCX, PPTX):
        if not f.exists():
            sys.exit(f'Falta {f}')
    SALIDA.mkdir(parents=True, exist_ok=True)
    planilla()
    if sys.argv[1:] == ['planilla']:  # solo la planilla: no vuelve a renderizar las imágenes
        sys.exit()
    with tempfile.TemporaryDirectory() as tmp:
        informe(tmp)
        diapositivas(tmp)
