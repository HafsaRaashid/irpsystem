import type { FastifyRequest } from 'fastify';
import { UnauthorizedError, ForbiddenError } from './errors.js';

export interface AuthTokenPayload {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'student';
  studentId?: string;
}

export async function requireUser(req: FastifyRequest): Promise<AuthTokenPayload> {
  try {
    return await req.jwtVerify<AuthTokenPayload>();
  } catch {
    throw new UnauthorizedError('Authentication required');
  }
}

export async function requireRole(req: FastifyRequest, role: 'admin'): Promise<AuthTokenPayload> {
  const user = await requireUser(req);
  if (user.role !== role) {
    throw new ForbiddenError('Insufficient permissions');
  }
  return user;
}
