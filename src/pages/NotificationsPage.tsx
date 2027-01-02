import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';

export function NotificationsPage() {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead } =
    useMarketplace();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (!currentUser) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Sign In Required"
            message="Please sign in to view your ArtVerse activity notifications."
            onRetry={() => (window.location.href = '/login')}
          />
        </div>
      </AppShell>
    );
  }

  const mine = notifications
    .filter((n) => n.userId === currentUser.uid)
    .filter((n) => (filter === 'unread' ? !n.isRead : true));

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-6 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A35] pb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Notifications</h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Persistent updates for requests, quotations, verified payments, and deliveries.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CheckCheck className="h-4 w-4" />}
            onClick={() => void markAllNotificationsRead()}
          >
            Mark All Read
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium ${
              filter === 'all'
                ? 'bg-[#FF4FA3] text-white'
                : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
            }`}
          >
            All Activity
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium ${
              filter === 'unread'
                ? 'bg-[#FF4FA3] text-white'
                : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
            }`}
          >
            Unread Only
          </button>
        </div>

        {mine.length === 0 ? (
          <EmptyState
            title="You are all caught up"
            description="New quotation, payment, and milestone alerts will appear here automatically."
          />
        ) : (
          <div className="divide-y divide-[#2A2A35] rounded-xl bg-[#1A1A24] border border-[#2A2A35]">
            {mine.map((n) => (
              <div
                key={n.id}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 ${
                  !n.isRead ? 'bg-[#FF4FA3]/[0.04]' : ''
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`mt-1 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                      !n.isRead
                        ? 'bg-[#FF4FA3]/15 text-[#FF4FA3]'
                        : 'bg-[#12121A] text-[#71717A]'
                    }`}
                  >
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">{n.title}</p>
                      {!n.isRead && (
                        <span className="text-[11px] font-medium text-[#FF4FA3]">Unread</span>
                      )}
                    </div>
                    <p className="text-sm text-[#A1A1AA] leading-relaxed">{n.message}</p>
                    <p className="text-xs text-[#71717A] tabular-nums">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={n.linkTo}
                    onClick={() => void markNotificationRead(n.id)}
                    className="text-xs font-medium text-[#FF4FA3] hover:text-[#FF75B8] whitespace-nowrap"
                  >
                    Open →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
