import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/FormControls';
import { ErrorState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

export function SettingsPage() {
  const {
    currentUser,
    creators,
    isFirebaseAuthenticated,
    hasPasswordProvider,
    updateCurrentUser,
    updateCreatorProfile,
    changePassword,
    sendPasswordReset,
    loginWithRole,
  } = useMarketplace();
  const { showToast } = useToast();

  const creatorProfile = creators.find((c) => c.userId === currentUser?.uid);

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [bio, setBio] = useState(creatorProfile?.bio || '');
  const [minBudget, setMinBudget] = useState(String(creatorProfile?.minBudget || 50));
  const [maxBudget, setMaxBudget] = useState(String(creatorProfile?.maxBudget || 10000));
  const [isAvailable, setIsAvailable] = useState(creatorProfile?.isAvailable ?? true);
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setPhone(currentUser.phone || '');
      setLocation(currentUser.location || '');
    }
    if (creatorProfile) {
      setBio(creatorProfile.bio || '');
      setMinBudget(String(creatorProfile.minBudget || 50));
      setMaxBudget(String(creatorProfile.maxBudget || 10000));
      setIsAvailable(creatorProfile.isAvailable ?? true);
    }
  }, [currentUser, creatorProfile]);

  if (!currentUser) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Sign In Required"
            message="Please sign in to edit your profile and studio settings."
            onRetry={() => (window.location.href = '/login')}
          />
        </div>
      </AppShell>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCurrentUser({ name: name.trim(), phone: phone.trim(), location: location.trim() });
      if (creatorProfile) {
        await updateCreatorProfile(creatorProfile.id, {
          displayName: name.trim(),
          bio: bio.trim(),
          location: location.trim(),
          minBudget: Math.max(50, Number(minBudget) || 50),
          maxBudget: Number(maxBudget) || 10000,
          isAvailable,
        });
      }
      showToast('Settings saved', 'Your profile preferences are updated.', 'success');
    } catch (err) {
      showToast('Save failed', err instanceof Error ? err.message : 'Unable to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Weak password', 'New password must be at least 6 characters.', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Mismatch', 'New passwords do not match.', 'warning');
      return;
    }
    setUpdatingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated', 'Your password has been changed successfully.', 'success');
    } catch (err) {
      showToast('Update failed', err instanceof Error ? err.message : 'Could not change password.', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSendResetLink = async () => {
    if (!currentUser.email) return;
    setSendingReset(true);
    try {
      await sendPasswordReset(currentUser.email);
      showToast('Reset email sent', `Check ${currentUser.email} inbox or spam folder.`, 'success');
    } catch (err) {
      showToast('Reset failed', err instanceof Error ? err.message : 'Unable to send reset email.', 'error');
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-8 max-w-3xl">
        <div className="border-b border-[#2A2A35] pb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Account Settings</h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Update your personal contact information and creator studio availability.
          </p>
        </div>

        <form
          onSubmit={(e) => void handleSave(e)}
          className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label={currentUser.emailVerified ? 'Email (Verified)' : 'Email (Pending Verification)'}
              value={currentUser.email}
              disabled
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input label="City / Location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>

          {creatorProfile && (
            <div className="pt-4 border-t border-[#2A2A35] space-y-4">
              <h2 className="text-base font-semibold text-white">Creator Studio Settings</h2>
              <Textarea label="Studio Bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Minimum Commission Budget (INR)"
                  type="number"
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                />
                <Input
                  label="Maximum Commission Budget (INR)"
                  type="number"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-3 text-sm text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#FF4FA3]"
                />
                <span>Accepting new custom commission briefs</span>
              </label>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <Button type="submit" isLoading={saving}>Save Changes</Button>
          </div>
        </form>

        {isFirebaseAuthenticated && (
          <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-white">Security & Password</h2>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Change your current password or send a password reset link to {currentUser.email}.
              </p>
            </div>

            {hasPasswordProvider && (
              <form onSubmit={(e) => void handlePasswordChange(e)} className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="New Password (min 6 chars)"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" isLoading={updatingPassword}>
                    Change Password
                  </Button>
                </div>
              </form>
            )}

            <div className="pt-2 border-t border-[#2A2A35] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#A1A1AA]">
                Signed up with Google or forgot your password? Get a reset link by email.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                isLoading={sendingReset}
                onClick={() => void handleSendResetLink()}
              >
                Send Password Reset Email
              </Button>
            </div>
          </div>
        )}

        {!isFirebaseAuthenticated && (
          <div className="rounded-xl bg-[#12121A] border border-[#2A2A35] p-5 space-y-3">
            <p className="text-sm font-semibold text-white">Local UI Sandbox Switcher</p>
            <p className="text-xs text-[#A1A1AA]">
              Preview Customer, Creator, and Admin UI layouts locally. Sign in with Firebase for live Firestore persistence.
            </p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={currentUser.role === 'customer' ? 'primary' : 'secondary'}
              onClick={() => loginWithRole('customer')}
            >
              Customer View
            </Button>
            <Button
              size="sm"
              variant={currentUser.role === 'creator' ? 'primary' : 'secondary'}
              onClick={() => loginWithRole('creator')}
            >
              Creator View
            </Button>
            <Button
              size="sm"
              variant={currentUser.role === 'admin' ? 'primary' : 'secondary'}
              onClick={() => loginWithRole('admin')}
            >
              Admin View
            </Button>
          </div>
        </div>
        )}
      </div>
    </AppShell>
  );
}
