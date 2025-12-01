
import React from 'react';
import { Language } from '../types';
import { translations } from '../translations';

interface Props {
  step: number;
  totalSteps: number;
  onNext: () => void;
  onSkip: () => void;
  lang: Language;
}

export const TutorialOverlay: React.FC<Props> = ({ step, totalSteps, onNext, onSkip, lang }) => {
  const t = (key: string) => translations[key][lang];
  const isRtl = lang === 'ar';

  const stepInfo = [
    { title: 'tutorialStep1Title', desc: 'tutorialStep1Desc' },
    { title: 'tutorialStep2Title', desc: 'tutorialStep2Desc' },
    { title: 'tutorialStep3Title', desc: 'tutorialStep3Desc' },
    { title: 'tutorialStep4Title', desc: 'tutorialStep4Desc' },
  ];

  const currentInfo = stepInfo[step - 1];
  const isLastStep = step === totalSteps;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`relative bg-white dark:bg-dark-surface border border-light-border dark:border-white/10 rounded-2xl shadow-2xl p-8 max-w-md w-full ${isRtl ? 'rtl' : 'ltr'}`}>
        
        {/* Progress */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-light-border dark:border-white/10">
          <div className="flex gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div 
                key={i} 
                className={`h-2 w-2 rounded-full transition-colors ${i + 1 === step ? 'bg-primary shadow-glow-orange' : 'bg-gray-300 dark:bg-gray-700'}`} 
              />
            ))}
          </div>
          <button onClick={onSkip} className="text-xs font-bold text-gray-500 hover:text-black dark:hover:text-white uppercase transition-colors">
            {t('tutorialSkip')}
          </button>
        </div>

        {/* Content */}
        <h3 className="text-2xl font-bold text-black dark:text-white mb-3">{t(currentInfo.title)}</h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-8">
          {t(currentInfo.desc)}
        </p>

        {/* Action */}
        <div className="flex justify-end">
          <button 
            onClick={onNext}
            className="px-8 py-3 bg-secondary text-white font-bold rounded-lg shadow-glow-purple hover:scale-105 transition-all"
          >
            {isLastStep ? t('tutorialFinish') : t('tutorialNext')}
          </button>
        </div>
      </div>
    </div>
  );
};
