import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Chrome } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormControls';
import { Modal } from '../components/ui/Modal';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';
import type { UserRole } from '../types/artverse';

export function LoginPage() {
  const { signInWithGoogle, signInWithEmail, sendPasswordReset, loginWithRole } = useMarketplace();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredRole, setPreferredRole] = useState<UserRole>('customer');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const navigateByRole = (role: UserRole) => {
    if (role === 'admin') navigate('/dashboard/admin');
    else if (role === 'creator') navigate('/dashboard/creator');
    else navigate('/dashboard/customer');
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const profile = await signInWithGoogle(preferredRole);
      showToast('Signed in with Google', `Welcome back, ${profile.name}`, 'success');
      navigateByRole(profile.role);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In cancelled or blocked.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const profile = await signInWithEmail(email, password);
      showToast('Signed in', `Welcome back, ${profile.name}`, 'success');
      navigateByRole(profile.role);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (msg.includes('operation-not-allowed')) {
        setErrorMsg(
          'Email/Password login is not enabled yet. Use Continue with Google above.'
        );
      } else if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
        setErrorMsg(
          'Incorrect email or password. If you signed up with Google, click "Forgot password?" below to set a password.'
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickRole = (role: UserRole, sampleEmail: string) => {
    loginWithRole(role, sampleEmail);
    showToast('Preview Mode Active', `Inspecting ${role} workflow (${sampleEmail})`, 'info');
    navigateByRole(role);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.includes('@')) return;
    try {
      await sendPasswordReset(resetEmail);
      setResetOpen(false);
      showToast('Password reset sent', `Check ${resetEmail} inbox.`, 'success');
      setResetEmail('');
    } catch (err) {
      showToast(
        'Reset failed',
        err instanceof Error ? err.message : 'Could not send reset email.',
        'error'
      );
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
        <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-white">Sign in to ArtVerse</h1>
            <p className="text-sm text-[#A1A1AA]">
              Authenticate with Firebase to sync requests, quotations, and orders across Web & Android.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#A1A1AA]">
                First-time Google Sign-In Role
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['customer', 'creator'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setPreferredRole(role)}
                    className={`h-9 rounded-lg text-xs font-medium capitalize border transition-colors ${
                      preferredRole === role
                        ? 'bg-[#FF4FA3]/15 border-[#FF4FA3] text-[#FF75B8]'
                        : 'bg-[#12121A] border-[#2A2A35] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              isLoading={loading}
              leftIcon={<Chrome className="h-4 w-4" />}
              onClick={() => void handleGoogleLogin()}
            >
              Continue with Google
            </Button>
          </div>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#2A2A35]" />
            <span className="mx-3 text-xs text-[#71717A]">or email & password</span>
            <div className="flex-grow border-t border-[#2A2A35]" />
          </div>

          <form onSubmit={(e) => void handleEmailLogin(e)} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {errorMsg && <p className="text-xs text-[#EF4444] leading-relaxed">{errorMsg}</p>}

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email.trim());
                  setResetOpen(true);
                }}
                className="text-xs text-[#FF4FA3] hover:text-[#FF75B8]"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" variant="secondary" className="w-full" size="lg" isLoading={loading}>
              Sign In with Email
            </Button>
          </form>

          <div className="pt-4 border-t border-[#2A2A35] space-y-3">
            <p className="text-xs text-[#71717A]">Local UI Sandbox Switcher (without Firebase write):</p>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleQuickRole('customer', 'ananya.k@artverse.demo')}
              >
                Customer
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleQuickRole('creator', 'kavya.atelier@artverse.demo')}
              >
                Creator
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleQuickRole('admin', 'admin@artverse.demo')}
              >
                Admin
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-[#A1A1AA]">
            New to ArtVerse?{' '}
            <Link to="/signup" className="text-[#FF4FA3] hover:text-[#FF75B8] font-medium">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Reset Password">
        <form onSubmit={(e) => void handleResetPassword(e)} className="space-y-4">
          <Input
            label="Registered Email"
            type="email"
            placeholder="you@example.com"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send Reset Link</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
