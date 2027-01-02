import React, { useState } from 'react';
import { BadgeCheck, Plus } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormControls';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ErrorState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

type AdminTab = 'creators' | 'users' | 'categories' | 'transactions' | 'reports';

export function AdminDashboardPage() {
  const {
    currentUser,
    users,
    creators,
    categories,
    orders,
    payments,
    reports,
    toggleCreatorVerification,
    toggleUserActive,
    addCategory,
    toggleCategoryActive,
    updateReportStatus,
  } = useMarketplace();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('creators');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catBudget, setCatBudget] = useState('5000');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Admin Authorization Required"
            message="Only authorized ArtVerse administrators can access platform moderation and analytics."
            onRetry={() => (window.location.href = '/login')}
          />
        </div>
      </AppShell>
    );
  }

  const totalVolume = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await addCategory({
        name: catName.trim(),
        description: catDesc.trim() || 'Curated creative category.',
        startingBudget: Number(catBudget) || 4000,
        accentLabel: 'Curated Discipline',
      });
      setCatName('');
      setCatDesc('');
      showToast('Category created', `${catName.trim()} added to marketplace.`, 'success');
    } catch (err) {
      showToast('Action failed', err instanceof Error ? err.message : 'Unable to add category.', 'error');
    }
  };

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-8">
        <div className="border-b border-[#2A2A35] pb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Admin Operations & Trust Console
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Verify creators, manage categories, monitor verified transactions, and resolve reports.
          </p>
        </div>

        {/* Platform Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Registered Users</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums mt-1">{users.length}</p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Verified Creators</p>
            <p className="font-mono text-2xl font-bold text-[#FF4FA3] tabular-nums mt-1">
              {creators.filter((c) => c.isVerified).length}/{creators.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Verified Volume</p>
            <p className="font-mono text-2xl font-bold text-[#22C55E] tabular-nums mt-1">
              ₹{totalVolume.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5">
            <p className="text-xs text-[#A1A1AA]">Open Reports</p>
            <p className="font-mono text-2xl font-bold text-[#F59E0B] tabular-nums mt-1">
              {reports.filter((r) => r.status === 'open').length}
            </p>
          </div>
        </div>

        {/* Segmented Admin Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: 'creators', label: 'Creator Verification' },
              { id: 'users', label: 'User Management' },
              { id: 'categories', label: 'Categories' },
              { id: 'transactions', label: 'Orders & Payments' },
              { id: 'reports', label: 'Reports & Complaints' },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                tab === item.id
                  ? 'bg-[#FF4FA3] text-white'
                  : 'bg-[#1A1A24] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'creators' && (
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#2A2A35] text-xs text-[#A1A1AA]">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Studio</th>
                    <th className="px-5 py-3.5 font-medium">Specialty</th>
                    <th className="px-5 py-3.5 font-medium">Location</th>
                    <th className="px-5 py-3.5 font-medium">Verification</th>
                    <th className="px-5 py-3.5 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2A35]">
                  {creators.map((cr) => (
                    <tr key={cr.id} className="hover:bg-[#22222D]/40">
                      <td className="px-5 py-3.5 font-medium text-white flex items-center gap-1.5">
                        <span>{cr.displayName}</span>
                        {cr.isVerified && <BadgeCheck className="h-4 w-4 text-[#FF4FA3]" />}
                      </td>
                      <td className="px-5 py-3.5 text-[#A1A1AA]">{cr.specialty}</td>
                      <td className="px-5 py-3.5 text-[#A1A1AA]">{cr.location}</td>
                      <td className="px-5 py-3.5">
                        <span className={cr.isVerified ? 'text-[#22C55E]' : 'text-[#F59E0B]'}>
                          {cr.isVerified ? 'Verified' : 'Pending Review'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant={cr.isVerified ? 'secondary' : 'primary'}
                          onClick={() => {
                            void toggleCreatorVerification(cr.id)
                              .then(() =>
                                showToast(
                                  cr.isVerified ? 'Verification revoked' : 'Creator verified',
                                  cr.displayName,
                                  'info'
                                )
                              )
                              .catch((err) =>
                                showToast(
                                  'Update failed',
                                  err instanceof Error ? err.message : 'Admin permission required.',
                                  'error'
                                )
                              );
                          }}
                        >
                          {cr.isVerified ? 'Revoke' : 'Verify Studio'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#2A2A35] text-xs text-[#A1A1AA]">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Name</th>
                    <th className="px-5 py-3.5 font-medium">Email</th>
                    <th className="px-5 py-3.5 font-medium">Role</th>
                    <th className="px-5 py-3.5 font-medium">Account Status</th>
                    <th className="px-5 py-3.5 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2A35]">
                  {users.map((u) => (
                    <tr key={u.uid} className="hover:bg-[#22222D]/40">
                      <td className="px-5 py-3.5 font-medium text-white">{u.name}</td>
                      <td className="px-5 py-3.5 text-[#A1A1AA] font-mono text-xs">{u.email}</td>
                      <td className="px-5 py-3.5 capitalize text-[#F78CCB]">{u.role}</td>
                      <td className="px-5 py-3.5">
                        <span className={u.isActive ? 'text-[#22C55E]' : 'text-[#EF4444]'}>
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant={u.isActive ? 'danger' : 'secondary'}
                          disabled={u.uid === currentUser.uid}
                          onClick={() => void toggleUserActive(u.uid)}
                        >
                          {u.isActive ? 'Suspend' : 'Reactivate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={(e) => void handleAddCategory(e)}
              className="lg:col-span-4 rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 space-y-4"
            >
              <h2 className="text-base font-semibold text-white">Add Marketplace Category</h2>
              <Input
                label="Category Name"
                placeholder="e.g., Architectural Murals"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                required
              />
              <Input
                label="Short Description"
                placeholder="Bespoke wall murals and studio frescoes"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
              />
              <Input
                label="Starting Budget (INR)"
                type="number"
                value={catBudget}
                onChange={(e) => setCatBudget(e.target.value)}
              />
              <Button type="submit" className="w-full" leftIcon={<Plus className="h-4 w-4" />}>
                Add Category
              </Button>
            </form>

            <div className="lg:col-span-8 rounded-xl bg-[#1A1A24] border border-[#2A2A35] divide-y divide-[#2A2A35]">
              {categories.map((cat) => (
                <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">{cat.name}</p>
                    <p className="text-xs text-[#A1A1AA] mt-0.5">{cat.description}</p>
                  </div>
                  <Button
                    size="sm"
                    variant={cat.isActive ? 'secondary' : 'outline'}
                    onClick={() => void toggleCategoryActive(cat.id)}
                  >
                    {cat.isActive ? 'Disable' : 'Enable'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'transactions' && (
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#2A2A35] text-xs text-[#A1A1AA]">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Order ID</th>
                    <th className="px-5 py-3.5 font-medium">Project</th>
                    <th className="px-5 py-3.5 font-medium">Creator</th>
                    <th className="px-5 py-3.5 font-medium">Amount</th>
                    <th className="px-5 py-3.5 font-medium">Order Status</th>
                    <th className="px-5 py-3.5 font-medium">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2A35]">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#22222D]/40">
                      <td className="px-5 py-3.5 font-mono text-xs text-[#A1A1AA]">{ord.id}</td>
                      <td className="px-5 py-3.5 text-white font-medium">{ord.title}</td>
                      <td className="px-5 py-3.5 text-[#A1A1AA]">{ord.creatorName}</td>
                      <td className="px-5 py-3.5 font-mono text-white tabular-nums">
                        ₹{ord.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={ord.orderStatus} />
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={ord.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-4">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                    <span className="capitalize">{rep.targetType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-white font-medium">{rep.targetLabel}</span>
                    <span aria-hidden="true">·</span>
                    <StatusBadge status={rep.status} />
                  </div>
                  <p className="text-sm font-semibold text-white">{rep.reason}</p>
                  <p className="text-sm text-[#A1A1AA]">{rep.details}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void updateReportStatus(rep.id, 'resolved', 'Reviewed and closed')}
                  >
                    Resolve
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void updateReportStatus(rep.id, 'dismissed')}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
