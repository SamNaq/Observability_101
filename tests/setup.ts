import { randomUUID } from 'crypto';
import { logger } from '../src/utils/logger';

if (!process.env.TEST_RUN_ID) {
  process.env.TEST_RUN_ID = randomUUID();
}

const testRunId = process.env.TEST_RUN_ID;

// Global test setup
beforeAll(() => {
  logger.info('Starting Pact tests', { testRunId });
});

afterAll(() => {
  logger.info('Pact tests completed', { testRunId });
});



