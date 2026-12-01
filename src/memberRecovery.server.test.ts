// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  handleMemberRecoveryAction, maskEmail, RESET_CODE_TTL_MS, RESET_MAX_ATTEMPTS, RESET_RESEND_WAIT_MS,
  type RecoveryDeps, type RecoveryMember, type RecoveryReset,
} from '../supabase/functions/_shared/memberRecoveryAction';

const START = Date.parse('2026-12-01T00:00:00.000Z');
const active: RecoveryMember = { id: 'm-1', email: 'synthetic.member@example.test', status: 'active' };

/** In-memory stand-in for the member tables. Synthetic records only. */
function setup(options: { members?: RecoveryMember[]; names?: Record<string, string[]>; mail?: 'ok' | 'fail' | 'none' } = {}) {
  const members = options.members ?? [active];
  const resets = new Map<string, RecoveryReset>();
  const passwords = new Map<string, { salt: string; hash: string }>();
  const sessions = new Set(members.map(member => member.id));
  const sent: { email: string; code: string }[] = [];
  let now = START;
  let nextCode = 111111;
  const deps: RecoveryDeps = {
    store: {
      findActiveEmailsByName: async name => options.names?.[name] ?? [],
      findMemberByEmail: async email => members.find(member => member.email === email) ?? null,
      readReset: async id => resets.get(id) ?? null,
      saveReset: async row => { resets.set(row.member_id, row); return true; },
      setResetAttempts: async (id, attempts) => { const row = resets.get(id); if (row) resets.set(id, { ...row, attempts }); },
      deleteReset: async id => { resets.delete(id); },
      setPassword: async (id, salt, hash) => { passwords.set(id, { salt, hash }); return true; },
      deleteSessions: async id => { sessions.delete(id); },
    },
    sha256: async value => `sha(${value})`,
    randomHex: () => 'ab'.repeat(16),
    randomCode: () => String(nextCode++),
    passwordHash: async (password, salt) => `pbkdf2(${password},${salt})`,
    passwordIterations: 180000,
    sendCode: options.mail === 'none' ? null : vi.fn(async (email: string, code: string) => {
      if (options.mail === 'fail') return false;
      sent.push({ email, code });
      return true;
    }),
    now: () => now,
  };
  return { deps, resets, passwords, sessions, sent, advance: (ms: number) => { now += ms; } };
}

const request = (email = active.email) => ({ action: 'request_password_reset', email });
const reset = (code: string, password = 'new-password-1', email = active.email) => ({ action: 'reset_password', email, code, password });

describe('masked member ID lookup', () => {
  it('hides most of the address', () => {
    expect(maskEmail('purple@gmail.com')).toBe('pu***@g***.com');
    expect(maskEmail('ab@company.co.kr')).toBe('a***@c***.kr');
    expect(maskEmail('broken')).toBe('***');
  });

  it('returns only masked emails for an exact trimmed name', async () => {
    const { deps } = setup({ names: { 'Synthetic Kim': ['kim.one@example.test', 'kim.two@sample.test'] } });
    const result = await handleMemberRecoveryAction({ action: 'find_id', displayName: '  Synthetic Kim ' }, deps);
    expect(result).toEqual({ status: 200, body: { ok: true, emails: ['ki***@e***.test', 'ki***@s***.test'] } });
    expect(JSON.stringify(result)).not.toContain('kim.one');
  });

  it('answers an unknown name with an empty list', async () => {
    const { deps } = setup();
    expect(await handleMemberRecoveryAction({ action: 'find_id', displayName: 'Nobody' }, deps))
      .toEqual({ status: 200, body: { ok: true, emails: [] } });
  });

  it.each([undefined, 5, '', ' a ', 'x'.repeat(61)])('rejects an unusable name: %s', async displayName => {
    const { deps } = setup();
    expect(await handleMemberRecoveryAction({ action: 'find_id', displayName }, deps))
      .toEqual({ status: 400, body: { error: 'invalid_display_name' } });
  });
});

