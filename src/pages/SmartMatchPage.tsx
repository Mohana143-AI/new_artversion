import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/FormControls';
import { ResilientImage } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { computeSmartMatches } from '../services/smartMatch';

export function SmartMatchPage() {
  const { creators, categories } = useMarketplace();
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat_digital');
  const [budget, setBudget] = useState('10000');
  const [preferredStyle, setPreferredStyle] = useState('Minimalist');
  const [deadlineDays, setDeadlineDays] = useState('14');
  const [requirements, setRequirements] = useState(
    'Editorial charcoal or luxury print finish suitable for framing.'
  );
  const [hasSearched, setHasSearched] = useState(true);

  const results = useMemo(() => {
    return computeSmartMatches(creators, {
      categoryId,
      budget: Number(budget) || 5000,
      preferredStyle,
      deadlineDays: Number(deadlineDays) || 10,
      requirements,
    });
  }, [creators, categoryId, budget, preferredStyle, deadlineDays, requirements]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#FF4FA3]">
            <Sparkles className="h-4 w-4" />
            <span>Rule-Based Compatibility Engine</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Smart Art Match</h1>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Tell us your category, budget, aesthetic style, and timeline. We score every creator
            transparently using specialty alignment, budget range, availability, and verified ratings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4"
          >
            <Select
              label="Creative Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Target Budget (INR)"
                type="number"
                min={1000}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
              <Input
                label="Deadline (Days)"
                type="number"
                min={2}
                value={deadlineDays}
                onChange={(e) => setDeadlineDays(e.target.value)}
              />
            </div>
            <Select
              label="Preferred Style"
              value={preferredStyle}
              onChange={(e) => setPreferredStyle(e.target.value)}
              options={[
                { value: 'Minimalist', label: 'Minimalist' },
                { value: 'Editorial', label: 'Editorial' },
                { value: 'Luxury', label: 'Luxury / Foil Print' },
                { value: 'Tactile', label: 'Tactile / Handcrafted' },
                { value: 'Architectural', label: 'Architectural / Sculptural' },
              ]}
            />
            <Textarea
              label="Project Requirements"
              rows={3}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Describe dimensions, subject, mood, or usage..."
            />
            <Button type="submit" className="w-full" size="lg">
              Update Creator Matches
            </Button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-semibold text-white">
              {hasSearched ? `Ranked Creator Recommendations (${results.length})` : 'Matches'}
            </h2>
            {results.map((item, idx) => (
              <div
                key={item.creator.id}
                className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 flex flex-col sm:flex-row gap-5 justify-between"
              >
                <div className="flex gap-4 min-w-0">
                  <div className="h-16 w-16 rounded-xl overflow-hidden border border-[#2A2A35] shrink-0 bg-[#12121A]">
                    <ResilientImage
                      src={item.creator.avatarUrl}
                      alt={item.creator.displayName}
                      fallbackTitle={item.creator.displayName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-[#FF4FA3] tabular-nums">
                        #{idx + 1} · {item.matchPercentage}% Match
                      </span>
                      <span aria-hidden="true" className="text-[#71717A]">·</span>
                      <span className="text-xs text-[#A1A1AA]">{item.creator.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/creators/${item.creator.id}`}
                        className="text-lg font-semibold text-white hover:text-[#FF75B8] transition-colors"
                      >
                        {item.creator.displayName}
                      </Link>
                      {item.creator.isVerified && <BadgeCheck className="h-4 w-4 text-[#FF4FA3]" />}
                    </div>
                    <ul className="space-y-1">
                      {item.reasons.map((reason) => (
                        <li key={reason} className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E] shrink-0" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex sm:flex-col justify-between sm:items-end gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#2A2A35]">
                  <div className="sm:text-right">
                    <p className="text-[11px] text-[#71717A]">Range</p>
                    <p className="font-mono text-xs text-white tabular-nums">
                      ₹{item.creator.minBudget.toLocaleString('en-IN')}–₹
                      {item.creator.maxBudget.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <Link to={`/requests/new?creatorId=${item.creator.id}`}>
                    <Button size="sm">Send Brief</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
