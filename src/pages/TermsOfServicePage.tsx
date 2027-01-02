import React from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';

export function TermsOfServicePage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="border-b border-[#2A2A35] pb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#FF4FA3]">
            <FileText className="h-4 w-4" />
            <span>Platform Agreement</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            ArtVerse Terms of Service
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Effective Date: December 2026 · Support: mohanaj2006@gmail.com
          </p>
        </div>

        <div className="space-y-6 text-sm text-[#A1A1AA] leading-relaxed">
          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">1. Marketplace Scope</h2>
            <p>
              ArtVerse connects customers seeking bespoke creative commissions with independent
              artists, designers, and studios. By creating an account on the ArtVerse web or Android
              application, you agree to provide accurate identity details and abide by these terms.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">
              2. Custom Requests, Quotations & Payments
            </h2>
            <p>
              Customers submit project briefs and receive formal milestone quotations from creators.
              Once a quotation is accepted, checkout is initiated via Razorpay and verified
              server-side using HMAC-SHA256 signature validation before order execution starts.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">
              3. Milestones, Delivery & Intellectual Property
            </h2>
            <p>
              Creators are responsible for delivering original work matching agreed milestones and
              timelines. Unless otherwise agreed in writing on the quotation, final commissioned
              deliverables are transferred for the customer&apos;s intended personal or commercial
              usage upon verified payment and delivery confirmation.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">
              4. Prohibited Conduct & Moderation
            </h2>
            <p>
              Users may not upload infringing, unlawful, or deceptive content, attempt to bypass
              payment verification, or abuse reporting systems. ArtVerse administrators reserve the
              right to suspend accounts, revoke creator verification, or moderate reviews that
              violate community safety standards.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">5. Contact & Governing Support</h2>
            <p>
              Questions regarding orders, disputes, or these Terms of Service can be directed to{' '}
              <a
                href="mailto:mohanaj2006@gmail.com"
                className="text-[#FF4FA3] hover:text-[#FF75B8] font-medium"
              >
                mohanaj2006@gmail.com
              </a>{' '}
              or submitted via the{' '}
              <Link to="/contact" className="text-[#FF4FA3] hover:text-[#FF75B8] font-medium">
                Contact & Support
              </Link>{' '}
              page. See also our{' '}
              <Link to="/privacy" className="text-[#FF4FA3] hover:text-[#FF75B8] font-medium">
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
