import React from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  RefreshCw,
  CreditCard,
  Hammer,
  PackageCheck,
  XCircle,
  AlertTriangle,
} from 'lucide-react';

interface StatusMeta {
  label: string;
  textColor: string;
  icon: React.ReactNode;
}

const STATUS_MAP: Record<string, StatusMeta> = {
  pending: {
    label: 'Pending Review',
    textColor: 'text-[#F59E0B]',
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  viewed: {
    label: 'Viewed by Creator',
    textColor: 'text-[#A1A1AA]',
    icon: <Eye className="h-3.5 w-3.5" />,
  },
  quoted: {
    label: 'Quotation Sent',
    textColor: 'text-[#F78CCB]',
    icon: <FileText className="h-3.5 w-3.5" />,
  },
  sent: {
    label: 'Awaiting Response',
    textColor: 'text-[#F78CCB]',
    icon: <FileText className="h-3.5 w-3.5" />,
  },
  revision_requested: {
    label: 'Revision Requested',
    textColor: 'text-[#F59E0B]',
    icon: <RefreshCw className="h-3.5 w-3.5" />,
  },
  accepted: {
    label: 'Accepted',
    textColor: 'text-[#22C55E]',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  payment_pending: {
    label: 'Payment Pending',
    textColor: 'text-[#F59E0B]',
    icon: <CreditCard className="h-3.5 w-3.5" />,
  },
  payment_completed: {
    label: 'Payment Verified',
    textColor: 'text-[#22C55E]',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  paid: {
    label: 'Paid & Verified',
    textColor: 'text-[#22C55E]',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  in_progress: {
    label: 'In Progress',
    textColor: 'text-[#FF75B8]',
    icon: <Hammer className="h-3.5 w-3.5" />,
  },
  completed: {
    label: 'Work Completed',
    textColor: 'text-[#22C55E]',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  delivered: {
    label: 'Delivered',
    textColor: 'text-[#22C55E]',
    icon: <PackageCheck className="h-3.5 w-3.5" />,
  },
  rejected: {
    label: 'Declined',
    textColor: 'text-[#EF4444]',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
  cancelled: {
    label: 'Cancelled',
    textColor: 'text-[#EF4444]',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
  failed: {
    label: 'Failed',
    textColor: 'text-[#EF4444]',
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
  },
  open: {
    label: 'Open',
    textColor: 'text-[#F59E0B]',
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
  },
  reviewing: {
    label: 'Under Review',
    textColor: 'text-[#F78CCB]',
    icon: <Eye className="h-3.5 w-3.5" />,
  },
  resolved: {
    label: 'Resolved',
    textColor: 'text-[#22C55E]',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  dismissed: {
    label: 'Dismissed',
    textColor: 'text-[#71717A]',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
};

export function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_MAP[status] || {
    label: status.replace(/_/g, ' '),
    textColor: 'text-[#A1A1AA]',
    icon: <Clock className="h-3.5 w-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${meta.textColor}`}
    >
      {meta.icon}
      <span>{meta.label}</span>
    </span>
  );
}
