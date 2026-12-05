# Auth Module (Audit Map)

Dokumen alur end-to-end: `docs/AUTH-FLOW.md`.

Tujuan folder ini: semua logic autentikasi/otorisasi user + admin berada di satu tempat agar mudah diaudit.

## Struktur

- `shared/`
  - `schemas.ts` — Zod schemas untuk login/signup/OTP (tanpa React/Next/DB).
  - `constants.ts` — konstanta cookie/path/role (tanpa React/Next/DB).
- `client/`
  - `auth-client.ts` — Better Auth client (`authClient`) untuk komponen client (`phoneNumberClient()`, `jwtClient()`).
- `server/`
  - `config.ts` — **compat shim** ke canonical config (`src/app/api/auth/auth.ts`); jangan tambah logic baru.
  - `session.ts` — `getServerSession()` dan `requireServerSession()`.
  - `auth-system.ts` — feature flag `isAuthSystemActive()` (`AUTH_SYSTEM=NONACTIVE` mematikan guard user).
  - `registration.ts` — state registrasi user + penyelesaian signup phone (set password + nama + ensure row).
  - `route-guard.ts` — **satu-satunya** logic gatekeeping route (dipakai `src/proxy.ts`).
  - `otp/whatsapp-otp.ts` — pengiriman OTP (TextBee SMS / Meta WhatsApp / console dev fallback).
  - `admin/`
    - `crypto.ts` — cookie name + HMAC sign/verify + hash password admin.
    - `helpers.ts` — helper server (ensure user rows, create Better Auth session, migrasi legacy admin).
    - `session.ts` — `getAdminAuthState()`, `getCurrentAdmin()`.
    - `actions.ts` — server actions: login/logout/change-password admin.
- `components/`
  - `login-form.tsx`, `signup-form.tsx` — UI auth user.
  - `admin-login-form.tsx`, `admin-change-password-form.tsx` — UI auth admin.

## Entrypoint yang wajib tetap di lokasi Next.js

- `src/app/api/auth/auth.ts` — **canonical Better Auth config/instance** (API khusus auth): drizzle adapter, `nextCookies()`, `bearer()`, `jwt()`, `phoneNumber()` + OTP hook.
- `src/app/api/auth/[...all]/route.ts` — handler Better Auth (thin wrapper ke `../auth`).
- `src/proxy.ts` — Next.js 16 proxy entrypoint (thin wrapper ke `server/route-guard.ts`).
- `src/app/(auth)/*` — halaman login/signup.
- `src/app/admin/login|change-password/*` — halaman admin auth.

## Alur singkat

1. **Signup**: user kirim nomor HP -> Better Auth phoneNumber plugin kirim OTP via `sendAuthOtp()` -> verifikasi OTP -> `completePhoneSignupAction()` set password + nama + ensure `user_profiles/user_progress`.
2. **Login**: `authClient.signIn.phoneNumber()` -> Better Auth session cookie.
3. **Guard user**: `src/proxy.ts` -> `route-guard.ts` cek cookie session/admin + `Authorization: Bearer <token>` + public paths + `AUTH_SYSTEM`.
4. **Guard server component**: layout/app memanggil `requireServerSession()`; modul server sensitif memanggil `getServerSession()` (via `auth.api.getSession({ headers })`, mendukung session cookie dan bearer token).
5. **Admin login**: username/password diverifikasi terhadap `users` (role admin/owner) atau fallback legacy `admin_users` (lalu dimigrasi) -> set cookie admin HMAC + Better Auth session (JWT/bearer-capable).
6. **Guard admin**: proxy `/admin/*` mewajibkan Better Auth session (cookie atau JWT/bearer token); layout admin cek `getCurrentAdmin()` (session-first, role admin/owner) dan `mustChangePassword`.
7. **JWT/Bearer (API auth)**: plugin `bearer()` + `jwt()` aktif pada config canonical; endpoint JWT/JWKS Better Auth diexpose lewat `/api/auth/*`. Klien API/mobile bisa auth via `Authorization: Bearer <token>` (JWT/session token sesuai plugin); flow cookie web tetap didukung.

## Environment variables (audit)

- `AUTH_SYSTEM` — `NONACTIVE` menonaktifkan guard user.
- `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` / `AUTH_SECRET`.
- `OTP_PROVIDER` (`textbee-sms` | `whatsapp-meta` | `console` dev).
- TextBee: `TEXTBEE_API_KEY`, `TEXTBEE_DEVICE_ID`, `TEXTBEE_BASE_URL`.
- WhatsApp Meta: `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_OTP_TEMPLATE_NAME`, `WHATSAPP_OTP_TEMPLATE_LANG`.

## Catatan audit / risiko yang diketahui

- `middleware.ts` root lama **dihapus**; `src/proxy.ts` adalah satu-satunya gatekeeper.
- `requireServerSession()` saat ini mengizinkan akses bila ada cookie admin valid tapi tidak ada session user (mengembalikan `null`) — coupling historis, perlu keputusan produk sebelum diubah.
- `getAdminAuthState()` mengembalikan boolean (bukan object state); penamaan historis.
- Ada file compat shim di lokasi lama (`src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/lib/admin-auth.ts`, `src/features/auth/server/actions.ts`, `src/features/auth/server/config.ts`, dll.) agar import lama tidak pecah; **jangan tambah logic baru di shim**.
- Perubahan auth bersifat sensitif: verifikasi login/signup/admin login/logout/guard setelah perubahan.
