import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
    localStorage.clear();
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

describe('apiRequest base URL', () => {
    it('adds the API path when configured with a service origin', async () => {
        vi.stubEnv('VITE_API_URL', 'https://online-shopping-mern-api.onrender.com/');
        const fetchMock = vi.fn().mockResolvedValue({
            headers: { get: () => 'application/json' },
            json: async () => [],
            ok: true
        });
        vi.stubGlobal('fetch', fetchMock);
        const { apiRequest } = await import('./api');

        await apiRequest('/products');

        expect(fetchMock).toHaveBeenCalledWith(
            'https://online-shopping-mern-api.onrender.com/api/products',
            expect.any(Object)
        );
    });

    it('does not duplicate the API path when configured explicitly', async () => {
        vi.stubEnv('VITE_API_URL', 'https://online-shopping-mern-api.onrender.com/api');
        const fetchMock = vi.fn().mockResolvedValue({
            headers: { get: () => 'application/json' },
            json: async () => [],
            ok: true
        });
        vi.stubGlobal('fetch', fetchMock);
        const { apiRequest } = await import('./api');

        await apiRequest('/products');

        expect(fetchMock).toHaveBeenCalledWith(
            'https://online-shopping-mern-api.onrender.com/api/products',
            expect.any(Object)
        );
    });
});
