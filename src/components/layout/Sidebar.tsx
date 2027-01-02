import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  FileText,
  FolderKanban,
  Heart,
  LayoutDashboard,
  LogOut,
  Package,
  Palette,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useMarketplace } from '../../contexts/MarketplaceContext';

export function Sidebar() {
  const { currentUser, unreadCount, logout } = useMarketplace();
  const location = useLocation();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const customerLinks = [
    { label: 'Dashboard', to: '/dashboard/customer', icon: LayoutDashboard },
    { label: 'Smart Art Match', to: '/smart-match', icon: Sparkles },
    { label: 'New Request', to: '/requests/new', icon: PlusCircle },
    { label: 'Quotations', to: '/quotations', icon: FileText },
    { label: 'Orders & Tracking', to: '/orders', icon: Package },
    { label: 'Wishlist', to: '/wishlist', icon: Heart },
  ];

  const creatorLinks = [
    { label: 'Creator Studio', to: '/dashboard/creator', icon: LayoutDashboard },
    { label: 'My Portfolio', to: '/creator/portfolio', icon: Palette },
    { label: 'Requests & Quotes', to: '/quotations', icon: FileText },
    { label: 'Active Orders', to: '/orders', icon: Package },
    { label: 'Reviews', to: '/reviews', icon: Star },
  ];

  const adminLinks = [
    { label: 'Admin Overview', to: '/dashboard/admin', icon: ShieldCheck },
    { label: 'All Orders', to: '/orders', icon: Package },
    { label: 'Categories', to: '/categories', icon: FolderKanban },
    { label: 'Reviews & Safety', to: '/reviews', icon: Star },
  ];

  const roleLinks =
    currentUser.role === 'admin'
      ? adminLinks
      : currentUser.role === 'creator'
        ? creatorLinks
        : customerLinks;

  const commonLinks = [
    {
      label: unreadCount > 0 ? `Notifications (${unreadCount})` : 'Notifications',
      to: '/notifications',
      icon: Bell,
    },
    { label: 'Reviews', to: '/reviews', icon: Star },
    { label: 'Settings', to: '/settings', icon: Settings },
  ].filter((item, idx, arr) => !roleLinks.some((r) => r.to === item.to) && arr.indexOf(item) === idx);

  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-[#2A2A35] bg-[#12121A] min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-6">
        <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-3.5">
          <p className="text-xs text-[#71717A] capitalize">{currentUser.role} Account</p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">{currentUser.name}</p>
          <p className="text-xs text-[#A1A1AA] truncate">{currentUser.email}</p>
        </div>

        <nav className="space-y-1">
          {roleLinks.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FF4FA3]/15 text-[#FF75B8] border border-[#FF4FA3]/30'
                    : 'text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[#2A2A35] space-y-1">
          {commonLinks.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FF4FA3]/15 text-[#FF75B8] border border-[#FF4FA3]/30'
                    : 'text-[#A1A1AA] hover:text-white hover:bg-[#1A1A24]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#A1A1AA] hover:text-[#EF4444] hover:bg-[#1A1A24] transition-colors w-full text-left"
      >
        <LogOut className="h-4 w-4 shrink-0" />
        <span>Sign Out</span>
      </button>
    </aside>
  );
}
