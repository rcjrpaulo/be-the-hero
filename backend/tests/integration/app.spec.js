const request = require('supertest');
const app = require('../../src/app');
const { closeDatabase } = require('../helpers/database');

describe('App', () => {
  afterAll(closeDatabase);

  it('should allow requests from other origins (CORS)', async () => {
    const response = await request(app).get('/ongs-that-do-not-exist').set('Origin', 'http://localhost:3000');

    expect(response.headers['access-control-allow-origin']).toBe('*');
  });

  it('should not reveal the server technology', async () => {
    const response = await request(app).get('/ongs-that-do-not-exist');

    expect(response.headers).not.toHaveProperty('x-powered-by');
  });

  it('should answer 404 for unknown routes', async () => {
    const response = await request(app).get('/unknown');

    expect(response.status).toBe(404);
  });

  it('should answer validation errors as JSON with status 400', async () => {
    const response = await request(app).post('/ongs').send({});

    expect(response.status).toBe(400);
    expect(response.type).toBe('application/json');
    expect(response.body).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Validation failed',
    });
  });
});
