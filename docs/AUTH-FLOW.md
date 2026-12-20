# Auth Flow (User + Admin)

Dokumen ini menjelaskan alur autentikasi/otorisasi yang dipakai aplikasi saat ini.
Source of truth code: `src/features/auth/` (lihat juga `src/features/auth/README.md`).

## Ringkasan

Ada **2 sistem auth** yang berjalan berdampingan:

1. **User auth** — Better Auth (phone number + OTP + password sebagai metode default; Google OAuth sebagai alternatif).
2. **Admin auth** — login username/password custom (cookie HMAC) + sinkronisasi session Better Auth.

Gatekeeper request **tunggal**: `src/proxy.ts` -> `src/features/auth/server/route-guard.ts`.

## Struktur kode (audit cepat)

```text
src/features/auth/
  shared/
    schemas.ts                 # validasi input (login/signup/otp)
    constants.ts               # nama cookie, public paths, role
  client/
    auth-client.ts             # Better Auth client (browser)
  server/
    config.ts                  # Better Auth config (DB adapter, phoneNumber plugin, OTP hook)
    session.ts                 # getServerSession(), requireServerSession()
    auth-system.ts             # isAuthSystemActive() (AUTH_SYSTEM)
    registration.ts            # state registrasi + complete signup phone + cek akun Google
    user-rows.ts               # ensureUserRows() via databaseHooks.user.create.after
    route-guard.ts             # logic proxy/gatekeeper
    otp/whatsapp-otp.ts        # kirim OTP (TextBee / Meta WhatsApp / console dev)
    admin/
      crypto.ts                # sign/verify cookie admin + hash password
      helpers.ts               # helper session/migrasi legacy admin
      session.ts               # getAdminAuthState(), getCurrentAdmin()
      actions.ts               # admin login/logout/change-password (server actions)
  components/                  # form phone/OTP/password + tombol Google + admin
```

Entrypoint Next.js (wajib di lokasi ini):
- `src/app/api/auth/[...all]/route.ts` — Better Auth handler.
- `src/proxy.ts` — route gatekeeper.
- `src/app/(auth)/login/page.tsx`, `src/app/(auth)/signup/page.tsx`.
- `src/app/admin/login/page.tsx`, `src/app/admin/change-password/page.tsx`.

## Environment variables

| Variable | Fungsi |
|---|---|
| `AUTH_SYSTEM` | `NONACTIVE` = matikan guard user (login/signup redirect ke `/dashboard`). Selain itu aktif. |
| `BETTER_AUTH_URL` | Base URL Better Auth / trusted origin; dipakai untuk callback URL Google. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth Google; authorized redirect URI `{BETTER_AUTH_URL}/api/auth/callback/google`. |
| `BETTER_AUTH_SECRET` / `AUTH_SECRET` | Secret Better Auth; juga dipakai signing cookie admin. |
| `OTP_PROVIDER` | `textbee-sms` / `whatsapp-meta` / (kosong: fallback dev console). |
| `TEXTBEE_API_KEY` (+ opsional `TEXTBEE_DEVICE_ID`, `TEXTBEE_BASE_URL`) | Provider SMS TextBee. |
| `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (+ opsional template/lang) | Provider WhatsApp Meta. |

## 1) Alur Signup User (default: phone + OTP + password)

```mermaid
flowchart TD
  A[User buka /signup] --> B[SignupForm: input nomor HP]
  B --> C[authClient.phoneNumber.sendOtp]
  C --> D["/api/auth (Better Auth phoneNumber plugin)"]
  D --> E["sendAuthOtp() -> provider SMS/WA/console"]
  E --> F[User input OTP]
  F --> G[authClient.phoneNumber.verify]
  G --> H{OTP valid?}
  H -- tidak --> F
  H -- ya --> I[Session Better Auth terbentuk / user terverifikasi]
  I --> J[User isi nama + password]
  J --> K["completePhoneSignupAction()"]
  K --> L["set password + update nama + ensure user_profiles/user_progress"]
  L --> M[Redirect ke next atau /dashboard]
```

Catatan:
- Nomor HP dinormalisasi ke format internasional (`+...`).
- Validasi input: `src/features/auth/shared/schemas.ts`.
- User yang sudah terverifikasi tapi belum set password diarahkan dari `/login` ke `/signup?next=...` untuk melengkapi profil/password.

## 2) Alur Login User (default: phone + password)

```mermaid
flowchart TD
  A[User buka /login] --> B{AUTH_SYSTEM aktif?}
  B -- NONACTIVE --> C[Redirect /dashboard]
  B -- aktif --> D{Sudah punya session + registrasi lengkap?}
  D -- ya --> C
  D -- session ada tapi belum lengkap --> E[Redirect /signup]
  D -- belum login --> F[LoginForm: phone + password]
  F --> G[authClient.signIn.phoneNumber]
  G --> H{Berhasil?}
  H -- tidak --> I[Tampilkan error]
  H -- ya --> J[Redirect next atau /dashboard]
