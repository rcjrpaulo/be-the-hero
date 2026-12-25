import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';

import NewIncident from '../src/pages/NewIncident';
import api from '../src/services/api';
import { expectNavigatedTo, fill, renderPage } from './helpers';

vi.mock('../src/services/api', () => ({ default: { post: vi.fn() } }));

function fillForm() {
    fill('Título do caso', 'Cadelinha atropelada');
    fill('Descrição', 'Precisa de cirurgia');
    fill('Valor em reais', '120');
}

describe('NewIncident', () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem('ongId', 'abc12345');
        vi.spyOn(window, 'alert').mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.clearAllMocks();
    });

    it('should show the new incident form and the link back to the profile', () => {
        renderPage(<NewIncident />, '/incidents/new');

        expect(screen.getByRole('heading', { name: 'Cadastrar novo caso' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Voltar para home' }).getAttribute('href')).toBe('/profile');
    });

    it('should create the incident for the logged ONG and go back to the profile', async () => {
        api.post.mockResolvedValue({ data: { id: 1 } });

        renderPage(<NewIncident />, '/incidents/new');

        fillForm();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await expectNavigatedTo('/profile');

        expect(api.post).toHaveBeenCalledTimes(1);
        expect(api.post).toHaveBeenCalledWith(
            'incidents',
            { title: 'Cadelinha atropelada', description: 'Precisa de cirurgia', value: '120' },
            { headers: { Authorization: 'abc12345' } },
        );
        expect(window.alert).not.toHaveBeenCalled();
    });

    it('should warn and stay on the page when the incident is not created', async () => {
        api.post.mockRejectedValue(new Error('Request failed with status code 400'));

        renderPage(<NewIncident />, '/incidents/new');

        fillForm();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await waitFor(() => {
            expect(window.alert).toHaveBeenCalledWith('Erro ao cadastrar caso, tente novamente.');
        });

        expect(screen.queryByTestId('current-path')).toBeNull();
        expect(screen.getByPlaceholderText('Título do caso').value).toBe('Cadelinha atropelada');
    });
});
