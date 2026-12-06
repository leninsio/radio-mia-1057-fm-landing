# Guía de conexión de radio en vivo — Radio Mía 105.7 FM

Documento técnico para el equipo de ingeniería de la emisora. Explica cómo la landing page
se conecta al streaming, cómo cambiar la señal sin recompilar y qué requisitos debe cumplir
el servidor de audio (Icecast) para que la reproducción, el analizador de ondas y los
metadatos funcionen en todos los navegadores.

El sitio es **100% estático**. Puede publicarse en Vercel o en el hosting Apache/cPanel de
`radiomia1057.com`; en ambos casos la conexión radial está desacoplada del código.

---

## 1. Cómo funciona la conexión

1. **Configuración externa (`radio-config.json`).**
   Al cargar, la web hace `fetch('./radio-config.json')` y combina el resultado con los
   valores predeterminados de `src/lib/radioStream.ts`. En el repositorio el archivo vive en
   `public/radio-config.json`; en el sitio publicado queda en la raíz (`/radio-config.json`).
2. **Stream directo por HTML5 (sin iframes).**
   `src/hooks/useRadioPlayer.ts` crea un `<audio crossOrigin="anonymous" preload="none">`
   apuntando a `stream.primaryUrl` (actualmente `https://server6.globalhostla.com:8042/stream`,
   AAC+ 64 kbps).
   - **Reconexión automática** con backoff exponencial si Icecast corta la conexión o el
     oyente cambia de Wi-Fi a datos móviles.
   - **Web Audio API (`AnalyserNode`)** para animar el ecualizador en tiempo real, con
     fallback automático cuando iOS/Safari restringe el `AudioContext`.
   - Respeta las políticas de autoplay: el audio solo inicia al pulsar **Play**, por lo que
     no se consume tráfico móvil sin interacción.
3. **Lectura de "Sonando ahora" (`status-json.xsl`).**
   Cada 20 segundos (`stream.metadataPollMs`) consulta `stream.metadataUrl`.
   - Si el encoder envía `title` y/o `artist` (o el formato `"Artista - Canción"`), aparecen
     automáticamente en el reproductor y en el mini-reproductor.
   - Si el encoder no envía metadatos (estado actual de la señal), se muestra de forma limpia
     *"Señal HD en Vivo · 24/7"*.
4. **Reproductor de respaldo.**
   Tras agotar `stream.reconnectMaxAttempts`, se ofrece abrir
   `stream.fallbackIframeUrl` con un clic.

---

## 2. Cambiar la conexión sin recompilar

### En cPanel (sitio ya publicado)

Después de subir el contenido de `dist/` a `public_html/`, edita directamente
`public_html/radio-config.json`. Los cambios se aplican al recargar la página; no hace falta
recompilar ni reiniciar nada.

### En Vercel

El sitio se genera desde el repositorio. Edita `public/radio-config.json`, haz commit y push
a `main`; Vercel reconstruye y publica automáticamente. No requiere variables de entorno.

### Campos relevantes

```json
{
  "stream": {
    "primaryUrl": "https://server6.globalhostla.com:8042/stream",
    "fallbackUrl": "http://server6.globalhostla.com:8042/stream",
    "metadataUrl": "https://server6.globalhostla.com:8042/status-json.xsl",
    "metadataPollMs": 20000,
    "fallbackIframeUrl": "https://player.globalstreaming.com.ve/...",
    "reconnectMaxAttempts": 5,
    "reconnectBaseDelayMs": 1500
  },
  "contact": {
    "whatsappNumber": "+58 424-8784546",
    "whatsappUrl": "https://wa.me/584248784546?...",
    "instagramUrl": "https://instagram.com/radiomia1057",
    "xUrl": "https://x.com/radiomia1057",
    "androidAppUrl": "https://play.google.com/store/apps/details?id=ve.com.globalhost.radiomia",
    "iosAppUrl": ""
  }
}
```

> **App iOS:** al pegar una URL válida en `contact.iosAppUrl`, el botón de App Store aparece
> automáticamente. Si se deja vacío, el botón no se muestra.

---

## 3. Requisitos del servidor de streaming

Si la emisora migra de proveedor o de servidor Icecast, el nuevo origen debe cumplir:

| Requisito | Detalle |
| --------- | ------- |
| **HTTPS** | El stream y el endpoint de metadatos deben servirse con certificado SSL válido. Un sitio HTTPS no puede reproducir audio HTTP sin bloqueos del navegador (mixed content). |
| **CORS** | Responder `Access-Control-Allow-Origin: *` (o `https://radiomia1057.com`) tanto en el stream como en `status-json.xsl`, para el analizador de ondas y la lectura de metadatos. |
| **Content-Type** | El mount debe entregar el audio con un tipo reproducible (`audio/aacp`, `audio/mpeg`, etc.). |
| **Metadatos** | `status-json.xsl` debe estar habilitado en Icecast. |

### Verificación rápida desde terminal

```bash
# Cabeceras del stream (buscar access-control-allow-origin y content-type)
curl -sI https://server6.globalhostla.com:8042/stream | grep -iE 'HTTP/|content-type|access-control'

# Estado y metadatos actuales
curl -s https://server6.globalhostla.com:8042/status-json.xsl
```

---

## 4. Activar el nombre de la canción en vivo (Now Playing)

Actualmente `server6.globalhostla.com:8042/status-json.xsl` responde correctamente pero sin
los campos `title` ni `artist`. Para activarlos:

1. En el software de automatización de cabina (**RadioBOSS, ZaraRadio, BUTT, SAM Broadcaster
   o Jazler**), habilitar el envío de metadatos (*Send title updates / ICY metadata*) hacia
   Icecast, en formato `Artista - Título`.
2. Verificar el estado con `curl -s .../status-json.xsl` y confirmar los campos `title`.
3. No hay que cambiar nada en la web: el nombre aparecerá en menos de 20 segundos.

---

## 5. Comandos de desarrollo y despliegue

```bash
pnpm install      # Instalar dependencias
pnpm dev          # Servidor de desarrollo local
pnpm test         # Pruebas del motor de conexión radial
pnpm build        # Verificación TypeScript + build estático en dist/
pnpm preview      # Previsualizar el build de producción
```

Para el despliegue general (Vercel y cPanel), consulta el [README](../README.md).
