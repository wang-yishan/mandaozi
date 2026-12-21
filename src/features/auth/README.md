# Auth Module (Audit Map)

Dokumen alur end-to-end: `docs/AUTH-FLOW.md`.

Tujuan folder ini: semua logic autentikasi/otorisasi user + admin berada di satu tempat agar mudah diaudit.

## Struktur

- `shared/`
  - `schemas.ts` — Zod schemas untuk login/signup/OTP (tanpa React/Next/DB).
  - `constants.ts` — konstanta cookie/path/role (tanpa React/Next/DB).
- `client/`
  - `auth-client.ts` — Better Auth client (`authClient`) untuk komponen client (`phoneNumberClient()`, `jwtClient()`); `signIn.social` sudah bawaan.
  - `session-query.ts` — sesi client disimpan di TanStack Query (`useAppSession()`), hanya field yang dipakai (`id`, `name`, `email`, `image`, `phoneNumber`). Mengikuti global QueryClient (`staleTime 30s`, `refetchOnWindowFocus: false`) dan **tanpa** `refetchInterval`/polling.
- `server/`
  - `config.ts` — **compat shim** ke canonical config (`src/app/api/auth/auth.ts`); jangan tambah logic baru.
  - `session.ts` — `getServerSession()` dan `requireServerSession()`.
  - `auth-system.ts` — feature flag `isAuthSystemActive()` (`AUTH_SYSTEM=NONACTIVE` mematikan guard user).
  - `registration.ts` — state registrasi user + penyelesaian signup phone (`hasCredentialPassword()` / `hasGoogleAccount()`).
  - `user-rows.ts` — `ensureUserRows()` dipakai `databaseHooks.user.create.after` agar tiap user punya `user_profiles`/`user_progress`.
  - `route-guard.ts` — **satu-satunya** logic gatekeeping route (dipakai `src/proxy.ts`).
  - `otp/whatsapp-otp.ts` — pengiriman OTP (TextBee SMS / Meta WhatsApp / console dev fallback).
  - `session-actions.ts` — `revokeAdminSessionForCurrentBrowser()` (mutex admin/user saat user login).
  - `admin/`
    - `crypto.ts` — cookie name + HMAC sign/verify + hash password admin (HMAC cookie kini **legacy cleanup**, bukan sumber otorisasi).
    - `helpers.ts` — helper server (ensure user rows, create/revoke Better Auth session, migrasi legacy admin).
    - `session.ts` — `getAdminAuthState()`, `getCurrentAdmin()` (murni berbasis sesi Better Auth).
    - `actions.ts` — server actions: login/logout/change-password admin (login mencabut sesi admin lama).
- `components/`
  - `login-form.tsx`, `signup-form.tsx` — form phone/OTP/password (default) + tombol Google sebagai alternatif.
  - `google-sign-in-button.tsx` — UI Google alternatif yang dipakai kedua form.
  - `admin-login-form.tsx`, `admin-change-password-form.tsx` — UI auth admin.

## Entrypoint yang wajib tetap di lokasi Next.js

- `src/app/api/auth/auth.ts` — **canonical Better Auth config/instance**: drizzle adapter, `bearer()`, `jwt()`, `phoneNumber()` + OTP hook (metode default), `socialProviders.google`, `accountLinking` (trusted: google), `databaseHooks.user.create.after`, dan `nextCookies()` di urutan terakhir.
- `src/app/api/auth/[...all]/route.ts` — handler Better Auth (thin wrapper ke `../auth`).
- `src/proxy.ts` — Next.js 16 proxy entrypoint (thin wrapper ke `server/route-guard.ts`).
- `src/app/(auth)/*` — halaman login/signup.
- `src/app/admin/login|change-password/*` — halaman admin auth.

## Alur singkat

