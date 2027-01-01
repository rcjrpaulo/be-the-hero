import { Linking, StyleSheet } from 'react-native';
import * as MailComposer from 'expo-mail-composer';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import api from '../src/services/api';
import { brl, makeIncident, makePage } from './helpers';

jest.mock('../src/services/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

jest.mock('expo-mail-composer', () => ({
  composeAsync: jest.fn(() => Promise.resolve({ status: 'sent' })),
}));

const firstPage = [1, 2, 3, 4, 5].map(id => makeIncident(id));
const secondPage = [6, 7].map(id => makeIncident(id));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function openApp() {
  const app = await renderRouter('src/app');
  await waitFor(() => expect(api.get).toHaveBeenCalled());
  return app;
}

async function reachEndOfList() {
  await fireEvent(screen.getByTestId('incident-list'), 'endReached');
}

async function openDetail(incident) {
  api.get.mockResolvedValueOnce(makePage([incident], 1));
  const app = await openApp();
  await fireEvent.press(await screen.findByText('Ver mais detalhes'));
  await screen.findByText('Salve o dia');
  return app;
}

beforeEach(() => {
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  api.get.mockReset();
  MailComposer.composeAsync.mockClear();
});

describe('incident list', () => {
  it('fetches the first page on open and shows the total number of incidents', async () => {
    api.get.mockResolvedValueOnce(makePage(firstPage, 7));

    const app = await openApp();

    expect(app.getPathname()).toBe('/');
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(api.get).toHaveBeenCalledWith('incidents', { params: { page: 1 } });
    expect(await screen.findByText('7 casos')).toBeOnTheScreen();
    expect(screen.getByText('Bem-vindo!')).toBeOnTheScreen();
    expect(screen.getByText('Escolha um dos casos abaixo e salve o dia')).toBeOnTheScreen();
    expect(screen.getAllByText('Ver mais detalhes')).toHaveLength(5);
  });

  it('shows the NGO, title and value in reais of each incident', async () => {
    api.get.mockResolvedValueOnce(
      makePage([makeIncident(1, { name: 'APAD', title: 'Cadelinha atropelada', value: 1234.5 })], 1)
    );

    await openApp();

    expect(await screen.findByText('APAD')).toBeOnTheScreen();
    expect(screen.getByText('Cadelinha atropelada')).toBeOnTheScreen();
    expect(screen.getByText(brl('R$ 1.234,50'))).toBeOnTheScreen();
  });

  it('shows a total of zero until the backend responds', async () => {
    api.get.mockReturnValueOnce(deferred().promise);

    await openApp();

    expect(screen.getByText('0 casos')).toBeOnTheScreen();
    expect(screen.queryByText('Ver mais detalhes')).toBeNull();
  });

  it('loads the next page at the end of the list and appends it to the previous one', async () => {
    api.get.mockResolvedValueOnce(makePage(firstPage, 7)).mockResolvedValueOnce(makePage(secondPage, 7));

    await openApp();
    await screen.findByText('Caso 5');
    await reachEndOfList();

    expect(await screen.findByText('Caso 7')).toBeOnTheScreen();
    expect(api.get).toHaveBeenCalledTimes(2);
    expect(api.get).toHaveBeenLastCalledWith('incidents', { params: { page: 2 } });
    expect(screen.getByText('Caso 1')).toBeOnTheScreen();
    expect(screen.getAllByText('Ver mais detalhes')).toHaveLength(7);
  });

  it('stops fetching once every incident has been loaded', async () => {
    api.get.mockResolvedValueOnce(makePage(firstPage, 7)).mockResolvedValueOnce(makePage(secondPage, 7));

    await openApp();
    await screen.findByText('Caso 5');
    await reachEndOfList();
    await screen.findByText('Caso 7');
    await reachEndOfList();
    await reachEndOfList();

    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it('does not start another fetch while one is still in progress', async () => {
    const pending = deferred();
    api.get.mockReturnValueOnce(pending.promise);

    await openApp();
    await reachEndOfList();
    await reachEndOfList();

    expect(api.get).toHaveBeenCalledTimes(1);

    await act(async () => {
      pending.resolve(makePage(firstPage, 7));
    });

    expect(await screen.findByText('Caso 5')).toBeOnTheScreen();
  });

  it('two end-of-list events at the same instant fetch the page only once', async () => {
    api.get.mockResolvedValueOnce(makePage(firstPage, 7)).mockResolvedValueOnce(makePage(secondPage, 7));

    await openApp();
    await screen.findByText('Caso 5');
    const { onEndReached } = screen.getByTestId('incident-list').props;
    await act(async () => {
      onEndReached();
      onEndReached();
    });

    expect(await screen.findAllByText('Ver mais detalhes')).toHaveLength(7);
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it('tries the same page again after a backend failure', async () => {
    const failure = new Error('Network Error');
    api.get.mockRejectedValueOnce(failure).mockResolvedValueOnce(makePage(firstPage, 7));

    await openApp();
    await waitFor(() => expect(console.warn).toHaveBeenCalledWith('Could not load the incidents', failure));
    expect(screen.getByText('0 casos')).toBeOnTheScreen();

    await reachEndOfList();

    expect(await screen.findByText('Caso 1')).toBeOnTheScreen();
    expect(api.get).toHaveBeenCalledTimes(2);
    expect(api.get).toHaveBeenLastCalledWith('incidents', { params: { page: 1 } });
  });

  it('applies the screen layout (margins and header in a row)', async () => {
    api.get.mockResolvedValueOnce(makePage(firstPage, 7));

    await openApp();

    expect(screen.getByTestId('incidents-screen')).toHaveStyle({ flex: 1, paddingHorizontal: 24 });
    expect(screen.getByTestId('incidents-header')).toHaveStyle({
      flexDirection: 'row',
      justifyContent: 'space-between',
    });
  });

  it('opens the detail of the chosen incident', async () => {
    api.get.mockResolvedValueOnce(makePage(firstPage, 7));

    const app = await openApp();
    await screen.findByText('Caso 3');
    await fireEvent.press(screen.getAllByText('Ver mais detalhes')[2]);

    await waitFor(() => expect(app.getPathname()).toBe('/detail'));
    expect(app.getSearchParams()).toMatchObject({ id: '3', title: 'Caso 3' });
    expect(await screen.findByText('Seja o herói desse caso.')).toBeOnTheScreen();
  });
});

describe('incident detail', () => {
  const incident = makeIncident(9, {
    name: 'Patas & Amigos',
    title: 'Cirurgia #2: 100% urgente?',
    description: 'Precisa de cirurgia',
    value: 350.9,
    email: 'contato@patas.org',
    whatsapp: '5511988887777',
    city: 'São Paulo',
    state: 'SP',
  });
  const message = brl(
    'Olá Patas & Amigos, estou entrando em contato pois gostaria de ajudar no caso "Cirurgia #2: 100% urgente?" com o valor de R$ 350,90'
  );

  it('shows the NGO with city/state, title and value in reais', async () => {
    await openDetail(incident);

    expect(screen.getByText('Patas & Amigos de São Paulo/SP')).toBeOnTheScreen();
    expect(screen.getByText('Cirurgia #2: 100% urgente?')).toBeOnTheScreen();
    expect(screen.getByText(brl('R$ 350,90'))).toBeOnTheScreen();
    expect(screen.getByText('Entre em contato')).toBeOnTheScreen();
  });

  it('opens the WhatsApp of the NGO with the message ready', async () => {
    await openDetail(incident);
    await fireEvent.press(screen.getByText('WhatsApp'));

    expect(Linking.openURL).toHaveBeenCalledTimes(1);
    const url = Linking.openURL.mock.calls[0][0];
    expect(url).toBe(`whatsapp://send?phone=5511988887777&text=${encodeURIComponent(message)}`);
    // The text must arrive whole even with "&", "#", "?" and "%" in the name or the title.
    const [, query] = url.split('?');
    const params = Object.fromEntries(query.split('&').map(pair => pair.split('=').map(decodeURIComponent)));
    expect(params).toEqual({ phone: '5511988887777', text: message });
  });

  it('opens the e-mail to the NGO with subject and message ready', async () => {
    await openDetail(incident);
    await fireEvent.press(screen.getByText('Email'));

    expect(MailComposer.composeAsync).toHaveBeenCalledTimes(1);
    expect(MailComposer.composeAsync).toHaveBeenCalledWith({
      subject: 'Herói do caso: Cirurgia #2: 100% urgente?',
      recipients: ['contato@patas.org'],
      body: message,
    });
  });

  it('gives the arrow a name for screen readers', async () => {
    await openDetail(incident);

    expect(screen.getByRole('button', { name: 'Voltar' })).toBeOnTheScreen();
  });

  it('goes back to the list when the arrow is tapped', async () => {
    const app = await openDetail(incident);
    expect(app.getPathname()).toBe('/detail');

    await fireEvent.press(screen.getByTestId('back-button'));

    await waitFor(() => expect(app.getPathname()).toBe('/'));
    expect(screen.getByText('Bem-vindo!')).toBeOnTheScreen();
  });
});

describe('navigation', () => {
  function findHostNodes(node, type, found = []) {
    if (Array.isArray(node)) {
      node.forEach(child => findHostNodes(child, type, found));
    } else if (node && typeof node === 'object') {
      if (node.type === type) {
        found.push(node);
      }
      findHostNodes(node.children, type, found);
    }
    return found;
  }

  it('uses stacked screens with no native header and a light gray background', async () => {
    await openDetail(makeIncident(1));

    const tree = screen.toJSON();
    const headers = findHostNodes(tree, 'RNSScreenStackHeaderConfig');
    const contents = findHostNodes(tree, 'RNSScreenContentWrapper');

    expect(headers.length).toBeGreaterThan(0);
    headers.forEach(header => expect(header.props.hidden).toBe(true));
    expect(contents.length).toBeGreaterThan(0);
    contents.forEach(content =>
      expect(StyleSheet.flatten(content.props.style)).toMatchObject({
        backgroundColor: 'rgb(242, 242, 242)',
      })
    );
  });
});
