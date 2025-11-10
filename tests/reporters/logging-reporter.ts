import type { AggregatedResult, Reporter, TestResult } from '@jest/reporters';
import { logger } from '../../src/utils/logger';

const testRunId = process.env.TEST_RUN_ID || 'local';

class LoggingReporter implements Reporter {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onRunStart(): void {}
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onRunComplete(): void {}
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onTestStart(): void {}

  onTestResult(_test: unknown, testResult: TestResult, _aggregatedResult: AggregatedResult): void {
    testResult.testResults.forEach((assertion) => {
      const logPayload = {
        testRunId,
        testFile: testResult.testFilePath,
        title: assertion.fullName,
        durationMs: assertion.duration,
      };

      if (assertion.status === 'failed') {
        logger.error('Jest test failed', {
          ...logPayload,
          failureMessages: assertion.failureMessages,
        });
      } else if (process.env.LOG_TEST_SUCCESS === 'true') {
        logger.info('Jest test passed', logPayload);
      }
    });
  }
}

export default LoggingReporter;

