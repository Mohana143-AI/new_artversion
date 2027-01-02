import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { ResilientImage } from '../components/ui/StateViews';
import { ARTVERSE_IMAGES } from '../data/catalog';

export function AboutPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-medium text-[#FF4FA3]">About ArtVerse</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              Built for bespoke commissions, transparent pricing, and real studio accountability.
            </h1>
            <p className="text-base text-[#A1A1AA] leading-relaxed">
              ArtVerse bridges independent artists, ceramicists, brand designers, and sculptors with
              clients who value original craft. Instead of vague chat quotes, every project follows a
              structured request, milestone quotation, and verified checkout pipeline.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/explore">
                <Button>Explore Catalog</Button>
              </Link>
              <Link to="/signup">
                <Button variant="secondary">Join as Creator</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] rounded-xl overflow-hidden border border-[#2A2A35] bg-[#12121A]">
            <ResilientImage
              src={ARTVERSE_IMAGES.heroAtelier}
              alt="ArtVerse independent creative studio"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#2A2A35] pt-12">
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <ShieldCheck className="h-6 w-6 text-[#FF4FA3]" />
            <h2 className="text-lg font-semibold text-white">Verified Payments</h2>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Every commission payment is verified server-side via Razorpay HMAC signatures before
              order milestones unlock.
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <CheckCircle2 className="h-6 w-6 text-[#FF4FA3]" />
            <h2 className="text-lg font-semibold text-white">Milestone Progress</h2>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Creators share sketch, mid-stage, and final studio photos at each milestone so clients
              never guess where their order stands.
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-3">
            <Sparkles className="h-6 w-6 text-[#FF4FA3]" />
            <h2 className="text-lg font-semibold text-white">Unified Web & Android</h2>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Clients and creators collaborate seamlessly across desktop browsers and our companion
              Android application backed by a single shared database.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
