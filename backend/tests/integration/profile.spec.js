const request = require('supertest');
const app = require('../../src/app');
const {
    incidentData,
    resetDatabase,
    closeDatabase,
    createOng,
    createIncident,
} = require('../helpers/database');

describe('Profile', () => {
    beforeEach(resetDatabase);

    afterAll(closeDatabase);

    it('should list only the incidents of the logged ONG', async () => {
        const ongId = await createOng();
        const otherOngId = await createOng({ name: 'Outra ONG' });

        const id = await createIncident(ongId, { title: 'Meu caso' });
        await createIncident(otherOngId, { title: 'Caso de outra ONG' });

        const response = await request(app)
            .get('/profile')
            .set('Authorization', ongId);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([{
            id,
            title: 'Meu caso',
            description: incidentData.description,
            value: '120',
            ong_id: ongId,
        }]);
    });

    it('should not paginate the incidents of the logged ONG', async () => {
        const ongId = await createOng();

        for (let i = 1; i <= 6; i++) {
            await createIncident(ongId, { title: `Caso ${i}` });
        }

        const response = await request(app)
            .get('/profile')
            .set('Authorization', ongId);

        expect(response.body).toHaveLength(6);
    });

    it('should return an empty list when the ONG has no incidents', async () => {
        const ongId = await createOng();

        const response = await request(app)
            .get('/profile')
            .set('Authorization', ongId);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    it('should require the Authorization header', async () => {
        const response = await request(app).get('/profile');

        expect(response.status).toBe(400);
        expect(response.body.validation.headers.keys).toEqual(['authorization']);
    });
})
