import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, PackageCheck, Star } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/FormControls';
import { ImageUploader } from '../components/ui/ImageUploader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ResilientImage } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

export function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const {
    orders,
    currentUser,
    reviews,
    updateOrderMilestone,
    submitOrderDelivery,
    confirmOrderDelivery,
    subscribeOrderUpdates,
    submitReview,
  } = useMarketplace();
  const { showToast } = useToast();

  const order = orders.find((o) => o.id === id);

  // Creator update state
  const [selectedMilestoneId, setSelectedMilestoneId] = useState(order?.milestones[0]?.id || '');
  const [milestoneStatus, setMilestoneStatus] = useState<'in_progress' | 'completed'>('completed');
  const [progressNote, setProgressNote] = useState('');
  const [progressImages, setProgressImages] = useState<string[]>([]);
  const [savingUpdate, setSavingUpdate] = useState(false);

  // Creator final delivery state
  const [deliveryNote, setDeliveryNote] = useState('');
  const [deliveryFileUrl, setDeliveryFileUrl] = useState('');
  const [submittingDelivery, setSubmittingDelivery] = useState(false);

  // Customer review state
  const [rating, setRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!order?.id) return;
    if (!selectedMilestoneId && order.milestones[0]?.id) {
      setSelectedMilestoneId(order.milestones[0].id);
    }
    return subscribeOrderUpdates(order.id);
  }, [order?.id, order?.milestones, selectedMilestoneId, subscribeOrderUpdates]);

  if (!order) {
    return (
      <AppShell showSidebar={Boolean(currentUser)} hideFooter={Boolean(currentUser)}>
        <div className="max-w-xl mx-auto px-4 py-16">
          <EmptyState
            title="Order not found"
            description="Check your Orders list to view active or completed commissions."
            actionLabel="All Orders"
            onAction={() => (window.location.href = '/orders')}
          />
        </div>
      </AppShell>
    );
  }

  const isCreator = currentUser?.role === 'creator';
  const existingReview = reviews.find((r) => r.orderId === order.id);

  const handleMilestoneUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (progressNote.trim().length < 2) {
      showToast('Note too short', 'Please enter at least 2 characters for the progress note.', 'error');
      return;
    }
    setSavingUpdate(true);
    try {
      await updateOrderMilestone(
        order.id,
        selectedMilestoneId || order.milestones[0]?.id || 'ms_1',
        milestoneStatus,
        progressNote.trim(),
        progressImages[0]
      );
      setProgressNote('');
      setProgressImages([]);
      showToast('Milestone updated', 'Customer notified of your studio progress.', 'success');
    } catch (err) {
      showToast('Update failed', err instanceof Error ? err.message : 'Unable to save update.', 'error');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDeliver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deliveryNote.trim().length < 2) {
      showToast('Note too short', 'Please enter delivery details.', 'error');
      return;
    }
    setSubmittingDelivery(true);
    try {
      await submitOrderDelivery(order.id, deliveryNote.trim(), deliveryFileUrl.trim() || undefined);
      setDeliveryNote('');
      showToast('Order marked delivered', 'Awaiting customer confirmation.', 'success');
    } catch (err) {
      showToast('Delivery update failed', err instanceof Error ? err.message : 'Try again.', 'error');
    } finally {
      setSubmittingDelivery(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 3) {
      showToast('Review too short', 'Please enter at least 3 characters.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitReview({
        orderId: order.id,
        creatorId: order.creatorId,
        rating: Number(rating),
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      showToast('Review published', 'Thank you for rating this creator.', 'success');
    } catch (err) {
      showToast('Review failed', err instanceof Error ? err.message : 'Unable to publish review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <AppShell showSidebar={Boolean(currentUser)} hideFooter={Boolean(currentUser)}>
      <div className="p-6 lg:p-8 space-y-8">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Orders</span>
        </Link>

        {/* Order Header */}
        <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <span className="font-mono text-[#F78CCB]">{order.id}</span>
              <span aria-hidden="true">·</span>
              <span>Creator: {order.creatorName}</span>
              <span aria-hidden="true">·</span>
              <span>Customer: {order.customerName}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-white">{order.title}</h1>
          </div>

          <div className="md:text-right space-y-1">
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              ₹{order.totalAmount.toLocaleString('en-IN')}
            </p>
            <div className="flex md:justify-end items-center gap-3">
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={order.orderStatus} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Milestones + Progress Updates */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Commission Milestones</h2>
              <div className="space-y-3">
                {order.milestones.map((ms, idx) => (
                  <div
                    key={ms.id}
                    className="rounded-lg bg-[#12121A] border border-[#2A2A35] p-4 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      {ms.status === 'completed' ? (
                        <CheckCircle2 className="h-5 w-5 text-[#22C55E] shrink-0 mt-0.5" />
                      ) : (
                        <Clock className="h-5 w-5 text-[#FF4FA3] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-white">
                          0{idx + 1}. {ms.title}
                        </p>
                        <p className="text-xs text-[#A1A1AA] mt-0.5">{ms.description}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xs text-white tabular-nums">{ms.percentage}%</p>
                      <StatusBadge status={ms.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Studio Progress Timeline */}
            <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">
                Studio Progress Updates ({order.updates.length})
              </h2>
              {order.updates.length === 0 ? (
                <p className="text-sm text-[#71717A]">
                  No progress photos posted yet. Updates appear here as each milestone advances.
                </p>
              ) : (
                <div className="space-y-4">
                  {order.updates.map((upd) => (
                    <div
                      key={upd.id}
                      className="rounded-lg bg-[#12121A] border border-[#2A2A35] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                        <span className="font-semibold text-[#F78CCB]">{upd.milestoneTitle}</span>
                        <span className="tabular-nums">
                          {new Date(upd.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-white leading-relaxed">{upd.note}</p>
                      {upd.imageUrl && (
                        <div className="max-w-sm aspect-[4/3] rounded-lg overflow-hidden border border-[#2A2A35]">
                          <ResilientImage
                            src={upd.imageUrl}
                            alt={upd.milestoneTitle}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Actions (Creator update/delivery OR Customer confirm/review) */}
          <div className="lg:col-span-5 space-y-6">
            {isCreator && order.orderStatus !== 'delivered' && (
              <>
                <form
                  onSubmit={handleMilestoneUpdate}
                  className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4"
                >
                  <h2 className="text-base font-semibold text-white">Post Milestone Progress</h2>
                  <Select
                    label="Milestone"
                    value={selectedMilestoneId}
                    onChange={(e) => setSelectedMilestoneId(e.target.value)}
                    options={order.milestones.map((m) => ({ value: m.id, label: m.title }))}
                  />
                  <Select
                    label="Milestone Status"
                    value={milestoneStatus}
                    onChange={(e) =>
                      setMilestoneStatus(e.target.value as 'in_progress' | 'completed')
                    }
                    options={[
                      { value: 'in_progress', label: 'In Progress' },
                      { value: 'completed', label: 'Completed' },
                    ]}
                  />
                  <Textarea
                    label="Progress Note"
                    rows={3}
                    placeholder="Share studio work notes or feedback request..."
                    value={progressNote}
                    onChange={(e) => setProgressNote(e.target.value)}
                    required
                  />
                  <ImageUploader
                    label="Progress Photo (Optional)"
                    images={progressImages}
                    onChange={setProgressImages}
                    maxImages={1}
                  />
                  <Button type="submit" className="w-full" isLoading={savingUpdate}>
                    Save Progress Update
                  </Button>
                </form>

                <form
                  onSubmit={(e) => void handleDeliver(e)}
                  className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4"
                >
                  <h2 className="text-base font-semibold text-white">Submit Final Delivery</h2>
                  <Textarea
                    label="Delivery Summary / Tracking Details"
                    rows={3}
                    placeholder="Include courier tracking ID or final master archive link..."
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    required
                  />
                  <Input
                    label="Deliverable URL (Optional)"
                    placeholder="https://..."
                    value={deliveryFileUrl}
                    onChange={(e) => setDeliveryFileUrl(e.target.value)}
                  />
                  <Button type="submit" variant="secondary" className="w-full" isLoading={submittingDelivery}>
                    Mark Order Delivered
                  </Button>
                </form>
              </>
            )}

            {/* Delivery Confirmation & Review */}
            {order.orderStatus === 'delivered' && (
              <div className="rounded-xl bg-[#1A1A24] border border-[#22C55E]/40 p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#22C55E]">
                  <PackageCheck className="h-5 w-5" />
                  <h2 className="text-base font-semibold text-white">Final Delivery Submitted</h2>
                </div>
                {order.deliveryNote && (
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">{order.deliveryNote}</p>
                )}
                {!order.customerConfirmedAt && !isCreator ? (
                  <Button
                    className="w-full"
                    onClick={() => {
                      void confirmOrderDelivery(order.id)
                        .then(() =>
                          showToast('Delivery confirmed', 'You can now leave a verified review.', 'success')
                        )
                        .catch((err) =>
                          showToast(
                            'Confirmation failed',
                            err instanceof Error ? err.message : 'Unable to confirm delivery.',
                            'error'
                          )
                        );
                    }}
                  >
                    Confirm Receipt & Delivery
                  </Button>
                ) : (
                  <p className="text-xs text-[#22C55E]">
                    {order.customerConfirmedAt
                      ? `Customer confirmed receipt on ${new Date(order.customerConfirmedAt).toLocaleDateString()}`
                      : 'Awaiting customer delivery confirmation'}
                  </p>
                )}
              </div>
            )}

            {!isCreator &&
              order.orderStatus === 'delivered' &&
              order.customerConfirmedAt &&
              !existingReview && (
                <form
                  onSubmit={(e) => void handleReviewSubmit(e)}
                  className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4"
                >
                  <div className="flex items-center gap-2 text-[#FF4FA3]">
                    <Star className="h-4 w-4 fill-current" />
                    <h2 className="text-base font-semibold text-white">Leave a Verified Review</h2>
                  </div>
                  <Select
                    label="Rating"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    options={[
                      { value: '5', label: '5 Stars — Exceptional' },
                      { value: '4', label: '4 Stars — Very Good' },
                      { value: '3', label: '3 Stars — Satisfactory' },
                      { value: '2', label: '2 Stars — Needs Improvement' },
                      { value: '1', label: '1 Star — Poor' },
                    ]}
                  />
                  <Textarea
                    label="Your Review"
                    rows={3}
                    placeholder="Share your experience working with this creator..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  />
                  <Button type="submit" className="w-full" isLoading={submittingReview}>
                    Publish Review
                  </Button>
                </form>
              )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
