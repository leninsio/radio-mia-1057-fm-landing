import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_RADIO_CONFIG,
  RadioConfig,
  RadioMetadata,
  buildStreamUrlWithCacheBust,
  computeReconnectDelay,
  loadRadioConfig,
  parseIcecastStatus,
} from '../lib/radioStream';

export type PlayerStatus = 'idle' | 'connecting' | 'playing' | 'reconnecting' | 'error';

const VOLUME_STORAGE_KEY = 'radio_mia_1057_volume';

function getInitialVolume(): number {
  try {
    const saved = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (saved !== null) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage access errors in private browsing
  }
  return 0.8;
}

export function useRadioPlayer() {
  const [config, setConfig] = useState<RadioConfig>(DEFAULT_RADIO_CONFIG);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [volume, setVolumeState] = useState<number>(getInitialVolume);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reconnectAttempt, setReconnectAttempt] = useState<number>(0);
  const [metadata, setMetadata] = useState<RadioMetadata>({
    isOnline: true,
    trackTitle: null,
    artist: null,
    listeners: null,
    listenerPeak: null,
    bitrate: 64,
    serverName: 'RADIO MIA 105.7 FM',
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const wantsPlayRef = useRef<boolean>(false);
  const attemptRef = useRef<number>(0);
  const configRef = useRef<RadioConfig>(DEFAULT_RADIO_CONFIG);

  useEffect(() => {
    let active = true;
    loadRadioConfig('./radio-config.json').then((loaded) => {
      if (!active) return;
      configRef.current = loaded;
      setConfig(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const ensureAudioGraph = useCallback((audio: HTMLAudioElement) => {
    if (analyserRef.current) {
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return;
      const ctx = new AudioContextCtor();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;
      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceNodeRef.current = source;
    } catch {
      // If browser restricts Web Audio API on cross-origin stream, audio still plays natively
    }
  }, []);

  const startStream = useCallback(
    (isReconnect = false) => {
      const audio = audioRef.current;
      if (!audio) return;

      const { primaryUrl } = configRef.current.stream;
      const targetUrl = isReconnect
        ? buildStreamUrlWithCacheBust(primaryUrl)
        : buildStreamUrlWithCacheBust(primaryUrl);

      setErrorMessage(null);
      setStatus(isReconnect ? 'reconnecting' : 'connecting');

      ensureAudioGraph(audio);
      audio.src = targetUrl;
      audio.load();

      audio
        .play()
        .then(() => {
          attemptRef.current = 0;
          setReconnectAttempt(0);
          setStatus('playing');
          setErrorMessage(null);
        })
        .catch(() => {
          if (!wantsPlayRef.current) return;
          setStatus('error');
          setErrorMessage(
            'No pudimos conectar directamente con el stream. Reintenta o usa el reproductor de respaldo.',
          );
        });
    },
    [ensureAudioGraph],
  );

  const scheduleReconnect = useCallback(() => {
    if (!wantsPlayRef.current) return;
    const { reconnectMaxAttempts, reconnectBaseDelayMs } = configRef.current.stream;
    const nextAttempt = attemptRef.current + 1;

    if (nextAttempt > reconnectMaxAttempts) {
      setStatus('error');
      setErrorMessage(
        'La señal se interrumpió tras varios intentos. Pulsa Reintentar o abre el reproductor alternativo.',
      );
      return;
    }

    attemptRef.current = nextAttempt;
    setReconnectAttempt(nextAttempt);
    setStatus('reconnecting');

    clearReconnectTimer();
    const delay = computeReconnectDelay(nextAttempt, reconnectBaseDelayMs);
    reconnectTimerRef.current = window.setTimeout(() => {
      if (wantsPlayRef.current) {
        startStream(true);
      }
    }, delay);
  }, [clearReconnectTimer, startStream]);

  useEffect(() => {
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'none';
    audio.volume = isMuted ? 0 : volume;
    audioRef.current = audio;

    const handlePlaying = () => {
      attemptRef.current = 0;
      setReconnectAttempt(0);
      setStatus('playing');
      setErrorMessage(null);
    };

    const handleWaiting = () => {
      if (wantsPlayRef.current) {
        setStatus('connecting');
      }
    };

    const handleErrorOrEnd = () => {
      if (wantsPlayRef.current) {
        scheduleReconnect();
      }
    };

    const handleOnline = () => {
      if (wantsPlayRef.current && audio.paused) {
        attemptRef.current = 0;
        startStream(true);
      }
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('stalled', handleErrorOrEnd);
    audio.addEventListener('error', handleErrorOrEnd);
    audio.addEventListener('ended', handleErrorOrEnd);
    window.addEventListener('online', handleOnline);

    return () => {
      clearReconnectTimer();
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('stalled', handleErrorOrEnd);
      audio.removeEventListener('error', handleErrorOrEnd);
      audio.removeEventListener('ended', handleErrorOrEnd);
      window.removeEventListener('online', handleOnline);
      audio.pause();
      audio.src = '';
      sourceNodeRef.current?.disconnect();
      analyserRef.current?.disconnect();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, [clearReconnectTimer, scheduleReconnect, startStream]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Poll Icecast metadata (/status-json.xsl)
  useEffect(() => {
    let cancelled = false;

    const fetchMetadata = async () => {
      const { metadataUrl } = config.stream;
      if (!metadataUrl) return;
      try {
        const res = await fetch(metadataUrl, { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled) {
          setMetadata(parseIcecastStatus(json));
        }
      } catch {
        // Keep last known metadata silently
      }
    };

    fetchMetadata();
    const pollMs = Math.max(5000, config.stream.metadataPollMs || 20000);
    const interval = window.setInterval(fetchMetadata, pollMs);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [config.stream.metadataUrl, config.stream.metadataPollMs]);

  const play = useCallback(() => {
    wantsPlayRef.current = true;
    attemptRef.current = 0;
    setReconnectAttempt(0);
    clearReconnectTimer();
    startStream(false);
  }, [clearReconnectTimer, startStream]);

  const pause = useCallback(() => {
    wantsPlayRef.current = false;
    clearReconnectTimer();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setStatus('idle');
    setErrorMessage(null);
  }, [clearReconnectTimer]);

  const togglePlay = useCallback(() => {
    if (status === 'playing' || status === 'connecting' || status === 'reconnecting') {
      pause();
    } else {
      play();
    }
  }, [pause, play, status]);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage error
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  return {
    config,
    status,
    isPlaying: status === 'playing',
    isBusy: status === 'connecting' || status === 'reconnecting',
    volume,
    isMuted,
    errorMessage,
    reconnectAttempt,
    metadata,
    analyserRef,
    play,
    pause,
    togglePlay,
    setVolume,
    toggleMute,
  };
}
