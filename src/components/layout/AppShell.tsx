import React, { useState } from 'react';
import { MailCheck } from 'lucide-react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { Footer } from './Footer';
import { useMarketplace } from '../../contexts/MarketplaceContext';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../ui/Button';

interface AppShellProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  hideFooter?: boolean;
}

export function AppShell({ children, showSidebar = false, hideFooter = false }: AppShellProps) {
  const { emailVerificationPending, resendVerificationEmail, refreshAuthVerification } =
    useMarketplace();
  const { showToast } = useToast();
  const [checking, setChecking] = useState(false);

  const handleRefresh = async () => {
    setChecking(true);
    try {
      const ok = await refreshAuthVerification();
      if (ok) {
        showToast('Email verified!', 'Your Firestore sync is now unlocked.', 'success');
      } else {
        showToast('Not verified yet', 'Please click the verification link in your inbox first.', 'warning');
      }
    } catch {
      showToast('Refresh failed', 'Please try again.', 'error');
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendVerificationEmail();
      showToast('Verification email sent', 'Check your inbox or spam folder.', 'success');
    } catch {
      showToast('Could not resend', 'Please wait a moment before requesting another email.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0F] text-white">
      <Navbar />
      {emailVerificationPending && (
        <div className="bg-[#1A1A24] border-b border-[#F59E0B]/40 px-4 py-2.5">
          <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#F59E0B]">
              <MailCheck className="h-4 w-4 shrink-0" />
              <span>
                Verify your email inbox to unlock live Firestore writes across Web & Android.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="secondary" onClick={() => void handleResend()}>
                Resend Link
              </Button>
              <Button size="sm" isLoading={checking} onClick={() => void handleRefresh()}>
                I've Verified — Refresh
              </Button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-1 mx-auto w-full max-w-[1440px]">
        {showSidebar && <Sidebar />}
        <main className="flex-1 min-w-0 pb-20 lg:pb-12">{children}</main>
      </div>
      {!hideFooter && <Footer />}
      <MobileBottomNav />
    </div>
  );
}
