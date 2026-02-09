import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { RiskDashboard } from './components/RiskDashboard';
import { AnalysisParams, FloodAnalysisResult } from './types';
import { analyzeFloodRisk } from './services/geminiService';
import { 
  MapPin, 
  Droplets, 
  Clock, 
  Layers, 
  TrendingUp, 
  Loader2, 
  Play, 
  AlertCircle, 
  ArrowRight, 
  ChevronLeft, 
  ShieldAlert, 
  Info,
  RefreshCw
} from 'lucide-react';

type AppView = 'INTRO' | 'SETUP' | 'RESULTS';

export default function App() {
  // Navigation State
  const [view, setView] = useState<AppView>('INTRO');
  
  // Application State
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FloodAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [lastParams, setLastParams] = useState<AnalysisParams | null>(null);

  // Form State
  const [city, setCity] = useState('Mumbai');
  const [rainfallIntensity, setRainfallIntensity] = useState(75);
  const [rainfallDuration, setRainfallDuration] = useState(4);
  const [drainageCapacity, setDrainageCapacity] = useState<'Poor' | 'Average' | 'Good' | null>(null);
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle URL Params for Shared Links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cityParam = params.get('city');

    if (cityParam) {
      const sharedParams: AnalysisParams = {
        city: cityParam,
        rainfallIntensity: Number(params.get('rainfallIntensity')) || 75,
        rainfallDuration: Number(params.get('rainfallDuration')) || 4,
        drainageCapacity: (params.get('drainageCapacity') as any) || null,
        imageBase64: null // Image cannot be shared via URL params
      };

      // Populate form
      setCity(sharedParams.city);
      setRainfallIntensity(sharedParams.rainfallIntensity);
      setRainfallDuration(sharedParams.rainfallDuration);
      setDrainageCapacity(sharedParams.drainageCapacity);

      // Auto-analyze
      setLoading(true);
      analyzeFloodRisk(sharedParams).then(res => {
        setResult(res);
        setLastParams(sharedParams);
        setView('RESULTS');
      }).catch(err => {
        console.error(err);
        const errorMsg = err instanceof Error ? err.message : "Could not retrieve shared analysis. Please try again.";
        setError(errorMsg);
      }).finally(() => {
        setLoading(false);
      });
    }
  }, []);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);

    const params: AnalysisParams = {
      city,
      rainfallIntensity,
      rainfallDuration,
      drainageCapacity,
      imageBase64: image
    };

    try {
      const data = await analyzeFloodRisk(params);
      setResult(data);
      setLastParams(params);
      setView('RESULTS');
      window.scrollTo(0, 0);
    } catch (err: any) {
      setError(err.message || "Analysis failed. Please check your connectivity and try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetToSetup = () => {
    setView('SETUP');
    window.scrollTo(0, 0);
    // Optional: Clear URL params to allow fresh start without reload
    try {
      window.history.pushState({}, '', window.location.pathname);
    } catch (e) {
      console.warn('Navigation state update failed:', e);
    }
  };

  // Validation Helpers
  const isRainfallValid = rainfallIntensity >= 0 && rainfallIntensity <= 500;
  const isDurationValid = rainfallDuration > 0 && rainfallDuration <= 72;

  // Fallback params object for dashboard if lastParams is somehow null in RESULTS view
  const currentParams: AnalysisParams = lastParams || {
    city,
    rainfallIntensity,
    rainfallDuration,
    drainageCapacity,
    imageBase64: image
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col selection:bg-teal-500/30 selection:text-teal-200">
      <Header isScrolled={isScrolled} />

      {/* Page 1: INTRO / LANDING */}
      {view === 'INTRO' && (
        <div className="flex-grow flex items-center justify-center px-4 py-20 animate-fade-in">
          <div className="max-w-3xl w-full text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-900/30 text-teal-400 border border-teal-800/50 text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(20,184,166,0.2)]">
              <ShieldAlert size={14} />
              SDG 13 – Climate Action
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-black text-slate-50 tracking-tighter drop-shadow-2xl">
                UrbanFlood<span className="text-teal-400">AI</span>
              </h1>
              <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
                Understand urban flood risk before the rain hits. Intelligence for resilient Indian cities.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => setView('SETUP')}
                className="w-full sm:w-auto px-10 py-5 bg-teal-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-teal-900/40 hover:bg-teal-500 hover:shadow-teal-900/60 transition-all flex items-center justify-center gap-3 active:scale-95"
              >
                Get Started
                <ArrowRight size={18} />
              </button>
              <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold italic">
                <Info size={16} />
                No registration required
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Page 2: SETUP / INPUTS */}
      {view === 'SETUP' && (
        <main className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 mt-16 lg:mt-24 animate-fade-in">
          <div className="mb-8 flex items-center justify-between">
            <div>
                <button onClick={() => setView('INTRO')} className="group flex items-center text-slate-400 hover:text-teal-400 font-bold text-xs uppercase tracking-widest mb-2 transition-colors">
                    <ChevronLeft size={16} className="mr-1 group-hover:-translate-x-1 transition-transform" />
                    Intro
                </button>
                <h2 className="text-3xl font-black text-slate-100 tracking-tight">Analysis Setup</h2>
                <p className="text-slate-400 font-medium">Configure environmental and geographical parameters</p>
            </div>
          </div>

          <div className="bg-slate-900 rounded-3xl shadow-2xl shadow-black/20 border border-slate-800 overflow-hidden ring-1 ring-white/5">
            <div className="p-6 md:p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Target City</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                        <MapPin size={18} />
                      </div>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-bold text-slate-100 placeholder-slate-600 outline-none transition-all shadow-inner"
                        placeholder="e.g. Mumbai, Deccan Plateau"
                      />
                    </div>
                  </div>

                  <FileUpload image={image} onImageChange={setImage} />
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Hydrological Factors</label>
                    
                    <div className="space-y-6">
                      
                      {/* Rainfall Intensity Input */}
                      <div>
                        <label className="flex items-center text-xs font-bold text-slate-300 mb-2">
                            <Droplets size={14} className="mr-2 text-blue-400" /> Rainfall Intensity
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                min="0"
                                max="500"
                                value={rainfallIntensity}
                                onChange={(e) => setRainfallIntensity(Number(e.target.value))}
                                className={`block w-full pl-4 pr-16 py-3 bg-slate-950 border rounded-2xl focus:ring-2 outline-none transition-all font-bold text-slate-100 placeholder-slate-600 shadow-inner ${
                                  isRainfallValid 
                                    ? 'border-slate-800 focus:ring-teal-500 focus:border-teal-500' 
                                    : 'border-rose-900/50 focus:ring-rose-500 focus:border-rose-500 bg-rose-950/20'
                                }`}
                                placeholder="0"
                            />
                            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-500 text-xs font-bold uppercase">
                                mm/hr
                            </div>
                        </div>
                        <p className="mt-2 text-[10px] text-slate-500 font-medium flex items-center gap-1">
                            <Info size={10} /> Typical range: 20–150 mm/hr
                        </p>
                      </div>

                      {/* Storm Duration Input */}
                      <div>
                        <label className="flex items-center text-xs font-bold text-slate-300 mb-2">
                            <Clock size={14} className="mr-2 text-purple-400" /> Storm Duration
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                min="1"
                                max="72"
                                value={rainfallDuration}
                                onChange={(e) => setRainfallDuration(Number(e.target.value))}
                                className={`block w-full pl-4 pr-16 py-3 bg-slate-950 border rounded-2xl focus:ring-2 outline-none transition-all font-bold text-slate-100 placeholder-slate-600 shadow-inner ${
                                  isDurationValid 
                                    ? 'border-slate-800 focus:ring-teal-500 focus:border-teal-500' 
                                    : 'border-rose-900/50 focus:ring-rose-500 focus:border-rose-500 bg-rose-950/20'
                                }`}
                                placeholder="0"
                            />
                            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-500 text-xs font-bold uppercase">
                                Hours
                            </div>
                        </div>
                        <p className="mt-2 text-[10px] text-slate-500 font-medium flex items-center gap-1">
                            <Info size={10} /> Typical duration: 1–24 hours
                        </p>
                      </div>

                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1">
                      Drainage Capacity <span className="text-teal-400 normal-case tracking-normal font-bold ml-1">(Optional)</span>
                    </label>
                    <p className="text-[10px] text-slate-500 font-medium mb-3">
                      Select estimation for higher precision, or leave empty for auto-detection.
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                        {['Poor', 'Average', 'Good'].map((opt) => (
                        <button
                            key={opt}
                            onClick={() => setDrainageCapacity(drainageCapacity === opt ? null : opt as any)}
                            className={`py-3 text-xs font-bold rounded-xl border transition-all ${
                            drainageCapacity === opt
                                ? 'bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-900/40 scale-[1.02]'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-teal-500/50 hover:text-teal-400 hover:bg-slate-900'
                            }`}
                        >
                            {opt}
                        </button>
                        ))}
                    </div>
                  </div>
                  
                  {/* Terrain Profile Section removed (Auto-detected) */}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-rose-950/30 border border-rose-900/50 rounded-2xl flex items-start gap-3 text-rose-300 animate-fade-in">
                    <AlertCircle size={20} className="mt-0.5 flex-shrink-0 text-rose-400" />
                    <p className="text-sm font-semibold">{error}</p>
                </div>
              )}

              <div className="pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center gap-4">
                <button
                    onClick={handleAnalyze}
                    disabled={loading || !isRainfallValid || !isDurationValid}
                    className="w-full py-5 px-8 rounded-2xl shadow-xl shadow-teal-900/20 text-sm font-black uppercase tracking-widest text-white bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 active:scale-95 border border-transparent hover:border-teal-400/30"
                >
                    {loading ? (
                    <>
                        <Loader2 className="animate-spin h-5 w-5" />
                        Processing Models...
                    </>
                    ) : (
                    <>
                        <TrendingUp size={18} />
                        Analyze Flood Risk
                    </>
                    )}
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Page 3: RESULTS / DASHBOARD */}
      {view === 'RESULTS' && result && (
        <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 mt-16 lg:mt-24 animate-fade-in">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
                <button onClick={resetToSetup} className="group flex items-center text-slate-400 hover:text-teal-400 font-bold text-xs uppercase tracking-widest mb-2 transition-colors">
                    <ChevronLeft size={16} className="mr-1 group-hover:-translate-x-1 transition-transform" />
                    Parameters
                </button>
                <h2 className="text-3xl font-black text-slate-100 tracking-tight">Intelligence Output: {city}</h2>
            </div>
            <button
                onClick={resetToSetup}
                className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 border border-slate-700 text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 hover:border-teal-500/30 hover:text-teal-400 shadow-lg shadow-black/20 transition-all active:scale-95"
            >
                <RefreshCw size={14} />
                New Analysis
            </button>
          </div>

          <RiskDashboard result={result} params={currentParams} />
        </main>
      )}
      
      {/* Background Decor - Darkened */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.07]"></div>
    </div>
  );
}