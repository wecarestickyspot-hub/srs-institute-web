export const ADMIN_COOKIE_NAME = "admin_session";
export const STUDENT_COOKIE_NAME = "srs_student_session";
export const TEACHER_COOKIE_NAME = "srs_teacher_session";

export interface AdminTokenPayload {
  role: "ADMIN";
  username: string;
  exp: number;
}

export interface StudentTokenPayload {
  role: "STUDENT";
  studentId: string;
  tokenVersion: number;
  exp: number;
}

export interface TeacherTokenPayload {
  role: "TEACHER";
  teacherId: string;
  tokenVersion: number;
  exp: number;
}

export type SessionTokenPayload =
  | AdminTokenPayload
  | StudentTokenPayload
  | TeacherTokenPayload;

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.ADMIN_PASS;
  if (!secret) {
    throw new Error("AUTH_SECRET or ADMIN_PASS environment variable must be configured.");
  }
  return secret;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(usage: "sign" | "verify"): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(getAuthSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage]
  );
}

export async function signSessionToken(payload: SessionTokenPayload): Promise<string> {
  const encoder = new TextEncoder();
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getHmacKey("sign");
  const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(encodedPayload));
  const encodedSig = toBase64Url(new Uint8Array(sigBuffer));
  return `${encodedPayload}.${encodedSig}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionTokenPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return null;

  try {
    const encoder = new TextEncoder();
    const key = await getHmacKey("verify");
    const sigBytes = fromBase64Url(encodedSig);
    if (sigBytes.length !== 32 || toBase64Url(sigBytes) !== encodedSig) {
      return null;
    }
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      encoder.encode(encodedPayload)
    );
    if (!valid) return null;

    const payloadBytes = fromBase64Url(encodedPayload);
    const decoded = JSON.parse(new TextDecoder().decode(payloadBytes)) as SessionTokenPayload;

    if (!decoded || typeof decoded.exp !== "number" || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function extractCookieValue(cookieHeader: string | null, cookieName: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === cookieName) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function getAdminSessionFromRequest(req: Request): Promise<AdminTokenPayload | null> {
  const token = extractCookieValue(req.headers.get("cookie"), ADMIN_COOKIE_NAME);
  const payload = await verifySessionToken(token);
  if (payload && payload.role === "ADMIN") return payload;
  return null;
}

export async function getStudentSessionFromRequest(
  req: Request
): Promise<StudentTokenPayload | null> {
  const token = extractCookieValue(req.headers.get("cookie"), STUDENT_COOKIE_NAME);
  const payload = await verifySessionToken(token);
  if (payload && payload.role === "STUDENT" && typeof payload.studentId === "string") {
    return payload;
  }
  return null;
}

export async function getTeacherSessionFromRequest(
  req: Request
): Promise<TeacherTokenPayload | null> {
  const token = extractCookieValue(req.headers.get("cookie"), TEACHER_COOKIE_NAME);
  const payload = await verifySessionToken(token);
  if (payload && payload.role === "TEACHER" && typeof payload.teacherId === "string") {
    return payload;
  }
  return null;
}

export function isSecureRequest(req: Request): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) return forwardedProto.split(",")[0].trim() === "https";
  return req.url.startsWith("https://");
}

export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let normalized = digits;
  if (digits.length === 12 && digits.startsWith("91")) {
    normalized = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    normalized = digits.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return null;
  }
  return normalized;
}

export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatIssueDateIST(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export type PinAutoMode =
  | "COACHING_CLOSE"
  | "MINUTES_15"
  | "MINUTES_30"
  | "MINUTES_60"
  | "MINUTES_120";

export function computePinExpiryIST(mode: string): {
  autoMode: PinAutoMode;
  expiresAt: Date;
} {
  const now = new Date();
  const todayIST = getTodayIST();

  switch (mode) {
    case "MINUTES_15":
      return {
        autoMode: "MINUTES_15",
        expiresAt: new Date(now.getTime() + 15 * 60 * 1000),
      };
    case "MINUTES_30":
      return {
        autoMode: "MINUTES_30",
        expiresAt: new Date(now.getTime() + 30 * 60 * 1000),
      };
    case "MINUTES_60":
      return {
        autoMode: "MINUTES_60",
        expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      };
    case "MINUTES_120":
      return {
        autoMode: "MINUTES_120",
        expiresAt: new Date(now.getTime() + 120 * 60 * 1000),
      };
    case "COACHING_CLOSE":
    default: {
      // Coaching closes at 7:00 PM IST (19:00 +05:30). If opened after 7:00 PM IST, allow 30-min evening window.
      const closeAt7Pm = new Date(`${todayIST}T19:00:00+05:30`);
      if (now < closeAt7Pm) {
        return { autoMode: "COACHING_CLOSE", expiresAt: closeAt7Pm };
      }
      return {
        autoMode: "MINUTES_30",
        expiresAt: new Date(now.getTime() + 30 * 60 * 1000),
      };
    }
  }
}

export function isDailyPinCurrentlyActive(
  pin: { isActive: boolean; expiresAt: Date | null } | null
): boolean {
  if (!pin || !pin.isActive) return false;
  if (pin.expiresAt && new Date() >= new Date(pin.expiresAt)) return false;
  return true;
}
