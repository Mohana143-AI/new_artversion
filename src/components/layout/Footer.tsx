import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[#2A2A35] bg-[#0B0B0F] pb-20 lg:pb-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 font-display text-xl font-bold text-white">
              <img
                src="/src/assets/images/artverse_brand_logo_1796542394930.jpg"
                alt="ArtVerse logo"
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-lg object-cover border border-[#2A2A35]"
              />
              <span>
                Art<span className="text-[#FF4FA3]">Verse</span>
              </span>
            </Link>
            <p className="text-sm text-[#A1A1AA] max-w-md leading-relaxed">
              Curated marketplace connecting collectors, founders, and families with verified artists
              for custom commissions, transparent quotations, and milestone-tracked delivery.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">Marketplace</h4>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li><Link to="/explore" className="hover:text-[#FF75B8] transition-colors">Explore Artworks</Link></li>
              <li><Link to="/categories" className="hover:text-[#FF75B8] transition-colors">Browse Categories</Link></li>
              <li><Link to="/creators" className="hover:text-[#FF75B8] transition-colors">Verified Creators</Link></li>
              <li><Link to="/smart-match" className="hover:text-[#FF75B8] transition-colors">Smart Art Match</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li><Link to="/about" className="hover:text-[#FF75B8] transition-colors">About ArtVerse</Link></li>
              <li><Link to="/contact" className="hover:text-[#FF75B8] transition-colors">Contact & Support</Link></li>
              <li><Link to="/privacy" className="hover:text-[#FF75B8] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#FF75B8] transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#2A2A35] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>© {new Date().getFullYear()} ArtVerse Creative Marketplace. Built for independent makers.</p>
          <div className="flex items-center gap-4">
            <a
              href="/api/brand/logo/download"
              download="artverse-logo.jpg"
              className="text-[#FF4FA3] hover:text-[#FF75B8] transition-colors font-medium"
            >
              Download Logo (.jpg)
            </a>
            <span aria-hidden="true">·</span>
            <p>Web & Android Unified Platform · Razorpay Verified Checkout</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
