
import React, { useState, useRef } from 'react';
import { ProcessedImage } from './types';
import { transformImage } from './services/geminiService';
import { translations } from './translations';

const MOCK_ACCOUNTS = [
  { name: 'Firdavs Programmer', email: 'firdavs20022@gmail.com', avatar: 'FP', color: 'bg-indigo-600' },
  { name: 'Studio Member', email: 'member@aura.ai', avatar: 'SM', color: 'bg-rose-600' }
];

const App: React.FC = () => {
  const [lang, setLang] = useState<'uz' | 'en' | 'ru'>('uz');
  const t = translations[lang];

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<typeof MOCK_ACCOUNTS[0] | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editSectionRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLElement>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const autoRemoveBackground = async (file: File) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }

    setIsProcessing(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await transformImage(base64, file.type, 'REMOVE');
      
      const newImg: ProcessedImage = {
        original: URL.createObjectURL(file),
        processed: result,
        mode: 'REMOVE',
        timestamp: Date.now()
      };

      setProcessedImages(prev => [newImg, ...prev]);
      
      setTimeout(() => {
        galleryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 700);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const onFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError(t.errorType);
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    autoRemoveBackground(file);
  };

  const handleLogin = (acc: typeof MOCK_ACCOUNTS[0]) => {
    setCurrentUser(acc);
    setIsLoggedIn(true);
    setShowLoginModal(false);
    if (selectedFile) autoRemoveBackground(selectedFile);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#010204] text-white selection:bg-indigo-500/30 font-inter">
      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl">
          <div className="relative w-full max-w-md bg-[#0a0c14] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl animate-in zoom-in duration-300">
            <h2 className="text-2xl font-black text-white mb-8 text-center tracking-tighter uppercase">{t.login}</h2>
            <div className="space-y-3">
              {MOCK_ACCOUNTS.map(acc => (
                <button key={acc.email} onClick={() => handleLogin(acc)} className="w-full flex items-center gap-5 p-5 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all text-left group">
                  <div className={`w-12 h-12 rounded-xl ${acc.color} flex items-center justify-center text-white font-black shadow-lg`}>{acc.avatar}</div>
                  <div>
                    <p className="text-md font-black text-white">{acc.name}</p>
                    <p className="text-xs text-gray-500 font-bold">{acc.email}</p>
                  </div>
                </button>
              ))}
            </div>
            <button onClick={() => setShowLoginModal(false)} className="mt-8 w-full py-3 text-gray-600 font-bold hover:text-white transition-colors uppercase text-[10px] tracking-widest">Bekor qilish</button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/5 px-8 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-rose-500 flex items-center justify-center font-black text-lg shadow-lg">A</div>
            <h1 className="text-xl font-outfit font-black tracking-tighter uppercase">Aura<span className="gradient-text">BG</span></h1>
          </div>

          <div className="flex items-center gap-5">
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as any)}
              className="bg-transparent border border-white/10 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase outline-none cursor-pointer hover:bg-white/5"
            >
              <option value="uz" className="bg-[#0a0c14]">O'ZB</option>
              <option value="en" className="bg-[#0a0c14]">ENG</option>
              <option value="ru" className="bg-[#0a0c14]">РУС</option>
            </select>
            
            {!isLoggedIn ? (
              <button onClick={() => setShowLoginModal(true)} className="px-6 py-2 rounded-xl bg-white text-black font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 transition-all">{t.login}</button>
            ) : (
              <div className="flex items-center gap-3 glass px-3 py-1 rounded-xl border border-white/10">
                <span className="text-[10px] font-black uppercase text-indigo-400">{currentUser?.avatar}</span>
                <div className={`w-7 h-7 rounded-lg ${currentUser?.color} shadow-lg`} />
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-20">
        <section ref={editSectionRef} className="grid lg:grid-cols-2 gap-16 items-center mb-32">
          <div className="space-y-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-[0.2em]">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              {t.autoInfo}
            </div>
            <h2 className="text-6xl lg:text-8xl font-outfit font-black leading-[0.95] tracking-tighter uppercase">
              {t.heroTitle} <br /> <span className="gradient-text">{t.heroSpan}</span>
            </h2>
            <p className="text-lg text-gray-500 font-bold leading-relaxed max-w-lg">
              {t.heroDesc}
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto px-12 py-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-lg transition-all shadow-[0_15px_40px_-10px_rgba(79,70,229,0.4)] uppercase tracking-widest"
              >
                {t.uploadBtn}
              </button>
            </div>
            <input type="file" ref={fileInputRef} onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])} className="hidden" accept="image/*" />
          </div>

          <div 
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) onFileSelect(e.dataTransfer.files[0]); }}
            className={`relative p-8 glass rounded-[3rem] aspect-square transition-all duration-500 border-2 border-dashed flex flex-col items-center justify-center text-center ${isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]' : 'border-white/5'}`}
          >
            {previewUrl ? (
              <div className="w-full h-full relative rounded-2xl overflow-hidden group border border-white/5 bg-black/20">
                <img src={previewUrl} className={`w-full h-full object-contain transition-all duration-500 ${isProcessing ? 'blur-xl opacity-40 scale-110' : ''}`} alt="Preview" />
                {isProcessing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                    <div className="w-16 h-16 border-[4px] border-indigo-500 border-t-transparent rounded-full animate-spin mb-6" />
                    <span className="text-white font-black uppercase tracking-[0.4em] text-[9px]">{t.processing}</span>
                  </div>
                )}
                {!isProcessing && (
                   <button onClick={() => {setPreviewUrl(null); setSelectedFile(null);}} className="absolute top-6 right-6 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-red-500 transition-all text-sm">✕</button>
                )}
              </div>
            ) : (
              <div onClick={() => fileInputRef.current?.click()} className="cursor-pointer group flex flex-col items-center p-8">
                <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 mb-6">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
                </div>
                <p className="text-xl font-black uppercase tracking-tighter mb-1">{t.dropText}</p>
                <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em]">{t.clickText}</p>
              </div>
            )}
            {error && <div className="absolute -bottom-10 left-0 right-0 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-black uppercase rounded-xl">{error}</div>}
          </div>
        </section>

        {/* Results Gallery */}
        <section ref={galleryRef} className={`pt-24 border-t border-white/5 space-y-16 transition-all duration-1000 ${processedImages.length > 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
          <div className="flex justify-between items-end">
            <h3 className="text-4xl font-outfit font-black tracking-tighter uppercase gradient-text">{t.results}</h3>
            <button onClick={() => setProcessedImages([])} className="px-6 py-3 glass text-[9px] font-black text-gray-500 hover:text-white rounded-xl transition-all uppercase tracking-widest">{t.clear}</button>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {processedImages.map(img => (
              <div key={img.timestamp} className="group glass rounded-[2rem] p-6 border border-white/5 hover:border-indigo-500/20 transition-all duration-300 shadow-xl">
                {/* Transparency Preview Grid */}
                <div className="aspect-square rounded-xl overflow-hidden mb-6 flex items-center justify-center p-6 relative bg-white" 
                     style={{
                       backgroundImage: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
                       backgroundSize: '12px 12px',
                       backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px'
                     }}>
                  <img src={img.processed} className="max-w-full max-h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.2)] group-hover:scale-105 transition-transform duration-300" alt="Result" />
                </div>
                <button 
                  onClick={() => { const a = document.createElement('a'); a.href = img.processed; a.download = `aurabg-no-bg-${img.timestamp}.png`; a.click(); }}
                  className="w-full py-4 rounded-xl bg-white text-black font-black text-[10px] uppercase tracking-[0.2em] hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 shadow-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                  {t.download}
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-20 bg-black">
        <div className="max-w-7xl mx-auto px-8 text-center space-y-8">
          <div className="flex items-center justify-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-xl shadow-lg">A</div>
             <span className="font-outfit font-black text-2xl tracking-tighter uppercase">Aura<span className="gradient-text">BG</span></span>
          </div>
          <p className="text-gray-700 text-[9px] font-black tracking-[0.5em] uppercase leading-relaxed">© 2025 AuraBG Background Studio. 100% Transparency Engine.</p>
          <div className="flex justify-center gap-8 text-[9px] font-black text-indigo-900/40 uppercase tracking-[0.2em]">
            <span>Created by Firdavs Programmer</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
