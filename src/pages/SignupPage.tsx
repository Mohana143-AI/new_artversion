import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Chrome } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/FormControls';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

export function SignupPage() {
  const { signUpWithEmail, signInWithGoogle } = useMarketplace();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<'customer' | 'creator'>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('Chennai, India');
  const [specialty, setSpecialty] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignup = async () => {
    setError(null);
    setLoading(true);
    try {
      const profile = await signInWithGoogle(role);
      showToast('Account ready', `Welcome to ArtVerse, ${profile.name}!`, 'success');
      navigate(profile.role === 'creator' ? '/dashboard/creator' : '/dashboard/customer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-Up failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await signUpWithEmail({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        location: location.trim(),
        specialty: role === 'creator' ? specialty.trim() : undefined,
        bio: role === 'creator' ? bio.trim() : undefined,
      });

      showToast(
        'Account created — Verify Email',
        'A verification link was sent to your inbox so Firestore writes unlock.',
        'success'
      );
      navigate(role === 'creator' ? '/dashboard/creator' : '/dashboard/customer');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Signup failed.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password signup is not enabled in Firebase Console yet. Please use Continue with Google above or enable Email/Password under Firebase Console -> Authentication -> Sign-in method.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-white">Create your ArtVerse account</h1>
            <p className="text-sm text-[#A1A1AA]">
              Choose whether you are commissioning custom art or offering studio services.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                role === 'customer'
                  ? 'bg-[#FF4FA3]/15 border-[#FF4FA3]'
                  : 'bg-[#12121A] border-[#2A2A35] hover:border-[#3F3F4E]'
              }`}
            >
              <p className="text-sm font-semibold text-white">Customer</p>
              <p className="text-xs text-[#A1A1AA] mt-0.5">Commission custom artwork</p>
            </button>
            <button
              type="button"
              onClick={() => setRole('creator')}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                role === 'creator'
                  ? 'bg-[#FF4FA3]/15 border-[#FF4FA3]'
                  : 'bg-[#12121A] border-[#2A2A35] hover:border-[#3F3F4E]'
              }`}
            >
              <p className="text-sm font-semibold text-white">Creator / Studio</p>
              <p className="text-xs text-[#A1A1AA] mt-0.5">Showcase & quote briefs</p>
            </button>
          </div>

          <Button
            type="button"
            size="lg"
            className="w-full"
            isLoading={loading}
            leftIcon={<Chrome className="h-4 w-4" />}
            onClick={() => void handleGoogleSignup()}
          >
            Continue with Google as {role === 'creator' ? 'Creator' : 'Customer'}
          </Button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#2A2A35]" />
            <span className="mx-3 text-xs text-[#71717A]">or register with email</span>
            <div className="flex-grow border-t border-[#2A2A35]" />
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <Input
              label="Full Name or Studio Name"
              placeholder="e.g., Meera Clayworks"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="City / Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <Input
              label="Password"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {role === 'creator' && (
              <>
                <Input
                  label="Primary Creative Specialty"
                  placeholder="e.g., Fine Art Portraits & Charcoal"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  required
                />
                <Textarea
                  label="Studio Bio"
                  rows={3}
                  placeholder="Describe your medium, experience, and typical turnaround..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </>
            )}

            {error && <p className="text-xs text-[#EF4444] leading-relaxed">{error}</p>}

            <Button type="submit" variant="secondary" className="w-full" size="lg" isLoading={loading}>
              Create {role === 'creator' ? 'Creator' : 'Customer'} Account
            </Button>
          </form>

          <p className="text-center text-xs text-[#A1A1AA]">
            Already registered?{' '}
            <Link to="/login" className="text-[#FF4FA3] hover:text-[#FF75B8] font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
