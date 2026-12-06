import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import {
  ACCOUNT_COOKIE_NAME,
  MIN_FULL_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
} from "@/lib/constants";
import type {
  CreateUserParams,
  CreateUserResult,
  SessionPayload,
  SessionUser,
  StoredUser,
} from "@/lib/types";

export {
  ACCOUNT_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
} from "@/lib/constants";
export type {
  CreateUserParams,
  CreateUserResult,
  SessionUser,
  StoredUser,
} from "@/lib/types";

const DEFAULT_USERS_FILE_PATH = path.join(process.cwd(), "data", "users.json");
const VERCEL_USERS_FILE_PATH = "/tmp/users.json";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const memoryUsersStore = new Map<string, StoredUser>();

/**
 * Resolves the writable user store file path based on runtime environment.
 * Uses `/tmp/users.json` in Vercel serverless functions (`VERCEL=1`) where
 * the bundled `data/users.json` directory is read-only.
 *
 * @returns Absolute path to the JSON user store file.
 */
export function getUsersFilePath(): string {
  return process.env.VERCEL === "1"
    ? VERCEL_USERS_FILE_PATH
    : DEFAULT_USERS_FILE_PATH;
}

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || "labellens-clinical-auth-secret-2026";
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

function isFileNotFoundError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === "ENOENT"
  );
}

async function ensureUsersFileExists(filePath: string): Promise<void> {
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, "[]\n", { encoding: "utf8", flag: "wx" });
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: unknown }).code === "EEXIST"
    ) {
      return;
    }
    if (isReadOnlyFsError(err)) {
      return;
    }
  }
}

async function readUsersFromPath(filePath: string): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch (err: unknown) {
    if (isFileNotFoundError(err)) {
      await ensureUsersFileExists(filePath);
    }
    return [];
  }
}

async function readUsersUnsafe(): Promise<StoredUser[]> {
  const merged = new Map<string, StoredUser>();
  const targetPath = getUsersFilePath();
  const storedUsers = await readUsersFromPath(targetPath);
  for (const user of storedUsers) {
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
  const targetPath = getUsersFilePath();

  try {
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, serialized, "utf8");
  } catch (err: unknown) {
    if (isReadOnlyFsError(err) && targetPath !== VERCEL_USERS_FILE_PATH) {
      try {
        await fs.mkdir(path.dirname(VERCEL_USERS_FILE_PATH), {
          recursive: true,
        });
        await fs.writeFile(VERCEL_USERS_FILE_PATH, serialized, "utf8");
      } catch {
        // Ignore read-only filesystem errors; memoryUsersStore + signed cookie remain active
      }
      return;
    }
    if (isReadOnlyFsError(err)) {
      return;
    }
    throw err;
  }
}

/**
 * Normalizes an email address by trimming whitespace and converting to lowercase.
 *
 * @param email - Raw user email input.
 * @returns Normalized email string.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Validates whether an email string matches a standard `local@domain.tld` format.
 *
 * @param email - Email address string to validate.
 * @returns `true` if the email format is valid.
 */
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

/**
 * Checks password length and character diversity requirements.
 *
 * @param password - Plaintext password candidate.
 * @returns Validation error message, or `null` when the password meets requirements.
 */
export function validatePasswordStrength(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least 1 letter and 1 number.";
  }
  return null;
}

/**
 * Hashes a plaintext password using `crypto.scryptSync` with a random 16-byte salt.
 *
 * @param password - Plaintext password to hash.
 * @returns Colon-delimited `salt:derivedKeyHex` string.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

/**
 * Verifies a plaintext password against a stored `salt:derivedKeyHex` scrypt hash.
 *
 * @param password - Plaintext password supplied during login.
 * @param storedHash - Persisted password hash string.
 * @returns `true` if the password matches the stored hash.
 */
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

/**
 * Signs an authenticated session token containing user identity and expiration timestamps.
 *
 * @param user - Authenticated session user summary.
 * @returns Base64url-encoded payload and HMAC-SHA256 signature separated by `.`.
 */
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

/**
 * Verifies a signed session token's HMAC signature and expiration timestamp.
 *
 * @param token - Session cookie value.
 * @returns Decoded `SessionUser` if valid and unexpired; otherwise `null`.
 */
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

/**
 * Reads and verifies the session cookie from an incoming `NextRequest`.
 *
 * @param req - Incoming Next.js request.
 * @returns Authenticated `SessionUser` or `null`.
 */
export function getSessionUserFromRequest(req: NextRequest): SessionUser | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Builds cookie attributes for storing the HTTP-only session token.
 *
 * @param _req - Optional request reference (reserved for future host-aware overrides).
 * @returns Cookie configuration object for `NextResponse.cookies.set`.
 */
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

/**
 * Signs a fallback account record cookie used when serverless file storage resets.
 *
 * @param user - Stored user record including hashed password.
 * @returns Signed `payload.signature` cookie string.
 */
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

/**
 * Verifies and decodes a signed fallback account token.
 *
 * @param token - Account cookie value.
 * @returns Verified `StoredUser` record, or `null` if invalid or tampered.
 */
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

/**
 * Builds cookie attributes for the signed fallback account cookie.
 *
 * @returns Cookie configuration object for `NextResponse.cookies.set`.
 */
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

/**
 * Looks up a persisted user by normalized email across disk, `/tmp`, and memory stores.
 *
 * @param email - User email address to search for.
 * @returns Matching `StoredUser` or `null`.
 */
export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  const normalized = normalizeEmail(email);
  const users = await withUserStoreLock(() => readUsersUnsafe());
  return users.find((u) => u.email === normalized) ?? null;
}

/**
 * Validates and creates a new local user account under a serialized write lock.
 *
 * @param params - Registration details (`fullName`, `email`, `password`).
 * @returns Created user summary + stored record, or validation/conflict error details.
 */
export async function createUser(
  params: CreateUserParams
): Promise<CreateUserResult> {
  const fullName = params.fullName.trim();
  const email = normalizeEmail(params.email);

  if (fullName.length < MIN_FULL_NAME_LENGTH) {
    return {
      error: `Full name must be at least ${MIN_FULL_NAME_LENGTH} characters long.`,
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