describe('password reset code request', () => {
  it('stores only a hash and mails the code to the registered address', async () => {
    const { deps, resets, sent } = setup();
    const result = await handleMemberRecoveryAction(request('  Synthetic.Member@Example.test '), deps);
    expect(result).toEqual({ status: 200, body: { ok: true } });
    expect(sent).toEqual([{ email: active.email, code: '111111' }]);
    const row = resets.get(active.id)!;
    expect(row.code_hash).toBe('sha(m-1:111111)');
    expect(row.attempts).toBe(0);
    expect(Date.parse(row.expires_at)).toBe(START + RESET_CODE_TTL_MS);
    expect(JSON.stringify(result)).not.toContain('111111');
  });

  it('gives the same answer for unknown and suspended members without mailing', async () => {
    const { deps, resets, sent } = setup({ members: [{ ...active, status: 'suspended' }] });
    expect(await handleMemberRecoveryAction(request(), deps)).toEqual({ status: 200, body: { ok: true } });
    expect(await handleMemberRecoveryAction(request('nobody@example.test'), deps)).toEqual({ status: 200, body: { ok: true } });
    expect(sent).toEqual([]);
    expect(resets.size).toBe(0);
  });

  it('does not send a second code within the wait time', async () => {
    const { deps, sent, advance } = setup();
    await handleMemberRecoveryAction(request(), deps);
    advance(RESET_RESEND_WAIT_MS - 1);
    expect(await handleMemberRecoveryAction(request(), deps)).toEqual({ status: 200, body: { ok: true } });
    expect(sent).toHaveLength(1);
    advance(1);
    await handleMemberRecoveryAction(request(), deps);
    expect(sent.map(mail => mail.code)).toEqual(['111111', '111112']);
  });

  it('reports missing mail setup before looking at any member', async () => {
    const { deps, resets } = setup({ mail: 'none' });
    expect(await handleMemberRecoveryAction(request(), deps)).toEqual({ status: 503, body: { error: 'mail_not_configured' } });
    expect(resets.size).toBe(0);
  });

  it('drops the pending code when the mail could not be sent', async () => {
    const { deps, resets } = setup({ mail: 'fail' });
    expect(await handleMemberRecoveryAction(request(), deps)).toEqual({ status: 502, body: { error: 'mail_send_failed' } });
    expect(resets.size).toBe(0);
  });

  it.each([undefined, 7, 'no-at-sign', `${'x'.repeat(250)}@a.test`])('rejects an unusable email: %s', async email => {
    const { deps } = setup();
    expect(await handleMemberRecoveryAction({ action: 'request_password_reset', email }, deps))
      .toEqual({ status: 400, body: { error: 'invalid_email' } });
  });
});

describe('password reset with a code', () => {
  it('changes the password once, signs out every session and consumes the code', async () => {
    const { deps, resets, passwords, sessions } = setup();
    await handleMemberRecoveryAction(request(), deps);
    expect(await handleMemberRecoveryAction(reset(' 111111 '), deps)).toEqual({ status: 200, body: { ok: true } });
    expect(passwords.get(active.id)).toEqual({ salt: 'ab'.repeat(16), hash: `pbkdf2(new-password-1,${'ab'.repeat(16)})` });
    expect(sessions.has(active.id)).toBe(false);
    expect(resets.size).toBe(0);
    expect(await handleMemberRecoveryAction(reset('111111', 'another-password'), deps))
      .toEqual({ status: 400, body: { error: 'invalid_reset_code' } });
    expect(passwords.get(active.id)?.hash).toContain('new-password-1');
  });

  it('counts wrong codes and locks the code after the limit', async () => {
    const { deps, resets, passwords } = setup();
    await handleMemberRecoveryAction(request(), deps);
    for (let attempt = 1; attempt <= RESET_MAX_ATTEMPTS; attempt += 1) {
      expect(await handleMemberRecoveryAction(reset('999999'), deps)).toEqual({ status: 400, body: { error: 'invalid_reset_code' } });
      expect(resets.get(active.id)?.attempts).toBe(attempt);
    }
    // Even the right code is refused once the attempts are used up.
    expect(await handleMemberRecoveryAction(reset('111111'), deps)).toEqual({ status: 429, body: { error: 'reset_attempts_exceeded' } });
    expect(resets.size).toBe(0);
    expect(passwords.size).toBe(0);
  });

  it('refuses an expired code', async () => {
    const { deps, resets, passwords, advance } = setup();
    await handleMemberRecoveryAction(request(), deps);
    advance(RESET_CODE_TTL_MS);
    expect(await handleMemberRecoveryAction(reset('111111'), deps)).toEqual({ status: 400, body: { error: 'invalid_reset_code' } });
    expect(resets.size).toBe(0);
    expect(passwords.size).toBe(0);
  });

  it('does not accept a code issued to another member', async () => {
    const other: RecoveryMember = { id: 'm-2', email: 'other.member@example.test', status: 'active' };
    const { deps, passwords } = setup({ members: [active, other] });
    await handleMemberRecoveryAction(request(), deps);
    expect(await handleMemberRecoveryAction(reset('111111', 'new-password-1', other.email), deps))
      .toEqual({ status: 400, body: { error: 'invalid_reset_code' } });
    expect(passwords.size).toBe(0);
  });

  it.each([
    [reset('12345'), 'invalid_reset_code'], [reset('abcdef'), 'invalid_reset_code'],
    [{ ...reset('111111'), code: 111111 }, 'invalid_reset_code'],
    [reset('111111', 'short'), 'weak_password'], [reset('111111', 'x'.repeat(201)), 'weak_password'],
    [reset('111111', 'new-password-1', 'bad'), 'invalid_email'],
  ])('rejects malformed input %#', async (body, error) => {
    const { deps, passwords } = setup();
    await handleMemberRecoveryAction(request(), deps);
    expect(await handleMemberRecoveryAction(body, deps)).toEqual({ status: 400, body: { error } });
    expect(passwords.size).toBe(0);
  });

  it('hides storage failures behind one unavailable error', async () => {
    const { deps } = setup();
    deps.store.findMemberByEmail = async () => { throw new Error('relation "secret_table" does not exist'); };
    expect(await handleMemberRecoveryAction(request(), deps)).toEqual({ status: 503, body: { error: 'recovery_unavailable' } });
  });
});
