import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildServer } from './app.js';

describe('API error handling', () => {
  let fastify: FastifyInstance;

  beforeAll(async () => {
    fastify = await buildServer();
    await fastify.ready();
  });

  afterAll(async () => {
    await fastify.close();
  });

  it('returns a structured error for a malformed POST body', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/students',
      payload: { name: 'Missing Email' },
    });

    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body.error).toBeDefined();
    expect(typeof body.error.code).toBe('string');
    expect(typeof body.error.message).toBe('string');
  });

  it('returns a structured 404 for an unknown student', async () => {
    const res = await fastify.inject({ method: 'GET', url: '/students/does-not-exist' });

    expect(res.statusCode).toBe(404);
    const body = res.json();
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('returns the seeded students on the happy path', async () => {
    const res = await fastify.inject({ method: 'GET', url: '/students' });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });
});
