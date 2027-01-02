import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { ResilientImage } from '../components/ui/StateViews';
import { ArtworkCard } from '../components/marketplace/ArtworkCard';
import { CreatorCard } from '../components/marketplace/CreatorCard';
import { CategoryCard } from '../components/marketplace/CategoryCard';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { ARTVERSE_IMAGES } from '../data/catalog';

export function LandingPage() {
  const { artworks, categories, creators, reviews } = useMarketplace();
  const featuredArtworks = artworks.filter((a) => a.isFeatured).slice(0, 3);
  const popularCategories = categories.filter((c) => c.isActive).slice(0, 3);
  const featuredCreators = creators.slice(0, 3);

  return (
    <AppShell>
      {/* Editorial Split Hero */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-6">
              <p className="text-sm font-medium text-[#F78CCB]">
                Curated Creative Commissions · Web & Android
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-white">
                Commission bespoke art from verified independent creators.
              </h1>
              <p className="text-base sm:text-lg text-[#A1A1AA] max-w-xl leading-relaxed">
                Explore original portfolios, submit custom project briefs, review structured
                milestone quotations, and pay safely via verified Razorpay checkout.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/explore">
                  <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Explore Artworks
                  </Button>
                </Link>
                <Link to="/smart-match">
                  <Button variant="secondary" size="lg" leftIcon={<Sparkles className="h-4 w-4 text-[#FF4FA3]" />}>
                    Try Smart Art Match
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#2A2A35]">
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">150+</p>
                <p className="text-xs text-[#A1A1AA] mt-1">Curated Portfolio Works</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">4.9★</p>
                <p className="text-xs text-[#A1A1AA] mt-1">Verified Delivery Rating</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">100%</p>
                <p className="text-xs text-[#A1A1AA] mt-1">Milestone-Tracked Quotes</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] lg:min-h-[480px] rounded-xl overflow-hidden border border-[#2A2A35] bg-[#12121A] relative">
              <ResilientImage
                src={ARTVERSE_IMAGES.heroAtelier}
                alt="Independent artist crafting sculptural rose-gold and obsidian work inside ArtVerse studio"
                fallbackTitle="ArtVerse Studio Showcase"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6">
                <p className="text-xs text-[#F78CCB]">Featured Studio Commission</p>
                <p className="text-base font-semibold text-white mt-0.5">
                  Atelier Rose Sculptural Study · Kavya Natarajan
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Artworks */}
      <section className="border-t border-[#2A2A35] bg-[#12121A]/50">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Featured Artworks
              </h2>
              <p className="text-sm text-[#A1A1AA] mt-1">
                Ready-to-collect pieces and reference works open for custom commissions.
              </p>
            </div>
            <Link to="/explore" className="text-sm font-medium text-[#FF4FA3] hover:text-[#FF75B8] inline-flex items-center gap-1.5 whitespace-nowrap">
              <span>Browse full catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredArtworks.map((art) => (
              <ArtworkCard key={art.id} artwork={art} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="border-t border-[#2A2A35]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Popular Categories
              </h2>
              <p className="text-sm text-[#A1A1AA] mt-1">
                Discover specialized makers across digital, print, ceramic, and sculptural disciplines.
              </p>
            </div>
            <Link to="/categories" className="text-sm font-medium text-[#FF4FA3] hover:text-[#FF75B8] inline-flex items-center gap-1.5 whitespace-nowrap">
              <span>View all categories</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {popularCategories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="border-t border-[#2A2A35] bg-[#12121A]/50">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Featured Creators
              </h2>
              <p className="text-sm text-[#A1A1AA] mt-1">
                Collaborate directly with independent studios vetted for quality and on-time delivery.
              </p>
            </div>
            <Link to="/creators" className="text-sm font-medium text-[#FF4FA3] hover:text-[#FF75B8] inline-flex items-center gap-1.5 whitespace-nowrap">
              <span>All creators</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCreators.map((cr) => (
              <CreatorCard key={cr.id} creator={cr} />
            ))}
          </div>
        </div>
      </section>

      {/* How ArtVerse Works & Smart Art Match */}
      <section className="border-t border-[#2A2A35]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              How Custom Commissions Work
            </h2>
            <div className="divide-y divide-[#2A2A35] border-y border-[#2A2A35]">
              <div className="py-5 flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#FF4FA3] tabular-nums">01</span>
                <div>
                  <h3 className="text-base font-semibold text-white">Send Your Project Brief</h3>
                  <p className="text-sm text-[#A1A1AA] mt-1 leading-relaxed">
                    Choose a creator or run Smart Art Match, set your budget and deadline, and attach reference imagery.
                  </p>
                </div>
              </div>
              <div className="py-5 flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#FF4FA3] tabular-nums">02</span>
                <div>
                  <h3 className="text-base font-semibold text-white">Review Milestone Quotations</h3>
                  <p className="text-sm text-[#A1A1AA] mt-1 leading-relaxed">
                    Receive an itemized quote with delivery timeline and milestones. Accept, decline, or request revisions transparently.
                  </p>
                </div>
              </div>
              <div className="py-5 flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#FF4FA3] tabular-nums">03</span>
                <div>
                  <h3 className="text-base font-semibold text-white">Pay Safely & Track Progress</h3>
                  <p className="text-sm text-[#A1A1AA] mt-1 leading-relaxed">
                    Complete Razorpay server-verified payment, view studio progress photos at each milestone, and confirm final delivery.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-[#FF4FA3]">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-semibold">Smart Art Match</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-white">
              Unsure which studio fits your budget and style?
            </h3>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Enter your category, target budget, aesthetic style, and deadline. Our transparent
              rule-based matching engine ranks compatible creators based on specialty, pricing range,
              availability, and verified ratings.
            </p>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E] shrink-0" />
                <span>Matches category, style tags, and turnaround SLA</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E] shrink-0" />
                <span>Displays exact compatibility reasons for every match</span>
              </li>
            </ul>
            <Link to="/smart-match" className="block pt-2">
              <Button className="w-full">Launch Smart Art Match</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-[#2A2A35] bg-[#12121A]/50">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Verified Commission Stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.slice(0, 2).map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4"
              >
                <p className="text-base text-white leading-relaxed">“{rev.comment}”</p>
                <div className="flex items-center justify-between pt-3 border-t border-[#2A2A35] text-xs text-[#A1A1AA]">
                  <span>
                    <strong className="text-white font-medium">{rev.customerName}</strong> · Commissioned {rev.creatorName}
                  </span>
                  <span className="font-mono text-[#FF4FA3] tabular-nums">{rev.rating}.0 ★</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
