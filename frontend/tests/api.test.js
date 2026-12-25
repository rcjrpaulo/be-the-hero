import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadApi() {
    vi.resetModules();

    return (await import('../src/services/api')).default;
}

describe('API service', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('should call the local backend by default', async () => {
        vi.stubEnv('VITE_API_URL', '');

        const api = await loadApi();

        expect(api.defaults.baseURL).toBe('http://localhost:3333');
    });

    it('should call the backend set in VITE_API_URL', async () => {
        vi.stubEnv('VITE_API_URL', 'https://api.example.org');

        const api = await loadApi();

        expect(api.defaults.baseURL).toBe('https://api.example.org');
    });

    it('should expose the HTTP methods used by the pages', async () => {
        const api = await loadApi();

        expect(typeof api.get).toBe('function');
        expect(typeof api.post).toBe('function');
        expect(typeof api.delete).toBe('function');
    });
});
