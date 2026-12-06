import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";

export const SESSION_COOKIE_NAME = "labellens_session";
export const ACCOUNT_COOKIE_NAME = "labellens_account";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

const USERS_FILE_PATH = path.join(process.cwd(), "data", "users.json");
const TMP_USERS_FILE_PATH = path.join("/tmp", "labellens-users.json");
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const memoryUsersStore = new Map<string, StoredUser>();

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || "labellens-clinical-auth-secret-2026";
}

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash?: string;
  authProvider?: "local";
  createdAt: string;
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
}

interface SessionPayload extends SessionUser {
  iat: number;
  exp: number;
}

let writeQueue: Promise<unknown> = Promise.resolve();

function withUserStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function isReadOnlyFsError(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("code" in err)) {
    return false;
  }
  const code = (err as { code?: unknown }).code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

async function readUsersFromPath(filePath: string): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: unknown }).code === "ENOENT"
    ) {
      return [];
    }
    return [];
  }
}

async function readUsersUnsafe(): Promise<StoredUser[]> {
  const merged = new Map<string, StoredUser>();
  const bundledUsers = await readUsersFromPath(USERS_FILE_PATH);
  for (const user of bundledUsers) {
    if (user?.email) merged.set(normalizeEmail(user.email), user);
  }

  const tmpUsers = await readUsersFromPath(TMP_USERS_FILE_PATH);
  for (const user of tmpUsers) {
    if (user?.email) merged.set(normalizeEmail(user.email), user);
  }

  for (const [email, user] of memoryUsersStore.entries()) {
    merged.set(email, user);
  }

  return Array.from(merged.values());
}

async function writeUsersUnsafe(users: StoredUser[]): Promise<void> {
  for (const user of users) {
    if (user?.email) {
      memoryUsersStore.set(normalizeEmail(user.email), user);
    }
  }

  const serialized = `${JSON.stringify(users, null, 2)}\n`;

  if (process.env.VERCEL === "1") {
    try {
      await fs.writeFile(TMP_USERS_FILE_PATH, serialized, "utf8");
    } catch {
      // Ephemeral /tmp fallback is optional because memoryUsersStore + signed cookie handle persistence
    }
    return;
  }

  try {
    await fs.mkdir(path.dirname(USERS_FILE_PATH), { recursive: true });
    await fs.writeFile(USERS_FILE_PATH, serialized, "utf8");
  } catch (err: unknown) {
    if (isReadOnlyFsError(err)) {
      try {
        await fs.writeFile(TMP_USERS_FILE_PATH, serialized, "utf8");
      } catch {
        // Ignore read-only filesystem errors; memoryUsersStore + signed cookie remain active
      }
      return;
    }
    throw err;
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least 1 letter and 1 number.";
  }
  return null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(
  password: string,
  storedHash: string | undefined
): boolean {
  if (!storedHash) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const expectedKey = Buffer.from(keyHex, "hex");
    const derivedKey = crypto.scryptSync(password, salt, 64);
    if (expectedKey.length !== derivedKey.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedKey, derivedKey);
  } catch {
    return false;
  }
}

export function signSessionToken(user: SessionUser): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null
): SessionUser | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(encodedPayload)
      .digest("base64url");

    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (providedBuf.length !== expectedBuf.length) {
      return null;
    }
    if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;

    if (
      typeof decoded.id !== "string" ||
      typeof decoded.fullName !== "string" ||
      typeof decoded.email !== "string" ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }

    if (decoded.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      id: decoded.id,
      fullName: decoded.fullName,
      email: decoded.email,
    };
  } catch {
    return null;
  }
}

export function getSessionUserFromRequest(req: NextRequest): SessionUser | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function buildSessionCookieOptions(_req?: NextRequest) {
  void _req;
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}

export function signAccountToken(user: StoredUser): string {
  const encodedPayload = Buffer.from(JSON.stringify(user), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifyAccountToken(
  token: string | undefined | null
): StoredUser | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(encodedPayload)
      .digest("base64url");

    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as Partial<StoredUser>;

    if (
      typeof decoded.id !== "string" ||
      typeof decoded.fullName !== "string" ||
      typeof decoded.email !== "string" ||
      typeof decoded.passwordHash !== "string"
    ) {
      return null;
    }

    return {
      id: decoded.id,
      fullName: decoded.fullName,
      email: normalizeEmail(decoded.email),
      passwordHash: decoded.passwordHash,
      authProvider: "local",
      createdAt:
        typeof decoded.createdAt === "string"
          ? decoded.createdAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function buildAccountCookieOptions() {
  return {
    name: ACCOUNT_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}

export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  const normalized = normalizeEmail(email);
  const users = await withUserStoreLock(() => readUsersUnsafe());
  return users.find((u) => u.email === normalized) ?? null;
}

export async function createUser(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{
  user?: SessionUser;
  storedUser?: StoredUser;
  error?: string;
  status?: number;
}> {
  const fullName = params.fullName.trim();
  const email = normalizeEmail(params.email);

  if (fullName.length < 2) {
    return {
      error: "Full name must be at least 2 characters long.",
      status: 400,
    };
  }

  if (!isValidEmail(email)) {
    return {
      error: "Please enter a valid email address.",
      status: 400,
    };
  }

  const passwordErr = validatePasswordStrength(params.password);
  if (passwordErr) {
    return { error: passwordErr, status: 400 };
  }

  return withUserStoreLock(async () => {
    const users = await readUsersUnsafe();
    if (users.some((u) => u.email === email)) {
      return {
        error: "An account with this email already exists.",
        status: 409,
      };
    }

    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      fullName,
      email,
      passwordHash: hashPassword(params.password),
      authProvider: "local",
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    await writeUsersUnsafe(users);

    return {
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
      },
      storedUser: newUser,
    };
  });
}
