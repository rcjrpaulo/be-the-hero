import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';

import Profile from '../src/pages/Profile';
import api from '../src/services/api';
import { expectNavigatedTo, renderPage } from './helpers';

vi.mock('../src/services/api', () => ({ default: { get: vi.fn(), delete: vi.fn() } }));

const incidents = [
    { id: 1, title: 'Cadelinha atropelada', description: 'Precisa de cirurgia', value: '120', ong_id: 'abc12345' },
    { id: 2, title: 'Gatinho doente', description: 'Precisa de remédio', value: '80.5', ong_id: 'abc12345' },
];

const auth = { headers: { Authorization: 'abc12345' } };

// O Intl separa "R$" do numero com espaco sem quebra
const text = element => element.textContent.replace(/\u00a0/g, ' ');

async function renderProfile() {
    const view = renderPage(<Profile />, '/profile');

    await screen.findByText('Cadelinha atropelada');

    return view;
}

function incidentCard(title) {
    return screen.getByText(title).closest('li');
}

describe('Profile', () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem('ongId', 'abc12345');
        localStorage.setItem('ongName', 'APAD');
        vi.spyOn(window, 'alert').mockImplementation(() => {});
        api.get.mockResolvedValue({ data: incidents });
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.clearAllMocks();
    });

    it('should greet the logged ONG and link to the new incident page', async () => {
        await renderProfile();

        expect(screen.getByText('Bem vinda, APAD')).toBeTruthy();
        expect(screen.getByRole('heading', { name: 'Casos Cadastrados' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Cadastrar novo caso' }).getAttribute('href')).toBe('/incidents/new');
    });

    it('should list the incidents of the logged ONG with the value in reais', async () => {
        await renderProfile();

        expect(api.get).toHaveBeenCalledWith('profile', auth);

        const cards = screen.getAllByRole('listitem');

        expect(cards).toHaveLength(2);
        expect(text(cards[0])).toBe('CASO:Cadelinha atropeladaDESCRIÇÃO:Precisa de cirurgiaVALOR:R$ 120,00');
        expect(text(cards[1])).toBe('CASO:Gatinho doenteDESCRIÇÃO:Precisa de remédioVALOR:R$ 80,50');
    });

    it('should show an empty list when the ONG has no incidents', async () => {
        api.get.mockResolvedValue({ data: [] });

        renderPage(<Profile />, '/profile');

        await waitFor(() => expect(api.get).toHaveBeenCalledTimes(1));

        expect(screen.getByText('Bem vinda, APAD')).toBeTruthy();
        expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('should load the incidents only once (no request loop)', async () => {
        await renderProfile();

        await new Promise(resolve => setTimeout(resolve, 100));

        expect(api.get).toHaveBeenCalledTimes(1);
    });

    it('should delete an incident and take it off the list', async () => {
        api.delete.mockResolvedValue({ status: 204 });

        await renderProfile();

        fireEvent.click(within(incidentCard('Cadelinha atropelada')).getByRole('button'));

        await waitFor(() => {
            expect(screen.queryByText('Cadelinha atropelada')).toBeNull();
        });

        expect(api.delete).toHaveBeenCalledTimes(1);
        expect(api.delete).toHaveBeenCalledWith('incidents/1', auth);
        expect(screen.getByText('Gatinho doente')).toBeTruthy();
        expect(api.get).toHaveBeenCalledTimes(1);
        expect(window.alert).not.toHaveBeenCalled();
    });

    it('should warn and keep the incident on the list when the delete fails', async () => {
        api.delete.mockRejectedValue(new Error('Request failed with status code 401'));

        await renderProfile();

        fireEvent.click(within(incidentCard('Gatinho doente')).getByRole('button'));

        await waitFor(() => {
            expect(window.alert).toHaveBeenCalledWith('Erro ao deletar caso, tente novamente');
        });

        expect(api.delete).toHaveBeenCalledWith('incidents/2', auth);
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('should log out when the power button is clicked: forget the ONG and go to logon', async () => {
        const { container } = await renderProfile();

        fireEvent.click(container.querySelector('header button'));

        await expectNavigatedTo('/');

        expect(localStorage.getItem('ongId')).toBeNull();
        expect(localStorage.getItem('ongName')).toBeNull();
    });
});
