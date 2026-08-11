import type {
  Batch,
  Student,
  StudentCreate,
  StudentUpdate,
  Task,
  TaskCreate,
  TaskUpdate,
  Submission,
  SubmissionCreate,
  SubmissionReview,
  AttendanceRecord,
  DailyEntry,
  DailyEntryCreate,
  MonthlyProgress,
  ActivityFeedItem,
  ApiError,
  LoginRequest,
  AuthUser,
} from '@packages/types';

let baseUrl = 'http://localhost:4000';

export function configureClient(opts: { baseUrl: string }): void {
  baseUrl = opts.baseUrl;
}

export class ApiRequestError extends Error {
  status: number;
  body: ApiError | null;

  constructor(status: number, body: ApiError | null) {
    super(body?.error?.message ?? `Request failed with status ${status}`);
    this.name = 'ApiRequestError';
    this.status = status;
    this.body = body;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiError | null;
    throw new ApiRequestError(res.status, body);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

// Auth
export const login = (body: LoginRequest): Promise<AuthUser> =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(body) });
export const logout = (): Promise<void> => request('/auth/logout', { method: 'POST' });
export const getMe = (): Promise<AuthUser> => request('/auth/me');

// Batches
export const listBatches = (): Promise<Batch[]> => request('/batches');
export const getBatch = (id: string): Promise<Batch> => request(`/batches/${id}`);

// Students
export const listStudents = (params?: { batchId?: string }): Promise<Student[]> => {
  const qs = params?.batchId ? `?batchId=${encodeURIComponent(params.batchId)}` : '';
  return request(`/students${qs}`);
};
export const getStudent = (id: string): Promise<Student> => request(`/students/${id}`);
export const createStudent = (body: StudentCreate): Promise<Student> =>
  request('/students', { method: 'POST', body: JSON.stringify(body) });
export const updateStudent = (id: string, body: StudentUpdate): Promise<Student> =>
  request(`/students/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const deleteStudent = (id: string): Promise<void> => request(`/students/${id}`, { method: 'DELETE' });

// Tasks
export const listTasks = (params?: { batchId?: string }): Promise<Task[]> => {
  const qs = params?.batchId ? `?batchId=${encodeURIComponent(params.batchId)}` : '';
  return request(`/tasks${qs}`);
};
export const getTask = (id: string): Promise<Task> => request(`/tasks/${id}`);
export const createTask = (body: TaskCreate): Promise<Task> =>
  request('/tasks', { method: 'POST', body: JSON.stringify(body) });
export const updateTask = (id: string, body: TaskUpdate): Promise<Task> =>
  request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const deleteTask = (id: string): Promise<void> => request(`/tasks/${id}`, { method: 'DELETE' });

// Submissions
export const listSubmissions = (params?: {
  studentId?: string;
  taskId?: string;
  status?: string;
}): Promise<Submission[]> => {
  const qp = new URLSearchParams();
  if (params?.studentId) qp.set('studentId', params.studentId);
  if (params?.taskId) qp.set('taskId', params.taskId);
  if (params?.status) qp.set('status', params.status);
  const qs = qp.toString() ? `?${qp.toString()}` : '';
  return request(`/submissions${qs}`);
};
export const getSubmission = (id: string): Promise<Submission> => request(`/submissions/${id}`);
export const createSubmission = (body: SubmissionCreate): Promise<Submission> =>
  request('/submissions', { method: 'POST', body: JSON.stringify(body) });
export const reviewSubmission = (id: string, body: SubmissionReview): Promise<Submission> =>
  request(`/submissions/${id}`, { method: 'PATCH', body: JSON.stringify(body) });

// Attendance
export const listAttendance = (studentId: string): Promise<AttendanceRecord[]> =>
  request(`/students/${studentId}/attendance`);
export const createAttendance = (studentId: string, body: AttendanceRecord): Promise<AttendanceRecord> =>
  request(`/students/${studentId}/attendance`, { method: 'POST', body: JSON.stringify(body) });

// Daily entries
export const listDailyEntries = (studentId: string): Promise<DailyEntry[]> =>
  request(`/students/${studentId}/daily-entries`);
export const createDailyEntry = (studentId: string, body: DailyEntryCreate): Promise<DailyEntry> =>
  request(`/students/${studentId}/daily-entries`, { method: 'POST', body: JSON.stringify(body) });

// Progress
export const getStudentProgress = (studentId: string): Promise<MonthlyProgress[]> =>
  request(`/students/${studentId}/progress`);

// Activity feed
export const listActivityFeed = (limit?: number): Promise<ActivityFeedItem[]> =>
  request(`/activity-feed${limit ? `?limit=${limit}` : ''}`);

export type {
  Batch,
  Student,
  StudentCreate,
  StudentUpdate,
  Task,
  TaskCreate,
  TaskUpdate,
  Submission,
  SubmissionCreate,
  SubmissionReview,
  AttendanceRecord,
  DailyEntry,
  DailyEntryCreate,
  MonthlyProgress,
  ActivityFeedItem,
  ApiError,
  LoginRequest,
  AuthUser,
} from '@packages/types';
