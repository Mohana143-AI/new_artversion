# ArtVerse — Bug Tracker (Tanglish)

| ID | Phase | Description | Severity | Status | Fix Note |
|---|---|---|---|---|---|
| BUG-001 | Phase 0 | Cloud container-la Flutter/Java/Android SDK pre-installed illa | Info (Env) | Mitigated | Full Flutter Android project `ArtVerse-New/android_app/` create panniyachu + `.github/workflows/android-apk.yml` CI workflow add panniyachu so GitHub Actions-la or local PC-la direct APK build pannalaam. |
| BUG-002 | Phase 3 | Initial `ProvisionFirebase` call without project_id failed (`invalid authentication credentials`) | High | **Resolved** | Existing project ID `artverse-7a5a3` kuduthu `ProvisionFirebase` success aachu; `firebase-applet-config.json` generate aagi `firestore.rules` deploy aayiduchu. |
| BUG-003 | Phase 2 | Vite HMR WebSocket error in AI Studio iframe (`@vite/client:234:30`) | Medium | **Resolved** | `server.ts`-la `hmr: false, ws: false` + WebSocket-free `/@vite/client` ESM shim serve panni HTTP 200 verify panniyachu. |
| BUG-004 | Phase 3 | `PaymentPage`, `ArtworkCard`, `OrderTrackingPage`, `SettingsPage` async Firestore promises weren't awaited & `orders/{id}/updates` subcollection wasn't subscribed | Medium | **Resolved** | Ella async handlers-um `await` + `try/catch` error toast add panniyachu; `subscribeOrderUpdates` subcollection listener + email verification banner add panniyachu. |
