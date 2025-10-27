import React from 'react';
import SosIcon from '../icons/SosIcon';
import { Language } from '../../types';
import { t } from '../../services/i18n';

interface FloatingSOSButtonProps {
  onClick: () => void;
  language: Language;
}

const FloatingSOSButton: React.FC<FloatingSOSButtonProps> = ({ onClick, language }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-24 right-4 sm:bottom-6 sm:right-6 rtl:right-auto rtl:left-4 sm:rtl:right-auto sm:rtl:left-6 z-50 w-16 h-16 bg-red-500 text-white rounded-full flex items-center justify-center shadow-2xl focus:outline-none focus:ring-4 focus:ring-red-300 transition-transform transform hover:scale-110 animate-pulse-red"
      aria-label={t('emergencySOS', language)}
    >
      <SosIcon className="w-8 h-8" />
    </button>
  );
};

export default FloatingSOSButton;