# ArtVerse — Complete Setup, Razorpay, APK & Deployment Guide (Tanglish)

> **Security Rule:** Endha API secret-um (`RAZORPAY_KEY_SECRET`, Firebase service account JSON, `.env`) GitHub-la upload panna koodadhu. `.gitignore` already `.env*` matrum `service-account*.json`-ah block pannum.

---

## 1. Local Web & Express API Setup
1. **Node.js (v20+)** install pannunga (`node -v` check).
2. Root folder-la packages install pannunga:
   ```bash
   npm install
   ```
3. `.env.example` copy panni `.env` create pannunga:
   ```bash
   cp .env.example .env
   ```
4. Server + Vite dev mode run pannunga:
   ```bash
   npm run dev
   ```
   Browser-la `http://localhost:3000` open pannunga.

---

## 2. Firebase Auth Setup (Project: `artverse-7a5a3`)
- Google Sign-In already active-ah irukku (`firebase-applet-config.json` & deployed `firestore.rules` ready).
- Email/Password Sign-Up & Login use panna:
  1. `https://console.firebase.google.com/` open pannunga.
  2. `artverse-7a5a3` select pannunga -> **Build -> Authentication -> Sign-in method**.
  3. **Email/Password** click panni **Enable** -> **Save** pannunga.
- **Android Google Sign-In Production-ku:**
  - Android Studio / Keytool-la SHA-1 fingerprint eduthu Firebase Console -> Project Settings -> Add Android App (`com.artverse.marketplace`) + `google-services.json` add pannunga, alladhu `flutterfire configure --project=artverse-7a5a3` run pannunga.

---

## 3. Razorpay Test Mode Setup (Free, Real Gateway Flow)
1. **Enna & Yen:** Razorpay Test Mode real checkout popup + HMAC-SHA256 signature verification test panna udhavum (0 real money charge).
2. **Account:** `https://dashboard.razorpay.com/`-la free account open pannunga.
3. **Test Mode Toggle:** Dashboard top-left-la **Test Mode** switch ON pannunga.
4. **API Keys Generation:** **Account & Settings -> API Keys -> Generate Test Key** click pannunga.
   - `Key ID` (`rzp_test_...`) matrum `Key Secret` kedaikkum.
5. **Keys Enga Podanum:**
   - AI Studio preview-na: Secrets panel-la `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` add pannunga.
   - Local / Render backend-na: `.env` file or Render Environment Variables-la add pannunga.
6. **Verify:** Server restart panni `GET /api/health` check pannunga -> `"razorpayConfigured": true` varanum.

---

## 4. Android Flutter APK Build Guide
### Method A: GitHub Actions Cloud Build (Recommended if PC-la Flutter illa)
1. Code-ah GitHub private/public repo-ku push pannunga.
2. GitHub repo -> **Actions** tab -> **Build ArtVerse Android APK** -> **Run workflow** click pannunga (Express backend URL irundha input-la kudukkalaam).
3. Build mudinjadhum **Artifacts -> artverse-android-debug-apk** download panni extract pannina `app-debug.apk` kedaikkum. Android phone-la install pannalaam!

### Method B: Local PC Build (Flutter SDK + Android Studio)
```bash
cd ArtVerse-New/android_app
flutter pub get
flutter analyze
flutter build apk --debug --dart-define=ARTVERSE_API_URL=https://your-backend-url.onrender.com
```
Generated APK location: `ArtVerse-New/android_app/build/app/outputs/flutter-apk/app-debug.apk`.

---

## 5. Production Deployment (Hostinger Frontend + Node Backend)
1. **Node Express API (`server.ts`) -> Render / Google Cloud Run:**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Env Vars: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `DEFAULT_APP_PORT=3000`
2. **Static Web Build (`dist/`) -> Hostinger Shared Hosting (Optional):**
   - `npm run build` run pannina `dist/` folder varum -> Hostinger `public_html`-la upload pannalaam.
   - Note: Payment & Upload `/api/*` routes Node server (`server.ts`)-la irukkuradhaanala full-stack Node hosting (Render/Cloud Run/Hostinger VPS) use panradhu best & cleanest!
