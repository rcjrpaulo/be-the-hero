const request = require('supertest');
const app = require('../../src/app');
const { incidentData, resetDatabase, closeDatabase, createNgo, createIncident } = require('../helpers/database');

describe('Profile', () => {
  beforeEach(resetDatabase);

  afterAll(closeDatabase);

  it('should list only the incidents of the logged NGO', async () => {
    const ngoId = await createNgo();
    const otherNgoId = await createNgo({ name: 'Outra ONG' });

    const id = await createIncident(ngoId, { title: 'Meu caso' });
    await createIncident(otherNgoId, { title: 'Caso de outra ONG' });

    const response = await request(app).get('/profile').set('Authorization', ngoId);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        id,
        title: 'Meu caso',
        description: incidentData.description,
        value: '120',
        ngo_id: ngoId,
      },
    ]);
  });

  it('should not paginate the incidents of the logged NGO', async () => {
    const ngoId = await createNgo();

    for (let i = 1; i <= 6; i++) {
      await createIncident(ngoId, { title: `Caso ${i}` });
    }

    const response = await request(app).get('/profile').set('Authorization', ngoId);

    expect(response.body).toHaveLength(6);
  });

  it('should return an empty list when the NGO has no incidents', async () => {
    const ngoId = await createNgo();

    const response = await request(app).get('/profile').set('Authorization', ngoId);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('should require the Authorization header', async () => {
    const response = await request(app).get('/profile');

    expect(response.status).toBe(400);
    expect(response.body.validation.headers.keys).toEqual(['authorization']);
  });
});
