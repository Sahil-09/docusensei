import * as Sentry from '@sentry/nextjs';
import { resolve } from 'path';
import { existsSync } from 'fs';
for (const path of [
  resolve(__dirname, '../../../.env'),
  resolve(__dirname, '../../../apps/frontend/.env'),
]) {
  if (existsSync(path)) process.loadEnvFile(path);
}

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  // Capture 100% in development, 10% in production
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,
  // Enable logs to be sent to Sentry
  enableLogs: true,
});
