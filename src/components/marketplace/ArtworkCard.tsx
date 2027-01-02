import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Artwork } from '../../types/artverse';
import { useMarketplace } from '../../contexts/MarketplaceContext';
import { useToast } from '../../contexts/ToastContext';
import { ResilientImage } from '../ui/StateViews';

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const { isWishlisted, toggleWishlist, currentUser } = useMarketplace();
  const { showToast } = useToast();
  const saved = isWishlisted('artwork', artwork.id);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      showToast('Sign in required', 'Please sign in to save artworks to your wishlist.', 'warning');
      return;
    }
    try {
      const added = await toggleWishlist('artwork', artwork.id);
      showToast(
        added ? 'Saved to wishlist' : 'Removed from wishlist',
        artwork.title,
        added ? 'success' : 'info'
      );
    } catch {
      showToast('Wishlist update failed', 'Please verify your email and try again.', 'error');
    }
  };

  return (
    <Link
      to={`/artworks/${artwork.id}`}
      className="group block rounded-xl bg-[#1A1A24] border border-[#2A2A35] overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:border-[#FF4FA3]/50"
    >
      <div className="relative aspect-[4/3] bg-[#12121A] overflow-hidden">
        <ResilientImage
          src={artwork.imageUrl}
          alt={artwork.title}
          fallbackTitle={artwork.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <button
          type="button"
          onClick={(e) => void handleToggleSave(e)}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 h-9 w-9 rounded-lg flex items-center justify-center border transition-colors ${
            saved
              ? 'bg-[#FF4FA3] border-[#FF4FA3] text-white'
              : 'bg-[#0B0B0F]/75 border-[#2A2A35] text-white hover:border-[#FF4FA3]'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA] truncate">
          <span>{artwork.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span>{artwork.style}</span>
          <span aria-hidden="true">·</span>
          <span>{artwork.deliveryDays}d lead</span>
        </div>

        <h3 className="text-base font-semibold text-white group-hover:text-[#FF75B8] transition-colors truncate">
          {artwork.title}
        </h3>

        <div className="flex items-center justify-between pt-1 border-t border-[#2A2A35]/70">
          <span className="text-xs text-[#A1A1AA] truncate">{artwork.creatorName}</span>
          <span className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
            ₹{artwork.price.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </Link>
  );
}
