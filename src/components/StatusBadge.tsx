import React from 'react';
import type { Item } from '../types';

interface StatusBadgeProps {
  status: Item['status'] | string;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<string, { label: string; class: string; dot: string }> = {
  Available: { label: 'Available', class: 'status-available', dot: 'bg-green-500' },
  Requested: { label: 'Requested', class: 'status-requested', dot: 'bg-yellow-500' },
  Accepted: { label: 'Accepted', class: 'status-accepted', dot: 'bg-blue-500' },
  'Transfer In Progress': { label: 'Transfer In Progress', class: 'status-transfer', dot: 'bg-purple-500' },
  Reused: { label: 'Reused ✓', class: 'status-reused', dot: 'bg-white' },
  Closed: { label: 'Closed', class: 'status-closed', dot: 'bg-gray-400' },
  // Request statuses
  Pending: { label: 'Pending', class: 'status-pending', dot: 'bg-yellow-500' },
  Rejected: { label: 'Rejected', class: 'status-rejected', dot: 'bg-red-500' },
  Completed: { label: 'Completed', class: 'status-completed', dot: 'bg-green-500' },
  'Transfer In Progress (Request)': { label: 'Transfer In Progress', class: 'status-transfer', dot: 'bg-purple-500' },
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? { label: status, class: 'badge-gray', dot: 'bg-gray-400' };
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${config.class} ${padding}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
      {config.label}
    </span>
  );
}
