import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, Clock, Flag, Heart, MapPin, Star } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input, Textarea } from '../components/ui/FormControls';
import { EmptyState, ResilientImage } from '../components/ui/StateViews';
import { ArtworkCard } from '../components/marketplace/ArtworkCard';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

export function CreatorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const {
    creators,
    artworks,
    reviews,
    isWishlisted,
    toggleWishlist,
    submitReport,
    currentUser,
  } = useMarketplace();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'portfolio' | 'reviews'>('portfolio');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate Portfolio Claim');
  const [reportDetails, setReportDetails] = useState('');

  const creator = creators.find((c) => c.id === id);
  if (!creator) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Creator not found"
            description="The requested studio profile is unavailable."
            actionLabel="Browse Creators"
            onAction={() => window.history.back()}
          />
        </div>
      </AppShell>
    );
  }

  const creatorArtworks = artworks.filter((a) => a.creatorId === creator.id);
  const creatorReviews = reviews.filter((r) => r.creatorId === creator.id && !r.isModerated);
  const saved = isWishlisted('creator', creator.id);

  const handleToggleFollow = async () => {
    if (!currentUser) {
      showToast('Sign in required', 'Sign in to save creators to your list.', 'warning');
      return;
    }
    try {
      const added = await toggleWishlist('creator', creator.id);
      showToast(
        added ? 'Creator saved' : 'Creator removed from saved list',
        creator.displayName,
        added ? 'success' : 'info'
      );
    } catch {
      showToast('Action failed', 'Please try again.', 'error');
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    try {
      await submitReport({
        targetType: 'creator',
        targetId: creator.id,
        targetLabel: creator.displayName,
        reason: reportReason,
        details: reportDetails.trim(),
      });
      setReportOpen(false);
      setReportDetails('');
      showToast('Report submitted', 'Admin moderation team will review your report.', 'info');
    } catch (err) {
      showToast('Report failed', err instanceof Error ? err.message : 'Unable to submit report.', 'error');
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Profile Header Card */}
        <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] overflow-hidden">
          <div className="h-44 sm:h-56 bg-[#12121A] relative">
            <ResilientImage
              src={creator.coverUrl}
              alt={`${creator.displayName} studio cover`}
              fallbackTitle={creator.displayName}
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A24] via-transparent to-transparent" />
          </div>

          <div className="px-6 pb-6 -mt-12 relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5">
              <div className="h-24 w-24 rounded-xl overflow-hidden border-2 border-[#0B0B0F] bg-[#12121A] shrink-0">
                <ResilientImage
                  src={creator.avatarUrl}
                  alt={creator.displayName}
                  fallbackTitle={creator.displayName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {creator.displayName}
                  </h1>
                  {creator.isVerified && (
                    <BadgeCheck className="h-5 w-5 text-[#FF4FA3]" aria-label="Verified Creator" />
                  )}
                </div>
                <p className="text-sm text-[#F78CCB]">{creator.headline}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#A1A1AA]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {creator.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-white tabular-nums">
                    <Star className="h-3.5 w-3.5 text-[#FF4FA3] fill-[#FF4FA3]" />
                    {creator.ratingAvg.toFixed(1)} ({creator.reviewCount} reviews)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {creator.avgDeliveryDays} days avg delivery
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link to={`/requests/new?creatorId=${creator.id}`}>
                <Button size="md">Request Custom Project</Button>
              </Link>
              <Button
                variant={saved ? 'primary' : 'secondary'}
                onClick={() => void handleToggleFollow()}
                leftIcon={<Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />}
              >
                {saved ? 'Saved' : 'Save Creator'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReportOpen(true)}
                leftIcon={<Flag className="h-4 w-4" />}
              >
                Report
              </Button>
            </div>
          </div>

          <div className="px-6 py-5 border-t border-[#2A2A35] grid grid-cols-1 lg:grid-cols-12 gap-6">
            <p className="lg:col-span-8 text-sm text-[#A1A1AA] leading-relaxed">{creator.bio}</p>
            <div className="lg:col-span-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#71717A]">Commission Budget</p>
                <p className="font-mono font-semibold text-white tabular-nums mt-0.5">
                  ₹{creator.minBudget.toLocaleString('en-IN')} – ₹{creator.maxBudget.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#71717A]">Completed Orders</p>
                <p className="font-mono font-semibold text-white tabular-nums mt-0.5">
                  {creator.completedOrders} delivered
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-[#2A2A35] pb-3">
          <button
            type="button"
            onClick={() => setTab('portfolio')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'portfolio'
                ? 'bg-[#FF4FA3] text-white'
                : 'text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24]'
            }`}
          >
            Portfolio Works ({creatorArtworks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'reviews'
                ? 'bg-[#FF4FA3] text-white'
                : 'text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24]'
            }`}
          >
            Verified Reviews ({creatorReviews.length})
          </button>
        </div>

        {tab === 'portfolio' ? (
          creatorArtworks.length === 0 ? (
            <EmptyState
              title="Portfolio works coming soon"
              description="This creator is open for custom commissions. Send a project brief to collaborate."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {creatorArtworks.map((art) => (
                <ArtworkCard key={art.id} artwork={art} />
              ))}
            </div>
          )
        ) : creatorReviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Completed commission reviews will appear here after customer confirmation."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {creatorReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                  <span className="font-semibold text-white">{rev.customerName}</span>
                  <span className="font-mono text-[#FF4FA3] tabular-nums">{rev.rating}.0 ★</span>
                </div>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-[#71717A] tabular-nums">
                  {new Date(rev.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title={`Report ${creator.displayName}`}>
        <form onSubmit={(e) => void handleSubmitReport(e)} className="space-y-4">
          <Input
            label="Reason"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            required
          />
          <Textarea
            label="Details"
            rows={4}
            placeholder="Describe the issue clearly for admin review..."
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
