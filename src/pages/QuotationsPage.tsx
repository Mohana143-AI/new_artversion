import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, RefreshCw, Send, X } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/FormControls';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorState, ResilientImage } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';
import type { CustomRequest } from '../types/artverse';

export function QuotationsPage() {
  const {
    currentUser,
    isFirebaseAuthenticated,
    creators,
    requests,
    quotations,
    markRequestViewed,
    sendQuotation,
    respondToQuotation,
  } = useMarketplace();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Creator quotation composer modal
  const [quoteTargetReq, setQuoteTargetReq] = useState<CustomRequest | null>(null);
  const [amount, setAmount] = useState('9000');
  const [estimatedDays, setEstimatedDays] = useState('10');
  const [quoteDescription, setQuoteDescription] = useState('');
  const [ms1Title, setMs1Title] = useState('Concept & Composition Proof');
  const [ms2Title, setMs2Title] = useState('Detailed Execution & Refinement');
  const [ms3Title, setMs3Title] = useState('Final Delivery & Packaging');

  // Customer revision modal
  const [revisionQuoteId, setRevisionQuoteId] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState('');

  if (!currentUser) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Sign In Required"
            message="Please sign in to inspect incoming requests and milestone quotations."
            onRetry={() => navigate('/login')}
          />
        </div>
      </AppShell>
    );
  }

  const isCreator = currentUser.role === 'creator';
  const creatorProfile =
    creators.find((c) => c.userId === currentUser.uid) ||
    (!isFirebaseAuthenticated ? creators[0] : undefined);

  const relevantRequests = isCreator
    ? creatorProfile
      ? requests.filter((r) => r.creatorId === creatorProfile.id || r.creatorUid === currentUser.uid)
      : []
    : requests.filter((r) => r.customerId === currentUser.uid);

  const relevantQuotes = isCreator
    ? creatorProfile
      ? quotations.filter((q) => q.creatorId === creatorProfile.id || q.creatorUid === currentUser.uid)
      : []
    : quotations.filter((q) => q.customerId === currentUser.uid);

  const openQuoteModal = (req: CustomRequest) => {
    void markRequestViewed(req.id).catch(() => {});
    setQuoteTargetReq(req);
    setAmount(String(req.budget));
    setQuoteDescription(
      `Custom production for "${req.title}" including initial proof, refinement round, and final deliverable.`
    );
  };

  const handleSendQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteTargetReq) return;
    const days = Number(estimatedDays) || 9;
    try {
      await sendQuotation({
        requestId: quoteTargetReq.id,
        amount: Number(amount) || quoteTargetReq.budget,
        description: quoteDescription.trim(),
        estimatedDays: days,
        milestones: [
          {
            title: ms1Title,
            description: 'Initial concept & reference alignment',
            percentage: 30,
            dueDays: Math.max(1, Math.round(days * 0.3)),
          },
          {
            title: ms2Title,
            description: 'Core studio craft & client review',
            percentage: 40,
            dueDays: Math.max(2, Math.round(days * 0.7)),
          },
          {
            title: ms3Title,
            description: 'Final master / physical dispatch',
            percentage: 30,
            dueDays: days,
          },
        ],
      });
      showToast('Quotation sent', `Quote delivered to ${quoteTargetReq.customerName}.`, 'success');
      setQuoteTargetReq(null);
    } catch (err) {
      showToast('Failed to send quotation', err instanceof Error ? err.message : 'Please try again.', 'error');
    }
  };

  const handleRevisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionQuoteId || !revisionNote.trim()) return;
    try {
      await respondToQuotation(revisionQuoteId, 'revision', revisionNote.trim());
      showToast('Revision requested', 'Creator has been notified with your feedback.', 'info');
      setRevisionQuoteId(null);
      setRevisionNote('');
    } catch (err) {
      showToast('Action failed', err instanceof Error ? err.message : 'Please try again.', 'error');
    }
  };

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A35] pb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {isCreator ? 'Requests & Quotations Studio' : 'Project Requests & Quotations'}
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              {isCreator
                ? 'Review customer project briefs, inspect reference images, and send milestone quotes.'
                : 'Review creator proposals, request revisions, or accept and proceed to verified payment.'}
            </p>
          </div>
          {!isCreator && (
            <Link to="/requests/new">
              <Button>New Custom Request</Button>
            </Link>
          )}
        </div>

        {/* Requests Section */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">
            {isCreator ? 'Incoming Custom Briefs' : 'Your Submitted Briefs'} ({relevantRequests.length})
          </h2>
          {relevantRequests.length === 0 ? (
            <EmptyState
              title="No custom briefs found"
              description={
                isCreator
                  ? 'Customer requests targeting your studio will appear here.'
                  : 'Create a custom brief from any creator profile to get started.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {relevantRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#A1A1AA]">
                        {req.categoryName} · {req.preferredStyle} · Due {req.deadline}
                      </p>
                      <h3 className="text-base font-semibold text-white mt-0.5">{req.title}</h3>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>

                  <p className="text-sm text-[#A1A1AA] leading-relaxed">{req.description}</p>

                  {req.referenceImages.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto">
                      {req.referenceImages.map((img, i) => (
                        <div
                          key={i}
                          className="h-16 w-20 rounded-lg overflow-hidden border border-[#2A2A35] shrink-0"
                        >
                          <ResilientImage
                            src={img}
                            alt={`Reference ${i + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#2A2A35] flex items-center justify-between gap-3">
                    <div className="text-xs text-[#A1A1AA]">
                      <span>{isCreator ? `From ${req.customerName}` : `To ${req.creatorName}`}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono text-white tabular-nums">
                        Budget ₹{req.budget.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {isCreator &&
                      (req.status === 'pending' ||
                        req.status === 'viewed' ||
                        req.status === 'revision_requested') && (
                        <Button
                          size="sm"
                          leftIcon={<Send className="h-3.5 w-3.5" />}
                          onClick={() => openQuoteModal(req)}
                        >
                          {req.status === 'revision_requested' ? 'Send Revised Quote' : 'Send Quotation'}
                        </Button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quotations Section */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">
            Structured Quotations ({relevantQuotes.length})
          </h2>
          {relevantQuotes.length === 0 ? (
            <EmptyState
              title="No quotations yet"
              description="Once a creator prepares pricing and milestones for a brief, the quotation card appears here."
            />
          ) : (
            <div className="space-y-5">
              {relevantQuotes.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                        <span>Quote v{q.version}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.creatorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{q.estimatedDays} days timeline</span>
                      </div>
                      <h3 className="text-lg font-semibold text-white">{q.requestTitle}</h3>
                    </div>
                    <div className="sm:text-right space-y-1">
                      <p className="font-mono text-2xl font-bold text-white tabular-nums">
                        ₹{q.amount.toLocaleString('en-IN')}
                      </p>
                      <StatusBadge status={q.status} />
                    </div>
                  </div>

                  <p className="text-sm text-[#A1A1AA] leading-relaxed">{q.description}</p>

                  {q.revisionNote && (
                    <div className="rounded-lg bg-[#12121A] border border-[#F59E0B]/40 p-3 text-xs text-[#F59E0B]">
                      Customer revision note: {q.revisionNote}
                    </div>
                  )}

                  {/* Milestones Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {q.milestones.map((ms, idx) => (
                      <div
                        key={ms.id}
                        className="rounded-lg bg-[#12121A] border border-[#2A2A35] p-3.5 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs text-[#F78CCB] font-mono tabular-nums">
                          <span>Milestone 0{idx + 1}</span>
                          <span>{ms.percentage}% · Day {ms.dueDays}</span>
                        </div>
                        <p className="text-sm font-medium text-white">{ms.title}</p>
                        <p className="text-xs text-[#71717A]">{ms.description}</p>
                      </div>
                    ))}
                  </div>

                  {/* Customer Response Actions */}
                  {!isCreator && q.status === 'sent' && (
                    <div className="pt-3 border-t border-[#2A2A35] flex flex-wrap items-center justify-end gap-3">
                      <Button
                        variant="danger"
                        size="sm"
                        leftIcon={<X className="h-3.5 w-3.5" />}
                        onClick={() => {
                          void respondToQuotation(q.id, 'reject')
                            .then(() => showToast('Quotation declined', q.requestTitle, 'info'))
                            .catch((err) =>
                              showToast(
                                'Action failed',
                                err instanceof Error ? err.message : 'Unable to decline quotation.',
                                'error'
                              )
                            );
                        }}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                        onClick={() => setRevisionQuoteId(q.id)}
                      >
                        Request Revision
                      </Button>
                      <Button
                        size="sm"
                        leftIcon={<Check className="h-3.5 w-3.5" />}
                        onClick={() => {
                          void respondToQuotation(q.id, 'accept')
                            .then(() => {
                              showToast('Quotation accepted', 'Proceeding to Razorpay checkout.', 'success');
                              navigate(`/payment/${q.id}`);
                            })
                            .catch((err) =>
                              showToast(
                                'Action failed',
                                err instanceof Error ? err.message : 'Unable to accept quotation.',
                                'error'
                              )
                            );
                        }}
                      >
                        Accept & Pay
                      </Button>
                    </div>
                  )}

                  {!isCreator && q.status === 'accepted' && (
                    <div className="pt-3 border-t border-[#2A2A35] flex justify-end">
                      <Link to={`/payment/${q.id}`}>
                        <Button size="sm">Complete Payment</Button>
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Creator Send Quotation Modal */}
      <Modal
        open={Boolean(quoteTargetReq)}
        onClose={() => setQuoteTargetReq(null)}
        title={`Send Quotation — ${quoteTargetReq?.title || ''}`}
        maxWidth="max-w-xl"
      >
        <form onSubmit={(e) => void handleSendQuotation(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Total Quote Amount (min ₹50)"
              type="number"
              min={50}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Input
              label="Estimated Completion (Days)"
              type="number"
              min={1}
              value={estimatedDays}
              onChange={(e) => setEstimatedDays(e.target.value)}
              required
            />
          </div>
          <Textarea
            label="Scope & Deliverables"
            rows={3}
            value={quoteDescription}
            onChange={(e) => setQuoteDescription(e.target.value)}
            required
          />
          <div className="space-y-2.5 pt-2 border-t border-[#2A2A35]">
            <p className="text-xs font-medium text-[#A1A1AA]">3-Stage Milestone Plan (30% / 40% / 30%)</p>
            <Input
              label="Milestone 1"
              value={ms1Title}
              onChange={(e) => setMs1Title(e.target.value)}
              required
            />
            <Input
              label="Milestone 2"
              value={ms2Title}
              onChange={(e) => setMs2Title(e.target.value)}
              required
            />
            <Input
              label="Milestone 3"
              value={ms3Title}
              onChange={(e) => setMs3Title(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setQuoteTargetReq(null)}>
              Cancel
            </Button>
            <Button type="submit">Send Quotation</Button>
          </div>
        </form>
      </Modal>

      {/* Customer Revision Modal */}
      <Modal
        open={Boolean(revisionQuoteId)}
        onClose={() => setRevisionQuoteId(null)}
        title="Request Quotation Revision"
      >
        <form onSubmit={(e) => void handleRevisionSubmit(e)} className="space-y-4">
          <Textarea
            label="What would you like adjusted?"
            rows={4}
            placeholder="e.g., Could we adjust the delivery timeline to 7 days or remove framing from the quote?"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRevisionQuoteId(null)}>
              Cancel
            </Button>
            <Button type="submit">Send Revision Note</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
