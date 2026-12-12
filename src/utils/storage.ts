export interface UserRecord {
  name: string;
  h: string;
  admin: boolean;
}

export type UsersMap = Record<string, UserRecord>;

export interface StoredCourse {
  id: string;
  level: string;
  title: string;
  desc: string;
}

export interface VideoRecord {
  id?: number;
  title: string;
  blob: Blob;
  createdAt: number;
}

export type QuizBestScores = Record<'t1' | 't2' | 't3', number>;

const USERS_KEY = 'pl_users';
const SESSION_KEY = 'pl_session';
const COURSES_KEY = 'pl_courses';
const SCORES_KEY = 'pl_quiz_scores';
const DB_NAME = 'pl_videos';
const STORE_NAME = 'v';

export async function hashPassword(email: string, password: string): Promise<string> {
  const input = `${email}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic digest if subtle crypto is unavailable
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

export function getUsers(): UsersMap {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as UsersMap) : {};
  } catch {
    return {};
  }
}

export function saveUsers(users: UsersMap): boolean {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  } catch {
    return false;
  }
}

export function getSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSession(email: string | null): void {
  try {
    if (email) {
      localStorage.setItem(SESSION_KEY, email);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function isAdminSession(sessionEmail: string | null, users: UsersMap): boolean {
  if (!sessionEmail || !users[sessionEmail]) return false;
  const keys = Object.keys(users);
  const anyAdmin = keys.some((k) => users[k].admin);
  return anyAdmin ? Boolean(users[sessionEmail].admin) : keys[0] === sessionEmail;
}

export function getCustomCourses(): StoredCourse[] {
  try {
    const raw = localStorage.getItem(COURSES_KEY);
    return raw ? (JSON.parse(raw) as StoredCourse[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomCourses(courses: StoredCourse[]): void {
  try {
    localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
  } catch {
    // Ignore storage errors
  }
}

export function getQuizScores(email: string | null): Partial<QuizBestScores> {
  if (!email) return {};
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Partial<QuizBestScores>>) : {};
    return all[email] || {};
  } catch {
    return {};
  }
}

export function saveQuizScore(email: string | null, testId: 't1' | 't2' | 't3', score: number): void {
  if (!email) return;
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Partial<QuizBestScores>>) : {};
    const prev = all[email]?.[testId] ?? 0;
    all[email] = {
      ...(all[email] || {}),
      [testId]: Math.max(prev, score),
    };
    localStorage.setItem(SCORES_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }
}

function openVideoDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) {
          req.result.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadStoredVideos(): Promise<VideoRecord[]> {
  const db = await openVideoDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as VideoRecord[]) || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function addStoredVideo(title: string, blob: Blob): Promise<VideoRecord | null> {
  const db = await openVideoDb();
  if (!db) return null;
  const record: VideoRecord = { title, blob, createdAt: Date.now() };
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).add(record);
      req.onsuccess = () => resolve({ ...record, id: Number(req.result) });
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteStoredVideo(id: number): Promise<void> {
  const db = await openVideoDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
