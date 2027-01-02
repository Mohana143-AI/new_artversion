import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MarketplaceProvider } from './contexts/MarketplaceContext';
import { ToastProvider } from './contexts/ToastContext';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { CreatorDashboardPage } from './pages/CreatorDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CreatorsPage } from './pages/CreatorsPage';
import { ArtworkDetailsPage } from './pages/ArtworkDetailsPage';
import { CreatorProfilePage } from './pages/CreatorProfilePage';
import { CreatorPortfolioPage } from './pages/CreatorPortfolioPage';
import { WishlistPage } from './pages/WishlistPage';
import { CustomRequestPage } from './pages/CustomRequestPage';
import { QuotationsPage } from './pages/QuotationsPage';
import { OrdersPage } from './pages/OrdersPage';
import { PaymentPage } from './pages/PaymentPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { SmartMatchPage } from './pages/SmartMatchPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/TermsOfServicePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <MarketplaceProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              <Route path="/dashboard/customer" element={<CustomerDashboardPage />} />
              <Route path="/dashboard/creator" element={<CreatorDashboardPage />} />
              <Route path="/dashboard/admin" element={<AdminDashboardPage />} />

              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/creators" element={<CreatorsPage />} />
              <Route path="/creators/:id" element={<CreatorProfilePage />} />
              <Route path="/artworks/:id" element={<ArtworkDetailsPage />} />
              <Route path="/creator/portfolio" element={<CreatorPortfolioPage />} />

              <Route path="/smart-match" element={<SmartMatchPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/requests" element={<CustomRequestPage />} />
              <Route path="/requests/new" element={<CustomRequestPage />} />
              <Route path="/quotations" element={<QuotationsPage />} />

              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:id" element={<OrderTrackingPage />} />
              <Route path="/payment/:quotationId" element={<PaymentPage />} />

              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/settings" element={<SettingsPage />} />

              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </MarketplaceProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
