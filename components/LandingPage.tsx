import React from 'react';
import { Language } from '../types';
import { translations } from '../translations';

interface Props {
  lang: Language;
  onStart: () => void;
  theme: 'light' | 'dark';
}

export const LandingPage: React.FC<Props> = ({ lang, onStart, theme }) => {
  const t = (key: string) => translations[key][lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';

  return (
    <div className={`flex flex-col ${isRtl ? 'rtl' : 'ltr'}`}>
      
      {/* Hero Section */}
      <section className={`relative pt-24 pb-32 px-6 overflow-hidden transition-colors duration-500 ${isDark ? 'bg-dark-bg' : 'bg-light-bg'}`}>
        
        {/* Background Effects */}
        {isDark ? (
          /* Cyberpunk Mode BG */
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-[#0C0C0E] to-[#1A1A22] z-0" />
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-secondary/15 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute inset-0 scanlines opacity-20 z-0" />
          </>
        ) : (
          /* Light Minimal Mode BG */
          <>
             <div className="absolute inset-0 bg-white z-0" />
             <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-gray-50/50 rounded-full blur-3xl pointer-events-none" />
          </>
        )}
        
        <div className="max-w-5xl mx-auto flex flex-col items-center gap-12 relative z-10 text-center">
          <div className="space-y-8 flex flex-col items-center w-full">
            
            {/* Headline */}
            <h1 className={`text-[42px] md:text-[56px] font-extrabold leading-[1.1] tracking-tight ${isDark ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]' : 'text-black'}`}>
              {t('heroHeadline')}
            </h1>

            {/* Subhead */}
            <div className="flex flex-col gap-4 items-center">
               <div className="h-1 w-20 bg-primary rounded-full shadow-[0_0_8px_rgba(255,106,0,0.6)]" />
               <p className={`text-[16px] md:text-[18px] font-medium leading-relaxed max-w-xl ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                 {t('heroSubhead')}
               </p>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center w-full">
              <button 
                onClick={onStart}
                className="px-8 py-3.5 bg-primary hover:bg-primary-hover text-white font-semibold text-[17px] rounded-xl shadow-glow-orange transform hover:scale-[1.02] active:scale-95 transition-all duration-200"
              >
                {t('ctaStart')}
              </button>
              <button className="px-8 py-3.5 bg-secondary text-white font-semibold text-[17px] rounded-xl shadow-glow-purple hover:bg-secondary/90 transform hover:scale-[1.02] active:scale-95 transition-all duration-200">
                {t('ctaExamples')}
              </button>
            </div>

            {/* Hero Visual - Uploaded Image Centered */}
            <div className="relative group w-full max-w-4xl mt-8 mx-auto">
               {/* Dynamic Glow Behind Image */}
               {isDark && <div className="absolute inset-0 bg-gradient-to-tr from-primary to-secondary opacity-25 blur-3xl rounded-3xl transform scale-95 animate-pulse-slow -z-10" />}
               
               <div className="relative z-10 w-full h-auto rounded-2xl overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-[1.005]">
                 <img 
                   src="hero.jpg" 
                   alt="Smart Ad Maker Hero" 
                   className={`w-full h-auto object-cover rounded-2xl ${isDark ? 'border border-white/10' : 'border border-gray-200'}`}
                   onError={(e) => { e.currentTarget.style.display = 'none'; }}
                 />
                 
                 {/* Optional Badge Overlay */}
                 <div className={`absolute bottom-4 right-4 px-3 py-1.5 rounded-lg border backdrop-blur-md shadow-lg flex items-center gap-2 ${isDark ? 'bg-black/70 border-white/10' : 'bg-white/80 border-white/40'}`}>
                     <div className="w-2 h-2 rounded-full bg-primary shadow-glow-orange animate-pulse" />
                     <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-black'}`}>AI Generated</p>
                 </div>
               </div>
            </div>

          </div>
        </div>
      </section>

      {/* Comparison Showcase Section - MOVED HERE */}
      <section className={`py-24 transition-colors duration-300 ${isDark ? 'bg-dark-surface' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className={`text-3xl md:text-4xl font-extrabold mb-4 ${isDark ? 'text-white' : 'text-black'}`}>{t('showcaseTitle')}</h2>
            <p className={`text-lg mb-12 max-w-2xl mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{t('showcaseDesc')}</p>
            
            <div className="grid md:grid-cols-2 gap-8">
               {/* Showcase Item 1: Headphones */}
               <div className="relative group rounded-2xl overflow-hidden shadow-2xl transform hover:scale-[1.02] transition-transform duration-300">
                  <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-8`}>
                     <div>
                       <p className="text-white font-bold text-xl text-left">Product Enhancement</p>
                       <p className="text-gray-300 text-sm text-left mt-1">Automatic lighting & color correction</p>
                     </div>
                  </div>
                  <img src="showcase_headphones.jpg" alt="Headphones Before After" className="w-full h-auto object-cover" onError={(e) => e.currentTarget.style.display = 'none'} />
               </div>

               {/* Showcase Item 2: Perfume */}
               <div className="relative group rounded-2xl overflow-hidden shadow-2xl transform hover:scale-[1.02] transition-transform duration-300">
                  <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-8`}>
                     <div>
                       <p className="text-white font-bold text-xl text-left">Luxury Ad Generation</p>
                       <p className="text-gray-300 text-sm text-left mt-1">High-end background & composition</p>
                     </div>
                  </div>
                  <img src="showcase_perfume.jpg" alt="Perfume Before After" className="w-full h-auto object-cover" onError={(e) => e.currentTarget.style.display = 'none'} />
               </div>
            </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className={`py-24 transition-colors duration-300 ${isDark ? 'bg-dark-bg' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-6">
           <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((num) => (
                <div key={num} className={`group p-8 rounded-2xl border transition-all duration-300 ${isDark ? 'bg-dark-surface border-dark-border hover:border-secondary/50' : 'bg-white border-light-border hover:shadow-lg'}`}>
                  <div className="w-12 h-12 bg-gray-100 dark:bg-dark-bg text-primary mb-6 flex items-center justify-center text-2xl rounded-xl group-hover:bg-primary group-hover:text-white transition-colors shadow-sm">
                    {num === 1 ? '📸' : num === 2 ? '💡' : num === 3 ? '⚡' : '📈'}
                  </div>
                  <h3 className={`font-bold text-xl mb-3 ${isDark ? 'text-white' : 'text-black'}`}>{t(`feature${num}Title`)}</h3>
                  <p className={`text-sm leading-relaxed ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {t(`feature${num}Desc`)}
                  </p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 border-t mt-auto transition-colors duration-300 ${isDark ? 'bg-dark-surface border-dark-border' : 'bg-light-surface border-light-border'}`}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
             {/* Logo Icon - Reverted to X */}
             <div className="w-10 h-10 bg-primary text-white flex items-center justify-center rounded-lg font-bold text-xl shadow-glow-orange">
               X
             </div>
             <div>
                <p className={`font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-black'}`}>Smart Ad Maker</p>
                <p className="text-xs text-gray-500 font-medium mt-1 font-poppins">
                  {t('footerCredit')}
                </p>
             </div>
          </div>
          
          <div className="flex gap-6">
             <a href="#" className="text-gray-500 hover:text-primary text-sm font-semibold transition-colors">Privacy</a>
             <a href="#" className="text-gray-500 hover:text-primary text-sm font-semibold transition-colors">Terms</a>
             <a href="#" className="text-gray-500 hover:text-primary text-sm font-semibold transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};