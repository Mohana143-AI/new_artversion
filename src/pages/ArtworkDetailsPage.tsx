import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Clock, Heart, Layers, Ruler } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { EmptyState, ResilientImage } from '../components/ui/StateViews';
import { ArtworkCard } from '../components/marketplace/ArtworkCard';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

export function ArtworkDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { artworks, creators, isWishlisted, toggleWishlist, currentUser } = useMarketplace();
  const { showToast } = useToast();

  const artwork = artworks.find((a) => a.id === id);
  if (!artwork) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Artwork not found"
            description="This artwork may have been archived or removed by the creator."
            actionLabel="Back to Explore"
            onAction={() => window.history.back()}
          />
        </div>
      </AppShell>
    );
  }

  const creator = creators.find((c) => c.id === artwork.creatorId);
  const saved = isWishlisted('artwork', artwork.id);
  const related = artworks
    .filter((a) => a.id !== artwork.id && (a.categoryId === artwork.categoryId || a.creatorId === artwork.creatorId))
    .slice(0, 3);

  const handleSave = async () => {
    if (!currentUser) {
      showToast('Sign in required', 'Sign in to save works to your wishlist.', 'warning');
      return;
    }
    try {
      const added = await toggleWishlist('artwork', artwork.id);
      showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', artwork.title, added ? 'success' : 'info');
    } catch {
      showToast('Wishlist update failed', 'Please try again.', 'error');
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-14">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm text-[#A1A1AA] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Explore</span>
        </Link>

        {/* Sticky Split Gallery + Purchase/Commission Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#2A2A35] bg-[#12121A]">
              <ResilientImage
                src={artwork.imageUrl}
                alt={artwork.title}
                fallbackTitle={artwork.title}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#F78CCB]">
                <span>{artwork.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span>{artwork.style}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {artwork.title}
              </h1>
              {creator && (
                <Link
                  to={`/creators/${creator.id}`}
                  className="inline-flex items-center gap-1.5 text-sm text-[#A1A1AA] hover:text-white transition-colors"
                >
                  <span>By {creator.displayName}</span>
                  {creator.isVerified && <BadgeCheck className="h-4 w-4 text-[#FF4FA3]" />}
                </Link>
              )}
            </div>

            <div className="py-4 border-y border-[#2A2A35] flex items-baseline justify-between">
              <div>
                <p className="text-xs text-[#71717A]">Starting Commission / Piece Price</p>
                <p className="font-mono text-2xl font-bold text-white tabular-nums mt-0.5">
                  ₹{artwork.price.toLocaleString('en-IN')}
                </p>
              </div>
              <span className="text-xs text-[#22C55E] font-medium">Available for Commission</span>
            </div>

            <p className="text-sm text-[#A1A1AA] leading-relaxed">{artwork.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg bg-[#12121A] border border-[#2A2A35] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[#71717A]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Medium</span>
                </div>
                <p className="text-white font-medium">{artwork.medium}</p>
              </div>
              <div className="rounded-lg bg-[#12121A] border border-[#2A2A35] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[#71717A]">
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Format</span>
                </div>
                <p className="text-white font-medium">{artwork.dimensions}</p>
              </div>
              <div className="rounded-lg bg-[#12121A] border border-[#2A2A35] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[#71717A]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Turnaround</span>
                </div>
                <p className="text-white font-medium tabular-nums">{artwork.deliveryDays} days avg</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to={`/requests/new?creatorId=${artwork.creatorId}&artworkId=${artwork.id}`}
                className="flex-1"
              >
                <Button className="w-full" size="lg">
                  Request Custom Commission
                </Button>
              </Link>
              <Button
                variant={saved ? 'primary' : 'secondary'}
                size="lg"
                onClick={() => void handleSave()}
                leftIcon={<Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />}
              >
                {saved ? 'Saved' : 'Save'}
              </Button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="pt-8 border-t border-[#2A2A35] space-y-6">
            <h2 className="font-display text-2xl font-bold text-white">Related Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((art) => (
                <ArtworkCard key={art.id} artwork={art} />
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
