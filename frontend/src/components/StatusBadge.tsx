import React from 'react';
import { ComplaintStatus } from '../types';
import { statusLabelMap } from '../data';

interface StatusBadgeProps {
  status: ComplaintStatus;
}

export function StatusBadge({ status }: StatusBadgeProps): React.JSX.Element {
  return <span className={`status-badge ${status}`}>{statusLabelMap[status]}</span>;
}
