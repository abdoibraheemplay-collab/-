import React, { useState, useEffect } from 'react';
import { Language, Theme } from './types';
import { translations } from './translations';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { ThemeToggle } from './components/ThemeToggle';
import { LandingPage } from './components/LandingPage';
import { AppPage } from './components/AppPage';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('dark');
  const [currentView, setCurrentView] = useState<'landing' | 'app'>('landing');

  // Handle Theme Changes
  useEffect(() => {
    const root = document.documentElement;
    
    const applyTheme = (targetTheme: 'dark' | 'light') => {
      setResolvedTheme(targetTheme);
      if (targetTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      applyTheme(systemTheme);
      
      const listener = (e: MediaQueryListEvent) => {
        applyTheme(e.matches ? 'dark' : 'light');
      };
      
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    } else {
      applyTheme(theme);
    }
  }, [theme]);

  const toggleLanguage = (l: Language) => {
    setLang(l);
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = l;
  };

  // Set initial direction
  useEffect(() => {
     document.documentElement.dir = 'ltr';
  }, []);

  return (
    <div className="min-h-screen font-sans bg-light-bg dark:bg-dark-bg text-black dark:text-white transition-colors duration-300">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 px-6 py-4 bg-white/90 dark:bg-dark-bg/90 backdrop-blur-sm border-b border-light-border dark:border-dark-border transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div 
             className="flex items-center gap-3 cursor-pointer group"
             onClick={() => setCurrentView('landing')}
          >
             {/* Logo Icon - Reverted to X */}
             <div className="w-10 h-10 bg-primary text-white flex items-center justify-center rounded-lg font-bold text-xl shadow-glow-orange transition-transform group-hover:scale-105">
               X
             </div>
             <div className="flex flex-col">
                <span className="font-bold text-lg tracking-wider text-black dark:text-white uppercase leading-none font-poppins">
                  Smart Ad Maker
                </span>
                <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em] group-hover:text-primary transition-colors">
                  By Boody X
                </span>
             </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle currentTheme={theme} onToggle={setTheme} lang={lang} />
            <LanguageSwitcher currentLang={lang} onToggle={toggleLanguage} />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-[80px]">
        {currentView === 'landing' ? (
          <LandingPage lang={lang} onStart={() => setCurrentView('app')} theme={resolvedTheme} />
        ) : (
          <AppPage lang={lang} onBack={() => setCurrentView('landing')} />
        )}
      </main>
    </div>
  );
};

export default App;