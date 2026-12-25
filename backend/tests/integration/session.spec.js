const request = require('supertest');
const app = require('../../src/app');
const { ongData, resetDatabase, closeDatabase, createOng } = require('../helpers/database');

describe('Session', () => {
    beforeEach(resetDatabase);

    afterAll(closeDatabase);

    it('should be able to log in with the ONG ID and receive the ONG name', async () => {
        const id = await createOng();

        const response = await request(app)
            .post('/sessions')
            .send({ id });

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ name: ongData.name });
    });

    it('should not log in with an ID that does not exist', async () => {
        await createOng();

        const response = await request(app)
            .post('/sessions')
            .send({ id: 'ffffffff' });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: 'No ONG found with this ID' });
    });

    it('should answer 400 (not crash) when the ID is not sent', async () => {
        const response = await request(app)
            .post('/sessions')
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.validation.body.keys).toEqual(['id']);
    });

    it('should answer 400 when the ID is empty', async () => {
        const response = await request(app)
            .post('/sessions')
            .send({ id: '' });

        expect(response.status).toBe(400);
        expect(response.body.validation.body.keys).toEqual(['id']);
    });
})