1. **Signup (phone)**: user kirim nomor HP -> `authClient.phoneNumber.sendOtp()` -> OTP via `sendAuthOtp()` -> `authClient.phoneNumber.verify()` -> `completePhoneSignupAction()` set nama + password + ensure `user_profiles/user_progress`.
2. **Signup (email, OTP via Resend)**: user kirim email -> `requestEmailSignupOtpAction()` (tolak jika email sudah terdaftar) -> `auth.api.sendVerificationOTP()` kirim OTP via `sendEmailOtp()`/Resend -> `verifyEmailSignupOtpAction()` memvalidasi OTP (`auth.api.signInEmailOTP()`) untuk email baru saja lalu membuat session -> `completePhoneSignupAction()` set nama + password. Email yang sudah terdaftar **tidak** bisa didaftarkan ulang lewat jalur ini.
3. **Login (manual, password)**: toggle Email/Phone -> `authClient.signIn.email()` atau `authClient.signIn.phoneNumber()` -> Better Auth session cookie -> redirect `next` atau `/dashboard`.
4. **Alternatif Google**: tombol "Continue with Google" -> `authClient.signIn.social({ provider: "google", callbackURL, errorCallbackURL })`. User baru dibuat otomatis; email yang sudah ada di-link (`trustedProviders: ["google"]`). Google user tidak diwajibkan set password.
4. **Guard user**: `src/proxy.ts` -> `route-guard.ts` cek cookie sesi Better Auth + `Authorization: Bearer <token>` + public paths + `AUTH_SYSTEM`. Cookie HMAC admin lama **tidak** lagi dipakai sebagai bypass.
5. **Guard server component**: layout/app memanggil `requireServerSession()`; modul server sensitif memanggil `getServerSession()` (via `auth.api.getSession({ headers })`, mendukung session cookie dan bearer token).
6. **Admin login**: username/password diverifikasi terhadap `users` (role admin/owner) atau fallback legacy `admin_users` (lalu dimigrasi) -> **mencabut semua sesi admin lama** (single active admin session) -> membuat satu Better Auth session (stateful, TTL 12 jam). Cookie HMAC lama hanya dihapus.
7. **Guard admin**: proxy `/admin/*` mewajibkan adanya Better Auth session/bearer; layout admin cek `getCurrentAdmin()` (murni sesi + role admin/owner) dan `mustChangePassword`.
8. **JWT/Bearer (API auth)**: plugin `bearer()` + `jwt()` aktif pada config canonical; endpoint JWT/JWKS Better Auth diexpose lewat `/api/auth/*`. Admin memakai **session token stateful** (bisa dicabut); JWT stateless tidak dipakai sebagai otoritas admin.
9. **Mutex admin/user**: satu browser hanya punya satu sesi aktif. User login memanggil `revokeAdminSessionForCurrentBrowser()` lebih dulu; admin login mencabut sesi yang sedang aktif di browser itu. Logout admin tidak menyentuh sesi user.
10. **Redirect sesi aktif**: `/login` dan `/signup` memanggil `getAdminAuthState()` lebih dulu — jika sesi aktif adalah admin, langsung `redirect("/admin")` (tidak pernah menampilkan form user). Sebaliknya `/admin/login` redirect ke `/admin` jika admin sudah login.

## Environment variables (audit)

- `AUTH_SYSTEM` — `NONACTIVE` menonaktifkan guard user.
- `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` / `AUTH_SECRET`.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — OAuth Google; redirect URI `{BETTER_AUTH_URL}/api/auth/callback/google`.
- `OTP_PROVIDER` (`textbee-sms` | `whatsapp-meta` | `console` dev) — untuk OTP nomor HP.
- TextBee: `TEXTBEE_API_KEY`, `TEXTBEE_DEVICE_ID`, `TEXTBEE_BASE_URL`.
- WhatsApp Meta: `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_OTP_TEMPLATE_NAME`, `WHATSAPP_OTP_TEMPLATE_LANG`.
- `EMAIL_PROVIDER` (`resend` | `console`) — untuk OTP email pendaftaran.
- Resend: `RESEND_API_KEY`, `EMAIL_FROM` (sender terverifikasi, mis. `Mandaozi <no-reply@mandaozi.com>`).

## Catatan audit / risiko yang diketahui

- `middleware.ts` root lama **dihapus**; `src/proxy.ts` adalah satu-satunya gatekeeper.
- Sesi admin kini **stateful** (bukan JWT stateless) agar pencabutan sesi benar-benar berlaku. "Single active admin session" berarti login admin baru mencabut sesi admin sebelumnya; token yang sudah tersalin tetap berlaku sampai sesi baru dibuat (binding perangkat belum diterapkan).
- `getAdminAuthState()` mengembalikan boolean (bukan object state); penamaan historis.
- Ada file compat shim di lokasi lama (`src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/lib/admin-auth.ts`, `src/features/auth/server/actions.ts`, `src/features/auth/server/config.ts`, dll.) agar import lama tidak pecah; **jangan tambah logic baru di shim**.
- `registrationComplete` bernilai true jika user punya password credential **atau** akun Google; user yang baru terverifikasi via OTP masih diarahkan ke `/signup` untuk set nama/password.
- Perubahan auth bersifat sensitif: verifikasi login/signup phone, alternatif Google, admin login/logout, guard, dan callback URL setelah perubahan.
