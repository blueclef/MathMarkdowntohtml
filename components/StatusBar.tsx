
import React from 'react';
import type { Status } from '../types';
import { CheckCircleIcon, ExclamationIcon, ProcessingIcon } from './icons';

interface StatusBarProps {
  status: Status;
  error: string | null;
}

const statusConfig = {
    'Ready': { text: 'Ready', icon: <CheckCircleIcon className="w-4 h-4 text-green-400" />, color: 'text-green-400' },
    'Processing...': { text: 'Processing...', icon: <ProcessingIcon className="w-4 h-4 text-blue-400 animate-spin" />, color: 'text-blue-400' },
    'Typesetting...': { text: 'Rendering Math...', icon: <ProcessingIcon className="w-4 h-4 text-yellow-400 animate-spin" />, color: 'text-yellow-400' },
    'Error': { text: 'Error', icon: <ExclamationIcon className="w-4 h-4 text-red-400" />, color: 'text-red-400' },
}

export const StatusBar: React.FC<StatusBarProps> = ({ status, error }) => {
  const { text, icon, color } = statusConfig[status];

  return (
    <footer className="flex items-center justify-between p-2 px-4 text-xs border-t border-gray-700 bg-gray-800">
        <div className="flex items-center gap-2">
            <span className="font-semibold">Status:</span>
            <span className={`flex items-center gap-1.5 ${color}`}>
                {icon}
                {text}
            </span>
        </div>
        {status === 'Error' && error && (
            <div className="text-red-400 truncate" title={error}>
                {error}
            </div>
        )}
    </footer>
  );
};
