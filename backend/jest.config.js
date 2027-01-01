module.exports = {
  clearMocks: true,
  testEnvironment: 'node',

  // Coverage is always on: `npm test` fails if it drops below 99%.
  collectCoverage: true,
  coverageReporters: ['text'],
  collectCoverageFrom: [
    'src/**/*.js',
    // Left out of the coverage (not business rules):
    '!src/database/migrations/**', // database schema, runs in every integration test
    '!src/server.js', // so chama app.listen()
  ],
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 99,
      functions: 99,
      lines: 99,
    },
  },
};
