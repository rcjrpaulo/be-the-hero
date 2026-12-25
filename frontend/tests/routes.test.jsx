import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import App from '../src/App';
import api from '../src/services/api';

vi.mock('../src/services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));

function renderAppAt(path) {
    window.history.pushState({}, '', path);

    return render(<App />);
}

describe('Routes', () => {
    beforeEach(() => {
        localStorage.clear();
        api.get.mockResolvedValue({ data: [] });
    });

    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('should show the logon page on /', () => {
        renderAppAt('/');

        expect(screen.getByRole('heading', { name: 'Faça seu logon' })).toBeTruthy();
    });

    it('should show the register page on /register', () => {
        renderAppAt('/register');

        expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeTruthy();
    });

    it('should show the profile page on /profile', async () => {
        localStorage.setItem('ongId', 'abc12345');
        localStorage.setItem('ongName', 'APAD');

        renderAppAt('/profile');

        expect(await screen.findByRole('heading', { name: 'Casos Cadastrados' })).toBeTruthy();
        expect(api.get).toHaveBeenCalledWith('profile', { headers: { Authorization: 'abc12345' } });
    });

    it('should show the new incident page on /incidents/new', () => {
        renderAppAt('/incidents/new');

        expect(screen.getByRole('heading', { name: 'Cadastrar novo caso' })).toBeTruthy();
    });

    it('should show nothing on an unknown address', () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});

        const { container } = renderAppAt('/unknown');

        expect(container.innerHTML).toBe('');

        vi.restoreAllMocks();
    });
});
