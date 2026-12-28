import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';

export function PrivacyPolicyPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="border-b border-[#2A2A35] pb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#FF4FA3]">
            <ShieldCheck className="h-4 w-4" />
            <span>Legal & Compliance</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            ArtVerse Privacy Policy
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Effective Date: December 2026 · Contact: mohanaj2006@gmail.com
          </p>
        </div>

        <div className="space-y-6 text-sm text-[#A1A1AA] leading-relaxed">
          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">1. Information We Collect</h2>
            <p>
              When you sign in to ArtVerse using Google Sign-In or email authentication, we collect
              your name, verified email address, optional profile photo URL, and Firebase unique
              user identifier (UID). When you submit custom commission requests, quotations,
              milestone updates, or reviews, we store those project records and uploaded artwork
              images in our database.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">2. How We Use Your Data</h2>
            <p>
              ArtVerse uses your account information solely to authenticate your session, display
              your customer or creator profile, route custom project requests and milestone
              quotations, send in-app order updates, and verify commission payments. We do not sell
              or rent your personal information or Google account data to third-party advertisers.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">
              3. Third-Party Authentication & Payment Processors
            </h2>
            <p>
              Authentication and real-time marketplace data are powered by Google Firebase
              Authentication and Cloud Firestore. Payments are processed through Razorpay; ArtVerse
              only receives transaction order IDs, payment IDs, and cryptographic verification
              status and never stores your card number, CVV, or UPI PIN.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">4. Security & Data Retention</h2>
            <p>
              All database reads and writes are protected by strict role-based Firestore security
              rules requiring authenticated, email-verified sessions. You may update your profile
              settings at any time or request account and personal data deletion by contacting our
              support team.
            </p>
          </section>

          <section className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">5. Contact & Privacy Requests</h2>
            <p>
              For privacy questions, OAuth consent inquiries, or data removal requests, email{' '}
              <a
                href="mailto:mohanaj2006@gmail.com"
                className="text-[#FF4FA3] hover:text-[#FF75B8] font-medium"
              >
                mohanaj2006@gmail.com
              </a>{' '}
              or visit our{' '}
              <Link to="/contact" className="text-[#FF4FA3] hover:text-[#FF75B8] font-medium">
                Contact & Support
              </Link>{' '}
              page.
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
