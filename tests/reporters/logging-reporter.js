require('ts-node/register');
const { logger } = require('../../src/utils/logger');

class LoggingReporter {
  onRunStart() {}
  onRunComplete() {}
  onTestStart() {}

  onTestResult(_test, testResult) {
    const testRunId = process.env.TEST_RUN_ID || 'local';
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

module.exports = LoggingReporter;

