describe('services/api', () => {
    const originalUrl = process.env.EXPO_PUBLIC_API_URL;

    function loadApi() {
        let api;
        jest.isolateModules(() => {
            api = require('../src/services/api').default;
        });
        return api;
    }

    afterEach(() => {
        if (originalUrl === undefined) {
            delete process.env.EXPO_PUBLIC_API_URL;
        } else {
            process.env.EXPO_PUBLIC_API_URL = originalUrl;
        }
    });

    it('usa o endereço do backend definido em EXPO_PUBLIC_API_URL', () => {
        process.env.EXPO_PUBLIC_API_URL = 'http://192.168.0.10:3333';

        expect(loadApi().defaults.baseURL).toBe('http://192.168.0.10:3333');
    });

    it('usa http://localhost:3333 quando a variável não está definida', () => {
        delete process.env.EXPO_PUBLIC_API_URL;

        expect(loadApi().defaults.baseURL).toBe('http://localhost:3333');
    });
});
