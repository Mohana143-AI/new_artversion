import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Star } from 'lucide-react';
import type { CreatorProfile } from '../../types/artverse';
import { ResilientImage } from '../ui/StateViews';
import { Button } from '../ui/Button';

export function CreatorCard({ creator }: { creator: CreatorProfile }) {
  return (
    <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 flex flex-col justify-between gap-4 transition-colors hover:border-[#FF4FA3]/40">
      <div className="space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="h-14 w-14 rounded-xl overflow-hidden border border-[#2A2A35] shrink-0 bg-[#12121A]">
            <ResilientImage
              src={creator.avatarUrl}
              alt={creator.displayName}
              fallbackTitle={creator.displayName}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Link
                to={`/creators/${creator.id}`}
                className="text-base font-semibold text-white hover:text-[#FF75B8] transition-colors truncate"
              >
                {creator.displayName}
              </Link>
              {creator.isVerified && (
                <BadgeCheck className="h-4 w-4 text-[#FF4FA3] shrink-0" aria-label="Verified Creator" />
              )}
            </div>
            <p className="text-xs text-[#A1A1AA] truncate mt-0.5">{creator.specialty}</p>
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA] mt-1.5">
              <span className="inline-flex items-center gap-1 text-white font-medium tabular-nums">
                <Star className="h-3.5 w-3.5 text-[#FF4FA3] fill-[#FF4FA3]" />
                {creator.ratingAvg.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{creator.reviewCount} reviews</span>
              <span aria-hidden="true">·</span>
              <span>{creator.location}</span>
            </div>
          </div>
        </div>

        <p className="text-sm text-[#A1A1AA] line-clamp-2 leading-relaxed">{creator.bio}</p>
      </div>

      <div className="pt-3 border-t border-[#2A2A35] flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-[#71717A]">Commission Range</p>
          <p className="font-mono text-xs font-medium text-white tabular-nums">
            ₹{creator.minBudget.toLocaleString('en-IN')} – ₹{creator.maxBudget.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/creators/${creator.id}`}>
            <Button variant="secondary" size="sm">
              Profile
            </Button>
          </Link>
          <Link to={`/requests/new?creatorId=${creator.id}`}>
            <Button size="sm">Request</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
