import { useState, type KeyboardEvent } from 'react';
import { findMemberId, requestPasswordReset, resetMemberPassword } from './memberAuth';
import { uiText as uiT, useUiLanguage } from './uiLanguage';

type RecoveryTab = 'id' | 'password';

type Props = {
  initialEmail: string;
  /** Password changed: return to the login form with this email filled in. */
  onPasswordReset: (email: string) => void;
  /** A found ID was chosen or the user went back. */
  onBack: () => void;
};

/** Rendered inside the login dialog's form, so every control is a plain button and
 * Enter is handled here instead of submitting the surrounding login form. */
export default function MemberRecoveryPanel({ initialEmail, onPasswordReset, onBack }: Props) {
  useUiLanguage();
  const [tab, setTab] = useState<RecoveryTab>('id');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [name, setName] = useState('');
  const [foundEmails, setFoundEmails] = useState<string[] | null>(null);
  const [email, setEmail] = useState(initialEmail);
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');

  const changeTab = (next: RecoveryTab) => {
    setTab(next);
    setError('');
    setNotice('');
  };

  const run = async (task: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await task();
    } finally {
      setBusy(false);
    }
  };

  const findId = () => run(async () => {
    setFoundEmails(null);
    const result = await findMemberId(name);
    if (!result.ok) setError(result.message || '아이디를 찾지 못했습니다.');
    else setFoundEmails(result.emails ?? []);
  });

  const sendCode = () => run(async () => {
    const result = await requestPasswordReset(email);
    if (!result.ok) {
      setError(result.message || '인증코드를 요청하지 못했습니다.');
      return;
    }
    setCodeSent(true);
    setNotice('가입된 이메일이면 인증코드를 보냈습니다. 메일이 오지 않으면 1분 뒤 다시 요청하세요.');
  });

  const changePassword = () => run(async () => {
    if (password !== passwordAgain) {
      setError('새 비밀번호가 서로 일치하지 않습니다.');
      return;
    }
    const result = await resetMemberPassword(email, code, password);
    if (!result.ok) {
      setError(result.message || '비밀번호를 변경하지 못했습니다.');
      return;
    }
    onPasswordReset(email.trim().toLowerCase());
  });

  const primary = tab === 'id' ? findId : codeSent ? changePassword : sendCode;
  const primaryDisabled = busy || (tab === 'id'
    ? name.trim().length < 2
    : codeSent ? code.trim().length !== 6 || password.length < 8 || !passwordAgain : !email.trim());
  const onEnter = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' || (event.target as HTMLElement).tagName !== 'INPUT') return;
    event.preventDefault();
    if (!primaryDisabled) void primary();
  };

  return <div className="member-recovery" onKeyDown={onEnter}>
    <div className="member-auth-mode" role="tablist" aria-label={uiT("찾을 정보")}>
      <button type="button" role="tab" aria-selected={tab === 'id'} className={tab === 'id' ? 'active' : ''} onClick={() => changeTab('id')}>{uiT("아이디 찾기")}</button>
      <button type="button" role="tab" aria-selected={tab === 'password'} className={tab === 'password' ? 'active' : ''} onClick={() => changeTab('password')}>{uiT("비밀번호 찾기")}</button>
    </div>

    {tab === 'id' ? <>
      <label>{uiT("회원 이름")}<input autoFocus value={name} onChange={event => { setName(event.target.value); setFoundEmails(null); }} placeholder={uiT("예: 박 작업자")} maxLength={60} /></label>
      <p>{uiT("아이디는 가입한 이메일 주소입니다. 가입할 때 입력한 회원 이름으로 일부를 가린 이메일을 확인합니다.")}</p>
      {foundEmails && (foundEmails.length
        ? <ul className="member-recovery-result" aria-label={uiT("찾은 아이디")}>{foundEmails.map(found => <li key={found}>{found}</li>)}</ul>
        : <div className="member-recovery-empty" role="status">{uiT("이 이름으로 가입한 회원이 없습니다.")}</div>)}
    </> : <>
      <label>{uiT("이메일")}<input type="email" autoFocus autoComplete="email" value={email} disabled={codeSent} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" /></label>
      {codeSent ? <>
        <label>{uiT("인증코드")}<input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={event => setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))} placeholder="000000" maxLength={6} /></label>
        <label>{uiT("새 비밀번호")}<input type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} minLength={8} /></label>
        <label>{uiT("새 비밀번호 확인")}<input type="password" autoComplete="new-password" value={passwordAgain} onChange={event => setPasswordAgain(event.target.value)} minLength={8} /></label>
        <button type="button" className="member-recovery-link" disabled={busy} onClick={() => { setCodeSent(false); setCode(''); setNotice(''); setError(''); }}>{uiT("다른 이메일로 다시 받기")}</button>
      </> : <p>{uiT("가입한 이메일로 6자리 인증코드를 보냅니다. 코드는 10분 동안 사용할 수 있습니다.")}</p>}
    </>}

    {notice && <div className="member-recovery-notice" role="status">{uiT(notice)}</div>}
    {error && <div className="unified-login-error" role="alert">{uiT(error)}</div>}
    <button className="local-login-submit" type="button" disabled={primaryDisabled} onClick={() => void primary()}>
      {busy ? uiT("확인 중…") : tab === 'id' ? uiT("아이디 찾기") : codeSent ? uiT("비밀번호 변경") : uiT("인증코드 받기")}
    </button>
    <button type="button" className="member-recovery-link" onClick={onBack}>{uiT("로그인으로 돌아가기")}</button>
  </div>;
}
