# Radio Mía 105.7 FM — Landing Page Oficial

Sitio web oficial de **Radio Mía 105.7 FM** (Carrizal, Altos Mirandinos, Estado Miranda):
landing page responsiva con reproductor de streaming en vivo, cobertura, contacto directo
a cabina por WhatsApp, enlaces a redes sociales y descarga de la app móvil.

Construido como sitio **100% estático** con React 19, TypeScript, Vite 6 y Tailwind CSS v4.
No requiere backend, base de datos ni servidor Node.js en producción: se puede desplegar
directamente en **Vercel** o publicar en **cPanel** generando el build con `pnpm build`.

- **Sitio en producción:** <https://radiomia1057.com>
- **Repositorio:** <https://github.com/leninsio/radio-mia-1057-fm-landing>
- **Documentación técnica de la señal:** [docs/CONEXION-RADIO.md](./docs/CONEXION-RADIO.md)

---

## 1. Requisitos

| Herramienta | Versión mínima |
| ----------- | -------------- |
| Node.js     | 20 LTS         |
| pnpm        | 9              |

El proyecto usa `pnpm` (definido por `pnpm-lock.yaml`). No uses `npm` ni `yarn` para
instalar dependencias, ya que el lockfile no se respetaría.

---

## 2. Despliegue en Vercel (recomendado)

Vercel detecta el proyecto como **Vite** de forma automática (`pnpm install`, `pnpm build`, carpeta de salida `dist`), por lo que no requiere ningún archivo `vercel.json` en la raíz para desplegarse.

### Opción A — Desde GitHub (recomendado)

1. Entra a <https://vercel.com/new> e importa el repositorio
   `leninsio/radio-mia-1057-fm-landing`.
2. Verifica los valores detectados (o confírmalos manualmente):

   | Ajuste              | Valor         |
   | ------------------- | ------------- |
   | Framework Preset    | `Vite`        |
   | Install Command     | `pnpm install`|
   | Build Command       | `pnpm build`  |
   | Output Directory    | `dist`        |
   | Node.js Version     | 20.x o 22.x   |

3. Pulsa **Deploy**. Cada `git push` a `main` genera un despliegue de producción y cada
   pull request un preview URL.
4. En **Settings → Domains**, agrega `radiomia1057.com` (y `www` si aplica) y configura los
   registros DNS que Vercel indique. El certificado HTTPS se emite automáticamente.

### Opción B — Desde la carpeta local (Vercel CLI)

Útil para entregar sin depender de GitHub. Desde la raíz del proyecto:

```bash
pnpm dlx vercel login     # autenticación con la cuenta de Vercel
pnpm dlx vercel           # despliegue de preview
pnpm dlx vercel --prod    # despliegue de producción
```

El CLI sube la carpeta, ejecuta `pnpm install && pnpm build` en la nube y publica `dist/`.
No se suben `node_modules/`, `dist/` ni archivos ignorados por `.gitignore`.

> **Sin variables de entorno.** El sitio no consume claves ni secretos: toda la
> configuración editorial vive en `public/radio-config.json`.

### Configuración opcional de `vercel.json`

Si en el futuro el equipo desea personalizar cabeceras de caché o seguridad en Vercel, puede crear opcionalmente un `vercel.json` en la raíz del proyecto como este:

```json
{
  "framework": "vite",
  "installCommand": "pnpm install",
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    },
    {
      "source": "/radio-config.json",
      "headers": [{ "key": "Cache-Control", "value": "no-store" }]
    }
  ]
}
```

---

## 3. Despliegue en cPanel (alternativa institucional)

El sitio también funciona en el hosting Apache actual de la emisora, sin Node.js:

```bash
pnpm install
pnpm build
```

1. Abre el **Administrador de Archivos** de cPanel y entra a `public_html/`.
2. Respalda el `index.html` anterior.
3. Sube **el contenido** de `dist/` (`index.html`, `radio-config.json` y la carpeta `assets/`).
4. Listo. Al ser un build con rutas relativas (`base: './'`), funciona tanto en la raíz del
   dominio como en un subdirectorio.

En cPanel puedes editar `radio-config.json` directamente en el servidor cuando cambien el
stream, las redes o el WhatsApp, **sin volver a compilar**. En Vercel, en cambio, el archivo
forma parte del despliegue: edítalo en `public/radio-config.json`, haz commit y push.

---

## 4. Configuración editorial: `public/radio-config.json`

Toda la información variable del sitio se lee en tiempo de ejecución desde
[`public/radio-config.json`](./public/radio-config.json). El archivo se copia tal cual a
`dist/` en cada build.

