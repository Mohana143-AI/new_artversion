# ArtVerse — Creative Marketplace (Web + Android)

ArtVerse customer-galai independent artists, illustrators, ceramicists, brand designers, matrum sculptors kooda connect panra **Black + Pink** premium creative marketplace.

## Two Applications, One Shared Backend
1. **Web Application (Root: `src/`, `server.ts`, `index.html`)**
   - React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + React Router
   - Express server (`server.ts`) for Razorpay order creation, HMAC-SHA256 verification & validated image uploads (`/api/uploads`)
2. **Separate Android Mobile Application (`ArtVerse-New/android_app/`)**
   - Native Flutter (Dart) Android app with **18 screens**, sharing Firebase project `artverse-7a5a3` (`firestoreDatabaseId: ai-studio-69f9d524-a681-4c5c-96ce-90a9b82bca01`) and the Express payment/upload API.
3. **Documentation (`ArtVerse-New/docs/`)**
   - Tanglish-la architectural docs, setup guide, bug tracker, QA test report & next steps.

## Quick Local Run (Web + Express API)
```bash
npm install
cp .env.example .env
npm run dev
```
> Note: `.env` file-la `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (Test Mode) add pannunga. Real secrets-ah GitHub-la commit pannaadheenga.

## Quick Android APK Build (Local Flutter or GitHub Actions)
```bash
cd ArtVerse-New/android_app
flutter pub get
flutter build apk --debug --dart-define=ARTVERSE_API_URL=https://YOUR_BACKEND_URL
```
Allaadhu GitHub-la push pannitu **Actions -> Build ArtVerse Android APK -> Run workflow** click panni `artverse-android-debug-apk` download pannunga.
