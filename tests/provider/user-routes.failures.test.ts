/**
 * Failure demo suite used to demonstrate Grafana alerting.
 * Only runs when DEMO_FAIL_PROVIDER=true to keep normal pipelines green.
 */

import { logger } from '../../src/utils/logger';

const testRunId = process.env.TEST_RUN_ID || 'local';

if (process.env.DEMO_FAIL_PROVIDER === 'true') {
  describe('[FAILURE DEMO] Provider Route Failures', () => {
    it('always fails for demo purposes', () => {
      logger.error('Demo provider failure triggered', { testRunId });
      const error: any = new Error('Intentional provider failure for Grafana alert demo');
      error.pactMetrics = {
        testType: 'provider',
        status: 'failure',
        durationSeconds: 0,
        testRunId,
      };
      throw error;
    });
  });
} else {
  describe('[FAILURE DEMO] Provider Route Failures', () => {
    it.skip('intentional failure disabled', () => undefined);
  });
}

