const configuration = require('../../knexfile');

describe('Database connection', () => {
    const originalEnv = process.env.NODE_ENV;

    function loadConnection(env) {
        let knex;
        let connection;

        process.env.NODE_ENV = env;

        jest.isolateModules(() => {
            jest.doMock('knex', () => jest.fn(config => ({ config })));

            knex = require('knex');
            connection = require('../../src/database/connection');
        });

        return { knex, connection };
    }

    afterEach(() => {
        process.env.NODE_ENV = originalEnv;
        jest.dontMock('knex');
    });

    it('should use the test database when NODE_ENV is test', () => {
        const { knex, connection } = loadConnection('test');

        expect(knex).toHaveBeenCalledTimes(1);
        expect(knex).toHaveBeenCalledWith(configuration.test);
        expect(connection.config.connection.filename).toBe(':memory:');
    });

    it('should use the development database otherwise', () => {
        const { knex, connection } = loadConnection('development');

        expect(knex).toHaveBeenCalledTimes(1);
        expect(knex).toHaveBeenCalledWith(configuration.development);
        expect(connection.config.connection.filename).toBe('./src/database/db.sqlite');
    });

    it('should open a working sqlite database with the project tables', async () => {
        process.env.NODE_ENV = 'test';

        let connection;

        jest.isolateModules(() => {
            connection = require('../../src/database/connection');
        });

        await connection.migrate.latest();

        expect(await connection.schema.hasTable('ongs')).toBe(true);
        expect(await connection.schema.hasTable('incidents')).toBe(true);

        await connection.destroy();
    });
});
