import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/FormControls';
import { ImageUploader } from '../components/ui/ImageUploader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorState } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';

export function CustomRequestPage() {
  const { currentUser, creators, categories, artworks, requests, createCustomRequest } =
    useMarketplace();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preselectedCreator = searchParams.get('creatorId') || creators[0]?.id || '';
  const preselectedArtworkId = searchParams.get('artworkId');
  const refArtwork = artworks.find((a) => a.id === preselectedArtworkId);

  const [creatorId, setCreatorId] = useState(preselectedCreator);
  const [title, setTitle] = useState(
    refArtwork ? `Custom variation of ${refArtwork.title}` : ''
  );
  const [categoryId, setCategoryId] = useState(refArtwork?.categoryId || categories[0]?.id || 'cat_digital');
  const [preferredStyle, setPreferredStyle] = useState(refArtwork?.style || 'Minimalist');
  const [budget, setBudget] = useState(refArtwork ? String(refArtwork.price) : '250');
  const [deadline, setDeadline] = useState('2027-01-25');
  const [description, setDescription] = useState('');
  const [referenceImages, setReferenceImages] = useState<string[]>(
    refArtwork ? [refArtwork.imageUrl] : []
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!creatorId && creators[0]?.id) {
      setCreatorId(creators[0].id);
    }
  }, [creatorId, creators]);

  if (!currentUser) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Sign In Required"
            message="Please sign in to submit a custom commission brief and track quotations."
            onRetry={() => navigate('/login')}
          />
        </div>
      </AppShell>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const creator = creators.find((c) => c.id === creatorId);
    const category = categories.find((c) => c.id === categoryId);
    if (!creator || !title.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      await createCustomRequest({
        customerId: currentUser.uid,
        customerName: currentUser.name,
        creatorId: creator.id,
        creatorUid: creator.userId,
        creatorName: creator.displayName,
        title: title.trim(),
        description: description.trim(),
        categoryId: category?.id || categoryId,
        categoryName: category?.name || 'Custom Art',
        preferredStyle,
        budget: Math.max(50, Number(budget) || 50),
        deadline,
        referenceImages,
      });

      showToast(
        'Custom request submitted',
        `Sent to ${creator.displayName}. Track quotations on the Quotations page.`,
        'success'
      );
      setTitle('');
      setDescription('');
      setReferenceImages([]);
      navigate('/quotations');
    } catch (err) {
      showToast(
        'Submission failed',
        err instanceof Error ? err.message : 'Verify your email and try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const myRequests = requests.filter((r) => r.customerId === currentUser.uid);

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-10">
        <div className="border-b border-[#2A2A35] pb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Request a Custom Project
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Share your brief, target budget, deadline, and visual references to receive an itemized
            milestone quotation.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="xl:col-span-7 rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-6 space-y-5"
          >
            <Select
              label="Select Creator Studio"
              value={creatorId}
              onChange={(e) => setCreatorId(e.target.value)}
              options={creators.map((c) => ({
                value: c.id,
                label: `${c.displayName} — ${c.specialty}`,
              }))}
            />

            <Input
              label="Project Title"
              placeholder="e.g., Framed Charcoal Family Portrait (18x24)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
              />
              <Input
                label="Preferred Style"
                value={preferredStyle}
                onChange={(e) => setPreferredStyle(e.target.value)}
                placeholder="Minimalist, Editorial, Tactile..."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Target Budget (min ₹50)"
                type="number"
                min={50}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                required
              />
              <Input
                label="Preferred Deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
              />
            </div>

            <Textarea
              label="Project Description & Dimensions"
              rows={4}
              placeholder="Explain subject details, dimensions, color mood, and delivery format..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <ImageUploader
              label="Reference Images"
              images={referenceImages}
              onChange={setReferenceImages}
              maxImages={4}
            />

            <div className="flex justify-end gap-3 pt-2">
              <Link to="/explore">
                <Button variant="ghost">Cancel</Button>
              </Link>
              <Button type="submit" size="lg" isLoading={submitting}>
                Submit Request to Creator
              </Button>
            </div>
          </form>

          <div className="xl:col-span-5 space-y-4">
            <h2 className="text-lg font-semibold text-white">Your Recent Requests</h2>
            {myRequests.length === 0 ? (
              <EmptyState
                title="No submitted briefs yet"
                description="Once you submit a project brief, its live status appears here."
              />
            ) : (
              <div className="space-y-3">
                {myRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">{req.title}</h3>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-[#A1A1AA]">
                      {req.creatorName} · {req.categoryName} · Due {req.deadline}
                    </p>
                    <p className="font-mono text-xs text-[#FF4FA3] tabular-nums">
                      Budget: ₹{req.budget.toLocaleString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
