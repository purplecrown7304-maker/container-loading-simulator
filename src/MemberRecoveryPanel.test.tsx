import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MemberRecoveryPanel from './MemberRecoveryPanel';
import { findMemberId, requestPasswordReset, resetMemberPassword } from './memberAuth';
import { setUiLanguage } from './uiLanguage';

vi.mock('./memberAuth', () => ({ findMemberId: vi.fn(), requestPasswordReset: vi.fn(), resetMemberPassword: vi.fn() }));

let root: Root; let host: HTMLDivElement;
const onPasswordReset = vi.fn(); const onBack = vi.fn();
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  setUiLanguage('ko'); vi.clearAllMocks();
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); });

const click = async (element: HTMLElement) => { await act(async () => element.click()); };
const button = (text: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find(e => e.textContent?.trim() === text)!;
const field = (label: string) => [...host.querySelectorAll('label')].find(e => e.firstChild?.textContent === label)!.querySelector('input')!;
async function type(input: HTMLInputElement, value: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
async function render(initialEmail = '') {
  await act(async () => root.render(<MemberRecoveryPanel initialEmail={initialEmail} onPasswordReset={onPasswordReset} onBack={onBack} />));
}
const submit = () => host.querySelector<HTMLButtonElement>('.local-login-submit')!;

it('shows the masked emails found for a member name', async () => {
  vi.mocked(findMemberId).mockResolvedValue({ ok: true, emails: ['sy***@e***.test'] });
  await render();
  expect(submit().disabled).toBe(true);
  await type(field('회원 이름'), 'Synthetic Kim');
  await click(submit());
  expect(findMemberId).toHaveBeenCalledExactlyOnceWith('Synthetic Kim');
  expect(host.querySelector('.member-recovery-result')?.textContent).toBe('sy***@e***.test');
});

it('says so when no member has that name', async () => {
  vi.mocked(findMemberId).mockResolvedValue({ ok: true, emails: [] });
  await render();
  await type(field('회원 이름'), 'Nobody');
  await click(submit());
  expect(host.querySelector('.member-recovery-empty')?.textContent).toBe('이 이름으로 가입한 회원이 없습니다.');
});

it('requests a code, then changes the password and hands the email back to the login form', async () => {
  vi.mocked(requestPasswordReset).mockResolvedValue({ ok: true });
  vi.mocked(resetMemberPassword).mockResolvedValue({ ok: true });
  await render('Synthetic@Example.test');
  await click(button('비밀번호 찾기'));
  expect(field('이메일').value).toBe('Synthetic@Example.test');
  await click(button('인증코드 받기'));
  expect(requestPasswordReset).toHaveBeenCalledExactlyOnceWith('Synthetic@Example.test');
  expect(host.querySelector('.member-recovery-notice')).not.toBeNull();

  await type(field('인증코드'), '12a34 56');
  expect(field('인증코드').value).toBe('123456');
  await type(field('새 비밀번호'), 'new-password-1');
  await type(field('새 비밀번호 확인'), 'new-password-2');
  await click(button('비밀번호 변경'));
  expect(host.querySelector('[role="alert"]')?.textContent).toBe('새 비밀번호가 서로 일치하지 않습니다.');
  expect(resetMemberPassword).not.toHaveBeenCalled();

  await type(field('새 비밀번호 확인'), 'new-password-1');
  await click(button('비밀번호 변경'));
  expect(resetMemberPassword).toHaveBeenCalledExactlyOnceWith('Synthetic@Example.test', '123456', 'new-password-1');
  expect(onPasswordReset).toHaveBeenCalledExactlyOnceWith('synthetic@example.test');
});

it('keeps the code step open and shows the server message for a wrong code', async () => {
  vi.mocked(requestPasswordReset).mockResolvedValue({ ok: true });
  vi.mocked(resetMemberPassword).mockResolvedValue({ ok: false, message: '인증코드가 올바르지 않거나 만료되었습니다.' });
  await render('synthetic@example.test');
  await click(button('비밀번호 찾기'));
  await click(button('인증코드 받기'));
  await type(field('인증코드'), '000000');
  await type(field('새 비밀번호'), 'new-password-1');
  await type(field('새 비밀번호 확인'), 'new-password-1');
  await click(button('비밀번호 변경'));
  expect(host.querySelector('[role="alert"]')?.textContent).toBe('인증코드가 올바르지 않거나 만료되었습니다.');
  expect(onPasswordReset).not.toHaveBeenCalled();
  expect(field('인증코드')).toBeTruthy();
});

it('does not move to the code step when the request fails', async () => {
  vi.mocked(requestPasswordReset).mockResolvedValue({ ok: false, message: '메일 발송 설정이 완료되지 않았습니다. 관리자에게 문의하세요.' });
  await render('synthetic@example.test');
  await click(button('비밀번호 찾기'));
  await click(button('인증코드 받기'));
  expect(host.querySelector('[role="alert"]')?.textContent).toBe('메일 발송 설정이 완료되지 않았습니다. 관리자에게 문의하세요.');
  expect(button('비밀번호 변경')).toBeUndefined();
});

it('goes back to the login form', async () => {
  await render();
  await click(button('로그인으로 돌아가기'));
  expect(onBack).toHaveBeenCalledOnce();
});
