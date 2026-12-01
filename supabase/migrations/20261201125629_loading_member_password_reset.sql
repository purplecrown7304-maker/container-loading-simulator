-- One pending password-reset code per member. Only the service-role Edge Function
-- (container-member-api) reads or writes it; the code itself is never stored,
-- only sha256(member_id || ':' || code). Rows expire after 10 minutes and are
-- removed on success, on expiry and after too many wrong attempts.
create table public.loading_member_password_resets (
  member_id uuid primary key references public.loading_members(id) on delete cascade,
  code_hash text not null check (code_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  attempts integer not null default 0 check (attempts >= 0),
  created_at timestamptz not null default now()
);

alter table public.loading_member_password_resets enable row level security;
-- No policies: anon/authenticated can never see or change a reset code.
revoke all on public.loading_member_password_resets from public, anon, authenticated;
grant select, insert, update, delete on public.loading_member_password_resets to service_role;

comment on table public.loading_member_password_resets is
  'Server-only pending member password-reset codes (hashed, 10-minute lifetime, 5 attempts).';
