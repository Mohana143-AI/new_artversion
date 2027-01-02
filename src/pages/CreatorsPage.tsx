import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CreatorCard } from '../components/marketplace/CreatorCard';
import { Select } from '../components/ui/FormControls';
import { EmptyState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function CreatorsPage() {
  const { creators, categories } = useMarketplace();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return creators.filter((c) => {
      if (verifiedOnly && !c.isVerified) return false;
      if (categoryId !== 'all' && !c.categories.includes(categoryId)) return false;
      if (!q) return true;
      return (
        c.displayName.toLowerCase().includes(q) ||
        c.specialty.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.styles.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [creators, query, categoryId, verifiedOnly]);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Independent Creators</h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Browse studios, review verified ratings, and send direct custom project briefs.
          </p>
        </div>

        <div className="rounded-xl bg-[#12121A] border border-[#2A2A35] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-[#71717A] absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search creator name, city, or specialty..."
              className="w-full h-11 rounded-lg bg-[#0B0B0F] border border-[#2A2A35] pl-10 pr-3.5 text-sm text-white placeholder-[#71717A] focus:border-[#FF4FA3] focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <Select
              aria-label="Filter by category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              options={[
                { value: 'all', label: 'All Disciplines' },
                ...categories.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          </div>
          <div className="md:col-span-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`w-full h-11 rounded-lg border px-4 text-sm font-medium transition-colors ${
                verifiedOnly
                  ? 'bg-[#FF4FA3]/15 border-[#FF4FA3] text-[#FF75B8]'
                  : 'bg-[#1A1A24] border-[#2A2A35] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {verifiedOnly ? 'Verified Only ✓' : 'Show Verified Only'}
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No creators match your filter"
            description="Adjust your discipline or verification filters to discover more studios."
            actionLabel="Show All Creators"
            onAction={() => {
              setQuery('');
              setCategoryId('all');
              setVerifiedOnly(false);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((cr) => (
              <CreatorCard key={cr.id} creator={cr} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
