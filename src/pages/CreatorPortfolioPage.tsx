import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/FormControls';
import { ImageUploader } from '../components/ui/ImageUploader';
import { Modal } from '../components/ui/Modal';
import { EmptyState, ErrorState, ResilientImage } from '../components/ui/StateViews';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useToast } from '../contexts/ToastContext';
import { ARTVERSE_IMAGES } from '../data/catalog';

export function CreatorPortfolioPage() {
  const {
    currentUser,
    isFirebaseAuthenticated,
    creators,
    artworks,
    categories,
    addArtwork,
    toggleArtworkAvailability,
    deleteArtwork,
  } = useMarketplace();
  const { showToast } = useToast();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat_digital');
  const [style, setStyle] = useState('Editorial');
  const [medium, setMedium] = useState('Archival Digital Print');
  const [dimensions, setDimensions] = useState('18 × 24 in');
  const [price, setPrice] = useState('8500');
  const [deliveryDays, setDeliveryDays] = useState('7');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);

  if (!currentUser || (currentUser.role !== 'creator' && currentUser.role !== 'admin')) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-4 py-16">
          <ErrorState
            title="Creator Studio Access Required"
            message="Please sign in with a Creator account to upload and manage portfolio works."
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

  const handleAddArtwork = async (e: React.FormEvent) => {
    e.preventDefault();
    const category = categories.find((c) => c.id === categoryId);
    const activeCreatorId = creatorProfile?.id || `cr_${currentUser.uid}`;
    const activeCreatorName = creatorProfile?.displayName || currentUser.name;
    try {
      await addArtwork({
        creatorId: activeCreatorId,
        ownerUid: currentUser.uid,
        creatorName: activeCreatorName,
        title: title.trim(),
        description: description.trim(),
        categoryId,
        categoryName: category?.name || 'Digital Illustration',
        style,
        medium,
        dimensions,
        price: Number(price) || 5000,
        deliveryDays: Number(deliveryDays) || 7,
        imageUrl: images[0] || ARTVERSE_IMAGES.digitalPortrait,
        tags: [style.toLowerCase(), 'commission'],
        isFeatured: false,
        isAvailable: true,
      });
      setUploadOpen(false);
      setTitle('');
      setDescription('');
      setImages([]);
      showToast('Artwork published', 'Your portfolio piece is now live in Explore.', 'success');
    } catch (err) {
      showToast('Publish failed', err instanceof Error ? err.message : 'Unable to save artwork.', 'error');
    }
  };

  return (
    <AppShell showSidebar hideFooter>
      <div className="p-6 lg:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A35] pb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              My Studio Portfolio
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Upload new reference works, set commission pricing, and control availability.
            </p>
          </div>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setUploadOpen(true)}>
            Upload Artwork
          </Button>
        </div>

        {myArtworks.length === 0 ? (
          <EmptyState
            title="Your portfolio is empty"
            description="Upload your first artwork so customers can discover your style and commission you."
            actionLabel="Upload First Artwork"
            onAction={() => setUploadOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {myArtworks.map((art) => (
              <div
                key={art.id}
                className="rounded-xl bg-[#1A1A24] border border-[#2A2A35] overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[4/3] bg-[#12121A]">
                  <ResilientImage
                    src={art.imageUrl}
                    alt={art.title}
                    fallbackTitle={art.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <p className="text-xs text-[#A1A1AA]">
                      {art.categoryName} · {art.style}
                    </p>
                    <h3 className="text-base font-semibold text-white mt-0.5">{art.title}</h3>
                    <p className="font-mono text-sm text-[#FF4FA3] tabular-nums mt-1">
                      ₹{art.price.toLocaleString('en-IN')} · {art.deliveryDays}d lead
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#2A2A35] flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant={art.isAvailable ? 'secondary' : 'outline'}
                      onClick={() => void toggleArtworkAvailability(art.id)}
                    >
                      {art.isAvailable ? 'Available' : 'Paused'}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => {
                        void deleteArtwork(art.id)
                          .then(() => showToast('Artwork removed', art.title, 'info'))
                          .catch((err) =>
                            showToast(
                              'Delete failed',
                              err instanceof Error ? err.message : 'Unable to delete artwork.',
                              'error'
                            )
                          );
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Publish Portfolio Artwork"
        maxWidth="max-w-xl"
      >
        <form onSubmit={(e) => void handleAddArtwork(e)} className="space-y-4">
          <Input
            label="Artwork Title"
            placeholder="e.g., Crimson Study in Charcoal"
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
            <Input label="Style" value={style} onChange={(e) => setStyle(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Medium" value={medium} onChange={(e) => setMedium(e.target.value)} required />
            <Input
              label="Dimensions / Format"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Starting Price (min ₹50)"
              type="number"
              min={50}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <Input
              label="Avg Turnaround (Days)"
              type="number"
              min={1}
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(e.target.value)}
              required
            />
          </div>
          <Textarea
            label="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <ImageUploader label="Artwork Image" images={images} onChange={setImages} maxImages={1} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Artwork</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
