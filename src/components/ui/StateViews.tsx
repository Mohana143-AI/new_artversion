import React, { useState } from 'react';
import { Image as ImageIcon, AlertTriangle, Inbox } from 'lucide-react';
import { Button } from './Button';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-[#1A1A24] ${className}`} />;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl bg-[#12121A] border border-[#2A2A35] px-6 py-12 text-center max-w-lg mx-auto">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1A1A24] border border-[#2A2A35] text-[#FF4FA3]">
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-[#A1A1AA] leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load section',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl bg-[#12121A] border border-[#EF4444]/40 px-6 py-8 text-center max-w-lg mx-auto">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EF4444]/10 text-[#EF4444]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 text-sm text-[#A1A1AA]">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <Button variant="secondary" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1A1A24] via-[#12121A] to-[#22222D] text-[#A1A1AA] p-4 text-center ${className}`}
      >
        <ImageIcon className="h-7 w-7 text-[#FF4FA3]/70 mb-2" />
        <span className="text-xs font-medium text-[#A1A1AA] line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
