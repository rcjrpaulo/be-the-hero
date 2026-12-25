import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';

import Logon from '../src/pages/Logon';
import api from '../src/services/api';
import { expectNavigatedTo, fill, renderPage } from './helpers';

vi.mock('../src/services/api', () => ({ default: { post: vi.fn() } }));

describe('Logon', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.spyOn(window, 'alert').mockImplementation(() => {});
        vi.spyOn(console, 'log').mockImplementation(() => {});
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.clearAllMocks();
    });

    it('should show the logon form and the link to register', () => {
        renderPage(<Logon />, '/');

        expect(screen.getByRole('heading', { name: 'Faça seu logon' })).toBeTruthy();
        expect(screen.getByPlaceholderText('Sua ID').value).toBe('');
        expect(screen.getByRole('button', { name: 'Entrar' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Não tenho cadastro' }).getAttribute('href')).toBe('/register');
    });

    it('should log in with the ONG ID, remember the ONG and go to the profile', async () => {
        api.post.mockResolvedValue({ data: { name: 'APAD' } });

        renderPage(<Logon />, '/');

        fill('Sua ID', 'abc12345');
        fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

        await expectNavigatedTo('/profile');

        expect(api.post).toHaveBeenCalledTimes(1);
        expect(api.post).toHaveBeenCalledWith('sessions', { id: 'abc12345' });
        expect(localStorage.getItem('ongId')).toBe('abc12345');
        expect(localStorage.getItem('ongName')).toBe('APAD');
        expect(window.alert).not.toHaveBeenCalled();
    });

    it('should warn and stay on the page when the login fails', async () => {
        api.post.mockRejectedValue(new Error('Request failed with status code 400'));

        renderPage(<Logon />, '/');

        fill('Sua ID', 'wrong-id');
        fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

        await waitFor(() => {
            expect(window.alert).toHaveBeenCalledWith('Falha no login, tente novamente.');
        });

        expect(screen.getByRole('heading', { name: 'Faça seu logon' })).toBeTruthy();
        expect(screen.queryByTestId('current-path')).toBeNull();
        expect(localStorage.getItem('ongId')).toBeNull();
        expect(localStorage.getItem('ongName')).toBeNull();
    });
});
