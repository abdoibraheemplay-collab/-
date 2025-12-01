import React, { useState, useRef, useEffect } from 'react';
import { Language, AspectRatio, PosterStyle, GeneratedImage, CopywritingTone, CopywritingDialect, CopywritingResult, UploadedAsset, AdAnalysis } from '../types';
import { translations } from '../translations';
import { enhancePrompt, generatePoster, editImage, enhanceEditCommand, generateAdCopy, generateAdCopyFromImage, analyzeImageForPrompt, analyzeAdQuality, translateText } from '../services/geminiService';
import { TutorialOverlay } from './TutorialOverlay';

interface Props {
  lang: Language;
  onBack: () => void;
}

export const AppPage: React.FC<Props> = ({ lang, onBack }) => {
  const t = (key: string) => translations[key][lang];
  const isRtl = lang === 'ar';

  // --- State: Assets ---
  const [uploadedAssets, setUploadedAssets] = useState<UploadedAsset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [isEnhancingAsset, setIsEnhancingAsset] = useState(false);
  
  // --- State: Configuration ---
  const [userPrompt, setUserPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<PosterStyle>(PosterStyle.REALISTIC);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.PORTRAIT);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [isTranslatingPrompt, setIsTranslatingPrompt] = useState(false);
  
  // --- State: Generation ---
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [gallery, setGallery] = useState<GeneratedImage[]>([]);

  // --- State: Analysis ---
  const [adAnalysis, setAdAnalysis] = useState<AdAnalysis | null>(null);
  const [isAnalyzingAd, setIsAnalyzingAd] = useState(false);
  
  // --- State: Post-Edit ---
  const [editInstruction, setEditInstruction] = useState('');
  
  // --- State: Copywriting ---
  const [copyTone, setCopyTone] = useState<CopywritingTone>(CopywritingTone.PROFESSIONAL);
  const [copyDialect, setCopyDialect] = useState<CopywritingDialect>(CopywritingDialect.MSA);
  const [copyContext, setCopyContext] = useState('');
  const [copyResult, setCopyResult] = useState<CopywritingResult | null>(null);
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  const [isTranslatingContext, setIsTranslatingContext] = useState(false);

  // --- State: Image Analyzer ---
  const [analyzedPrompt, setAnalyzedPrompt] = useState('');
  const [isAnalyzingPrompt, setIsAnalyzingPrompt] = useState(false);

  // --- State: UI & Tutorial ---
  const [openSection, setOpenSection] = useState<'workshop' | 'analyzer' | 'config' | 'copy' | 'gallery' | 'none'>('workshop');
  const [showWelcome, setShowWelcome] = useState(true);
  const [showTutorial, setShowTutorial] = useState(true);
  const [tutorialStep, setTutorialStep] = useState(1);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowWelcome(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  // --- Tutorial Logic ---
  const handleTutorialNext = () => {
    if (tutorialStep < 4) {
      setTutorialStep(tutorialStep + 1);
      if (tutorialStep + 1 === 1) setOpenSection('workshop');
      if (tutorialStep + 1 === 2) setOpenSection('config');
      if (tutorialStep + 1 === 3) setOpenSection('config');
      if (tutorialStep + 1 === 4) setOpenSection('copy');
    } else {
      setShowTutorial(false);
    }
  };

  // --- Handlers ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const match = result.match(/^data:(.*);base64,/);
          const mimeType = match ? match[1] : file.type;
          const base64 = result.replace(/^data:image\/\w+;base64,/, '');
          const newAsset: UploadedAsset = { id: Date.now() + Math.random().toString(), base64, mimeType, previewUrl: result };
          setUploadedAssets(prev => [...prev, newAsset]);
          if (uploadedAssets.length === 0) setSelectedAssetId(newAsset.id);
        };
        reader.readAsDataURL(file);
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAutoEnhanceAsset = async () => {
    if (!selectedAssetId) return;
    const asset = uploadedAssets.find(a => a.id === selectedAssetId);
    if (!asset) return;
    setIsEnhancingAsset(true);
    try {
      const result = await editImage(asset.base64, asset.mimeType, "Improve lighting, clarity, and color balance.");
      const newPreviewUrl = `data:${result.mimeType};base64,${result.base64}`;
      const updatedAsset = { ...asset, base64: result.base64, mimeType: result.mimeType, previewUrl: newPreviewUrl };
      setUploadedAssets(prev => prev.map(a => a.id === asset.id ? updatedAsset : a));
    } catch (e) { console.error(e); alert("Enhance failed"); } finally { setIsEnhancingAsset(false); }
  };

  const handleGenerate = async () => {
    if (uploadedAssets.length === 0) { alert(t('errorNoImage')); return; }
    setIsGenerating(true);
    try {
      const imagesForApi = uploadedAssets.map(a => ({ base64: a.base64, mimeType: a.mimeType }));
      const result = await generatePoster(imagesForApi, userPrompt, aspectRatio, isAutoMode);
      setGeneratedImage({ id: Date.now().toString(), base64Data: result.base64, mimeType: result.mimeType, imageUrl: `data:${result.mimeType};base64,${result.base64}`, timestamp: Date.now(), prompt: userPrompt });
      setOpenSection('copy');
      if (showTutorial && tutorialStep === 3) handleTutorialNext();
    } catch (e) { console.error(e); alert("Generation failed"); } finally { setIsGenerating(false); }
  };

  const handleAnalyzeImage = async () => {
     if(!selectedAssetId) return;
     setIsAnalyzingPrompt(true);
     const asset = uploadedAssets.find(a => a.id === selectedAssetId);
     try {
        if(asset) {
            const prompt = await analyzeImageForPrompt(asset.base64, asset.mimeType, lang);
            setAnalyzedPrompt(prompt);
        }
     } catch(e) { console.error(e); } finally { setIsAnalyzingPrompt(false); }
  }

  const handleGenerateCopy = async () => {
     setIsGeneratingCopy(true);
     try {
         const res = await generateAdCopy(copyContext || userPrompt, copyTone, copyDialect);
         setCopyResult(res);
     } catch(e) { console.error(e); } finally { setIsGeneratingCopy(false); }
  }

  const handleGenerateCopyFromImage = async () => {
    if (!selectedAssetId) return;
    const asset = uploadedAssets.find(a => a.id === selectedAssetId);
    if (!asset) return;

    setIsGeneratingCopy(true);
    try {
      const res = await generateAdCopyFromImage(asset.base64, asset.mimeType, copyTone, copyDialect);
      setCopyResult(res);
    } catch (e) { console.error(e); } finally { setIsGeneratingCopy(false); }
  }

  const handleEnhancePrompt = async () => {
      setIsEnhancingPrompt(true);
      try { setUserPrompt(await enhancePrompt(userPrompt, selectedStyle, lang)); } catch(e) {} finally { setIsEnhancingPrompt(false); }
  }
  
  const handleTranslatePrompt = async () => {
      setIsTranslatingPrompt(true);
      try { 
          const target = /[\u0600-\u06FF]/.test(userPrompt) ? 'en' : 'ar';
          setUserPrompt(await translateText(userPrompt, target)); 
      } catch(e) {} finally { setIsTranslatingPrompt(false); }
  }

  const handleEditResult = async () => {
      if(!generatedImage || !editInstruction) return;
      setIsGenerating(true);
      try {
          const enhanced = await enhanceEditCommand(editInstruction, lang);
          const res = await editImage(generatedImage.base64Data, generatedImage.mimeType, enhanced);
          setGeneratedImage({ ...generatedImage, base64Data: res.base64, mimeType: res.mimeType, imageUrl: `data:${res.mimeType};base64,${res.base64}` });
          setEditInstruction('');
      } catch(e){} finally { setIsGenerating(false); }
  }

  // --- UI Components ---

  const SectionButton = ({ title, section, icon, isOpen }: any) => (
    <button 
      onClick={() => setOpenSection(isOpen ? 'none' : section)}
      className={`w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 mb-2 border ${
        isOpen 
        ? 'bg-secondary text-white shadow-glow-purple border-secondary' 
        : 'bg-white dark:bg-dark-surface border-light-border dark:border-dark-border text-gray-700 dark:text-gray-300 hover:border-secondary dark:hover:border-secondary'
      }`}
    >
      <div className="flex items-center gap-3 font-bold text-lg">
        <span>{icon}</span> 
        <span>{title}</span>
      </div>
      <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
    </button>
  );

  const InputArea = ({ ...props }) => (
      <textarea 
        {...props} 
        className="w-full bg-light-surface dark:bg-dark-bg border border-light-border dark:border-dark-border text-black dark:text-white p-3 rounded-xl outline-none focus:border-secondary focus:shadow-glow-purple transition-all resize-y text-sm"
      />
  );
  
  const SelectBox = ({ children, ...props }: any) => (
      <select {...props} className="w-full bg-light-surface dark:bg-dark-bg border border-light-border dark:border-dark-border text-black dark:text-white p-3 rounded-xl outline-none focus:border-secondary focus:shadow-glow-purple transition-all text-sm appearance-none cursor-pointer">
          {children}
      </select>
  );

  return (
    <div className={`min-h-[calc(100vh-80px)] p-6 ${isRtl ? 'rtl' : 'ltr'}`}>
      
      {showTutorial && <TutorialOverlay step={tutorialStep} totalSteps={4} onNext={handleTutorialNext} onSkip={() => setShowTutorial(false)} lang={lang} />}
      
      {showWelcome && !showTutorial && (
         <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-40 bg-white dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-2xl rounded-full px-6 py-3 animate-fadeIn">
            <span className="font-bold text-primary">{t('welcomeTitle')}</span>
         </div>
      )}

      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT PANEL */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-dark-surface border border-light-border dark:border-dark-border p-6 rounded-2xl shadow-xl transition-colors duration-300">
             
            <button onClick={onBack} className="text-gray-500 hover:text-primary mb-6 text-sm font-bold flex items-center gap-2 transition-colors">
               {isRtl ? '→' : '←'} {t('backHome')}
            </button>

            {/* 1. WORKSHOP */}
            <SectionButton title={t('assetStudioTitle')} section="workshop" icon="🛠️" isOpen={openSection === 'workshop'} />
            {openSection === 'workshop' && (
               <div className="mb-6 animate-fadeIn space-y-4 p-4 bg-light-surface dark:bg-dark-bg rounded-xl border border-light-border dark:border-dark-border">
                  <div onClick={() => fileInputRef.current?.click()} className="cursor-pointer border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-primary dark:hover:border-primary bg-transparent p-8 flex flex-col items-center justify-center rounded-xl transition-all group">
                     <div className="w-10 h-10 bg-gray-100 dark:bg-dark-surface rounded-full flex items-center justify-center text-primary group-hover:scale-110 transition-transform mb-2">↑</div>
                     <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('uploadLabel')}</p>
                     <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" multiple className="hidden" />
                  </div>
                  
                  {uploadedAssets.length > 0 && (
                     <div className="grid grid-cols-3 gap-2">
                        {uploadedAssets.map(asset => (
                           <div key={asset.id} onClick={() => setSelectedAssetId(asset.id)} className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${selectedAssetId === asset.id ? 'border-primary shadow-glow-orange' : 'border-transparent'}`}>
                              <img src={asset.previewUrl} className="w-full h-full object-cover" alt="asset" />
                           </div>
                        ))}
                     </div>
                  )}
                  {selectedAssetId && (
                     <button onClick={handleAutoEnhanceAsset} disabled={isEnhancingAsset} className="w-full py-2.5 bg-secondary text-white rounded-lg text-sm font-bold shadow-glow-purple hover:scale-[1.01] transition-all">
                        {isEnhancingAsset ? 'Enhancing...' : t('autoEnhanceBtn')}
                     </button>
                  )}
               </div>
            )}

            {/* 2. ANALYZER */}
            <SectionButton title={t('analyzerTitle')} section="analyzer" icon="👁️" isOpen={openSection === 'analyzer'} />
            {openSection === 'analyzer' && (
              <div className="mb-6 animate-fadeIn p-4 bg-light-surface dark:bg-dark-bg rounded-xl border border-light-border dark:border-dark-border space-y-4">
                 <button onClick={handleAnalyzeImage} disabled={!selectedAssetId || isAnalyzingPrompt} className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-bold shadow-glow-orange hover:scale-[1.01] transition-all disabled:opacity-50 disabled:shadow-none">
                    {isAnalyzingPrompt ? t('analyzing') : t('analyzeImageBtn')}
                 </button>
                 {analyzedPrompt && (
                   <>
                     <InputArea readOnly value={analyzedPrompt} rows={4} />
                     <button onClick={() => { setUserPrompt(analyzedPrompt); setOpenSection('config'); }} className="w-full py-2 bg-gray-200 dark:bg-dark-surface text-black dark:text-white rounded-lg text-xs font-bold uppercase hover:bg-gray-300 dark:hover:bg-gray-700">{t('usePromptBtn')}</button>
                   </>
                 )}
              </div>
            )}

            {/* 3. GENERATE */}
            <SectionButton title={t('generateBtn')} section="config" icon="🚀" isOpen={openSection === 'config'} />
            {openSection === 'config' && (
              <div className="mb-6 animate-fadeIn p-4 bg-light-surface dark:bg-dark-bg rounded-xl border border-light-border dark:border-dark-border space-y-5">
                 <div className="flex items-center justify-between p-3 bg-white dark:bg-dark-surface rounded-lg border border-light-border dark:border-dark-border">
                    <span className="text-sm font-bold">{t('autoModeLabel')}</span>
                    <button onClick={() => setIsAutoMode(!isAutoMode)} className={`w-12 h-6 rounded-full relative transition-colors ${isAutoMode ? 'bg-secondary' : 'bg-gray-300 dark:bg-gray-700'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${isAutoMode ? (isRtl ? 'left-1' : 'right-1') : (isRtl ? 'right-1' : 'left-1')}`} />
                    </button>
                 </div>

                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">{t('ratioLabel')}</label>
                    <div className="flex gap-2">
                        {Object.values(AspectRatio).map((r) => (
                          <button key={r} onClick={() => setAspectRatio(r)} className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${aspectRatio === r ? 'bg-black dark:bg-white text-white dark:text-black border-transparent' : 'bg-transparent border-gray-300 dark:border-gray-700 text-gray-500'}`}>{r}</button>
                        ))}
                    </div>
                 </div>

                 {!isAutoMode && (
                    <SelectBox value={selectedStyle} onChange={(e: any) => setSelectedStyle(e.target.value)}>
                        {Object.values(PosterStyle).map(s => <option key={s} value={s}>{s}</option>)}
                    </SelectBox>
                 )}

                 <div className="space-y-2">
                    <div className="flex justify-between">
                       <label className="text-xs font-bold text-gray-500 uppercase">{t('ideaPlaceholder')}</label>
                       <span className="text-xs text-gray-400">{t('optionalLabel')}</span>
                    </div>
                    <InputArea value={userPrompt} onChange={(e: any) => setUserPrompt(e.target.value)} placeholder={t('ideaPlaceholder')} rows={3} />
                    <div className="flex gap-2">
                       <button onClick={handleEnhancePrompt} disabled={!userPrompt} className="flex-1 py-1.5 bg-secondary/10 text-secondary text-xs font-bold rounded hover:bg-secondary/20 transition-colors">✨ {t('enhanceBtn')}</button>
                       <button onClick={handleTranslatePrompt} disabled={!userPrompt} className="flex-1 py-1.5 bg-primary/10 text-primary text-xs font-bold rounded hover:bg-primary/20 transition-colors">🌐 {t('translateBtn')}</button>
                    </div>
                 </div>

                 <button onClick={handleGenerate} disabled={isGenerating} className="w-full py-4 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold text-lg shadow-glow-orange hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:shadow-none">
                    {isGenerating ? t('generating') : t('generateBtn')}
                 </button>
              </div>
            )}

            {/* 4. COPYWRITING */}
            <SectionButton title={t('copywritingTitle')} section="copy" icon="✍️" isOpen={openSection === 'copy'} />
            {openSection === 'copy' && (
               <div className="mb-6 animate-fadeIn p-4 bg-light-surface dark:bg-dark-bg rounded-xl border border-light-border dark:border-dark-border space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                     <SelectBox value={copyTone} onChange={(e: any) => setCopyTone(e.target.value)}>{Object.values(CopywritingTone).map(t => <option key={t} value={t}>{t}</option>)}</SelectBox>
                     <SelectBox value={copyDialect} onChange={(e: any) => setCopyDialect(e.target.value)}>{Object.values(CopywritingDialect).map(d => <option key={d} value={d}>{d}</option>)}</SelectBox>
                  </div>
                  
                  {/* Generate from Image Button */}
                  {selectedAssetId && (
                     <button 
                       onClick={handleGenerateCopyFromImage} 
                       disabled={isGeneratingCopy}
                       className="w-full py-2 bg-gradient-to-r from-purple-900 to-black border border-secondary/50 text-white rounded-lg text-xs font-bold shadow-md hover:shadow-glow-purple transition-all flex items-center justify-center gap-2"
                     >
                       <span>📷</span> {t('generateCopyFromImageBtn')}
                     </button>
                  )}
                  
                  <div className="relative">
                    <div className="absolute inset-x-0 top-[-10px] flex items-center justify-center">
                       <span className="bg-light-surface dark:bg-dark-bg px-2 text-[10px] text-gray-500 font-bold uppercase">OR</span>
                    </div>
                  </div>

                  <InputArea value={copyContext} onChange={(e: any) => setCopyContext(e.target.value)} placeholder={t('copyContextPlaceholder')} rows={6} />
                  
                  <button onClick={handleGenerateCopy} disabled={isGeneratingCopy} className="w-full py-3 bg-secondary text-white rounded-xl font-bold text-sm shadow-glow-purple hover:scale-[1.01] transition-all">
                     {isGeneratingCopy ? 'Writing...' : t('generateCopyBtn')}
                  </button>

                  {copyResult && (
                     <div className="p-4 bg-white dark:bg-dark-surface rounded-xl border border-light-border dark:border-dark-border space-y-3 shadow-inner">
                        <div><p className="text-xs font-bold text-gray-500 uppercase mb-1">{t('headline')}</p><p className="font-bold text-lg">{copyResult.headline}</p></div>
                        <div><p className="text-xs font-bold text-gray-500 uppercase mb-1">{t('bodyCopy')}</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{copyResult.body}</p></div>
                        <div><p className="text-xs font-bold text-gray-500 uppercase mb-1">{t('cta')}</p><span className="inline-block px-3 py-1 bg-primary text-white rounded text-xs font-bold">{copyResult.cta}</span></div>
                     </div>
                  )}
               </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL (DISPLAY) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
           <div className="bg-white dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-8 flex-grow min-h-[600px] flex flex-col items-center justify-center relative shadow-2xl transition-colors duration-300">
              
              {generatedImage ? (
                 <div className="w-full flex flex-col items-center">
                    <img src={generatedImage.imageUrl} className="max-h-[65vh] rounded-lg shadow-2xl border border-light-border dark:border-white/5" alt="Result" />
                    
                    <div className="flex flex-wrap gap-4 mt-8">
                       <button onClick={() => setGallery(prev => [generatedImage, ...prev])} className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-black dark:text-white rounded-lg font-bold text-sm hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors">
                          💾 {t('saveToGalleryBtn')}
                       </button>
                       <button onClick={() => { const a = document.createElement('a'); a.href = generatedImage.imageUrl; a.download = 'ad.png'; a.click(); }} className="px-6 py-3 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg font-bold text-sm hover:border-primary transition-colors">
                          ⬇ {t('downloadBtn')}
                       </button>
                       <button onClick={async () => {
                           if(!generatedImage) return;
                           setIsAnalyzingAd(true);
                           try { setAdAnalysis(await analyzeAdQuality(generatedImage.base64Data, generatedImage.mimeType, lang)); } catch(e){} finally { setIsAnalyzingAd(false); }
                       }} disabled={isAnalyzingAd} className="px-6 py-3 bg-transparent border-2 border-secondary text-secondary rounded-lg font-bold text-sm hover:bg-secondary hover:text-white transition-colors">
                          📊 {isAnalyzingAd ? 'Analyzing...' : t('analyzeBtn')}
                       </button>
                    </div>

                    {/* Editor Input */}
                    <div className="w-full max-w-2xl mt-8 bg-light-surface dark:bg-dark-bg p-4 rounded-xl border border-light-border dark:border-dark-border flex gap-2">
                       <input type="text" value={editInstruction} onChange={(e) => setEditInstruction(e.target.value)} placeholder={t('editLabel')} className="flex-grow bg-transparent text-sm outline-none text-black dark:text-white" />
                       <button onClick={handleEditResult} className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-lg text-xs font-bold uppercase hover:opacity-80">{t('editBtn')}</button>
                    </div>

                    {/* Analysis Result */}
                    {adAnalysis && (
                       <div className="w-full max-w-2xl mt-8 p-6 bg-white dark:bg-dark-surface rounded-xl border border-light-border dark:border-dark-border shadow-lg animate-fadeIn">
                          <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200 dark:border-white/5">
                             <h3 className="font-bold uppercase text-gray-500">{t('analysisScore')}</h3>
                             <div className="text-4xl font-extrabold text-primary">{adAnalysis.score}<span className="text-lg text-gray-400">/10</span></div>
                          </div>
                          <div className="grid md:grid-cols-2 gap-6">
                             <div><h4 className="text-green-500 font-bold uppercase text-xs mb-2">✅ Strengths</h4><ul className="text-sm space-y-1">{adAnalysis.strengths.map((s,i) => <li key={i}>• {s}</li>)}</ul></div>
                             <div><h4 className="text-secondary font-bold uppercase text-xs mb-2">⚡ Improvements</h4><ul className="text-sm space-y-1">{adAnalysis.improvements.map((s,i) => <li key={i}>• {s}</li>)}</ul></div>
                          </div>
                       </div>
                    )}
                 </div>
              ) : (
                 <div className="text-center opacity-40">
                    <div className="text-8xl font-black text-gray-300 dark:text-gray-800 mb-4">SAM</div>
                    <p className="text-xl font-bold uppercase text-gray-400 dark:text-gray-600">Smart Ad Maker</p>
                 </div>
              )}
              
              {isGenerating && (
                 <div className="absolute inset-0 bg-white/80 dark:bg-black/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center rounded-2xl">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="font-bold text-primary animate-pulse">{t('generating')}</p>
                 </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};