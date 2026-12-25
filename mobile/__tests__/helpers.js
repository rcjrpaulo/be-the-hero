export function makeIncident(id, overrides = {}) {
    return {
        id,
        title: `Caso ${id}`,
        description: `Descrição do caso ${id}`,
        value: 120,
        ong_id: 'a1b2c3d4',
        name: 'APAD',
        email: 'contato@apad.com.br',
        whatsapp: '5547999999999',
        city: 'Rio do Sul',
        uf: 'SC',
        ...overrides,
    };
}

export function makePage(incidents, total) {
    return { data: incidents, headers: { 'x-total-count': String(total) } };
}

// Intl coloca um espaço "não quebrável" entre "R$" e o número.
export function brl(text) {
    return text.replace('R$ ', 'R$\u00a0');
}
