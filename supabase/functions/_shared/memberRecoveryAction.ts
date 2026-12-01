/** Member ID lookup and password reset. Pure request logic: storage, hashing,
 * randomness, mail and the clock are injected so it runs under Deno and in tests. */

export const RESET_CODE_TTL_MS = 10 * 60 * 1000;
export const RESET_RESEND_WAIT_MS = 60 * 1000;
export const RESET_MAX_ATTEMPTS = 5;
export const FIND_ID_LIMIT = 5;

export type RecoveryMember = { id: string; email: string; status: string };
export type RecoveryReset = { member_id: string; code_hash: string; expires_at: string; attempts: number; created_at: string };

export type RecoveryStore = {
  /** Exact display-name match on active members, at most FIND_ID_LIMIT rows. */
  findActiveEmailsByName(displayName: string): Promise<string[]>;
  findMemberByEmail(email: string): Promise<RecoveryMember | null>;
  readReset(memberId: string): Promise<RecoveryReset | null>;
  saveReset(row: RecoveryReset): Promise<boolean>;
  setResetAttempts(memberId: string, attempts: number): Promise<void>;
  deleteReset(memberId: string): Promise<void>;
  setPassword(memberId: string, salt: string, hash: string, iterations: number, nowIso: string): Promise<boolean>;
  deleteSessions(memberId: string): Promise<void>;
};

export type RecoveryDeps = {
  store: RecoveryStore;
  sha256(value: string): Promise<string>;
  randomHex(bytes: number): string;
  /** Six decimal digits. */
  randomCode(): string;
  passwordHash(password: string, saltHex: string, iterations: number): Promise<string>;
  passwordIterations: number;
  /** null when the mail provider is not configured. Resolves false when sending failed. */
  sendCode: ((email: string, code: string) => Promise<boolean>) | null;
  now(): number;
};

type Reply = { status: number; body: Record<string, unknown> };
const fail = (error: string, status = 400): Reply => ({ status, body: { error } });
const ok = (extra: Record<string, unknown> = {}): Reply => ({ status: 200, body: { ok: true, ...extra } });

export const RECOVERY_ACTIONS = ['find_id', 'request_password_reset', 'reset_password'] as const;
export function isRecoveryAction(action: string): boolean {
  return (RECOVERY_ACTIONS as readonly string[]).includes(action);
}

/** pu***@g***.com — enough for the owner to recognise, not enough to contact. */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return '***';
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const dot = domain.lastIndexOf('.');
  const host = dot > 0 ? domain.slice(0, dot) : domain;
  const tld = dot > 0 ? domain.slice(dot) : '';
  return `${local.slice(0, local.length > 2 ? 2 : 1)}***@${host.slice(0, 1)}***${tld}`;
}

function normalEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.includes('@') && email.length <= 254 ? email : null;
}

const resetCodeHash = (deps: RecoveryDeps, memberId: string, code: string) => deps.sha256(`${memberId}:${code}`);

export async function handleMemberRecoveryAction(body: Record<string, unknown>, deps: RecoveryDeps): Promise<Reply> {
  const { store } = deps;
  try {
    if (body.action === 'find_id') {
      if (typeof body.displayName !== 'string') return fail('invalid_display_name');
      const name = body.displayName.trim();
      if (name.length < 2 || name.length > 60) return fail('invalid_display_name');
      const emails = await store.findActiveEmailsByName(name);
      return ok({ emails: emails.slice(0, FIND_ID_LIMIT).map(maskEmail) });
    }

    if (body.action === 'request_password_reset') {
      const email = normalEmail(body.email);
      if (!email) return fail('invalid_email');
      if (!deps.sendCode) return fail('mail_not_configured', 503);
      const member = await store.findMemberByEmail(email);
      // Unknown, suspended and throttled requests look the same as a sent code.
      if (!member || member.status !== 'active') return ok();
      const now = deps.now();
      const pending = await store.readReset(member.id);
      if (pending && now - Date.parse(pending.created_at) < RESET_RESEND_WAIT_MS) return ok();
      const code = deps.randomCode();
      const saved = await store.saveReset({
        member_id: member.id,
        code_hash: await resetCodeHash(deps, member.id, code),
        expires_at: new Date(now + RESET_CODE_TTL_MS).toISOString(),
        attempts: 0,
        created_at: new Date(now).toISOString(),
      });
      if (!saved) return fail('recovery_unavailable', 503);
      if (!await deps.sendCode(member.email, code)) {
        await store.deleteReset(member.id);
        return fail('mail_send_failed', 502);
      }
      return ok();
    }

    if (body.action === 'reset_password') {
      const email = normalEmail(body.email);
      if (!email) return fail('invalid_email');
      const code = typeof body.code === 'string' ? body.code.trim() : '';
      if (!/^[0-9]{6}$/.test(code)) return fail('invalid_reset_code');
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 8 || password.length > 200) return fail('weak_password');
      const member = await store.findMemberByEmail(email);
      if (!member || member.status !== 'active') return fail('invalid_reset_code');
      const pending = await store.readReset(member.id);
      if (!pending) return fail('invalid_reset_code');
      const now = deps.now();
      if (Date.parse(pending.expires_at) <= now) {
        await store.deleteReset(member.id);
        return fail('invalid_reset_code');
      }
      if (pending.attempts >= RESET_MAX_ATTEMPTS) {
        await store.deleteReset(member.id);
        return fail('reset_attempts_exceeded', 429);
      }
      if (await resetCodeHash(deps, member.id, code) !== pending.code_hash) {
        await store.setResetAttempts(member.id, pending.attempts + 1);
        return fail('invalid_reset_code');
      }
      const salt = deps.randomHex(16);
      const hash = await deps.passwordHash(password, salt, deps.passwordIterations);
      // The code is single-use: remove it before the password changes.
      await store.deleteReset(member.id);
      if (!await store.setPassword(member.id, salt, hash, deps.passwordIterations, new Date(now).toISOString())) {
        return fail('recovery_unavailable', 503);
      }
      // Every device signed in with the old password must sign in again.
      await store.deleteSessions(member.id);
      return ok();
    }
  } catch {
    return fail('recovery_unavailable', 503);
  }
  return fail('unknown_action');
}
