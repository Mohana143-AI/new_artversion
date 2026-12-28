# ArtVerse — Architecture Guide (Tanglish)

## 1. System Overview
ArtVerse rendu client apps-ah oru shared backend-oda connect pannudhu:
- **Web App:** React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router
- **Android App:** Flutter (Dart) native mobile app (`ArtVerse-New/android_app/`)
- **Shared Backend Database & Auth:** Firebase Authentication + Cloud Firestore
- **Shared Payment & Secure API Server:** Node.js + Express (`server.ts`)

## 2. Why This Split?
- **Firestore Client SDK + Security Rules:** Web & Android real-time listeners (`onSnapshot`) moolama quotations, orders, and notifications live-aa update aagum.
- **Express Server (`server.ts`):** Razorpay Secret Key (`RAZORPAY_KEY_SECRET`) server-side-la mattum irukka vendiyadhunaala, Order creation & HMAC-SHA256 payment signature verification Express backend-la nadakkum.

## 3. Firestore Collections
- `users`: Private user accounts & roles (`customer`, `creator`, `admin`)
- `creatorProfiles`: Public creator storefront data, specialties, budget range, ratings, verification flag
- `categories`: Curated art & design categories
- `artworks`: Portfolio & purchasable/reference artworks
- `wishlists`: Saved artworks & creators (`{userId}_{itemId}`)
- `customRequests`: Custom project briefs submitted by customers to creators
- `quotations`: Creator pricing quotes, timeline, milestones & revisions
- `orders`: Confirmed orders with quotation snapshot & milestone progress
  - Subcollection `orders/{orderId}/updates`: Milestone progress updates & images
- `payments`: Razorpay order/payment IDs & server-verified signature records
- `notifications`: User-specific persistent read/unread alerts
- `reviews`: Verified order reviews & ratings
- `reports`: Moderation reports & complaints for Admin review
