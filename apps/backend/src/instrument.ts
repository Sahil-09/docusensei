// Import with `const Sentry = require("@sentry/nestjs");` if you are using CJS
import { existsSync } from 'fs';
import { resolve } from 'path';
import * as Sentry from '@sentry/nestjs';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { isLangfuseSpan, LangfuseSpanProcessor } from '@langfuse/otel';
import { disableGenkitOTelInitialization } from 'genkit/tracing';

// Works both from apps/backend/src (dev) and dist/apps/backend (compiled).
// Railway injects env vars directly, so absent .env files are fine in production.
for (const path of [
  resolve(__dirname, '../../../.env'),
  resolve(__dirname, '../../../apps/backend/.env'),
]) {
  if (existsSync(path)) process.loadEnvFile(path);
}

// Genkit's default telemetry would claim the global provider and attach full
// prompt payloads (including uploaded documents) to spans. Tracing is added
// explicitly in each flow instead.
disableGenkitOTelInitialization();

Sentry.init({
  dsn: 'https://e40fd97c9769a7440fdff666ed4180f1@o4511767388880896.ingest.de.sentry.io/4511773900079184',
  environment: process.env.NODE_ENV || 'development',
  skipOpenTelemetrySetup: true,
  dataCollection: {
    // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
    // https://docs.sentry.io/platforms/javascript/guides/node/configuration/options/#dataCollection
    // userInfo: false,
    // httpBodies: [],
  },
});

export const langfuseSpanProcessor = new LangfuseSpanProcessor({
  environment: process.env.NODE_ENV || 'development',
  shouldExportSpan: ({ otelSpan }) => isLangfuseSpan(otelSpan),
});

const sdk = new NodeSDK({ spanProcessors: [langfuseSpanProcessor] });
sdk.start();
