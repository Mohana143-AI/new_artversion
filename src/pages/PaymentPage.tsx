import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Lock, ShieldCheck } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PaymentPage() {
  const { quotationId } = useParams<{ quotationId: string }>();
  const { quotations, currentUser, finalizeVerifiedOrderPayment } = useMarketplace();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [processing, setProcessing] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);

  const quotation = quotations.find((q) => q.id === quotationId);

  if (!quotation) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <EmptyState
            title="Quotation not found"
            description="Select an accepted quotation to initiate Razorpay checkout."
            actionLabel="Go to Quotations"
            onAction={() => navigate('/quotations')}
          />
        </div>
      </AppShell>
    );
  }

  const handlePayWithRazorpay = async () => {
    setProcessing(true);
    setConfigError(null);

    try {
      const orderResp = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quotationId: quotation.id,
          amountInr: quotation.amount,
          customerName: currentUser?.name || quotation.customerName,
          customerEmail: currentUser?.email || '',
        }),
      });

      const orderData = await orderResp.json();

      if (!orderResp.ok || !orderData.configured) {
        setConfigError(
          orderData.message ||
            'Razorpay Test Mode keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server yet. We will configure them in Phase 7.'
        );
        setProcessing(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setConfigError('Unable to load Razorpay Checkout SDK. Check network connectivity.');
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: 'INR',
        name: 'ArtVerse Marketplace',
        description: quotation.requestTitle,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: currentUser?.name || quotation.customerName,
          email: currentUser?.email || '',
        },
        theme: { color: '#FF4FA3' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyResp = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              quotationId: quotation.id,
              ...response,
            }),
          });
          const verifyData = await verifyResp.json();
          if (verifyResp.ok && verifyData.verified) {
            try {
              const order = await finalizeVerifiedOrderPayment({
                quotationId: quotation.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
              });
              showToast('Payment verified!', 'Your commission order is now active.', 'success');
              navigate(order ? `/orders/${order.id}` : '/orders');
            } catch (err) {
              showToast(
                'Order creation failed',
                err instanceof Error ? err.message : 'Please contact support.',
                'error'
              );
            }
          } else {
            showToast('Signature verification failed', verifyData.message || 'Please contact support.', 'error');
          }
        },
      });

      rzp.open();
    } catch {
      setConfigError('Unable to reach payment verification server.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AppShell showSidebar={Boolean(currentUser)} hideFooter={Boolean(currentUser)}>
      <div className="mx-auto max-w-3xl p-6 lg:p-10 space-y-6">
        <div className="border-b border-[#2A2A35] pb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Verified Commission Checkout
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Secured with server-side Razorpay order creation & HMAC-SHA256 signature verification.
          </p>
        </div>

        <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2A2A35] pb-4">
            <div>
              <p className="text-xs text-[#A1A1AA]">Creator: {quotation.creatorName}</p>
              <h2 className="text-lg font-semibold text-white mt-0.5">{quotation.requestTitle}</h2>
            </div>
            <p className="font-mono text-2xl font-bold text-[#FF4FA3] tabular-nums">
              ₹{quotation.amount.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#A1A1AA]">Milestone Schedule</p>
            <div className="divide-y divide-[#2A2A35] rounded-lg bg-[#12121A] border border-[#2A2A35]">
              {quotation.milestones.map((ms, idx) => (
                <div key={ms.id} className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-white">
                    0{idx + 1}. {ms.title}
                  </span>
                  <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                    {ms.percentage}% · Day {ms.dueDays}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {configError && (
            <div className="rounded-lg bg-[#12121A] border border-[#F59E0B]/50 p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-semibold text-white">Razorpay Test Keys Pending Setup</p>
                <p className="text-[#A1A1AA] leading-relaxed">{configError}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
              <span>Test Mode · No fake payment bypass</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/quotations">
                <Button variant="ghost">Back</Button>
              </Link>
              <Button
                size="lg"
                isLoading={processing}
                leftIcon={<Lock className="h-4 w-4" />}
                onClick={handlePayWithRazorpay}
              >
                Pay ₹{quotation.amount.toLocaleString('en-IN')} via Razorpay
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
