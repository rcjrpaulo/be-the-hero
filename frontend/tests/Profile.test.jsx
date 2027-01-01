import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import Profile from '../src/pages/Profile';
import api from '../src/services/api';
import { expectNavigatedTo, renderPage } from './helpers';

vi.mock('../src/services/api', () => ({ default: { get: vi.fn(), delete: vi.fn() } }));

const incidents = [
  { id: 1, title: 'Cadelinha atropelada', description: 'Precisa de cirurgia', value: '120', ngo_id: 'abc12345' },
  { id: 2, title: 'Gatinho doente', description: 'Precisa de remédio', value: '80.5', ngo_id: 'abc12345' },
];

const auth = { headers: { Authorization: 'abc12345' } };

// Intl separates "R$" from the number with a non-breaking space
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
    localStorage.setItem('ngoId', 'abc12345');
    localStorage.setItem('ngoName', 'APAD');
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    api.get.mockResolvedValue({ data: incidents });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('should greet the logged NGO and link to the new incident page', async () => {
    await renderProfile();

    expect(screen.getByText('Bem vinda, APAD')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Casos Cadastrados' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cadastrar novo caso' }).getAttribute('href')).toBe('/incidents/new');
  });

  it('should list the incidents of the logged NGO with the value in reais', async () => {
    await renderProfile();

    expect(api.get).toHaveBeenCalledWith('profile', auth);

    const cards = screen.getAllByRole('listitem');

    expect(cards).toHaveLength(2);
    expect(text(cards[0])).toBe('CASO:Cadelinha atropeladaDESCRIÇÃO:Precisa de cirurgiaVALOR:R$ 120,00');
    expect(text(cards[1])).toBe('CASO:Gatinho doenteDESCRIÇÃO:Precisa de remédioVALOR:R$ 80,50');
  });

  it('should give every icon button a name for screen readers', async () => {
    await renderProfile();

    expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Apagar o caso Cadelinha atropelada' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Apagar o caso Gatinho doente' })).toBeTruthy();
  });

  it('should ignore the incidents of an NGO that is no longer the logged one', async () => {
    let answerOldRequest;
    api.get.mockReturnValueOnce(new Promise(resolve => (answerOldRequest = resolve)));

    const { rerender } = render(<Profile />, { wrapper: MemoryRouter });
    localStorage.setItem('ngoId', 'def67890');
    api.get.mockResolvedValue({ data: [incidents[1]] });
    rerender(<Profile />);
    await screen.findByText('Gatinho doente');

    await act(async () => answerOldRequest({ data: [incidents[0]] }));

    expect(screen.getByText('Gatinho doente')).toBeTruthy();
    expect(screen.queryByText('Cadelinha atropelada')).toBeNull();
  });

  it('should show an empty list when the NGO has no incidents', async () => {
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

  it('should log out when the power button is clicked: forget the NGO and go to logon', async () => {
    const { container } = await renderProfile();

    fireEvent.click(container.querySelector('header button'));

    await expectNavigatedTo('/');

    expect(localStorage.getItem('ngoId')).toBeNull();
    expect(localStorage.getItem('ngoName')).toBeNull();
  });
});