| Campo                          | Descripción                                                                 |
| ------------------------------ | --------------------------------------------------------------------------- |
| `station.name`                 | Nombre comercial de la emisora.                                             |
| `station.frequency` / `band`   | Frecuencia y banda (105.7 FM).                                              |
| `station.slogan`               | Lema institucional mostrado en el hero.                                     |
| `station.region` / `address`   | Cobertura y dirección física.                                               |
| `stream.primaryUrl`            | URL HTTPS del stream Icecast escuchado por el reproductor.                  |
| `stream.fallbackUrl`           | URL alternativa del stream si el proveedor la expone.                       |
| `stream.metadataUrl`           | Endpoint `status-json.xsl` para "Sonando ahora" y oyentes.                  |
| `stream.metadataPollMs`        | Frecuencia de consulta de metadatos en milisegundos (por defecto 20000).    |
| `stream.fallbackIframeUrl`     | Reproductor externo de respaldo tras agotar los reintentos.                 |
| `stream.reconnectMaxAttempts`  | Número de reconexiones automáticas antes de ofrecer el respaldo.            |
| `stream.reconnectBaseDelayMs`  | Base del backoff exponencial entre reintentos.                              |
| `contact.whatsappNumber`       | Número visible de cabina.                                                   |
| `contact.whatsappUrl`          | Enlace `wa.me` usado por los botones de contacto.                           |
| `contact.instagramUrl` / `xUrl`| Perfiles oficiales de redes sociales.                                       |
| `contact.androidAppUrl`        | Ficha de Google Play.                                                       |
| `contact.iosAppUrl`            | Ficha de App Store. Si está vacío, el botón de iOS no se muestra.           |

### Cambiar la señal en vivo

Edita `stream.primaryUrl`, `stream.metadataUrl` y, si aplica, `stream.fallbackUrl`, usando
siempre **HTTPS** en el stream y en el endpoint de metadatos. El servidor debe permitir CORS
para que el analizador de ondas y la lectura de metadatos funcionen en todos los navegadores.
Los detalles de Icecast, CORS, HTTPS y activación de *Now Playing* están en
[docs/CONEXION-RADIO.md](./docs/CONEXION-RADIO.md).

### Cambiar redes, WhatsApp o app iOS

Edita los campos de `contact`. El botón de App Store aparece automáticamente en cuanto
`iosAppUrl` tenga una URL válida; para ocultarlo, déjalo como cadena vacía.

### Cambiar textos de la emisora

Edita `station`. Los valores se combinan con los predeterminados del código
(`src/lib/radioStream.ts`), por lo que puedes declarar solo los campos que necesites.

---

## 5. Arquitectura

```text
radio-mia-1057-fm-landing/
├── public/
│   ├── assets/
│   │   ├── logotipo.png            # Logotipo oficial
│   │   └── hero-headphones.png     # Mockup 3/4 de audífonos (PNG transparente)
│   └── radio-config.json           # Configuración editorial en caliente
├── src/
│   ├── components/
│   │   ├── HeroHeadphonesStage.tsx # Reproductor principal
│   │   ├── HeroSoundWaves.tsx      # Ondas reactivas (Canvas + Web Audio API)
│   │   ├── CoverageSection.tsx     # Cobertura y mockup móvil interactivo
│   │   ├── CabinaSection.tsx       # Contacto a cabina por WhatsApp y redes
│   │   ├── StickyMiniPlayer.tsx    # Mini-reproductor flotante al hacer scroll
│   │   └── ui/                     # Primitivos de animación reutilizables
│   ├── hooks/
│   │   ├── useRadioPlayer.ts       # Motor HTML5, reconexión y metadatos Icecast
│   │   └── useTheme.ts             # Modo claro/oscuro persistido
│   ├── lib/
│   │   ├── radioStream.ts          # Lógica pura: config, reconexión y parsing
│   │   └── radioStream.test.ts     # Pruebas unitarias (Vitest)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── docs/
│   └── CONEXION-RADIO.md           # Guía técnica para ingeniería de la emisora
├── index.html
├── AGENTS.md                       # Contexto técnico para agentes de IA y desarrolladores
└── README.md
```

### Cómo funciona el reproductor

1. Al cargar, `useRadioPlayer` solicita `./radio-config.json` y mezcla el resultado con los
   valores predeterminados del código.
2. Al pulsar **Play**, se crea un `<audio crossOrigin="anonymous" preload="none">` que apunta
   al stream. No se consume tráfico hasta la interacción del oyente.
3. Si la conexión se corta, se reintenta con backoff exponencial acotado; tras agotar los
   intentos se ofrece el reproductor externo de respaldo.
4. Cada 20 segundos se consulta `status-json.xsl` para mostrar oyentes y "Sonando ahora".
   Si el encoder no envía metadatos, se muestra *"Señal HD en Vivo · 24/7"*.

---

## 6. Comandos

```bash
pnpm install      # Instalar dependencias
pnpm dev          # Servidor de desarrollo local
pnpm test         # Pruebas unitarias del motor de streaming
pnpm build        # Verificación TypeScript + build estático en dist/
pnpm preview      # Previsualizar el build de producción
```

El build ejecuta `tsc -b` (TypeScript estricto) y `vite build`; cualquier error de tipos
detiene la compilación.

---

## 7. Checklist de entrega

- [ ] `pnpm test` y `pnpm build` en verde.
- [ ] `public/radio-config.json` con stream, redes, WhatsApp y `iosAppUrl` actualizados.
- [ ] Repositorio conectado a Vercel y dominio con HTTPS activo.
- [ ] Verificar reproducción en iOS Safari, Android Chrome y escritorio.
- [ ] Compartir [docs/CONEXION-RADIO.md](./docs/CONEXION-RADIO.md) con ingeniería de la emisora.
