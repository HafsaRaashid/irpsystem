import bcryptjs from 'bcryptjs';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AttendanceRecord, Student, Submission, Task } from '@packages/types';
import {
  activityFeed,
  attendanceRecords,
  batches,
  dailyEntries,
  generateDailyEntryId,
  generateStudentId,
  generateSubmissionId,
  generateTaskId,
  monthlyProgress,
  students,
  submissions,
  tasks,
  users,
} from './store.js';
import { BadRequestError, NotFoundError, UnauthorizedError } from './errors.js';
import { requireRole, requireUser, type AuthTokenPayload } from './auth.js';

const SESSION_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 8;

function toTokenPayload(user: (typeof users)[number]): AuthTokenPayload {
  return { id: user.id, email: user.email, name: user.name, role: user.role, studentId: user.studentId };
}

function findOrThrow<T extends { id: string }>(list: T[], id: string, label: string): T {
  const item = list.find((x) => x.id === id);
  if (!item) throw new NotFoundError(`${label} '${id}' was not found`);
  return item;
}

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const service = {
  async login(
    req: FastifyRequest<{ Body: { email: string; password: string } }>,
    reply: FastifyReply,
  ) {
    const { email, password } = req.body;
    const record = users.find((u) => u.email === email);
    const valid = record ? await bcryptjs.compare(password, record.passwordHash) : false;
    if (!record || !valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const payload = toTokenPayload(record);
    const token = reply.server.jwt.sign(payload);
    reply.setCookie('irp_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
      maxAge: SESSION_COOKIE_MAX_AGE_SECONDS,
    });
    return reply.send(payload);
  },

  async logout(req: FastifyRequest, reply: FastifyReply) {
    await requireUser(req);
    reply.clearCookie('irp_token', { path: '/' });
    return reply.code(204).send();
  },

  async getMe(req: FastifyRequest, reply: FastifyReply) {
    const user = await requireUser(req);
    return reply.send(user);
  },

  async listBatches(_req: FastifyRequest, reply: FastifyReply) {
    return reply.send(batches);
  },
  async getBatch(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    return reply.send(findOrThrow(batches, req.params.id, 'Batch'));
  },

  async listStudents(req: FastifyRequest<{ Querystring: { batchId?: string } }>, reply: FastifyReply) {
    const { batchId } = req.query;
    return reply.send(batchId ? students.filter((s) => s.batchId === batchId) : students);
  },
  async getStudent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    return reply.send(findOrThrow(students, req.params.id, 'Student'));
  },
  async createStudent(
    req: FastifyRequest<{ Body: { name: string; email: string; batchId: string } }>,
    reply: FastifyReply,
  ) {
    await requireRole(req, 'admin');
    const body = req.body;
    const student: Student = {
      id: generateStudentId(),
      name: body.name,
      initials: initials(body.name),
      email: body.email,
      batchId: body.batchId,
      month: 1,
      attendanceRate: 0,
      completionRate: 0,
      avgScore: 0,
      status: 'active',
    };
    students.push(student);
    return reply.code(201).send(student);
  },
  async updateStudent(
    req: FastifyRequest<{ Params: { id: string }; Body: Partial<Student> }>,
    reply: FastifyReply,
  ) {
    await requireRole(req, 'admin');
    const student = findOrThrow(students, req.params.id, 'Student');
    Object.assign(student, req.body);
    return reply.send(student);
  },
  async deleteStudent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    await requireRole(req, 'admin');
    const idx = students.findIndex((s) => s.id === req.params.id);
    if (idx === -1) throw new NotFoundError(`Student '${req.params.id}' was not found`);
    students.splice(idx, 1);
    return reply.code(204).send();
  },

  async listTasks(req: FastifyRequest<{ Querystring: { batchId?: string } }>, reply: FastifyReply) {
    const { batchId } = req.query;
    return reply.send(batchId ? tasks.filter((t) => t.batchId === batchId) : tasks);
  },
  async getTask(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    return reply.send(findOrThrow(tasks, req.params.id, 'Task'));
  },
  async createTask(req: FastifyRequest<{ Body: Omit<Task, 'id'> }>, reply: FastifyReply) {
    await requireRole(req, 'admin');
    const task: Task = { id: generateTaskId(), ...req.body };
    tasks.push(task);
    return reply.code(201).send(task);
  },
  async updateTask(req: FastifyRequest<{ Params: { id: string }; Body: Partial<Task> }>, reply: FastifyReply) {
    await requireRole(req, 'admin');
    const task = findOrThrow(tasks, req.params.id, 'Task');
    Object.assign(task, req.body);
    return reply.send(task);
  },
  async deleteTask(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    await requireRole(req, 'admin');
    const idx = tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) throw new NotFoundError(`Task '${req.params.id}' was not found`);
    tasks.splice(idx, 1);
    return reply.code(204).send();
  },

  async listSubmissions(
    req: FastifyRequest<{ Querystring: { studentId?: string; taskId?: string; status?: string } }>,
    reply: FastifyReply,
  ) {
    const { studentId, taskId, status } = req.query;
    let result = submissions;
    if (studentId) result = result.filter((s) => s.studentId === studentId);
    if (taskId) result = result.filter((s) => s.taskId === taskId);
    if (status) result = result.filter((s) => s.status === status);
    return reply.send(result);
  },
  async getSubmission(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    return reply.send(findOrThrow(submissions, req.params.id, 'Submission'));
  },
  async createSubmission(
    req: FastifyRequest<{ Body: { studentId: string; taskId: string; fileUrl?: string; content?: string } }>,
    reply: FastifyReply,
  ) {
    await requireUser(req);
    const body = req.body;
    const submission: Submission = {
      id: generateSubmissionId(),
      studentId: body.studentId,
      taskId: body.taskId,
      submittedAt: new Date().toISOString(),
      status: 'pending',
      fileUrl: body.fileUrl ?? null,
      content: body.content ?? null,
      score: null,
      feedback: '',
    };
    submissions.push(submission);
    return reply.code(201).send(submission);
  },
  async updateSubmission(
    req: FastifyRequest<{ Params: { id: string }; Body: { status: string; score?: number; feedback?: string } }>,
    reply: FastifyReply,
  ) {
    await requireRole(req, 'admin');
    const submission = findOrThrow(submissions, req.params.id, 'Submission');
    const task = tasks.find((t) => t.id === submission.taskId);
    if (typeof req.body.score === 'number' && task && req.body.score > task.maxScore) {
      throw new BadRequestError(`score cannot exceed the task's maxScore (${task.maxScore})`, [
        { field: 'score', message: `must be <= ${task.maxScore}` },
      ]);
    }
    Object.assign(submission, req.body);
    return reply.send(submission);
  },

  async listAttendanceForStudent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    findOrThrow(students, req.params.id, 'Student');
    return reply.send(attendanceRecords[req.params.id] ?? []);
  },
  async createAttendanceForStudent(
    req: FastifyRequest<{ Params: { id: string }; Body: AttendanceRecord }>,
    reply: FastifyReply,
  ) {
    await requireRole(req, 'admin');
    findOrThrow(students, req.params.id, 'Student');
    const record: AttendanceRecord = { date: req.body.date, status: req.body.status };
    attendanceRecords[req.params.id] = [...(attendanceRecords[req.params.id] ?? []), record];
    return reply.code(201).send(record);
  },

  async listDailyEntriesForStudent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    findOrThrow(students, req.params.id, 'Student');
    return reply.send(dailyEntries[req.params.id] ?? []);
  },
  async createDailyEntryForStudent(
    req: FastifyRequest<{ Params: { id: string }; Body: { date: string; content: string } }>,
    reply: FastifyReply,
  ) {
    await requireUser(req);
    findOrThrow(students, req.params.id, 'Student');
    const entry = {
      id: generateDailyEntryId(),
      studentId: req.params.id,
      date: req.body.date,
      content: req.body.content,
    };
    dailyEntries[req.params.id] = [...(dailyEntries[req.params.id] ?? []), entry];
    return reply.code(201).send(entry);
  },

  async getStudentProgress(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    findOrThrow(students, req.params.id, 'Student');
    return reply.send(monthlyProgress[req.params.id] ?? []);
  },

  async listActivityFeed(req: FastifyRequest<{ Querystring: { limit?: number } }>, reply: FastifyReply) {
    const limit = req.query.limit ?? 20;
    return reply.send(activityFeed.slice(0, limit));
  },
};
