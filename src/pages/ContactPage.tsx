import React, { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/FormControls';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

export function ContactPage() {
  const { submitReport } = useMarketplace();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Commission Support');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || !message.trim()) return;
    submitReport({
      targetType: 'complaint',
      targetId: 'support_desk',
      targetLabel: `${name || email} (${topic})`,
      reason: topic,
      details: `${message.trim()} — Reply to: ${email}`,
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    showToast('Inquiry received', 'Support team has logged your message.', 'success');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Contact & Support</h1>
            <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed">
              Need help with a custom request, quotation dispute, creator verification, or payment
              reconciliation? Reach the ArtVerse moderation desk directly.
            </p>
          </div>

          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 space-y-4 text-sm">
            <div>
              <p className="text-xs text-[#71717A]">Support Email</p>
              <p className="text-white font-mono mt-0.5">support@artverse.studio</p>
            </div>
            <div>
              <p className="text-xs text-[#71717A]">Studio Hours</p>
              <p className="text-white mt-0.5">Monday – Saturday · 10:00 AM – 7:00 PM IST</p>
            </div>
            <div>
              <p className="text-xs text-[#71717A]">Payment Disputes</p>
              <p className="text-[#A1A1AA] mt-0.5">
                Include your Order ID or Razorpay Payment ID for priority verification.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <h2 className="text-xl font-semibold text-white">Message Logged with ArtVerse Desk</h2>
              <p className="text-sm text-[#A1A1AA]">
                Our admin operations team reviews incoming complaints and inquiries in the Admin
                Console.
              </p>
              <Button variant="secondary" onClick={() => setSubmitted(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Name"
                  placeholder="Ananya Krishnan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Select
                label="Inquiry Topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                options={[
                  { value: 'Commission Support', label: 'Commission & Quotation Support' },
                  { value: 'Payment & Refund', label: 'Razorpay Payment Verification' },
                  { value: 'Creator Verification', label: 'Creator Studio Verification' },
                  { value: 'Report Abuse', label: 'Report Policy Violation' },
                ]}
              />
              <Textarea
                label="Message"
                rows={5}
                placeholder="Share your Order ID, creator name, and full details..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" size="lg">
                Send Support Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </AppShell>
  );
}
