
import React from 'react';
import { Theme, Language } from '../types';
import { translations } from '../translations';

interface Props {
  currentTheme: Theme;
  onToggle: (theme: Theme) => void;
  lang: Language;
}

export const ThemeToggle: React.FC<Props> = ({ currentTheme, onToggle, lang }) => {
  const t = (key: string) => translations[key][lang];

  const getButtonClass = (theme: Theme) => {
    const isActive = currentTheme === theme;
    return `relative flex items-center justify-center p-2 rounded-lg transition-all duration-300 ${
      isActive
        ? 'bg-secondary text-white shadow-glow-purple scale-105'
        : 'text-gray-400 hover:text-primary hover:bg-gray-100 dark:hover:bg-white/10'
    }`;
  };

  return (
    <div className="flex items-center gap-1 bg-white dark:bg-dark-surface border border-gray-200 dark:border-white/10 rounded-xl p-1 shadow-sm">
      
      {/* Light Mode */}
      <button
        onClick={() => onToggle('light')}
        className={getButtonClass('light')}
        title={t('themeLight')}
        aria-label={t('themeLight')}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
      </button>

      {/* System / Auto Mode */}
      <button
        onClick={() => onToggle('system')}
        className={getButtonClass('system')}
        title={t('themeSystem')}
        aria-label={t('themeSystem')}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
          <line x1="8" y1="21" x2="16" y2="21"></line>
          <line x1="12" y1="17" x2="12" y2="21"></line>
        </svg>
      </button>

      {/* Dark Mode */}
      <button
        onClick={() => onToggle('dark')}
        className={getButtonClass('dark')}
        title={t('themeDark')}
        aria-label={t('themeDark')}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
      </button>
      
    </div>
  );
};