```

## 3) Alternatif Google (opsional)

- Tombol "Continue with Google" tampil di bawah form phone pada `/login` dan langkah phone `/signup`.
- Alur: `revokeAdminSessionForCurrentBrowser()` -> `authClient.signIn.social({ provider: "google", callbackURL, errorCallbackURL })`
  -> OAuth Google -> callback Better Auth.
- User baru dibuat otomatis; `databaseHooks.user.create.after` membuat `user_profiles/user_progress`.
- Email yang sudah terdaftar di-link otomatis (`account.accountLinking.trustedProviders: ["google"]`).
- `callbackURL`/`errorCallbackURL` diawali locale aktif (`/id` atau `/en`); `next` divalidasi (`/` dan bukan `//`).
- User Google tidak diwajibkan set password: `registrationComplete` bernilai true jika punya password credential **atau** akun Google.

## 4) Alur Logout User

- UI (`app-shell`, profile account) memanggil `authClient.signOut()`.
- Client membersihkan local storage app (`mandaozi-learner-v1`, `mandaozi-phonics-v1`).
- Redirect ke `/login`.

## 5) Route Guard (proxy)

File: `src/features/auth/server/route-guard.ts` (dipanggil oleh `src/proxy.ts`).

Urutan keputusan:
1. Asset/static (`/_next`, favicon, file statis) -> lanjut.
2. Path `/admin/*`:
   - `/admin/login`: jika cookie admin valid -> redirect `/admin`; jika tidak -> lanjut.
   - selain login: butuh cookie admin valid, jika tidak -> redirect `/admin/login`.
3. Jika `AUTH_SYSTEM=NONACTIVE`: `/login` dan `/signup` redirect ke `/home`, selain itu lanjut.
4. Untuk path non-public: butuh session Better Auth **atau** cookie admin valid; jika tidak -> redirect `/login?next=...`.

Public path (tanpa session user): `/login`, `/signup`, `/api/auth`, `/class`, `/kelas-intensive`, `/courses`.

## 6) Guard Server-side (data/layout)

- `getServerSession()` — ambil session Better Auth dari request headers.
- `requireServerSession(next?)`:
  - jika `AUTH_SYSTEM` nonaktif -> kembalikan session apa adanya (nullable).
  - jika aktif dan tidak ada session user:
    - bila ada cookie admin valid -> return `null` (compat/coupling historis),
    - selain itu redirect ke `/login` (dengan `next`).
  - jika ada session user -> return session.

Dipakai oleh layout app dan aksi server yang butuh konteks user.

## 7) Alur Admin Login / Logout / Change Password

```mermaid
flowchart TD
  A["Admin buka /admin/login"] --> B["adminLoginAction(username, password)"]
  B --> C{User admin ada di tabel users?}
  C -- ya --> D[Verifikasi password hash]
  C -- tidak --> E[Cek legacy tabel admin_users]
  E --> F{Valid?}
  F -- tidak --> G[Error]
  F -- ya --> H[Migrasi/upsert ke users + ensure rows]
  D --> I{Valid?}
  I -- tidak --> G
  I -- ya --> J[create Better Auth session + set cookie admin HMAC]
  H --> J
  J --> K{mustChangePassword?}
  K -- ya --> L["/admin/change-password"]
  K -- tidak --> M["/admin"]
```

Logout admin (`adminLogoutAction`): hapus cookie admin, sign out Better Auth, redirect `/admin/login`.

## 8) Guard Admin

- Proxy: blokir `/admin/*` tanpa cookie admin valid.
- Layout `src/app/admin/(protected)/layout.tsx`: `getCurrentAdmin()` wajib ada; jika `mustChangePassword` paksa ke `/admin/change-password`.
- Halaman change-password juga memverifikasi status `mustChangePassword`.

## Catatan audit / known behavior

- Ada 2 mekanisme identitas: session Better Auth (user) dan cookie admin HMAC (admin). Keduanya bisa saling melengkapi di guard tertentu.
- `requireServerSession()` mengizinkan admin-cookie-only lewat sebagai `null` (historis) — ubah hanya dengan keputusan produk yang jelas.
- File `src/lib/auth*.ts` dan beberapa file lama di `features/auth` adalah **compat shim**; jangan tambah logic baru di sana.
- Registrasi lengkap = punya password credential atau akun Google; user baru hasil OTP belum lengkap sampai set password.
- Setelah ubah auth, smoke test minimal: signup OTP + set password, login phone, alternatif Google (user baru & existing), logout, akses `/dashboard` tanpa session, login admin, change password, guard `/admin/*`, `AUTH_SYSTEM=NONACTIVE`.
