"""Genera js/pami.js a partir del listado de precios para afiliados de PAMI.

Uso:  python tools/importar_pami.py ruta/al/listado.xlsx 01/12/2026
Descarga: https://datos.pami.org.ar/dataset/medicamentos-para-afiliados
"""
import json
import re
import sys
import unicodedata
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'


def normalizar(texto):
    sin_acentos = unicodedata.normalize('NFD', texto)
    sin_acentos = ''.join(c for c in sin_acentos if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9+]+', ' ', sin_acentos.lower()).strip()


def leer_xlsx(ruta):
    with zipfile.ZipFile(ruta) as z:
        compartidas = []
        if 'xl/sharedStrings.xml' in z.namelist():
            for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(NS + 'si'):
                compartidas.append(''.join(t.text or '' for t in si.iter(NS + 't')))
        for fila in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).iter(NS + 'row'):
            celdas = {}
            for c in fila.findall(NS + 'c'):
                columna = re.match(r'[A-Z]+', c.get('r')).group()
                v = c.find(NS + 'v')
                if c.get('t') == 's' and v is not None:
                    valor = compartidas[int(v.text)]
                elif c.get('t') == 'inlineStr':
                    valor = ''.join(t.text or '' for t in c.iter(NS + 't'))
                else:
                    valor = v.text if v is not None else ''
                celdas[columna] = (valor or '').strip()
            yield celdas


def leer_codigos():
    tabla = {}
    for linea in (RAIZ / 'tools' / 'codigos_drogas.txt').read_text(encoding='utf-8').splitlines():
        if not linea.strip() or linea.startswith('#'):
            continue
        codigos, uso, drogas = (p.strip() for p in linea.split('|'))
        for droga in drogas.split(';'):
            clave = normalizar(droga)
            if clave in tabla:
                sys.exit(f'Droga repetida en codigos_drogas.txt: {droga.strip()}')
            tabla[clave] = ([] if codigos == '-' else codigos.split(), uso)
    return tabla


def nombre_legible(droga):
    partes = []
    for parte in droga.split('+'):
        parte = parte.strip()
        if parte == 'asoc.':
            parte = 'otros'
        parte = re.sub(r'^(.*),\s*ác\.$', r'ácido \1', parte)
        parte = parte.replace(',', ' ').replace('vit.', 'vitamina ')
        partes.append(re.sub(r'\s+', ' ', parte).strip())
    texto = ' + '.join(partes)
    return texto[:1].upper() + texto[1:]


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    filas = list(leer_xlsx(sys.argv[1]))
    if [filas[0].get('A'), filas[0].get('B')] != ['DROGA', 'MARCA']:
        sys.exit(f'El archivo no tiene las columnas esperadas: {filas[0]}')

    drogas = {}
    for f in filas[1:]:
        if f.get('A') and f.get('B'):
            drogas.setdefault(f['A'], set()).add(f['B'])

    tabla = leer_codigos()
    medicamentos, sin_asignar = [], []
    for droga, marcas in sorted(drogas.items()):
        clave = normalizar(droga)
        asignado = tabla.get(clave) or tabla.get(clave.split('+')[0].strip())
        if not asignado:
            sin_asignar.append(droga)
            asignado = ([], 'Sin clasificar todavía')
        codigos, uso = asignado
        medicamentos.append([nombre_legible(droga), sorted(marcas), uso, ' '.join(codigos)])

    salida = {'vigencia': sys.argv[2], 'medicamentos': medicamentos}
    cuerpo = json.dumps(salida, ensure_ascii=False, separators=(',', ':')).replace('],[', '],\n[')
    (RAIZ / 'js' / 'pami.js').write_text(
        '// Generado por tools/importar_pami.py. No editar a mano.\n'
        '// Fuente: INSSJP (PAMI), datos.pami.org.ar, licencia CC BY 4.0.\n'
        "(function (root) {\nconst data = " + cuerpo + ';\n'
        "if (typeof module !== 'undefined') module.exports = data;\nelse root.PAMI = data;\n})(this);\n",
        encoding='utf-8', newline='\n')

    marcas = {m for lista in drogas.values() for m in lista}
    print(f'{len(drogas)} drogas, {len(marcas)} marcas')
    print(f'Sin asignar ({len(sin_asignar)}): {sin_asignar}')


if __name__ == '__main__':
    main()
