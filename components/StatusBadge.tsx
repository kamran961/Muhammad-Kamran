
import React from 'react';
import { Status } from '../types';

interface StatusBadgeProps {
  status: Status;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const statusConfig = {
    [Status.COMPLIANT]: { text: 'Pass', color: 'bg-green-100 text-green-800' },
    [Status.NON_COMPLIANT]: { text: 'Fail', color: 'bg-red-100 text-red-800' },
    [Status.NOT_APPLICABLE]: { text: 'N/A', color: 'bg-yellow-100 text-yellow-800' },
    [Status.NOT_VERIFIED]: { text: 'Pending', color: 'bg-slate-100 text-slate-800' },
  };

  const { text, color } = statusConfig[status];

  return (
    <span
      className={`px-3 py-1 text-xs font-semibold rounded-full w-20 text-center ${color}`}
    >
      {text}
    </span>
  );
};

export default StatusBadge;
