import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PlusCircle, Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function CustomerDashboardPage() {
  const { currentUser, requests, quotations, orders, wishlists } = useMarketplace();

  if (!currentUser) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Authentication Required"
            message="Please sign in as a Customer to view your commission dashboard."
            onRetry={() => (window.location.href = '/login')}
          />
        </div>
      </AppShell>
    );
  }

  const myRequests = requests.filter((r) => r.customerId === currentUser.uid);
  const myQuotes = quotations.filter((q) => q.customerId === currentUser.uid);
  const myOrders = orders.filter((o) => o.customerId === currentUser.uid);
  const myWishlistCount = wishlists.filter((w) => w.userId === currentUser.uid).length;

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A35] pb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Welcome back, {currentUser.name}
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Track your custom briefs, review incoming quotations, and monitor active commissions.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/smart-match">
              <Button variant="secondary" leftIcon={<Sparkles className="h-4 w-4 text-[#FF4FA3]" />}>
                Smart Match
              </Button>
            </Link>
            <Link to="/requests/new">
              <Button leftIcon={<PlusCircle className="h-4 w-4" />}>New Request</Button>
            </Link>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Custom Requests</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums mt-1">
              {myRequests.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Pending Quotations</p>
            <p className="font-mono text-2xl font-bold text-[#FF4FA3] tabular-nums mt-1">
              {myQuotes.filter((q) => q.status === 'sent').length}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Active Orders</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums mt-1">
              {myOrders.filter((o) => o.orderStatus !== 'delivered').length}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Wishlist Items</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums mt-1">
              {myWishlistCount}
            </p>
          </div>
        </div>

        {/* Pending Quotations & Active Orders */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Recent Quotations</h2>
              <Link to="/quotations" className="text-xs text-[#FF4FA3] hover:text-[#FF75B8] inline-flex items-center gap-1">
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {myQuotes.length === 0 ? (
              <EmptyState
                title="No quotations yet"
                description="Send a custom request to any verified creator to receive structured milestone quotes."
              />
            ) : (
              <div className="divide-y divide-[#2A2A35]">
                {myQuotes.slice(0, 4).map((q) => (
                  <div key={q.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{q.requestTitle}</p>
                      <p className="text-xs text-[#A1A1AA] mt-0.5">
                        {q.creatorName} · {q.estimatedDays} days · v{q.version}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-mono text-sm font-semibold text-white tabular-nums">
                        ₹{q.amount.toLocaleString('en-IN')}
                      </p>
                      <StatusBadge status={q.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Active Commission Orders</h2>
              <Link to="/orders" className="text-xs text-[#FF4FA3] hover:text-[#FF75B8] inline-flex items-center gap-1">
                <span>Track orders</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {myOrders.length === 0 ? (
              <EmptyState
                title="No active orders"
                description="Accept a creator quotation and complete payment to track live milestones here."
              />
            ) : (
              <div className="divide-y divide-[#2A2A35]">
                {myOrders.slice(0, 4).map((ord) => {
                  const doneCount = ord.milestones.filter((m) => m.status === 'completed').length;
                  return (
                    <Link
                      key={ord.id}
                      to={`/orders/${ord.id}`}
                      className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#22222D]/50 px-2 -mx-2 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{ord.title}</p>
                        <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
                          {ord.creatorName} · {doneCount}/{ord.milestones.length} milestones
                        </p>
                      </div>
                      <div className="text-right shrink-0 space-y-1">
                        <p className="font-mono text-sm font-semibold text-white tabular-nums">
                          ₹{ord.totalAmount.toLocaleString('en-IN')}
                        </p>
                        <StatusBadge status={ord.orderStatus} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
