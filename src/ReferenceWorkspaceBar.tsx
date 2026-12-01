import { equipmentDisplayText } from './transportEquipmentPresentation';
import { uiText as uiT, useUiLanguage } from './uiLanguage';
import { openSafetyInspectionCenter } from './SafetyInspectionCenter';
import { INSPECTIONS } from './manualInspection';
import { OPEN_INERTIA_TEST_EVENT } from './inertiaTestEvents';
import LanguageSwitcher from './LanguageSwitcher';
import StudioIcon from './StudioIcon';
import ViewerBackgroundSelector from './ViewerBackgroundSelector';
import LoadingRulesSelector from './LoadingRulesSelector';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { ADMIN_ACCESS_EVENT, isAdminSession, loginAdmin, logoutAdmin, readAdminSessionExpiry } from './adminAccess';
import AdminMemberManager from './AdminMemberManager';
import MemberRecoveryPanel from './MemberRecoveryPanel';
import UserManual from './UserManual';
import { exportLoadingDiagnostics } from './diagnosticExport';
import { LOCAL_OPERATOR_EVENT, logoutLocalOperator, readLocalOperator, type LocalOperator } from './localOperator';
import {
  MEMBER_AUTH_EVENT,
  hasSupabaseMemberSession,
  loginMember,
  logoutMember,
  readSupabaseMember,
  restoreMemberSession,
  signUpMember,
} from './memberAuth';
import { OPEN_TRANSPORT_SELECTOR_EVENT, useTransportEquipment } from './transportEquipment';
import { dispatchAppAction, openWorkspace } from './uiEvents';
import './final-workflow-cleanup.css';
import './member-auth.css';
import { OPEN_COMPANY_WORKSPACE_EVENT } from './company/events';

type LoginRole = 'member' | 'admin';
type MemberMode = 'login' | 'signup' | 'recovery';

