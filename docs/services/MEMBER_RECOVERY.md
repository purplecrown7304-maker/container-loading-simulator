# 회원 아이디·비밀번호 찾기

로그인 창의 **회원 → 로그인** 화면 아래 **아이디·비밀번호 찾기**에서 제공합니다.
한국어·영어·베트남어를 지원합니다. 관리자 계정은 대상이 아닙니다.

## 동작

- **아이디 찾기**: 회원의 아이디는 가입 이메일입니다. 가입할 때 입력한 회원 이름을
  정확히 입력하면 이용 중인 회원의 이메일을 `pu***@g***.com`처럼 가려서 최대 5개
  보여 줍니다. 전체 이메일은 어떤 경우에도 응답에 넣지 않습니다. 회원 이름은
  중복될 수 있고 이름만 알면 누구나 조회할 수 있다는 점을 감수한 설계입니다
  (대표 결정 2026-12-01).
- **비밀번호 찾기**: 가입 이메일로 6자리 인증코드를 보내고, 코드와 새 비밀번호를
  입력하면 비밀번호를 바꿉니다. 변경 후에는 그 회원의 모든 로그인 세션을 폐기하므로
  다른 기기에서도 새 비밀번호로 다시 로그인해야 합니다.

## 보안 경계

- 인증코드는 저장하지 않고 `sha256(member_id:code)`만
  `loading_member_password_resets`에 둡니다. 회원당 한 건, 유효 시간 10분,
  5회 틀리면 코드를 폐기합니다. 재발송은 60초에 한 번입니다.
- 가입되지 않은 이메일, 이용 중지 회원, 60초 안의 재요청은 모두 발송 성공과 같은
  응답을 받습니다.
- 테이블은 RLS를 켜고 정책을 두지 않으며 `anon`·`authenticated` 권한을 회수합니다.
  `service_role`을 쓰는 `container-member-api`만 접근합니다.
- 저장소 오류는 내부 메시지 없이 `recovery_unavailable`(503)로만 응답합니다.

## API

`POST /functions/v1/container-member-api`, 로그인 토큰 없이 호출합니다.

| 동작 | 본문 | 응답 |
| --- | --- | --- |
| 아이디 찾기 | `action: find_id`, `displayName` | `emails` (가린 이메일 배열) |
| 코드 요청 | `action: request_password_reset`, `email` | `ok: true` |
| 비밀번호 변경 | `action: reset_password`, `email`, `code`, `password` | `ok: true` |

오류: `invalid_display_name`, `invalid_email`, `invalid_reset_code`, `weak_password`(400),
`reset_attempts_exceeded`(429), `mail_send_failed`(502), `mail_not_configured`,
`recovery_unavailable`(503).

## 반영 순서

구현·검증과 운영 반영은 별도이며 승인 후 진행합니다.

1. migration `20261201125629_loading_member_password_reset.sql`만 적용합니다.
2. Edge Function 비밀값을 확인합니다. `RESEND_API_KEY`가 필요하고, 발신 주소는
   `MEMBER_MAIL_FROM`(없으면 `DIAGNOSTIC_MAIL_FROM`)을 씁니다. **Resend에서 발신
   도메인이 인증되어 있어야** 임의의 회원 주소로 발송됩니다. 인증 전 테스트
   발신 주소는 Resend 계정 소유자에게만 보낼 수 있습니다.
3. `container-member-api`만 배포합니다(`_shared/memberRecoveryAction.ts` 포함,
   `verify_jwt = false` 유지).

```powershell
pnpm dlx supabase@3.1.0 db push --remote=oyxhaeccuuradutspcik --dry-run --skip-vault
```

```powershell
pnpm dlx supabase@3.1.0 functions deploy container-member-api --remote=oyxhaeccuuradutspcik --use-api --no-verify-jwt
```

4. 프런트엔드를 반영합니다. 함수 배포 전에 프런트엔드만 반영하면 찾기 요청이
   실패합니다.

## 운영 반영 (2026-12-01)

운영 프로젝트 `oyxhaeccuuradutspcik`에 위 migration을 적용하고(파일 버전은 실제
운영 이력과 일치) `container-member-api` 버전 6을 배포했습니다. 가입되지 않은
이름·이메일로 한 실제 HTTP 요청에서 아이디 찾기 200(빈 목록), 잘못된 코드 400,
기존 로그인·데이터 동작의 401 응답을 확인했습니다.

배포 시점에 이 프로젝트에는 `RESEND_API_KEY`와 발신 주소가 설정되어 있지 않아
코드 요청은 `mail_not_configured`(503)를 반환합니다. 2번의 비밀값을 설정하면
재배포 없이 동작합니다.

## 검증

`memberRecovery.server.test.ts`는 합성 회원으로 가림 처리, 코드 발송·재발송 제한,
만료, 오입력 횟수 제한, 다른 회원 코드 거부, 1회 사용, 세션 폐기를 검증합니다.
`MemberRecoveryPanel.test.tsx`는 화면 흐름을 검증합니다. 실제 메일 발송과 운영 DB는
테스트에서 사용하지 않습니다.
