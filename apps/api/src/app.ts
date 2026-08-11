import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import openapiGlue from 'fastify-openapi-glue';
import { BadRequestError, NotFoundError } from './errors.js';
import { service } from './service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface ValidationLikeError extends Error {
  validation?: Array<{ instancePath?: string; message?: string; params?: { missingProperty?: string } }>;
  statusCode?: number;
}

function codeForStatus(statusCode: number): string {
  if (statusCode === 404) return 'NOT_FOUND';
  if (statusCode === 400) return 'VALIDATION_ERROR';
  if (statusCode === 401) return 'UNAUTHORIZED';
  if (statusCode === 403) return 'FORBIDDEN';
  if (statusCode >= 500) return 'INTERNAL_ERROR';
  return 'ERROR';
}

export async function buildServer(): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: process.env.NODE_ENV !== 'test',
    ajv: { customOptions: { strict: false } },
  });

  fastify.setErrorHandler((error: ValidationLikeError, request, reply) => {
    if (error instanceof NotFoundError) {
      return reply.code(404).send({ error: { code: 'NOT_FOUND', message: error.message } });
    }

    if (error instanceof BadRequestError) {
      const badRequest: BadRequestError = error;
      return reply.code(400).send({
        error: { code: 'VALIDATION_ERROR', message: badRequest.message, details: badRequest.details },
      });
    }

    const statusCode = error.statusCode ?? 500;
    const details = Array.isArray(error.validation)
      ? error.validation.map((v) => ({
          field: v.params?.missingProperty ?? v.instancePath?.replace(/^\//, '') ?? '',
          message: v.message ?? 'is invalid',
        }))
      : undefined;

    if (statusCode >= 500) request.log.error(error);

    return reply.code(statusCode).send({
      error: { code: codeForStatus(statusCode), message: error.message, ...(details ? { details } : {}) },
    });
  });

  // Safety net: fastify-openapi-glue formats some validation failures itself
  // (its own default Fastify-shaped {statusCode, error, message} payload)
  // before our setErrorHandler ever sees them. Normalize anything that slips
  // through into the same { error: { code, message, details } } shape.
  fastify.addHook('onSend', async (_request, reply, payload) => {
    if (reply.statusCode < 400 || typeof payload !== 'string') return payload;

    let parsed: unknown;
    try {
      parsed = JSON.parse(payload);
    } catch {
      return payload;
    }

    if (!parsed || typeof parsed !== 'object' || 'error' in parsed) return payload;

    const raw = parsed as { message?: string; validation?: ValidationLikeError['validation'] };
    const details = Array.isArray(raw.validation)
      ? raw.validation.map((v) => ({
          field: v.params?.missingProperty ?? v.instancePath?.replace(/^\//, '') ?? '',
          message: v.message ?? 'is invalid',
        }))
      : undefined;

    return JSON.stringify({
      error: {
        code: codeForStatus(reply.statusCode),
        message: raw.message ?? 'Request failed',
        ...(details ? { details } : {}),
      },
    });
  });

  await fastify.register(cors, { origin: true, credentials: true });

  await fastify.register(cookie);

  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET ?? 'dev-only-insecure-secret-change-me',
    cookie: { cookieName: 'irp_token', signed: false },
  });

  await fastify.register(openapiGlue, {
    specification: path.join(__dirname, '../../../spec/openapi.yaml'),
    serviceHandlers: service,
  });

  return fastify;
}
