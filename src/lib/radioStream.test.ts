import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RADIO_CONFIG,
  buildStreamUrlWithCacheBust,
  computeReconnectDelay,
  mergeRadioConfig,
  parseIcecastStatus,
} from './radioStream';

describe('radioStream engine', () => {
  it('merges partial external radio-config.json without losing defaults', () => {
    const merged = mergeRadioConfig({
      stream: {
        primaryUrl: 'https://nuevo-servidor.com:8000/live',
      },
    });

    expect(merged.stream.primaryUrl).toBe('https://nuevo-servidor.com:8000/live');
    expect(merged.stream.metadataUrl).toBe(DEFAULT_RADIO_CONFIG.stream.metadataUrl);
    expect(merged.station.name).toBe('Radio Mía 105.7 FM');
  });

  it('appends cache-busting query parameter cleanly on reconnect', () => {
    expect(
      buildStreamUrlWithCacheBust('https://server6.globalhostla.com:8042/stream', 1700000000),
    ).toBe('https://server6.globalhostla.com:8042/stream?t=1700000000');

    expect(
      buildStreamUrlWithCacheBust('https://server6.globalhostla.com:8042/stream?mount=hd', 1700000000),
    ).toBe('https://server6.globalhostla.com:8042/stream?mount=hd&t=1700000000');
  });

  it('computes bounded exponential reconnect delay', () => {
    expect(computeReconnectDelay(1, 1500)).toBe(1500);
    expect(computeReconnectDelay(2, 1500)).toBe(3000);
    expect(computeReconnectDelay(3, 1500)).toBe(6000);
    expect(computeReconnectDelay(10, 1500)).toBe(15000);
  });

  it('parses Icecast status when title and artist are empty (current Radio Mía state)', () => {
    const parsed = parseIcecastStatus({
      icestats: {
        server_id: 'Icecast 2.4.0-kh15',
        source: {
          bitrate: 64,
          server_type: 'audio/aacp',
          listeners: 4,
          listener_peak: 12,
          server_name: 'RADIO MIA 105.7 FM',
        },
      },
    });

    expect(parsed.isOnline).toBe(true);
    expect(parsed.listeners).toBe(4);
    expect(parsed.listenerPeak).toBe(12);
    expect(parsed.bitrate).toBe(64);
    expect(parsed.trackTitle).toBeNull();
    expect(parsed.artist).toBeNull();
  });

  it('parses Icecast status with combined "Artist - Title" string and array sources', () => {
    const parsed = parseIcecastStatus({
      icestats: {
        source: [
          {
            listenurl: 'http://server6.globalhostla.com:8042/stream',
            bitrate: 64,
            listeners: 18,
            listener_peak: 42,
            title: 'Marc Anthony - Vivir Mi Vida',
          },
        ],
      },
    });

    expect(parsed.isOnline).toBe(true);
    expect(parsed.artist).toBe('Marc Anthony');
    expect(parsed.trackTitle).toBe('Vivir Mi Vida');
    expect(parsed.listeners).toBe(18);
  });

  it('handles offline or malformed Icecast responses safely', () => {
    const parsed = parseIcecastStatus({ icestats: {} });

    expect(parsed.isOnline).toBe(false);
    expect(parsed.listeners).toBeNull();
    expect(parsed.trackTitle).toBeNull();
  });
});
