# Códigos de medicamentos

App web para buscar un medicamento (genérico o marca) y ver qué código CIE-10 conviene cargar.

Las sugerencias son orientativas: el código tiene que coincidir con el diagnóstico que indicó el médico.

## Usar en la computadora

Abrí `index.html` en el navegador. No necesita instalación.

## Actualizar el listado de PAMI (cada dos meses)

1. Descargar el Excel desde https://datos.pami.org.ar/dataset/medicamentos-para-afiliados
2. Ejecutar `python tools/importar_pami.py ruta/al/archivo.xlsx DD/MM/AAAA` (fecha de vigencia)
3. Si avisa drogas sin asignar, agregarlas en `tools/codigos_drogas.txt` y repetir.
4. Actualizar la fecha en el pie de `index.html` y subir los cambios.

Datos de medicamentos: INSSJP (PAMI), licencia CC BY 4.0. Los códigos asignados no son de PAMI.

## Agregar medicamentos para todos

Sumá una línea en `js/data.js`:

```js
['Principio activo', 'Marca 1, Marca 2', 'Para qué sirve', 'CODIGO1 CODIGO2'],
```

El primer código es el recomendado. Los que se agregan desde la app quedan solo en ese navegador.

## Pruebas

```
node --test
```

## Deploy

Es un sitio estático: en Vercel se importa el repositorio con el preset "Other", sin comando de build.
