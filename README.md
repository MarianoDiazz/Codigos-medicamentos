# Códigos de medicamentos

App web para buscar un medicamento (genérico o marca) y ver qué código CIE-10 conviene cargar.

Las sugerencias son orientativas: el código tiene que coincidir con el diagnóstico que indicó el médico.

## Usar en la computadora

Abrí `index.html` en el navegador. No necesita instalación (la búsqueda con IA solo funciona en el sitio publicado).

## Búsqueda con IA

Si un medicamento no está en la base, la app puede buscarlo en la web con Claude. En Vercel, en
Settings → Environment Variables, cargar y después volver a desplegar:

| Variable | Qué es |
| --- | --- |
| `ANTHROPIC_API_KEY` | Clave de https://platform.claude.com (se paga por uso) |
| `CLAVE_ACCESO` | Contraseña que pide la app antes de buscar con IA |
| `CLAUDE_MODEL` | Opcional. Por defecto `claude-opus-5-5`; `claude-haiku-5-5` es más barato |

Solo se envía el nombre del medicamento. No escribir datos de afiliados en el buscador.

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
