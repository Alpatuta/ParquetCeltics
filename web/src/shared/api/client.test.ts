import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadClient() {
  vi.resetModules();
  return import('./client');
}

describe('apiClient', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('uses VITE_API_BASE_URL when it is set', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    const { apiBaseUrl } = await loadClient();
    expect(apiBaseUrl).toBe('https://api.example.test');
  });

  it('falls back to localhost:5080 when it is not set', async () => {
    vi.stubEnv('VITE_API_BASE_URL', undefined);
    const { apiBaseUrl } = await loadClient();
    expect(apiBaseUrl).toBe('http://localhost:5080');
  });
});
