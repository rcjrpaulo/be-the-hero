const request = require('supertest');
const app = require('../../src/app');
const connection = require('../../src/database/connection');
const { ngoData, resetDatabase, closeDatabase } = require('../helpers/database');

describe('NGO', () => {
  beforeEach(resetDatabase);

  afterAll(closeDatabase);

  it('should be able to create a new NGO', async () => {
    const response = await request(app).post('/ngos').send({
      name: 'APAD 34',
      email: 'sovai@apad.com',
      whatsapp: '993916330',
      city: 'Ribeirao Preto',
      state: 'SP',
    });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id');
    expect(response.body.id).toHaveLength(8);
  });

  it('should store the NGO with the generated ID', async () => {
    const response = await request(app).post('/ngos').send(ngoData);

    const ngos = await connection('ngos').select('*');

    expect(ngos).toEqual([{ id: response.body.id, ...ngoData }]);
  });

  it('should give a different ID to each NGO', async () => {
    const first = await request(app).post('/ngos').send(ngoData);
    const second = await request(app).post('/ngos').send(ngoData);

    expect(first.body.id).not.toBe(second.body.id);
  });

  it('should list all NGOs', async () => {
    const empty = await request(app).get('/ngos');

    expect(empty.status).toBe(200);
    expect(empty.body).toEqual([]);

    await request(app).post('/ngos').send(ngoData);

    const response = await request(app).get('/ngos');

    expect(response.body).toEqual([ngoData]);
  });

  it('should not expose the ID in the public list, because it is the login', async () => {
    const {
      body: { id },
    } = await request(app).post('/ngos').send(ngoData);

    const response = await request(app).get('/ngos');

    expect(response.text).not.toContain(id);
  });

  describe('validation', () => {
    async function expectInvalid(data, key) {
      const response = await request(app).post('/ngos').send(data);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Validation failed');
      expect(response.body.validation.body.keys).toEqual([key]);
      expect(await connection('ngos').select('*')).toEqual([]);
    }

    it.each(['name', 'email', 'whatsapp', 'city', 'state'])('should require %s', async field => {
      const data = { ...ngoData };
      delete data[field];

      await expectInvalid(data, field);
    });

    it('should require a valid e-mail', async () => {
      await expectInvalid({ ...ngoData, email: 'not-an-email' }, 'email');
    });

    it('should require a whatsapp with 8 to 15 characters', async () => {
      await expectInvalid({ ...ngoData, whatsapp: '1234567' }, 'whatsapp');
      await expectInvalid({ ...ngoData, whatsapp: '1234567890123456' }, 'whatsapp');

      const min = await request(app)
        .post('/ngos')
        .send({ ...ngoData, whatsapp: '12345678' });
      const max = await request(app)
        .post('/ngos')
        .send({ ...ngoData, whatsapp: '123456789012345' });

      expect(min.status).toBe(200);
      expect(max.status).toBe(200);
    });

    it('should require a state with exactly 2 characters', async () => {
      await expectInvalid({ ...ngoData, state: 'S' }, 'state');
      await expectInvalid({ ...ngoData, state: 'SPX' }, 'state');
    });

    it('should not accept unknown fields', async () => {
      await expectInvalid({ ...ngoData, id: 'my-own-id' }, 'id');
    });
  });
});
