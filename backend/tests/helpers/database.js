const request = require('supertest');
const app = require('../../src/app');
const connection = require('../../src/database/connection');

const ongData = {
    name: "APAD 34",
    email: "sovai@apad.com",
    whatsapp: "993916330",
    city: "Ribeirao Preto",
    uf: "SP"
};

const incidentData = {
    title: "Cadelinha atropelada",
    description: "Precisa de cirurgia",
    value: 120
};

// Banco de teste novo (sqlite em memoria) a cada teste
async function resetDatabase() {
    await connection.migrate.rollback();
    await connection.migrate.latest();
}

async function closeDatabase() {
    await connection.destroy();
}

async function createOng(data = {}) {
    const response = await request(app)
        .post('/ongs')
        .send({ ...ongData, ...data });

    return response.body.id;
}

async function createIncident(ongId, data = {}) {
    const response = await request(app)
        .post('/incidents')
        .set('Authorization', ongId)
        .send({ ...incidentData, ...data });

    return response.body.id;
}

module.exports = {
    ongData,
    incidentData,
    resetDatabase,
    closeDatabase,
    createOng,
    createIncident,
};
