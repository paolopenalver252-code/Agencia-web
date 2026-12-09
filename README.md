# Potenaris — potenaris.com

Web del estudio digital Potenaris. Next.js 16 (App Router) + React 19 + Tailwind CSS 4, desplegada en Vercel.

## Desarrollo

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## Comprobaciones

```bash
npm run build
npx eslint .
npm run qa -- http://localhost:3000
```

`npm run qa` (Playwright) recorre todas las rutas en 320, 375, 390, 768, 1024 y 1440 px y falla si encuentra desbordamiento horizontal, errores de consola, páginas sin un único `h1`, importes o precios en el texto, enlaces internos rotos o si `/nosotros` deja de redirigir.

## Formulario de contacto

Copia `.env.example` a `.env.local` (y define las mismas variables en Vercel → Settings → Environment Variables):

- `RESEND_API_KEY`: clave de https://resend.com. Sin ella, el formulario valida igualmente y ofrece enviar el mensaje por email o WhatsApp.
- `CONTACT_FROM_EMAIL`: remitente con dominio verificado en Resend (p. ej. `Potenaris <hola@potenaris.com>`).
- `CONTACT_TO_EMAIL`: destino de las solicitudes (por defecto `potenaris@gmail.com`).

## Contenido

Los textos de servicios, proyectos conceptuales y método viven en `lib/content/`. Los datos de contacto, en `lib/site.ts`. Las reglas editoriales y de diseño están en `CLAUDE.md`.
