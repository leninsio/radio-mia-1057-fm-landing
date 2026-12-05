export interface RadioConfig {
  station: {
    name: string;
    frequency: string;
    band: string;
    slogan: string;
    region: string;
    address: string;
  };
  stream: {
    primaryUrl: string;
    fallbackUrl: string;
    metadataUrl: string;
    metadataPollMs: number;
    fallbackIframeUrl: string;
    reconnectMaxAttempts: number;
    reconnectBaseDelayMs: number;
  };
  contact: {
    whatsappNumber: string;
    whatsappUrl: string;
    instagramHandle: string;
    instagramUrl: string;
    xHandle: string;
    xUrl: string;
    androidAppUrl: string;
    iosAppUrl?: string;
  };
}

export type PartialRadioConfig = {
  station?: Partial<RadioConfig['station']>;
  stream?: Partial<RadioConfig['stream']>;
  contact?: Partial<RadioConfig['contact']>;
};

export interface RadioMetadata {
  isOnline: boolean;
  trackTitle: string | null;
  artist: string | null;
  listeners: number | null;
  listenerPeak: number | null;
  bitrate: number | null;
  serverName: string | null;
}

export const DEFAULT_RADIO_CONFIG: RadioConfig = {
  station: {
    name: 'Radio Mía 105.7 FM',
    frequency: '105.7',
    band: 'FM',
    slogan: 'Más que radio... la mejor radio.',
    region: 'Carrizal, Altos Mirandinos · Estado Miranda',
    address: 'Av. Las Polonias Viejas, C.C. Montebello, Carrizal, Edo. Miranda, Venezuela',
  },
  stream: {
    primaryUrl: 'https://server6.globalhostla.com:8042/stream',
    fallbackUrl: 'http://server6.globalhostla.com:8042/stream',
    metadataUrl: 'https://server6.globalhostla.com:8042/status-json.xsl',
    metadataPollMs: 20000,
    fallbackIframeUrl:
      'https://player.globalstreaming.com.ve/?nr=RADIO%20MIA%20105.7%20FM&s=1&p=42&dr=radiomia1057.com&l=logotipo.png&bgI=fondo.png&c1=F58226&c2=236BB5&c3=F58226&c4=231F20&vt=3&i=radiomia1057&x=radiomia1057&ps=ve.com.globalhost.radiomia',
    reconnectMaxAttempts: 5,
    reconnectBaseDelayMs: 1500,
  },
  contact: {
    whatsappNumber: '+58 424-8784546',
    whatsappUrl:
      'https://wa.me/584248784546?text=Hola%20Radio%20M%C3%ADa%20105.7%20FM%2C%20los%20escucho%20en%20vivo%20desde%20la%20web',
    instagramHandle: '@radiomia1057',
    instagramUrl: 'https://instagram.com/radiomia1057',
    xHandle: '@radiomia1057',
    xUrl: 'https://x.com/radiomia1057',
    androidAppUrl: 'https://play.google.com/store/apps/details?id=ve.com.globalhost.radiomia',
  },
};

export function mergeRadioConfig(partial?: PartialRadioConfig | null): RadioConfig {
  if (!partial) return DEFAULT_RADIO_CONFIG;
  return {
    station: { ...DEFAULT_RADIO_CONFIG.station, ...(partial.station ?? {}) },
    stream: { ...DEFAULT_RADIO_CONFIG.stream, ...(partial.stream ?? {}) },
    contact: { ...DEFAULT_RADIO_CONFIG.contact, ...(partial.contact ?? {}) },
  };
}

export async function loadRadioConfig(configPath = './radio-config.json'): Promise<RadioConfig> {
  try {
    const response = await fetch(configPath, { cache: 'no-store' });
    if (!response.ok) return DEFAULT_RADIO_CONFIG;
    const data = (await response.json()) as PartialRadioConfig;
    return mergeRadioConfig(data);
  } catch {
    return DEFAULT_RADIO_CONFIG;
  }
}

export function buildStreamUrlWithCacheBust(url: string, timestamp = Date.now()): string {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}t=${timestamp}`;
}

export function computeReconnectDelay(
  attempt: number,
  baseDelayMs = 1500,
  maxDelayMs = 15000,
): number {
  const safeAttempt = Math.max(1, attempt);
  return Math.min(baseDelayMs * Math.pow(2, safeAttempt - 1), maxDelayMs);
}

interface RawIcecastSource {
  title?: unknown;
  artist?: unknown;
  listeners?: unknown;
  listener_peak?: unknown;
  bitrate?: unknown;
  server_name?: unknown;
  listenurl?: unknown;
}

interface RawIcecastPayload {
  icestats?: {
    source?: RawIcecastSource | RawIcecastSource[];
  };
}

function cleanString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function cleanNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function parseIcecastStatus(payload: unknown): RadioMetadata {
  const empty: RadioMetadata = {
    isOnline: false,
    trackTitle: null,
    artist: null,
    listeners: null,
    listenerPeak: null,
    bitrate: null,
    serverName: null,
  };

  if (!payload || typeof payload !== 'object') return empty;
  const rawSource = (payload as RawIcecastPayload).icestats?.source;
  if (!rawSource) return empty;

  const source: RawIcecastSource | undefined = Array.isArray(rawSource)
    ? rawSource.find((s) => typeof s?.listenurl === 'string' && s.listenurl.includes('/stream')) ??
      rawSource[0]
    : rawSource;

  if (!source || typeof source !== 'object') return empty;

  const rawTitle = cleanString(source.title);
  let artist = cleanString(source.artist);
  let trackTitle = rawTitle;

  if (!artist && rawTitle && rawTitle.includes(' - ')) {
    const [parsedArtist, ...rest] = rawTitle.split(' - ');
    const joinedTitle = rest.join(' - ').trim();
    if (parsedArtist.trim() && joinedTitle) {
      artist = parsedArtist.trim();
      trackTitle = joinedTitle;
    }
  }

  return {
    isOnline: true,
    trackTitle,
    artist,
    listeners: cleanNumber(source.listeners),
    listenerPeak: cleanNumber(source.listener_peak),
    bitrate: cleanNumber(source.bitrate),
    serverName: cleanString(source.server_name),
  };
}
