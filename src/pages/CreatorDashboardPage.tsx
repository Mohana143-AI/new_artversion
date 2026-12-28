import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Palette, PlusCircle } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function CreatorDashboardPage() {
  const { currentUser, isFirebaseAuthenticated, creators, artworks, requests, orders } =
    useMarketplace();

  if (!currentUser || (currentUser.role !== 'creator' && currentUser.role !== 'admin')) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Creator Access Only"
            message="Switch to a Creator account from the Sign In page to open the Creator Studio."
            onRetry={() => (window.location.href = '/login')}
          />
        </div>
      </AppShell>
    );
  }

  const creatorProfile =
    creators.find((c) => c.userId === currentUser.uid) ||
    (!isFirebaseAuthenticated ? creators[0] : undefined);
  const myArtworks = creatorProfile
    ? artworks.filter((a) => a.creatorId === creatorProfile.id || a.ownerUid === currentUser.uid)
    : [];
  const incomingRequests = creatorProfile
    ? requests.filter((r) => r.creatorId === creatorProfile.id || r.creatorUid === currentUser.uid)
    : [];
  const myOrders = creatorProfile
    ? orders.filter((o) => o.creatorId === creatorProfile.id || o.creatorUid === currentUser.uid)
    : [];
  const totalRevenue = myOrders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A35] pb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Creator Studio — {creatorProfile?.displayName || currentUser.name}
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Manage incoming custom briefs, send milestone quotes, and update active deliveries.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/creator/portfolio">
              <Button variant="secondary" leftIcon={<Palette className="h-4 w-4" />}>
                Manage Portfolio
              </Button>
            </Link>
            <Link to="/quotations">
              <Button leftIcon={<PlusCircle className="h-4 w-4" />}>Review Requests</Button>
            </Link>
          </div>
        </div>

        {/* Analytics KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Incoming Requests</p>
            <p className="font-mono text-2xl font-bold text-[#FF4FA3] tabular-nums mt-1">
              {incomingRequests.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Active Orders</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums mt-1">
              {myOrders.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Portfolio Works</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums mt-1">
              {myArtworks.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Verified Earnings</p>
            <p className="font-mono text-2xl font-bold text-[#22C55E] tabular-nums mt-1">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Incoming Custom Requests</h2>
              <Link to="/quotations" className="text-xs text-[#FF4FA3] hover:text-[#FF75B8] inline-flex items-center gap-1">
                <span>Send quotations</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {incomingRequests.length === 0 ? (
              <EmptyState
                title="No incoming briefs yet"
                description="Keep your portfolio updated and availability active to receive custom commission requests."
              />
            ) : (
              <div className="divide-y divide-[#2A2A35]">
                {incomingRequests.map((req) => (
                  <div key={req.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{req.title}</p>
                      <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
                        {req.customerName} · Due {req.deadline}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-mono text-sm font-semibold text-white tabular-nums">
                        ₹{req.budget.toLocaleString('en-IN')}
                      </p>
                      <StatusBadge status={req.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Orders to Deliver</h2>
              <Link to="/orders" className="text-xs text-[#FF4FA3] hover:text-[#FF75B8] inline-flex items-center gap-1">
                <span>Manage milestones</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {myOrders.length === 0 ? (
              <EmptyState
                title="No active orders"
                description="Once a customer accepts your quotation and completes payment, the order appears here."
              />
            ) : (
              <div className="divide-y divide-[#2A2A35]">
                {myOrders.map((ord) => (
                  <Link
                    key={ord.id}
                    to={`/orders/${ord.id}`}
                    className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#22222D]/50 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{ord.title}</p>
                      <p className="text-xs text-[#A1A1AA] mt-0.5">Customer: {ord.customerName}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-mono text-sm font-semibold text-white tabular-nums">
                        ₹{ord.totalAmount.toLocaleString('en-IN')}
                      </p>
                      <StatusBadge status={ord.orderStatus} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
