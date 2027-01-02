import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ArtworkCard } from '../components/marketplace/ArtworkCard';
import { EmptyState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { Select } from '../components/ui/FormControls';

export function ExplorePage() {
  const { artworks, categories } = useMarketplace();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCat = searchParams.get('category') || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [maxPrice, setMaxPrice] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return artworks
      .filter((art) => {
        if (!art.isAvailable) return false;
        if (selectedCategory !== 'all' && art.categoryId !== selectedCategory) return false;
        if (maxPrice !== 'all' && art.price > Number(maxPrice)) return false;
        if (!q) return true;
        return (
          art.title.toLowerCase().includes(q) ||
          art.creatorName.toLowerCase().includes(q) ||
          art.categoryName.toLowerCase().includes(q) ||
          art.style.toLowerCase().includes(q) ||
          art.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'fastest') return a.deliveryDays - b.deliveryDays;
        return Number(b.isFeatured) - Number(a.isFeatured);
      });
  }, [artworks, query, selectedCategory, maxPrice, sortBy]);

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Explore Artworks</h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Browse curated works and commission custom variations directly from independent studios.
            </p>
          </div>
          <p className="font-mono text-xs text-[#A1A1AA] tabular-nums">
            Showing {filtered.length} of {artworks.filter((a) => a.isAvailable).length} works
          </p>
        </div>

        {/* Search & Filters */}
        <div className="rounded-xl bg-[#12121A] border border-[#2A2A35] p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="h-4 w-4 text-[#71717A] absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by artwork, style, tag, or creator..."
                className="w-full h-11 rounded-lg bg-[#0B0B0F] border border-[#2A2A35] pl-10 pr-3.5 text-sm text-white placeholder-[#71717A] focus:border-[#FF4FA3] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <Select
                aria-label="Filter by budget"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                options={[
                  { value: 'all', label: 'Any Budget (₹50+)' },
                  { value: '100', label: '₹50 – ₹100' },
                  { value: '300', label: 'Up to ₹300' },
                  { value: '500', label: 'Up to ₹500' },
                  { value: '1000', label: 'Up to ₹1,000' },
                  { value: '5000', label: 'Up to ₹5,000' },
                ]}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                aria-label="Sort artworks"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                options={[
                  { value: 'featured', label: 'Sort: Featured First' },
                  { value: 'price_asc', label: 'Price: Low to High' },
                  { value: 'price_desc', label: 'Price: High to Low' },
                  { value: 'fastest', label: 'Fastest Turnaround' },
                ]}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#FF4FA3] text-white'
                  : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
              }`}
            >
              All Categories
            </button>
            {categories
              .filter((c) => c.isActive)
              .map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-[#FF4FA3] text-white'
                      : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching artworks found"
            description="Try clearing your search query or selecting a broader budget range."
            actionLabel="Reset Filters"
            onAction={() => {
              setQuery('');
              setMaxPrice('all');
              handleCategoryChange('all');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((art) => (
              <ArtworkCard key={art.id} artwork={art} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
