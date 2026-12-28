import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, FileText, Home, Package, User } from 'lucide-react';
import { useMarketplace } from '../../contexts/MarketplaceContext';

export function MobileBottomNav() {
  const { currentUser } = useMarketplace();
  const location = useLocation();

  const dashboardRoute =
    currentUser?.role === 'admin'
      ? '/dashboard/admin'
      : currentUser?.role === 'creator'
        ? '/dashboard/creator'
        : currentUser
          ? '/dashboard/customer'
          : '/login';

  const items = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'Explore', to: '/explore', icon: Compass },
    { label: 'Quotes', to: '/quotations', icon: FileText },
    { label: 'Orders', to: '/orders', icon: Package },
    { label: currentUser ? 'Studio' : 'Sign In', to: dashboardRoute, icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[#0B0B0F]/95 backdrop-blur-md border-t border-[#2A2A35] grid grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = location.pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium min-h-[44px] ${
              active ? 'text-[#FF4FA3]' : 'text-[#A1A1AA]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
