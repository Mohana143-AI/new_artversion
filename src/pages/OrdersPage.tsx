import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function OrdersPage() {
  const { currentUser, creators, orders } = useMarketplace();
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'delivered'>('all');

  if (!currentUser) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Sign In Required"
            message="Sign in to track your orders and milestone progress."
            onRetry={() => (window.location.href = '/login')}
          />
        </div>
      </AppShell>
    );
  }

  const creatorProfile = creators.find((c) => c.userId === currentUser.uid);

  const visibleOrders = orders
    .filter((o) => {
      if (currentUser.role === 'admin') return true;
      if (currentUser.role === 'creator') return o.creatorId === creatorProfile?.id;
      return o.customerId === currentUser.uid;
    })
    .filter((o) => {
      if (filter === 'all') return true;
      return o.orderStatus === filter;
    });

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A35] pb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Orders & Commissions
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Track milestones, review studio progress photos, and confirm final delivery.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(['all', 'in_progress', 'delivered'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  filter === status
                    ? 'bg-[#FF4FA3] text-white'
                    : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <EmptyState
            title="No matching orders"
            description="Orders are automatically created after you accept a quotation and verify payment."
            actionLabel="View Quotations"
            onAction={() => (window.location.href = '/quotations')}
          />
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((ord) => {
              const completedCount = ord.milestones.filter((m) => m.status === 'completed').length;
              return (
                <Link
                  key={ord.id}
                  to={`/orders/${ord.id}`}
                  className="block rounded-xl bg-[#1A1A24] border border-[#2A2A35] hover:border-[#FF4FA3]/50 p-5 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                        <span className="font-mono text-[#F78CCB]">{ord.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ord.creatorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {completedCount}/{ord.milestones.length} milestones complete
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-white truncate">{ord.title}</h3>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
                      <div className="text-left md:text-right space-y-1">
                        <p className="font-mono text-lg font-bold text-white tabular-nums">
                          ₹{ord.totalAmount.toLocaleString('en-IN')}
                        </p>
                        <StatusBadge status={ord.orderStatus} />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#71717A]" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
