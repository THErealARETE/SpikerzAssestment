import express, { Request, Response, NextFunction } from 'express';
import cypress from 'cypress';
import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_ENV = ['SPIKERZ_USERNAME', 'SPIKERZ_PASSWORD'] as const;

function validateEnv(): void {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

validateEnv();

const app = express();
app.use(express.json({ limit: '10kb' }));

const PORT = Number(process.env.PORT ?? 3000);
const RUN_TIMEOUT_MS = Number(process.env.RUN_TIMEOUT_MS ?? 600_000);

interface AutomationResult {
  success: boolean;
  totalPassed?: number;
  totalFailed?: number;
  totalDuration?: number;
  error?: string;
}

interface RunRequest {
  spec?: string;
}

const VALID_SPEC_NAME = /^[a-z0-9-]+$/;

app.get('/health', (_req: Request, res: Response): void => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/run-automation', async (req: Request, res: Response): Promise<void> => {
  const { spec } = req.body as RunRequest;

  if (spec !== undefined && !VALID_SPEC_NAME.test(spec)) {
    res.status(400).json({
      success: false,
      error: 'Invalid spec name. Use alphanumeric characters and hyphens only.',
    } satisfies AutomationResult);
    return;
  }

  const specPattern = spec
    ? `cypress/e2e/${spec}.cy.ts`
    : 'cypress/e2e/**/*.cy.ts';

  const runTimeout = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error(`Cypress run timed out after ${RUN_TIMEOUT_MS / 1000}s`)),
      RUN_TIMEOUT_MS,
    ),
  );

  try {
    const results = await Promise.race([
      cypress.run({
        browser: process.env.CYPRESS_BROWSER ?? 'electron',
        headless: true,
        spec: specPattern,
        config: {
          chromeWebSecurity: false,
          video: true,
          screenshotOnRunFailure: true,
        },
      }),
      runTimeout,
    ]);

    if ('failures' in results) {
      res.status(500).json({ success: false, error: results.message } satisfies AutomationResult);
      return;
    }

    const result: AutomationResult = {
      success: results.totalFailed === 0,
      totalPassed: results.totalPassed,
      totalFailed: results.totalFailed,
      totalDuration: results.totalDuration,
    };

    res.status(result.success ? 200 : 500).json(result);
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error } satisfies AutomationResult);
  }
});

app.use((_req: Request, res: Response): void => {
  res.status(404).json({ success: false, error: 'Route not found' } satisfies AutomationResult);
});

app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction): void => {
  const status = err.status ?? 500;
  const error = err.type === 'entity.too.large'
    ? 'Request body exceeds the 10 KB limit'
    : err.message;
  res.status(status).json({ success: false, error } satisfies AutomationResult);
});

app.listen(PORT, () => {
  console.log(`Automation API running on http://localhost:${PORT}`);
});
