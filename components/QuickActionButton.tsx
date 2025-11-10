
import React from 'react';
import { ClipboardIcon } from './icons';

interface QuickActionButtonProps {
  label: string;
  textToCopy: string;
  onCopy: (text: string, message: string) => void;
  className?: string;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({ label, textToCopy, onCopy, className = '' }) => {
  const handleCopy = () => {
    onCopy(textToCopy, `Copiado: ${label}!`);
  };

  return (
    <button
      onClick={handleCopy}
      className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg ${className}`}
    >
      <ClipboardIcon className="w-5 h-5" />
      {label}
    </button>
  );
};
