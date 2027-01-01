const request = require('supertest');
const app = require('../../src/app');
const connection = require('../../src/database/connection');

const ngoData = {
  name: 'APAD 34',
  email: 'sovai@apad.com',
  whatsapp: '993916330',
  city: 'Ribeirao Preto',
  state: 'SP',
};

const incidentData = {
  title: 'Cadelinha atropelada',
  description: 'Precisa de cirurgia',
  value: 120,
};

// A fresh test database (in-memory sqlite) for each test
async function resetDatabase() {
  await connection.migrate.rollback();
  await connection.migrate.latest();
}

async function closeDatabase() {
  await connection.destroy();
}

async function createNgo(data = {}) {
  const response = await request(app)
    .post('/ngos')
    .send({ ...ngoData, ...data });

  return response.body.id;
}

async function createIncident(ngoId, data = {}) {
  const response = await request(app)
    .post('/incidents')
    .set('Authorization', ngoId)
    .send({ ...incidentData, ...data });

  return response.body.id;
}

module.exports = {
  ngoData,
  incidentData,
  resetDatabase,
  closeDatabase,
  createNgo,
  createIncident,
};
