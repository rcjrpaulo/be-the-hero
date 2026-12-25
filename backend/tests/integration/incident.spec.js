const request = require('supertest');
const app = require('../../src/app');
const connection = require('../../src/database/connection');
const {
    ongData,
    incidentData,
    resetDatabase,
    closeDatabase,
    createOng,
    createIncident,
} = require('../helpers/database');

describe('Incident', () => {
    let ongId;

    beforeEach(async () => {
        await resetDatabase();

        ongId = await createOng();
    });

    afterAll(closeDatabase);

    describe('create', () => {
        it('should be able to create an incident for the logged ONG', async () => {
            const response = await request(app)
                .post('/incidents')
                .set('Authorization', ongId)
                .send(incidentData);

            expect(response.status).toBe(200);
            expect(response.body).toEqual({ id: 1 });

            const incidents = await connection('incidents').select('*');

            expect(incidents).toEqual([{
                id: 1,
                title: incidentData.title,
                description: incidentData.description,
                value: '120',
                ong_id: ongId,
            }]);
        });

        it('should accept the value typed as text in the form', async () => {
            const response = await request(app)
                .post('/incidents')
                .set('Authorization', ongId)
                .send({ ...incidentData, value: '80.5' });

            expect(response.status).toBe(200);

            const incident = await connection('incidents').first();

            expect(Number(incident.value)).toBe(80.5);
        });

        it('should answer 400 (not crash) without the Authorization header', async () => {
            const response = await request(app)
                .post('/incidents')
                .send(incidentData);

            expect(response.status).toBe(400);
            expect(response.body.validation.headers.keys).toEqual(['authorization']);
            expect(await connection('incidents').select('*')).toEqual([]);
        });

        it('should not create an incident for an ONG that does not exist', async () => {
            const response = await request(app)
                .post('/incidents')
                .set('Authorization', 'ffffffff')
                .send(incidentData);

            expect(response.status).toBe(401);
            expect(response.body).toEqual({ error: 'Operation not permitted.' });
            expect(await connection('incidents').select('*')).toEqual([]);
        });

        it.each(['title', 'description', 'value'])('should require %s', async (field) => {
            const data = { ...incidentData };
            delete data[field];

            const response = await request(app)
                .post('/incidents')
                .set('Authorization', ongId)
                .send(data);

            expect(response.status).toBe(400);
            expect(response.body.validation.body.keys).toEqual([field]);
            expect(await connection('incidents').select('*')).toEqual([]);
        });

        it('should require a numeric value', async () => {
            const response = await request(app)
                .post('/incidents')
                .set('Authorization', ongId)
                .send({ ...incidentData, value: 'cento e vinte' });

            expect(response.status).toBe(400);
            expect(response.body.validation.body.keys).toEqual(['value']);
        });
    });

    describe('list', () => {
        it('should list the incidents with the data of their ONG', async () => {
            const id = await createIncident(ongId);

            const response = await request(app).get('/incidents');

            expect(response.status).toBe(200);
            expect(response.body).toEqual([{
                id,
                title: incidentData.title,
                description: incidentData.description,
                value: '120',
                ong_id: ongId,
                name: ongData.name,
                email: ongData.email,
                whatsapp: ongData.whatsapp,
                city: ongData.city,
                uf: ongData.uf,
            }]);
        });

        it('should list incidents of every ONG', async () => {
            const otherOngId = await createOng({ name: 'Outra ONG' });

            await createIncident(ongId, { title: 'Caso A' });
            await createIncident(otherOngId, { title: 'Caso B' });

            const response = await request(app).get('/incidents');

            expect(response.body.map(incident => [incident.title, incident.name])).toEqual([
                ['Caso A', ongData.name],
                ['Caso B', 'Outra ONG'],
            ]);
        });

        it('should let a browser on another origin read X-Total-Count', async () => {
            const response = await request(app)
                .get('/incidents')
                .set('Origin', 'http://localhost:8081');

            expect(response.status).toBe(200);
            expect(response.headers['x-total-count']).toBe('0');
            expect(response.headers['access-control-expose-headers']).toBe('X-Total-Count');
        });

        it('should paginate 5 incidents per page and send the total in X-Total-Count', async () => {
            for (let i = 1; i <= 7; i++) {
                await createIncident(ongId, { title: `Caso ${i}` });
            }

            const first = await request(app).get('/incidents');
            const explicitFirst = await request(app).get('/incidents?page=1');
            const second = await request(app).get('/incidents?page=2');
            const third = await request(app).get('/incidents?page=3');

            expect(first.body.map(incident => incident.title))
                .toEqual(['Caso 1', 'Caso 2', 'Caso 3', 'Caso 4', 'Caso 5']);
            expect(explicitFirst.body).toEqual(first.body);
            expect(second.body.map(incident => incident.title)).toEqual(['Caso 6', 'Caso 7']);
            expect(third.body).toEqual([]);

            expect(first.headers['x-total-count']).toBe('7');
            expect(second.headers['x-total-count']).toBe('7');
            expect(third.headers['x-total-count']).toBe('7');
        });

        it('should send total 0 when there are no incidents', async () => {
            const response = await request(app).get('/incidents');

            expect(response.body).toEqual([]);
            expect(response.headers['x-total-count']).toBe('0');
        });

        it.each(['abc', '0', '-1', '1.5'])('should answer 400 (not crash) for page=%s', async (page) => {
            const response = await request(app).get(`/incidents?page=${page}`);

            expect(response.status).toBe(400);
            expect(response.body.validation.query.keys).toEqual(['page']);
        });
    });

    describe('delete', () => {
        it('should let the owner ONG delete its incident', async () => {
            const id = await createIncident(ongId);
            const keptId = await createIncident(ongId, { title: 'Fica' });

            const response = await request(app)
                .delete(`/incidents/${id}`)
                .set('Authorization', ongId);

            expect(response.status).toBe(204);
            expect(response.body).toEqual({});

            const incidents = await connection('incidents').select('id');

            expect(incidents).toEqual([{ id: keptId }]);
        });

        it('should not let another ONG delete the incident', async () => {
            const otherOngId = await createOng({ name: 'Outra ONG' });
            const id = await createIncident(ongId);

            const response = await request(app)
                .delete(`/incidents/${id}`)
                .set('Authorization', otherOngId);

            expect(response.status).toBe(401);
            expect(response.body).toEqual({ error: 'Operation not permitted.' });
            expect(await connection('incidents').select('id')).toEqual([{ id }]);
        });

        it('should not delete without the Authorization header', async () => {
            const id = await createIncident(ongId);

            const response = await request(app).delete(`/incidents/${id}`);

            expect(response.status).toBe(401);
            expect(await connection('incidents').select('id')).toEqual([{ id }]);
        });

        it('should answer 404 (not crash) when the incident does not exist', async () => {
            const response = await request(app)
                .delete('/incidents/999')
                .set('Authorization', ongId);

            expect(response.status).toBe(404);
            expect(response.body).toEqual({ error: 'Incident not found.' });
        });

        it('should require a numeric incident id', async () => {
            const response = await request(app)
                .delete('/incidents/abc')
                .set('Authorization', ongId);

            expect(response.status).toBe(400);
            expect(response.body.validation.params.keys).toEqual(['id']);
        });
    });
})
