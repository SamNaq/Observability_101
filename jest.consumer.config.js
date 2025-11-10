module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/consumer'],
  testMatch: ['**/*.test.ts'],
  collectCoverage: true,
  coverageReporters: ['json-summary', 'text'],
  coverageDirectory: '<rootDir>/coverage/consumer',
  collectCoverageFrom: [
    'consumer/**/*.ts',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  reporters: ['default', '<rootDir>/tests/reporters/logging-reporter.js'],
};



