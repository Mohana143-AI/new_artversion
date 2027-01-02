# ArtVerse — QA & Security Test Report (Tanglish)

Status Legend: `PASS` | `FAIL` | `BLOCKED` | `NOT TESTED`

| Test ID | Workflow / Check | Role | Status | Notes |
|---|---|---|---|---|
| QA-01 | Vite Production Build (`vite build`) & TypeScript (`tsc --noEmit`) | System | **PASS** | Zero syntax, type, or bundle errors verified after Phase 3–9 Firebase wiring. |
| QA-02 | Express Server Routes (`/api/health`, `/@vite/client`, `/`, `/api/payments/create-order`) | System | **PASS** | HTTP 200 on health/root/shim; `razorpayConfigured: true` (`mode: test`). |
| QA-03 | Firestore Security Rules ESLint Audit (`npx eslint firestore.rules`) & Deploy | Security | **PASS** | 0 ESLint errors/warnings; `DeployRules` succeeded on `artverse-7a5a3`. |
| QA-04 | Responsive Landing, Explore, Categories, Creators, Smart Match UI | Guest | **PASS (Static + HTTP)** | HTTP 200 & layout components verified; visual browser check recommended after live Firebase sign-in. |
| QA-05 | Firebase Google Sign-In / Email Auth & Email Verification Banner | Customer/Creator/Admin | **PASS (Google Sign-In)** | Firestore long-polling + profile race-condition fix verified; Email/Password needs Firebase Console toggle if desired. |
| QA-06 | Portfolio Artwork Upload (`/api/uploads` + Firestore `artworks`) | Creator | **NOT TESTED (Live User)** | Endpoint validates JPG/PNG/WEBP <=5MB and returns compact `/uploads/...` URL. |
| QA-07 | Custom Request -> Quotation -> Revision -> Accept Lifecycle | Customer & Creator | **NOT TESTED (Live User)** | Synced with Firestore `customRequests`, `quotations`, and `notifications`. |
| QA-08 | Razorpay Test Order + HMAC-SHA256 Signature Verification | Customer | **PASS (Order API)** | `POST /api/payments/create-order` real Razorpay Test `order_...` (50000 paise) return pannudhu; full checkout UI test ready. |
| QA-09 | Order Tracking Subcollection (`orders/{id}/updates`), Delivery & Review | Customer & Creator | **NOT TESTED (Live User)** | Real-time subcollection listener & verified review guards implemented. |
| QA-10 | Android Flutter APK Compile (`flutter build apk --debug`) | Mobile | **BLOCKED (Env)** | Cloud container-la Flutter/Java/Android SDK illa; local CLI & `.github/workflows/android-apk.yml` ready for build. |
