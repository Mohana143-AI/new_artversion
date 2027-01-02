import React, { useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';

interface ImageUploaderProps {
  label?: string;
  images: string[];
  onChange: (nextImages: string[]) => void;
  maxImages?: number;
  helperText?: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploader({
  label = 'Upload Reference Images',
  images,
  onChange,
  maxImages = 4,
  helperText = 'PNG, JPG, or WEBP up to 5 MB each.',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    setError(null);
    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      setError(`Maximum ${maxImages} images allowed.`);
      return;
    }

    const validFiles = Array.from(files).slice(0, remaining);
    for (const file of validFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Only JPG, PNG, and WEBP image files are accepted.');
        return;
      }
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" exceeds the 5 MB size limit.`);
        return;
      }
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of validFiles) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Read error'));
          reader.onerror = () => reject(new Error('Failed to read image'));
          reader.readAsDataURL(file);
        });

        const resp = await fetch('/api/uploads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl }),
        });

        if (resp.ok) {
          const data = (await resp.json()) as { url: string };
          uploadedUrls.push(data.url);
        } else {
          setError('Image upload failed. Please try a smaller JPG/PNG/WEBP file.');
        }
      }
      if (uploadedUrls.length > 0) {
        onChange([...images, ...uploadedUrls].slice(0, maxImages));
      }
    } catch {
      setError('Upload service unavailable. Check your connection.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && <p className="text-sm font-medium text-[#A1A1AA]">{label}</p>}

      <div
        onClick={() => !uploading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !uploading) inputRef.current?.click();
        }}
        className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#2A2A35] bg-[#12121A] hover:border-[#FF4FA3]/70 px-4 py-6 text-center cursor-pointer transition-colors"
      >
        {uploading ? (
          <Loader2 className="h-5 w-5 text-[#FF4FA3] animate-spin mb-2" />
        ) : (
          <Upload className="h-5 w-5 text-[#FF4FA3] mb-2" />
        )}
        <p className="text-sm font-medium text-white">
          {uploading ? 'Uploading validated image...' : 'Click to select artwork or reference images'}
        </p>
        <p className="text-xs text-[#71717A] mt-1">{helperText}</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={maxImages > 1}
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
        />
      </div>

      {error && <p className="text-xs text-[#EF4444]">{error}</p>}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {images.map((src, idx) => (
            <div
              key={`${idx}-${src}`}
              className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#2A2A35] bg-[#1A1A24]"
            >
              <img src={src} alt={`Uploaded asset ${idx + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => onChange(images.filter((_, i) => i !== idx))}
                className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-[#EF4444] transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
