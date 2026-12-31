module.exports = {
  clearMocks: true,
  testEnvironment: 'node',

  // Cobertura sempre ligada: `npm test` falha se ficar abaixo de 99%.
  collectCoverage: true,
  coverageReporters: ['text'],
  collectCoverageFrom: [
    'src/**/*.js',
    // Fora da cobertura (nao sao regra de negocio):
    '!src/database/migrations/**', // esquema do banco, roda em todo teste de integracao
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
