# AGENTS.md — Radio Mía 105.7 FM Landing Page

Guía de contexto rápido para agentes de IA y desarrolladores que trabajen en este repositorio.

## 1. Propósito del proyecto

Landing page oficial responsiva (móvil, tablet y escritorio) con modo claro/oscuro y reproductor nativo en vivo para **Radio Mía 105.7 FM** (Carrizal, Altos Mirandinos, Estado Miranda, Venezuela). Diseñada como sitio **100% estático** desplegable directamente en **Vercel** o en el **cPanel/Apache** actual de `radiomia1057.com`.

## 2. Stack y comandos

- **Gestor de paquetes:** `pnpm` (usar siempre `pnpm`, nunca `npm` ni `yarn`).
- **Framework:** React 19 + TypeScript (`strict: true`, `noUnusedLocals`, `noUnusedParameters`) + Vite 6 + Tailwind CSS v4.
- **Animaciones:** `motion` (`LazyMotion` + `domMax`) + CSS nativo + Canvas 2D con Web Audio API.
- **Íconos:** `lucide-react`.
- **Pruebas:** Vitest (`src/lib/radioStream.test.ts`).

```bash
pnpm install   # Instalar dependencias
pnpm dev       # Servidor local con HMR
pnpm test      # Ejecutar pruebas unitarias del motor radial
pnpm build     # Verificar tipos (tsc -b) y compilar en dist/
pnpm preview   # Previsualizar dist/ en servidor local
```

## 3. Arquitectura y mapa de archivos

```text
├── public/
│   ├── radio-config.json              # Configuración editable en caliente sin recompilar
│   └── assets/
│       ├── logotipo.png               # Logotipo oficial de Radio Mía 105.7 FM
│       └── hero-headphones.png        # PNG con transparencia real (audífonos 3/4)
├── docs/
│   └── CONEXION-RADIO.md              # Guía técnica para ingenieros (Icecast, CORS, HTTPS, Now Playing)
├── src/
│   ├── lib/
│   │   ├── radioStream.ts             # Funciones puras: config merge, cache-bust, backoff, parser Icecast
│   │   └── radioStream.test.ts        # Pruebas unitarias (Vitest)
│   ├── hooks/
│   │   ├── useRadioPlayer.ts          # Control de <audio>, reconexión automática, Web Audio AnalyserNode y polling
│   │   └── useTheme.ts                # Modo claro / oscuro con persistencia en localStorage
│   ├── components/
│   │   ├── HeroHeadphonesStage.tsx    # Audífonos 3/4, botón Play/Pause, ondas circulares y barra de volumen
│   │   ├── HeroSoundWaves.tsx         # Ondas de sonido reactivas en el fondo del Hero (Canvas + AnalyserNode)
│   │   ├── CoverageSection.tsx        # Cobertura Altos Mirandinos + mockup de smartphone interactivo
│   │   ├── CabinaSection.tsx          # Bento asimétrico con compositor directo a WhatsApp + Instagram + X
│   │   ├── StickyMiniPlayer.tsx       # Mini-reproductor flotante al hacer scroll
│   │   └── ui/                        # Primitivos ligeros: BlurTextReveal, BorderBeam, BroadcastMarquee, ScrollReveal, SpotlightCard
│   ├── App.tsx                        # Layout principal, header, menú móvil overlay y secciones
│   ├── index.css                      # Tokens de tema claro/oscuro (@custom-variant dark) y keyframes
│   └── main.tsx
├── README.md                          # Guía de despliegue (Vercel / cPanel) y documentación general
└── AGENTS.md                          # Este archivo
```

## 4. Cómo funciona la conexión con la radio en vivo

- Al iniciar, `useRadioPlayer` carga `./radio-config.json` con `cache: 'no-store'` y hace merge seguro contra `DEFAULT_RADIO_CONFIG` vía `mergeRadioConfig()` (nunca rompe si falta un campo).
- El stream actual es **Icecast 2** (`https://server6.globalhostla.com:8042/stream`, AAC+ 64 kbps, HTTPS válido y CORS abierto), reproducido con `<audio crossOrigin="anonymous" preload="none">`.
- `status-json.xsl` se consulta cada `metadataPollMs` (20 s). Si el encoder no envía `title`/`artist`, se muestra un texto de respaldo limpio; si los activa en el futuro, aparecen automáticamente.
- Si falla la conexión tras `reconnectMaxAttempts`, se ofrece reintento y un reproductor `iframe` de respaldo (`fallbackIframeUrl`).

## 5. Identidad visual y reglas de diseño

- **Paleta oficial:**
  - Naranja señal: `#F58226` (`--color-mia-orange`)
  - Azul cobalto: `#236BB5` (`--color-mia-blue`)
  - Tinta / consola: `#231F20` / `#1A1718`
  - Superficies: `#FAF9F6` / `#FFFFFF` / `#EAF2FD` (claro) · `#111011` / `#1A1819` / `#141923` (oscuro)
- **Tipografías:** *Bricolage Grotesque* (display) + *Plus Jakarta Sans* (cuerpo), con `tabular-nums` para frecuencias y métricas.

## 6. Invariantes y restricciones importantes

1. **Solo información real verificada:** no inventar horarios/programas de radio ficticios ni enlaces falsos de App Store. `contact.iosAppUrl` existe como campo opcional vacío en `public/radio-config.json` y el botón de iOS se muestra solo cuando tiene URL.
2. **Sin parpadeo al cambiar tema:** no añadir `transition-colors` desfasado a contenedores padre (`body`, `header`, `#cobertura`) respecto a sus tarjetas hijas; el cambio claro/oscuro debe aplicarse atómicamente en un solo frame.
3. **Menú móvil sin saltos de layout:** el menú hamburguesa debe mantenerse en `position: absolute` (`top-full`) para nunca desplazar el contenido inferior.
4. **Animaciones ligeras:** evitar `filter: blur()` en transiciones de entrada de texto/scroll; usar propiedades compuestas en GPU (`opacity`, `transform`).
5. **Despliegue sin lock-in:** no dejar `vercel.json` en la raíz (Vercel detecta Vite automáticamente; si se requieren cabeceras personalizadas, consultar el ejemplo documentado en `README.md`). Mantener `base: './'` en `vite.config.ts` para compatibilidad con Vercel y cPanel.
6. **Antes de dar una tarea por cerrada:** ejecutar `pnpm test` y `pnpm build` y verificar que ambos pasen sin errores.
