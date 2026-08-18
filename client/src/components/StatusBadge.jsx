import React from 'react';
import { Clock, CheckCircle2, XCircle, AlertCircle, CheckCheck } from 'lucide-react';

export default function StatusBadge({ status, size = 'md' }) {
  const normalized = (status || 'pending').toLowerCase();

  const configs = {
    pending: {
      label: 'Pending Approval',
      icon: Clock,
      className: 'bg-amber-50 text-amber-700 border-amber-200/80',
    },
    confirmed: {
      label: 'Confirmed',
      icon: CheckCircle2,
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    },
    completed: {
      label: 'Completed',
      icon: CheckCheck,
      className: 'bg-blue-50 text-blue-700 border-blue-200/80',
    },
    cancelled: {
      label: 'Cancelled',
      icon: AlertCircle,
      className: 'bg-slate-100 text-slate-600 border-slate-200',
    },
    rejected: {
      label: 'Declined / Rejected',
      icon: XCircle,
      className: 'bg-rose-50 text-rose-700 border-rose-200/80',
    },
    approved: {
      label: 'Approved',
      icon: CheckCircle2,
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    },
  };

  const current = configs[normalized] || configs.pending;
  const IconComponent = current.icon;

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5 gap-1' : 'text-xs px-2.5 py-1 gap-1.5 font-medium';

  return (
    <span className={`inline-flex items-center rounded-full border shadow-2xs font-semibold ${current.className} ${sizeClasses}`}>
      <IconComponent className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{current.label}</span>
    </span>
  );
}
