import React from 'react';

const STATUS_COLORS = {
  PENDING: 'secondary',
  ASSIGNED: 'info',
  IN_PROGRESS: 'primary',
  RESOLVED: 'success',
  REJECTED: 'danger',
  CLOSED: 'dark'
};

const PRIORITY_COLORS = {
  LOW: 'success',
  MEDIUM: 'warning',
  HIGH: 'danger',
  URGENT: 'danger'
};

export const StatusBadge = ({ status }) => (
  <span className={`badge bg-${STATUS_COLORS[status] || 'secondary'}`}>{status.replace('_', ' ')}</span>
);

export const PriorityBadge = ({ priority }) => (
  <span className={`badge bg-${PRIORITY_COLORS[priority] || 'secondary'}`}>{priority}</span>
);
