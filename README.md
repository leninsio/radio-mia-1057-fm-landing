# Radio Mía 105.7 FM — Landing Page Oficial (Aporte de Pasantías)

Landing page moderna, responsiva (móvil, tablet y escritorio), con modo claro/oscuro y reproductor nativo conectado directamente al streaming HD en vivo de **Radio Mía 105.7 FM** (`radiomia1057.com`).

---

## Despliegue rápido en cPanel (sin instalar nada)

La carpeta **`dist/`** incluida en este paquete ya está compilada y lista para producción:

1. Entra al **Administrador de Archivos** de cPanel en `radiomia1057.com` y abre `public_html/`.
2. Respalda el `index.html` anterior (el iframe actual) y sube todo el contenido de la carpeta **`dist/`** (`index.html`, `radio-config.json` y la carpeta `assets/`).
3. Si alguna vez cambian el servidor de streaming, redes, WhatsApp o publican la app de iOS, solo edita **`radio-config.json`** directo en cPanel sin recompilar.

> Para detalles técnicos sobre Icecast, CORS, HTTPS y cómo activar el nombre de la canción en vivo (*Now Playing*), consulta **[CONEXION-RADIO.md](./CONEXION-RADIO.md)**.

---

## Estructura del proyecto

```text
├── dist/                        # Build estático listo para subir a cPanel (public_html/)
├── public/
│   ├── assets/
│   │   ├── logotipo.png         # Logotipo oficial de Radio Mía 105.7 FM
│   │   └── hero-headphones.png  # Mockup 3/4 de audífonos con transparencia PNG
│   └── radio-config.json        # Configuración editable en caliente (stream, redes, contacto)
├── src/
│   ├── components/
│   │   ├── HeroHeadphonesStage.tsx  # Reproductor principal con audífonos 3/4 y botón Play
│   │   ├── HeroSoundWaves.tsx       # Ondas reactivas al audio en vivo (Canvas + Web Audio API)
│   │   ├── ScheduleSection.tsx      # Parrilla interactiva con hora de Venezuela (VET)
│   │   ├── CoverageSection.tsx      # Cobertura Altos Mirandinos + mockup móvil interactivo
│   │   ├── CabinaSection.tsx        # Compositor directo a WhatsApp de cabina + redes
│   │   ├── StickyMiniPlayer.tsx     # Mini-reproductor flotante al hacer scroll
│   │   └── ui/                      # Primitivos ligeros de animación (BlurText, BorderBeam, Marquee, Spotlight)
│   ├── data/
│   │   └── schedule.ts              # Parrilla de programación editable
│   ├── hooks/
│   │   ├── useRadioPlayer.ts        # Motor de audio HTML5, reconexión automática y metadatos Icecast
│   │   └── useTheme.ts              # Modo claro / oscuro con persistencia en localStorage
│   ├── lib/
│   │   ├── radioStream.ts           # Lógica pura de configuración, reconexión y parsing Icecast
│   │   └── radioStream.test.ts      # Pruebas unitarias (Vitest)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── CONEXION-RADIO.md            # Guía técnica para los ingenieros de la emisora
└── README.md
```

---

## Stack y rendimiento

- **React 19 + TypeScript (modo estricto) + Vite 6 + Tailwind CSS v4**
- **Animaciones ligeras:** `motion` con `LazyMotion` + CSS nativo + Canvas nativo con Web Audio API (`0 KB` de librería de visualizador).
- **100% estático:** no requiere Node.js ni base de datos en el servidor de la emisora (funciona directo en Apache/cPanel).
- **Accesibilidad y rendimiento:** `preload="none"` para no consumir datos móviles hasta pulsar Play, soporte `prefers-reduced-motion` y contraste verificado en modo claro y oscuro.

---

## Comandos para desarrollo local

Requiere Node.js 20+ y `pnpm`:

```bash
pnpm install      # Instalar dependencias
pnpm dev          # Servidor de desarrollo local
pnpm test         # Ejecutar pruebas unitarias del motor de streaming
pnpm build        # Compilar versión estática de producción en dist/
```
