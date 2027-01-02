import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CategoryCard } from '../components/marketplace/CategoryCard';
import { Button } from '../components/ui/Button';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function CategoriesPage() {
  const { categories } = useMarketplace();
  const activeCategories = categories.filter((c) => c.isActive);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2A2A35] pb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Creative Categories</h1>
            <p className="text-sm text-[#A1A1AA] mt-1 max-w-2xl">
              Explore specialized artistic disciplines curated by ArtVerse. Select any category to
              view ready works and verified commission studios.
            </p>
          </div>
          <Link to="/smart-match">
            <Button variant="secondary" leftIcon={<Sparkles className="h-4 w-4 text-[#FF4FA3]" />}>
              Match by Brief
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeCategories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
