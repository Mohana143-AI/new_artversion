import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { ArtworkCard } from '../components/marketplace/ArtworkCard';
import { CreatorCard } from '../components/marketplace/CreatorCard';
import { EmptyState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function WishlistPage() {
  const { currentUser, wishlists, artworks, creators } = useMarketplace();
  const [tab, setTab] = useState<'artworks' | 'creators'>('artworks');

  const userItems = wishlists.filter((w) => w.userId === currentUser?.uid);
  const savedArtworks = artworks.filter((a) =>
    userItems.some((w) => w.itemType === 'artwork' && w.itemId === a.id)
  );
  const savedCreators = creators.filter((c) =>
    userItems.some((w) => w.itemType === 'creator' && w.itemId === c.id)
  );

  return (
    <AppShell showSidebar={Boolean(currentUser)} hideFooter={Boolean(currentUser)}>
      <div className="p-6 lg:p-8 space-y-8">
        <div className="border-b border-[#2A2A35] pb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Saved Wishlist</h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Keep reference artworks and preferred studios organized before requesting a commission.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('artworks')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              tab === 'artworks'
                ? 'bg-[#FF4FA3] text-white'
                : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
            }`}
          >
            Saved Artworks ({savedArtworks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('creators')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              tab === 'creators'
                ? 'bg-[#FF4FA3] text-white'
                : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
            }`}
          >
            Saved Creators ({savedCreators.length})
          </button>
        </div>

        {tab === 'artworks' ? (
          savedArtworks.length === 0 ? (
            <EmptyState
              title="No saved artworks yet"
              description="Tap the heart icon on any artwork in Explore to shortlist inspiration for your brief."
              actionLabel="Explore Artworks"
              onAction={() => (window.location.href = '/explore')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedArtworks.map((art) => (
                <ArtworkCard key={art.id} artwork={art} />
              ))}
            </div>
          )
        ) : savedCreators.length === 0 ? (
          <EmptyState
            title="No saved creators yet"
            description="Visit any creator profile and click Save Creator to compare studios side by side."
            actionLabel="Browse Creators"
            onAction={() => (window.location.href = '/creators')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {savedCreators.map((cr) => (
              <CreatorCard key={cr.id} creator={cr} />
            ))}
          </div>
        )}

        {currentUser && (savedArtworks.length > 0 || savedCreators.length > 0) && (
          <div className="pt-4">
            <Link to="/requests/new" className="text-sm text-[#FF4FA3] hover:text-[#FF75B8] font-medium">
              Ready to commission? Start a Custom Request →
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
