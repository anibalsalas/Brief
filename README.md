# Discovery Brief Form

Este proyecto contiene una aplicación web responsive construida con **Next.js 14** y **TypeScript** para recopilar los requisitos de un MVP de aplicación móvil. El formulario está dividido en ocho secciones que reflejan el documento de descubrimiento original. Se incluyen validaciones en vivo con [Zod](https://zod.dev) y [React Hook Form](https://react-hook-form.com), guardado automático de borradores en el navegador y envío a una hoja de cálculo de Google.

## Estructura

- `package.json`: lista de dependencias necesarias para ejecutar la aplicación.
- `tsconfig.json`: configuración de TypeScript con alias `@/*` que apunta a `src/*`.
- `tailwind.config.js` y `postcss.config.js`: configuración de Tailwind CSS.
- `next.config.mjs`: configuración de Next.js.
- `src/app/globals.css`: estilos globales.
- `src/app/layout.tsx`: layout raíz que importa los estilos globales.
- `src/app/page.tsx`: página principal que carga el formulario.
- `src/components/discovery-brief/*`: componentes y esquema del formulario.
- `src/app/api/submit/route.ts`: endpoint para procesar las respuestas y guardarlas en Google Sheets.
- `src/lib/sheets.ts`: utilitario para autenticarse con Google Sheets.
- `.env.example`: ejemplo de variables de entorno (renómbralo a `.env.local`).

## Configuración

1. Renombra `.env.example` a `.env.local` y completa los valores:

   - `GOOGLE_SHEETS_ID`: ID de la hoja de cálculo (se encuentra en la URL entre `/d/` y `/edit`).
   - `GOOGLE_CLIENT_EMAIL`: email de tu service account de Google.
   - `GOOGLE_PRIVATE_KEY`: clave privada de la service account (mantén los `\n`).

2. Ejecuta en tu proyecto local:

   ```bash
   npm install
   # O bien, utiliza pnpm o yarn si lo prefieres
   ```

3. (Opcional) Instala los componentes de UI de [shadcn/ui](https://ui.shadcn.com):

   ```bash
   npx shadcn@latest init
   npx shadcn@latest add button input textarea card accordion select progress toast
   ```

   Si no instalas estos componentes, tendrás que reemplazar las importaciones de `@/components/ui` por tus propias implementaciones.

4. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Despliega a Vercel importando este repositorio. Asegúrate de definir las variables de entorno en la configuración del proyecto de Vercel.

## Uso de Google Sheets

La API de `POST /api/submit` toma el formulario, valida los datos con Zod y los flattens en un registro de clave/valor. Cada petición añade una nueva fila en la pestaña **Respuestas** de tu hoja de cálculo. Asegúrate de que el email de la service account tenga permisos de editor en la hoja.

## Créditos

Basado en un formulario de descubrimiento proporcionado por el cliente. Puedes personalizar la UI con Tailwind y animaciones con Framer Motion para lograr una experiencia premium.