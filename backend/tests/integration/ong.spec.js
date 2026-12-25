const request = require('supertest');
const app = require('../../src/app');
const connection = require('../../src/database/connection');
const { ongData, resetDatabase, closeDatabase } = require('../helpers/database');

describe('ONG', () => {
    beforeEach(resetDatabase);

    afterAll(closeDatabase);

    it('should be able to create a new ONG', async () => {
        const response = await request(app)
            .post('/ongs')
            .send({
                name: "APAD 34",
                email: "sovai@apad.com",
                whatsapp: "993916330",
                city: "Ribeirao Preto",
                uf: "SP"
            });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('id');
        expect(response.body.id).toHaveLength(8)
    });

    it('should store the ONG with the generated ID', async () => {
        const response = await request(app).post('/ongs').send(ongData);

        const ongs = await connection('ongs').select('*');

        expect(ongs).toEqual([{ id: response.body.id, ...ongData }]);
    });

    it('should give a different ID to each ONG', async () => {
        const first = await request(app).post('/ongs').send(ongData);
        const second = await request(app).post('/ongs').send(ongData);

        expect(first.body.id).not.toBe(second.body.id);
    });

    it('should list all ONGs', async () => {
        const empty = await request(app).get('/ongs');

        expect(empty.status).toBe(200);
        expect(empty.body).toEqual([]);

        const { body: { id } } = await request(app).post('/ongs').send(ongData);

        const response = await request(app).get('/ongs');

        expect(response.body).toEqual([{ id, ...ongData }]);
    });

    describe('validation', () => {
        async function expectInvalid(data, key) {
            const response = await request(app).post('/ongs').send(data);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe('Validation failed');
            expect(response.body.validation.body.keys).toEqual([key]);
            expect(await connection('ongs').select('*')).toEqual([]);
        }

        it.each(['name', 'email', 'whatsapp', 'city', 'uf'])('should require %s', async (field) => {
            const data = { ...ongData };
            delete data[field];

            await expectInvalid(data, field);
        });

        it('should require a valid e-mail', async () => {
            await expectInvalid({ ...ongData, email: 'not-an-email' }, 'email');
        });

        it('should require a whatsapp with 8 to 15 characters', async () => {
            await expectInvalid({ ...ongData, whatsapp: '1234567' }, 'whatsapp');
            await expectInvalid({ ...ongData, whatsapp: '1234567890123456' }, 'whatsapp');

            const min = await request(app).post('/ongs').send({ ...ongData, whatsapp: '12345678' });
            const max = await request(app).post('/ongs').send({ ...ongData, whatsapp: '123456789012345' });

            expect(min.status).toBe(200);
            expect(max.status).toBe(200);
        });

        it('should require an UF with exactly 2 characters', async () => {
            await expectInvalid({ ...ongData, uf: 'S' }, 'uf');
            await expectInvalid({ ...ongData, uf: 'SPX' }, 'uf');
        });

        it('should not accept unknown fields', async () => {
            await expectInvalid({ ...ongData, id: 'my-own-id' }, 'id');
        });
    });
})
