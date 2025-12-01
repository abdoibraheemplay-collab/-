
import React from 'react';
import { Language } from '../types';

interface Props {
  currentLang: Language;
  onToggle: (lang: Language) => void;
}

export const LanguageSwitcher: React.FC<Props> = ({ currentLang, onToggle }) => {
  return (
    <div className="flex items-center bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-text/20 rounded-lg overflow-hidden">
      <button
        onClick={() => onToggle('ar')}
        className={`px-3 py-1.5 text-xs font-bold font-cairo transition-all ${
          currentLang === 'ar'
            ? 'bg-secondary text-white shadow-sm'
            : 'text-gray-500 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'
        }`}
      >
        عربي
      </button>
      <div className="w-[1px] h-4 bg-gray-300 dark:bg-white/20"></div>
      <button
        onClick={() => onToggle('en')}
        className={`px-3 py-1.5 text-xs font-bold font-poppins transition-all ${
          currentLang === 'en'
            ? 'bg-secondary text-white shadow-sm'
            : 'text-gray-500 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'
        }`}
      >
        EN
      </button>
    </div>
  );
};
