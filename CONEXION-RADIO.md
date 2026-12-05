# Guía de Conexión de Radio en Vivo — Radio Mía 105.7 FM

Esta landing page está diseñada como un sitio **100% estático** (compatible con el servidor Apache/cPanel actual de `radiomia1057.com`) con un **módulo de conexión radial desacoplado** para que el equipo técnico de la emisora pueda administrar o cambiar la señal sin tocar código ni recompilar el proyecto.

---

## 1. Cómo funciona la conexión con la radio

1. **Archivo de configuración externo (`radio-config.json`):**
   Al cargar la página, la web lee `radio-config.json` (ubicado en la raíz de `dist/` una vez compilado).
2. **Conexión directa al stream Icecast (sin depender de iframes):**
   El módulo `src/hooks/useRadioPlayer.ts` abre un elemento nativo HTML5 `<audio crossOrigin="anonymous" preload="none">` apuntando a `stream.primaryUrl` (actualmente `https://server6.globalhostla.com:8042/stream`, AAC+ 64 kbps).
   - Incluye **reconexión automática con backoff exponencial** si Icecast cierra la conexión o el oyente cambia de Wi-Fi a datos móviles.
   - Usa **Web Audio API (`AnalyserNode`)** para animar el ecualizador en tiempo real (con fallback automático en iOS/Safari si el navegador restringe el `AudioContext`).
   - Respeta las políticas de autoplay de iOS y Android (el audio inicia solo al pulsar *Play* para no consumir datos innecesariamente).
3. **Lectura automática de "Sonando Ahora" (`status-json.xsl`):**
   Cada 20 segundos consulta `stream.metadataUrl` (`https://server6.globalhostla.com:8042/status-json.xsl`).
   - Si el encoder envía `title` y/o `artist` (o formato `"Artista - Canción"`), aparece automáticamente en el reproductor.
   - Si el encoder no envía metadatos (estado actual), muestra de forma limpia *"Señal HD en Vivo · 24/7"*.
4. **Reproductor de respaldo:**
   Si alguna vez el stream directo falla tras 5 intentos, el oyente o el ingeniero puede abrir el reproductor de respaldo (`stream.fallbackIframeUrl`) con un clic.

---

## 2. Cómo cambiar la conexión sin recompilar (en cPanel)

Una vez subida la carpeta `dist/` a `public_html/` en cPanel, solo edita el archivo **`radio-config.json`**:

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

> **Nota sobre iOS:** si la emisora publica una app oficial en la App Store, basta con pegar la URL en `contact.iosAppUrl` para que el botón de **App Store (iOS)** aparezca automáticamente en la web.

> **Requisito importante si migran de servidor:** el nuevo servidor de streaming debe servirse por **HTTPS** (certificado SSL válido) y permitir **CORS** (`Access-Control-Allow-Origin: *` o `https://radiomia1057.com`) para que el visualizador de ondas y la lectura de `status-json.xsl` funcionen en todos los navegadores.

---

## 3. Cómo activar el nombre de la canción en vivo (Now Playing)

Actualmente `server6.globalhostla.com:8042/status-json.xsl` responde correctamente pero sin campos `title` ni `artist`. Para activarlos:
1. En el software de automatización/transmisión en cabina (**RadioBOSS, ZaraRadio, BUTT, SAM Broadcaster o Jazler**), habilitar el envío de metadatos (*Send title updates / ICY metadata*) hacia Icecast en formato `Artista - Título`.
2. No hace falta cambiar nada en la web: el nombre de la canción aparecerá automáticamente en menos de 20 segundos.

---

## 4. Comandos de desarrollo y despliegue

```bash
# Instalar dependencias
pnpm install

# Ejecutar en local
pnpm dev

# Correr pruebas del motor de conexión radial
pnpm test

# Generar archivos estáticos listos para subir a cPanel (carpeta dist/)
pnpm build
```
