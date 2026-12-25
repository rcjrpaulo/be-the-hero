import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';

import Register from '../src/pages/Register';
import api from '../src/services/api';
import { expectNavigatedTo, fill, renderPage } from './helpers';

vi.mock('../src/services/api', () => ({ default: { post: vi.fn() } }));

function fillForm() {
    fill('Nome da ONG', 'APAD');
    fill('E-mail', 'contato@apad.com.br');
    fill('WhatsApp', '16999990000');
    fill('Cidade', 'Ribeirão Preto');
    fill('UF', 'SP');
}

describe('Register', () => {
    beforeEach(() => {
        vi.spyOn(window, 'alert').mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.clearAllMocks();
    });

    it('should show the register form and the link back to logon', () => {
        renderPage(<Register />, '/register');

        expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeTruthy();
        expect(screen.getByPlaceholderText('E-mail').getAttribute('type')).toBe('email');
        expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Já tenho cadastro' }).getAttribute('href')).toBe('/');
    });

    it('should register the ONG, show the access ID and go back to logon', async () => {
        api.post.mockResolvedValue({ data: { id: 'abc12345' } });

        renderPage(<Register />, '/register');

        fillForm();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await expectNavigatedTo('/');

        expect(api.post).toHaveBeenCalledTimes(1);
        expect(api.post).toHaveBeenCalledWith('ongs', {
            name: 'APAD',
            email: 'contato@apad.com.br',
            whatsapp: '16999990000',
            city: 'Ribeirão Preto',
            uf: 'SP',
        });
        expect(window.alert).toHaveBeenCalledTimes(1);
        expect(window.alert).toHaveBeenCalledWith('Seu ID de acesso: abc12345');
    });

    it('should warn and stay on the page when the register fails', async () => {
        api.post.mockRejectedValue(new Error('Request failed with status code 400'));

        renderPage(<Register />, '/register');

        fillForm();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await waitFor(() => {
            expect(window.alert).toHaveBeenCalledWith('Erro no cadastro, tente novamente.');
        });

        expect(window.alert).toHaveBeenCalledTimes(1);
        expect(screen.queryByTestId('current-path')).toBeNull();
        expect(screen.getByPlaceholderText('Nome da ONG').value).toBe('APAD');
    });
});