export default function ReferenceWorkspaceBar() {
  useUiLanguage();
  const equipment = useTransportEquipment();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [loginRole, setLoginRole] = useState<LoginRole>('member');
  const [memberMode, setMemberMode] = useState<MemberMode>('login');
  const [operator, setOperator] = useState<LocalOperator | null>(() => readSupabaseMember());
  const [isAdmin, setIsAdmin] = useState(() => isAdminSession());
  const [operatorName, setOperatorName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [adminId, setAdminId] = useState('admin');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginMessage, setLoginMessage] = useState('');
  const [loginNotice, setLoginNotice] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const memberOpener = useRef<HTMLButtonElement | null>(null);

  const openEquipment = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent(OPEN_TRANSPORT_SELECTOR_EVENT, { detail: { category: equipment.category } }));
  };

  const runAndClose = (run: () => void) => {
    run();
    setMenuOpen(false);
  };

  const exportDiagnostics = async () => {
    setMenuOpen(false);
    const exported = await exportLoadingDiagnostics();
    if (!exported.ok) window.alert(exported.message);
  };

  useEffect(() => {
    const closeOnOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) setMenuOpen(false);
      if (accountRef.current && !accountRef.current.contains(target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      setAccountOpen(false);
      setLoginOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  useEffect(() => {
    void restoreMemberSession().then(member => setOperator(member));
    const syncOperator = () => setOperator(readSupabaseMember());
    const syncAdmin = () => setIsAdmin(isAdminSession());
    window.addEventListener(LOCAL_OPERATOR_EVENT, syncOperator);
    window.addEventListener(MEMBER_AUTH_EVENT, syncOperator);
    window.addEventListener(ADMIN_ACCESS_EVENT, syncAdmin);
    return () => {
      window.removeEventListener(LOCAL_OPERATOR_EVENT, syncOperator);
      window.removeEventListener(MEMBER_AUTH_EVENT, syncOperator);
      window.removeEventListener(ADMIN_ACCESS_EVENT, syncAdmin);
    };
  }, []);

  const changeLoginRole = (role: LoginRole) => {
    setLoginRole(role);
    setLoginMessage('');
    setLoginNotice('');
  };

  const changeMemberMode = (mode: MemberMode) => {
    setMemberMode(mode);
    setLoginMessage('');
    setLoginNotice('');
  };

  const finishPasswordReset = (email: string) => {
    setMemberEmail(email);
    setMemberPassword('');
    setMemberMode('login');
    setLoginMessage('');
    setLoginNotice('비밀번호를 변경했습니다. 새 비밀번호로 로그인하세요.');
  };

  const openLogin = () => {
    const legacy = readLocalOperator();
    if (!hasSupabaseMemberSession() && legacy?.name) setOperatorName(legacy.name);
    setLoginRole('member');
    setMemberMode('login');
    setLoginMessage('');
    setLoginNotice('');
    setMemberPassword('');
    setAdminPassword('');
    setLoginOpen(true);
    setMenuOpen(false);
  };

  const submitLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (loginBusy || (loginRole === 'member' && memberMode === 'recovery')) return;
    setLoginNotice('');
    setLoginBusy(true);

    try {
      if (loginRole === 'member') {
        const result = memberMode === 'signup'
          ? await signUpMember(operatorName, memberEmail, memberPassword)
          : await loginMember(memberEmail, memberPassword);
        if (!result.ok) {
          setLoginMessage(result.message || '회원 인증에 실패했습니다.');
          return;
        }
        if (!result.member) {
          setLoginMessage('회원 프로필을 불러오지 못했습니다.');
          return;
        }
        logoutAdmin();
        setIsAdmin(false);
        setOperator(result.member);
        setOperatorName('');
        setMemberPassword('');
        setLoginMessage('');
        setLoginOpen(false);
        return;
      }

      const ok = await loginAdmin(adminId, adminPassword);
      if (!ok) {
        setLoginMessage('관리자 ID 또는 비밀번호가 올바르지 않습니다.');
        return;
      }
      if (hasSupabaseMemberSession()) await logoutMember();
      else logoutLocalOperator();
      setOperator(null);
      setIsAdmin(true);
      setAdminPassword('');
      setLoginMessage('');
      setLoginOpen(false);
    } catch (error) {
      setLoginMessage(error instanceof Error ? error.message : '관리자 세션을 확인하지 못했습니다. 다시 시도하세요.');
    } finally {
      setLoginBusy(false);
    }
  };

  const logout = () => {
    if (isAdmin) logoutAdmin();
    if (operator) void logoutMember();
    setIsAdmin(false);
    setOperator(null);
    setAccountOpen(false);
    setMembersOpen(false);
  };

  const openMemberManager = () => {
    if (!isAdminSession()) { renewAdminSession(); return; }
    memberOpener.current = document.activeElement?.closest('.header-menu-wrap')
      ? menuRef.current?.querySelector<HTMLButtonElement>('.header-menu-button') ?? null
      : accountRef.current?.querySelector<HTMLButtonElement>('.header-login-button') ?? null;
    setMembersOpen(true);
    setMenuOpen(false);
    setAccountOpen(false);
  };
  const closeMemberManager = () => {
    setMembersOpen(false);
    window.requestAnimationFrame(() => { if (memberOpener.current?.isConnected) memberOpener.current.focus(); });
  };
  const renewAdminSession = () => {
    logoutAdmin();
    setMembersOpen(false);
    setLoginRole('admin');
    setAdminPassword('');
    setLoginMessage('관리자 로그인이 만료되었습니다. 다시 로그인하세요.');
    setLoginOpen(true);
  };

  useEffect(() => {
    if (!isAdmin) return;
    const expires = readAdminSessionExpiry() ?? Date.now();
    const timer = window.setTimeout(() => {
      if (isAdminSession()) return;
      logoutAdmin();
      setMembersOpen(false);
      if (membersOpen) {
        setLoginRole('admin');
        setAdminPassword('');
        setLoginMessage('관리자 로그인이 만료되었습니다. 다시 로그인하세요.');
        setLoginOpen(true);
      }
    }, Math.min(Math.max(0, expires - Date.now() + 50), 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [isAdmin, membersOpen]);

  const accountName = isAdmin ? '관리자' : operator?.name ?? '';
  const accountInitial = isAdmin ? 'A' : operator?.name.slice(0, 1).toUpperCase() || 'M';
  const signedIn = isAdmin || Boolean(operator);
  const memberSubmitDisabled = memberMode === 'signup'
    ? !operatorName.trim() || !memberEmail.trim() || memberPassword.length < 8
    : !memberEmail.trim() || !memberPassword;

  return <>
    <header className="reference-utility clean-single-header">
      <button className="ref-brand ref-brand-button" type="button" onClick={() => dispatchAppAction('dashboard')} aria-label={uiT("대시보드로 이동")}>
        <span className="ref-logo"><StudioIcon /></span>
        <span className="ref-brand-text"><b>Load Studio</b><small>{uiT("적재 계획 워크스페이스")}</small></span>
      </button>

      <div className="header-scene-controls">
        <button className="header-equipment-pill" type="button" onClick={openEquipment} aria-label={uiT("현재 장비 변경")}>
          <span className="equipment-kicker">{uiT("현재 장비")}</span>
          <b>{equipmentDisplayText(equipment, 'shortName')}</b>
          <small>{equipment.length.toFixed(2)} × {equipment.width.toFixed(2)} × {equipment.height.toFixed(2)}m</small>
          <span aria-hidden="true"><StudioIcon name="chevronDown" /></span>
        </button>
        <ViewerBackgroundSelector />
        <LoadingRulesSelector />
        <div className="limit-review-header-slot" />
      </div>

      <div className="header-right-actions">
        <LanguageSwitcher />
        <div className="header-account-wrap" ref={accountRef}>
          {signedIn ? <>
            <button className="header-login-button signed-in" type="button" onClick={() => { setAccountOpen(v => !v); setMenuOpen(false); }} aria-expanded={accountOpen}>
              <span className="header-avatar">{accountInitial}</span><span className="header-user-name">{isAdmin ? uiT(accountName) : accountName}</span>
            </button>
            {accountOpen && <div className="header-account-menu" role="menu">
              <div className="account-summary"><b>{isAdmin ? uiT(accountName) : accountName}</b><small>{isAdmin ? uiT("관리자 권한") : uiT("Supabase 회원")}</small></div>
              {!isAdmin && operator?.email && <div className="member-account-email">{operator.email}</div>}
              {!isAdmin && <button type="button" onClick={() => { openWorkspace('data'); setAccountOpen(false); }}>{uiT("저장한 계획")}</button>}
              {isAdmin && <button type="button" onClick={openMemberManager}>{uiT("회원 관리")}</button>}
              <button type="button" onClick={logout}>{uiT("로그아웃")}</button>
            </div>}
          </> : <button className="header-login-button" type="button" onClick={openLogin}>{uiT("로그인")}</button>}
        </div>

        <div className="header-menu-wrap" ref={menuRef}>
          <button className={`header-menu-button ${menuOpen ? 'active' : ''}`} type="button" onClick={() => { setMenuOpen(v => !v); setAccountOpen(false); }} aria-haspopup="menu" aria-expanded={menuOpen}>
            <span aria-hidden="true"><StudioIcon name="menu" /></span> {uiT("메뉴")} </button>
          {menuOpen && <nav className="header-menu-panel final-workflow-menu" aria-label={uiT("적재 작업 전체 메뉴")}>
            <section>
              <strong>{uiT("핵심 작업")}</strong>
              <button type="button" onClick={() => runAndClose(() => window.dispatchEvent(new Event(OPEN_COMPANY_WORKSPACE_EVENT)))}>
                <span aria-hidden="true"><StudioIcon name="building" /></span><div><b>{uiT("기업 작업 공간")}</b><small>{uiT("직원 권한 · 출하 계획 공유 · 업무 검토와 이력")}</small></div>
              </button>
              <button data-requires-general-cargo="true" className="menu-primary" type="button" onClick={() => runAndClose(() => dispatchAppAction('run-loading'))}>
                <span aria-hidden="true"><StudioIcon name="play" /></span><div><b>{uiT("최종 적재 진행")}</b><small>{uiT("적재 계산 · 제약 · 물리 · 관성 검증을 순서대로 실행")}</small></div>
              </button>
              <button data-requires-general-cargo="true" type="button" onClick={() => runAndClose(() => dispatchAppAction('show-results'))}>
                <span aria-hidden="true"><StudioIcon name="result" /></span><div><b>{uiT("결과 확인")}</b><small>{uiT("적재 · 미적재 · 무게분포 · 안전검사 결과 확인")}</small></div>
              </button>
              <button type="button" onClick={() => void exportDiagnostics()}>
                <span aria-hidden="true"><StudioIcon name="download" /></span><div><b>{uiT("점검 파일 다운로드")}</b><small>{uiT("최종 배치 · 미적재 · 무게중심 · 물리/관성 결과를 ZIP으로 저장")}</small></div>
              </button>
              <button data-requires-general-cargo="true" type="button" onClick={() => runAndClose(() => dispatchAppAction('print-report'))}>
                <span aria-hidden="true"><StudioIcon name="report" /></span><div><b>{uiT("작업지시서 보기")}</b><small>{uiT("최종 적재가 완료된 결과를 작업지시서로 확인")}</small></div>
              </button>
              <button type="button" onClick={() => runAndClose(() => dispatchAppAction('viewer'))}>
                <span aria-hidden="true"><StudioIcon name="view" /></span><div><b>{uiT("3D 적재 보기")}</b><small>{uiT("현재 적재 결과를 3D 시뮬레이터에서 확인")}</small></div>
              </button>
            </section>

            <section aria-label={uiT("점검 메뉴")}><strong>{uiT("점검")}</strong>{INSPECTIONS.map(item => <button key={item.id} type="button" onClick={() => runAndClose(() => item.id === 'inertia'
              ? window.dispatchEvent(new Event(OPEN_INERTIA_TEST_EVENT))
              : openSafetyInspectionCenter(item.id))}><span aria-hidden="true"><StudioIcon name={item.id === 'inertia' ? 'activity' : 'check'} /></span><div><b>{uiT(item.title)}</b><small>{item.id === 'inertia' ? uiT("출발·급정거·급회전 3D 애니메이션 재생") : uiT(item.description)}</small></div></button>)}</section>

            <section data-menu-section="preparation">
              <strong>{uiT("작업 준비")}</strong>
              <button data-menu-action="equipment" type="button" onClick={openEquipment}>
                <span aria-hidden="true"><StudioIcon name="space" /></span><div><b>{uiT("컨테이너 · 차량 선택")}</b><small>{uiT("현재 작업에 사용할 운송 장비를 직접 선택")}</small></div>
              </button>
              <button data-menu-action="boxes" type="button" onClick={() => runAndClose(() => openWorkspace('boxes'))}>
                <span aria-hidden="true"><StudioIcon name="package" /></span><div><b>{uiT("박스 · 화물 선택")}</b><small>{uiT("개인 등록 박스 선택, 수량 입력, 신규 박스 Excel 추가")}</small></div>
              </button>
            </section>

            <section>
              <strong>{uiT("데이터 · 관리")}</strong>
              {isAdmin && <button type="button" onClick={openMemberManager}>
                <span aria-hidden="true"><StudioIcon name="building" /></span><div><b>{uiT("회원 관리")}</b><small>{uiT("가입 회원의 이름과 이용 상태를 관리합니다.")}</small></div>
              </button>}
              <button type="button" onClick={() => runAndClose(() => dispatchAppAction('save-local'))}>
                <span aria-hidden="true"><StudioIcon name="download" /></span><div><b>{uiT("현재 작업 저장")}</b><small>{uiT("현재 장비와 화물 계획을 브라우저에 저장")}</small></div>
              </button>
              <button type="button" onClick={() => runAndClose(() => dispatchAppAction('load-local'))}>
                <span aria-hidden="true"><StudioIcon name="upload" /></span><div><b>{uiT("저장 작업 불러오기")}</b><small>{uiT("브라우저에 저장된 최근 작업 데이터 적용")}</small></div>
              </button>
              <button type="button" onClick={() => runAndClose(() => openWorkspace('data'))}>
                <span aria-hidden="true"><StudioIcon name="cargo" /></span><div><b>{uiT("계획 관리")}</b><small>{uiT("이름을 붙여 여러 작업 계획 저장 · 복원")}</small></div>
              </button>
              <button data-menu-action="vehicle-spec" type="button" onClick={() => runAndClose(() => openWorkspace('vehicles'))}>
                <span aria-hidden="true"><StudioIcon name="truck" /></span><div><b>{uiT("차량 규격 관리")}</b><small>{uiT("기본 차량과 사용자 차량 규격 관리")}</small></div>
              </button>
              <button className="final-menu-danger" type="button" onClick={() => runAndClose(() => dispatchAppAction('reset-all'))}>
                <span aria-hidden="true"><StudioIcon name="reset" /></span><div><b>{uiT("전체 초기화")}</b><small>{uiT("현재 작업의 화물과 적재 결과를 초기화")}</small></div>
              </button>
            </section>

            <section data-menu-section="help">
              <strong>{uiT("도움말")}</strong>
              <button data-menu-action="user-manual" type="button" onClick={() => runAndClose(() => setManualOpen(true))}>
                <span aria-hidden="true"><StudioIcon name="report" /></span><div><b>{uiT("사용 매뉴얼")}</b><small>{uiT("단계별 사용 방법과 메뉴 설명 보기")}</small></div>
              </button>
            </section>
          </nav>}
        </div>
      </div>
    </header>

    {loginOpen && <div className="local-login-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setLoginOpen(false); }}>
      <form className="local-login-dialog unified-login-dialog" onSubmit={event => void submitLogin(event)} aria-label={uiT("로그인")}>
        <div className="local-login-head"><div><b>{uiT("로그인")}</b><small>{uiT("회원 또는 관리자 유형을 선택하세요.")}</small></div><button type="button" onClick={() => setLoginOpen(false)} aria-label={uiT("로그인 창 닫기")}>×</button></div>

        <div className={`login-segmented-control role-${loginRole}`} role="tablist" aria-label={uiT("로그인 유형")}>
          <span className="login-segment-slider" aria-hidden="true" />
          <button type="button" role="tab" aria-selected={loginRole === 'member'} className={loginRole === 'member' ? 'active' : ''} onClick={() => changeLoginRole('member')}>{uiT("회원")}</button>
          <button type="button" role="tab" aria-selected={loginRole === 'admin'} className={loginRole === 'admin' ? 'active' : ''} onClick={() => changeLoginRole('admin')}>{uiT("관리자")}</button>
        </div>

        {loginRole === 'member' ? <>
          <div className="member-auth-mode" role="tablist" aria-label={uiT("회원 인증 방식")}>
            <button type="button" className={memberMode === 'login' ? 'active' : ''} onClick={() => changeMemberMode('login')}>{uiT("로그인")}</button>
            <button type="button" className={memberMode === 'signup' ? 'active' : ''} onClick={() => changeMemberMode('signup')}>{uiT("회원가입")}</button>
          </div>
          {memberMode === 'recovery' ? <MemberRecoveryPanel initialEmail={memberEmail} onBack={() => changeMemberMode('login')} onPasswordReset={finishPasswordReset} /> : <>
          {memberMode === 'signup' && <label>{uiT("회원 이름")}<input autoFocus value={operatorName} onChange={event => setOperatorName(event.target.value)} placeholder={uiT("예: 박 작업자")} maxLength={30} /></label>}
          <label>{uiT("이메일")}<input type="email" autoFocus={memberMode === 'login'} autoComplete="email" value={memberEmail} onChange={event => setMemberEmail(event.target.value)} placeholder="name@example.com" /></label>
          <label>{uiT("비밀번호")}<input type="password" autoComplete={memberMode === 'signup' ? 'new-password' : 'current-password'} value={memberPassword} onChange={event => setMemberPassword(event.target.value)} minLength={8} /></label>
          <p>{memberMode === 'signup' ? uiT("회원정보는 이 적재 시스템 전용 Supabase 회원 DB에 저장됩니다. 기존 로컬 회원 데이터는 첫 로그인 때 새 계정 범위로 복사합니다.") : uiT("Supabase 회원 계정으로 로그인하면 같은 회원정보를 다른 기기에서도 사용할 수 있습니다.")}</p>
          {memberMode === 'login' && <button type="button" className="member-recovery-link" onClick={() => changeMemberMode('recovery')}>{uiT("아이디·비밀번호 찾기")}</button>}
          </>}
        </> : <>
          <label>{uiT("관리자 ID")}<input autoComplete="username" value={adminId} onChange={event => setAdminId(event.target.value)} /></label>
          <label>{uiT("비밀번호")}<input type="password" autoComplete="current-password" value={adminPassword} onChange={event => setAdminPassword(event.target.value)} autoFocus /></label>
          <p>{uiT("관리자 로그인 시 관리자 전용 설정과 관리 기능을 사용할 수 있습니다.")}</p>
        </>}

        {loginNotice && <div className="member-recovery-notice" role="status">{uiT(loginNotice)}</div>}
        {loginMessage && <div className="unified-login-error" role="alert">{uiT(loginMessage)}</div>}
        {!(loginRole === 'member' && memberMode === 'recovery') && <button className="local-login-submit" type="submit" disabled={loginBusy || (loginRole === 'member' ? memberSubmitDisabled : !adminId.trim() || !adminPassword)}>
          {loginBusy ? uiT("확인 중…") : loginRole === 'member' ? (memberMode === 'signup' ? uiT("회원가입") : uiT("회원 로그인")) : uiT("관리자 로그인")}
        </button>}
      </form>
    </div>}
    <UserManual open={manualOpen} onClose={() => setManualOpen(false)} />
    {isAdmin && membersOpen && <AdminMemberManager open={membersOpen} onClose={closeMemberManager} onAuthExpired={renewAdminSession} />}
  </>;
}
