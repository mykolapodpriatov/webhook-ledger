import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module';
import type { TenantConfig } from './config';
import { createOpenApiDocument } from './openapi';

const ACME: TenantConfig = {
  id: 'acme',
  ingestSecret: 'acme-ingest-secret-01',
  readToken: 'acme-read-token-0001',
};

describe('OpenAPI', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await NestFactory.create<NestFastifyApplication>(
      AppModule.register({
        tenants: [ACME],
        clock: { now: () => new Date('2026-10-04T12:00:00.000Z') },
        toleranceSeconds: 300,
      }),
      new FastifyAdapter(),
      { logger: false },
    );
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('names the signature headers on the document object', () => {
    const document = createOpenApiDocument(app);
    const text = JSON.stringify(document);
    expect(text).toContain('x-webhook-timestamp');
    expect(text).toContain('x-webhook-signature');
  });
});
