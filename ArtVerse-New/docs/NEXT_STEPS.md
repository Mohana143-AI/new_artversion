# ArtVerse — Next Steps (Tanglish)

1. **Step A (Done) — Razorpay Test Mode Keys Setup:**
   - Server `/api/health` (`razorpayConfigured: true`, `mode: test`) matrum `/api/payments/create-order` real Razorpay Test Order API verified!

2. **Step B (Ippo Pannunga) — Live Web End-to-End Flow Test:**
   - Preview-la Google Sign-In panni: Custom Request anuppunga -> Creator quotation anuppunga -> Accept panni Razorpay Test Mode-la UPI/Card test payment (`success@razorpay`) try panni Order Tracking check pannunga.
   - *(Optional)* Email + Password login venumna: `console.firebase.google.com` -> Project `artverse-7a5a3` -> **Authentication -> Sign-in method** -> **Email/Password** enable pannunga.

3. **Step C — Android APK Build (GitHub Actions or Local PC):**
   - Repo-ah GitHub-la push pannitu **Actions -> Build ArtVerse Android APK -> Run workflow** click panni `app-debug.apk` download pannunga (illana local Flutter PC-la `flutter build apk --debug` run pannunga).
   - Android config-la (`ArtVerse-New/android_app/lib/core/config.dart`) ungala backend API URL (`https://...`) set panna marakkadheenga.

4. **Step D — Production Deployment:**
   - Web build (`npm run build` -> `dist/`) Hostinger-la host pannunga, backend (`server.ts`) Render / Cloud Run-la deploy pannunga.
