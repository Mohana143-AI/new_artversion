import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Heart, Menu, Search, X } from 'lucide-react';
import { useMarketplace } from '../../contexts/MarketplaceContext';
import { Button } from '../ui/Button';

export function Navbar() {
  const { currentUser, unreadCount, wishlists } = useMarketplace();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navLinks = [
    { label: 'Explore', to: '/explore' },
    { label: 'Categories', to: '/categories' },
    { label: 'Creators', to: '/creators' },
    { label: 'Smart Match', to: '/smart-match' },
    { label: 'About', to: '/about' },
  ];

  const dashboardRoute =
    currentUser?.role === 'admin'
      ? '/dashboard/admin'
      : currentUser?.role === 'creator'
        ? '/dashboard/creator'
        : '/dashboard/customer';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#0B0B0F]/95 backdrop-blur-md border-b border-[#2A2A35]">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Emblem + Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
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

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  active
                    ? 'text-white border-[#FF4FA3]'
                    : 'text-[#A1A1AA] border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Compact Actions + Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search artworks and creators"
            className="h-10 w-10 rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24] transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>

          {currentUser && (
            <>
              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative h-10 w-10 rounded-lg hidden sm:flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24] transition-colors"
              >
                <Heart className="h-4 w-4" />
                {wishlists.filter((w) => w.userId === currentUser.uid).length > 0 && (
                  <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#FF4FA3]" />
                )}
              </Link>

              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative h-10 w-10 rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24] transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF4FA3] text-[10px] font-mono font-semibold text-white flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </>
          )}

          {currentUser ? (
            <Link to={dashboardRoute} className="hidden sm:block">
              <Button size="sm">Dashboard</Button>
            </Link>
          ) : (
            <Link to="/login" className="hidden sm:block">
              <Button size="sm">Sign In</Button>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden h-10 w-10 rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-b border-[#2A2A35] bg-[#12121A] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="mx-auto max-w-2xl flex items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search portraits, ceramics, brand identity, or creators..."
              autoFocus
              className="flex-1 h-10 rounded-lg bg-[#0B0B0F] border border-[#2A2A35] px-3.5 text-sm text-white placeholder-[#71717A] focus:border-[#FF4FA3] focus:outline-none"
            />
            <Button type="submit" size="sm">
              Search
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setSearchOpen(false)}>
              Close
            </Button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-[#2A2A35] bg-[#12121A] px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#2A2A35] flex items-center gap-2">
            {currentUser ? (
              <Link to={dashboardRoute} onClick={() => setMobileMenuOpen(false)} className="w-full">
                <Button className="w-full" size="sm">
                  Go to Dashboard ({currentUser.role})
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1">
                  <Button variant="secondary" className="w-full" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="flex-1">
                  <Button className="w-full" size="sm">
                    Join ArtVerse
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
