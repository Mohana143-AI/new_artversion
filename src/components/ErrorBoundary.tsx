import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      let readableMessage = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed?.error) {
          readableMessage = `Firestore ${parsed.operationType || 'operation'} on "${parsed.path || 'database'}": ${parsed.error}`;
        }
      } catch {
        // Plain error message
      }

      return (
        <div className="min-h-screen bg-[#0B0B0F] text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-xl bg-[#1A1A24] border border-[#EF4444]/40 p-6 sm:p-8 space-y-5 text-center">
            <div className="mx-auto h-12 w-12 rounded-xl bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-xl font-bold text-white">
                Oru Problem Vandhurukku (Application Error)
              </h1>
              <p className="text-sm text-[#A1A1AA] leading-relaxed break-words">{readableMessage}</p>
            </div>
            <div className="flex justify-center gap-3">
              <Button
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => window.location.reload()}
              >
                Reload ArtVerse
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
