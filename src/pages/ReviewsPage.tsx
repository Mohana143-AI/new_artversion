import React from 'react';
import { Star } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function ReviewsPage() {
  const { currentUser, reviews, moderateReview } = useMarketplace();
  const isAdmin = currentUser?.role === 'admin';

  const visibleReviews = isAdmin ? reviews : reviews.filter((r) => !r.isModerated);

  return (
    <AppShell showSidebar={Boolean(currentUser)} hideFooter={Boolean(currentUser)}>
      <div className="p-6 lg:p-8 space-y-8 max-w-5xl">
        <div className="border-b border-[#2A2A35] pb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Verified Commission Reviews
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Only customers who confirmed order delivery can submit verified ratings.
          </p>
        </div>

        {visibleReviews.length === 0 ? (
          <EmptyState
            title="No reviews available"
            description="Completed order reviews appear here once customers confirm delivery."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#F78CCB] font-medium">
                    For {rev.creatorName}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-white tabular-nums">
                    <Star className="h-3.5 w-3.5 text-[#FF4FA3] fill-[#FF4FA3]" />
                    {rev.rating}.0
                  </span>
                </div>
                <p className="text-sm text-white leading-relaxed">“{rev.comment}”</p>
                <div className="pt-3 border-t border-[#2A2A35] flex items-center justify-between text-xs text-[#71717A]">
                  <span>
                    {rev.customerName} · {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                  {isAdmin && (
                    <Button
                      size="sm"
                      variant={rev.isModerated ? 'secondary' : 'danger'}
                      onClick={() => moderateReview(rev.id)}
                    >
                      {rev.isModerated ? 'Restore' : 'Hide Review'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
