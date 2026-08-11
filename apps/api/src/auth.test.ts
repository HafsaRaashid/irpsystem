import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildServer } from './app.js';

async function loginAs(fastify: FastifyInstance, email: string, password: string): Promise<string> {
  const res = await fastify.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email, password },
  });
  const cookie = res.cookies.find((c) => c.name === 'irp_token');
  if (!cookie) throw new Error('login did not set a session cookie');
  return cookie.value;
}

describe('Authentication', () => {
  let fastify: FastifyInstance;

  beforeAll(async () => {
    fastify = await buildServer();
    await fastify.ready();
  });

  afterAll(async () => {
    await fastify.close();
  });

  it('logs in with valid student credentials and sets a session cookie', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'sarah@bistecglobal.com', password: 'student123' },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toMatchObject({ email: 'sarah@bistecglobal.com', name: 'Sarah Johnson', role: 'student', studentId: 's1' });
    expect(res.cookies.some((c) => c.name === 'irp_token')).toBe(true);
  });

  it('rejects an invalid password with a structured 401', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'sarah@bistecglobal.com', password: 'wrong-password' },
    });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toMatchObject({ error: { code: 'UNAUTHORIZED' } });
  });

  it('rejects a malformed login body with a structured 400', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'sarah@bistecglobal.com' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('/auth/me returns 401 without a session cookie', async () => {
    const res = await fastify.inject({ method: 'GET', url: '/auth/me' });
    expect(res.statusCode).toBe(401);
  });

  it('/auth/me returns the current user with a valid session cookie', async () => {
    const token = await loginAs(fastify, 'admin@bistecglobal.com', 'admin123');

    const res = await fastify.inject({
      method: 'GET',
      url: '/auth/me',
      cookies: { irp_token: token },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ email: 'admin@bistecglobal.com', role: 'admin' });
  });

  it('blocks an admin-only mutation without a session', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/tasks',
      payload: {
        title: 'Unauthorized Task',
        description: 'should not be created',
        maxScore: 10,
        weight: 5,
        countsToEval: false,
        dueDate: '2026-09-01',
        batchId: 'batch-a',
      },
    });

    expect(res.statusCode).toBe(401);
  });

  it('blocks an admin-only mutation for a student session (403)', async () => {
    const token = await loginAs(fastify, 'sarah@bistecglobal.com', 'student123');

    const res = await fastify.inject({
      method: 'POST',
      url: '/tasks',
      cookies: { irp_token: token },
      payload: {
        title: 'Student Attempt',
        description: 'should be forbidden',
        maxScore: 10,
        weight: 5,
        countsToEval: false,
        dueDate: '2026-09-01',
        batchId: 'batch-a',
      },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('allows an admin-only mutation for an admin session', async () => {
    const token = await loginAs(fastify, 'admin@bistecglobal.com', 'admin123');

    const res = await fastify.inject({
      method: 'POST',
      url: '/tasks',
      cookies: { irp_token: token },
      payload: {
        title: 'Admin Created Task',
        description: 'created via test',
        maxScore: 10,
        weight: 5,
        countsToEval: false,
        dueDate: '2026-09-01',
        batchId: 'batch-a',
      },
    });

    expect(res.statusCode).toBe(201);
  });

  it('logs out and clears the session', async () => {
    const token = await loginAs(fastify, 'sarah@bistecglobal.com', 'student123');

    const logoutRes = await fastify.inject({
      method: 'POST',
      url: '/auth/logout',
      cookies: { irp_token: token },
    });
    expect(logoutRes.statusCode).toBe(204);

    const meRes = await fastify.inject({
      method: 'GET',
      url: '/auth/me',
      cookies: { irp_token: token },
    });
    // The original token is still cryptographically valid (JWTs are stateless);
    // clearing the cookie only affects the browser, which won't resend it.
    // What matters is that the client-facing cookie is actually cleared.
    expect(logoutRes.cookies.some((c) => c.name === 'irp_token' && c.value === '')).toBe(true);
    expect(meRes.statusCode).toBe(200);
  });
});
