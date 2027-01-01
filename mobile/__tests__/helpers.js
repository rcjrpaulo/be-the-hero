export function makeIncident(id, overrides = {}) {
  return {
    id,
    title: `Caso ${id}`,
    description: `Descrição do caso ${id}`,
    value: 120,
    name: 'APAD',
    email: 'contato@apad.com.br',
    whatsapp: '5547999999999',
    city: 'Rio do Sul',
    state: 'SC',
    ...overrides,
  };
}

export function makePage(incidents, total) {
  return { data: incidents, headers: { 'x-total-count': String(total) } };
}

// Intl puts a non-breaking space between "R$" and the number.
export function brl(text) {
  return text.replace('R$ ', 'R$\u00a0');
}
