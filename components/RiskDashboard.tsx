import React, { useEffect, useRef, useState } from 'react';
import { FloodAnalysisResult, RiskHotspot, AnalysisParams } from '../types';
import { 
  AlertCircle, 
  CheckCircle, 
  Wind, 
  Activity, 
  AlertTriangle, 
  History, 
  Sprout, 
  Droplets, 
  Ruler, 
  CloudRain, 
  Building2, 
  Mountain, 
  Zap,
  ChevronRight,
  TrendingUp,
  Crosshair,
  ShieldCheck,
  Info,
  MapPin,
  Eye,
  Database,
  ArrowRight,
  ArrowLeft,
  FileText,
  BarChart2,
  Waves,
  Share2,
  Check,
  Link as LinkIcon,
  Cloud,
  CloudFog,
  Snowflake,
  CloudLightning,
  Thermometer,
  Sun,
  Megaphone,
  Globe2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, AreaChart, Area, ReferenceLine, ComposedChart, Legend, Line } from 'recharts';

// Global Leaflet variable
declare var L: any;

interface RiskDashboardProps {
  result: FloodAnalysisResult;
  params: AnalysisParams;
}

const RiskMap: React.FC<{ center: { lat: number, lng: number }, hotspots: RiskHotspot[] }> = ({ center, hotspots }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (typeof L === 'undefined' || !mapContainerRef.current || mapRef.current) return;

    // Initialize map
    mapRef.current = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: 12,
      scrollWheelZoom: false,
      zoomControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(mapRef.current);

    // Add Tile Layer (CartoDB Dark Matter for Dark Theme)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
    }).addTo(mapRef.current);

    // Add Hotspots as visual circles
    hotspots.forEach(spot => {
      // Brighter colors for dark map visibility
      const color = spot.severity === 'High' ? '#fb7185' : spot.severity === 'Medium' ? '#fbbf24' : '#34d399';
      const fillColor = spot.severity === 'High' ? '#be123c' : spot.severity === 'Medium' ? '#b45309' : '#047857';
      
      const circle = L.circle([spot.lat, spot.lng], {
        color: color,
        fillColor: fillColor,
        fillOpacity: 0.4,
        radius: 400
      }).addTo(mapRef.current);

      const factorsList = spot.factors ? spot.factors.map(f => `<li style="margin-bottom: 2px;">${f}</li>`).join('') : '';
      const explanationText = spot.explanation || 'Detailed analysis not available for this specific coordinate.';

      // Updated popup styles via inline HTML are handled by CSS overrides in index.html, but we set structure here
      circle.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 220px; max-width: 260px;">
          <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: #94a3b8; margin-bottom: 2px;">Predicted Hotspot</div>
          <div style="font-size: 14px; font-weight: 700; color: #f1f5f9; margin-bottom: 8px; line-height: 1.2;">${spot.label}</div>
          
          <div style="margin-bottom: 10px; font-size: 11px; display: inline-block; padding: 2px 8px; border-radius: 4px; background: ${fillColor}40; color: ${color}; font-weight: 700; border: 1px solid ${fillColor}60;">
            ${spot.severity} Susceptibility
          </div>

          <p style="font-size: 12px; line-height: 1.5; color: #cbd5e1; margin-bottom: 10px; font-weight: 400;">${explanationText}</p>
          
          ${factorsList ? `
            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">Key Factors</div>
            <ul style="list-style-type: disc; padding-left: 14px; margin: 0; font-size: 11px; color: #94a3b8; line-height: 1.4;">
              ${factorsList}
            </ul>
          ` : ''}
        </div>
      `);
    });

    // Add center marker
    const mainIcon = L.divIcon({
      html: `<div style="background-color: #0d9488; width: 12px; height: 12px; border-radius: 50%; border: 3px solid #f0fdfa; box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.4);"></div>`,
      className: '',
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    });
    L.marker([center.lat, center.lng], { icon: mainIcon }).addTo(mapRef.current)
      .bindPopup('<div style="font-weight: 700; color: #f1f5f9;">City Core Analysis Point</div>');

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center, hotspots]);

  return (
    <div className="relative group overflow-hidden rounded-2xl border border-slate-800 shadow-xl shadow-black/40 bg-slate-900">
      <div ref={mapContainerRef} className="h-[400px] w-full z-0 bg-slate-950" />
      <div className="absolute top-4 left-4 z-[10] flex flex-col gap-2">
        <div className="bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700/50 shadow-lg pointer-events-none">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Risk Mapping</span>
          </div>
          <div className="text-xs font-bold text-slate-200">Geospatial Overlay Active</div>
        </div>
      </div>
      <div className="absolute bottom-4 left-4 z-[10] flex gap-2">
        <div className="bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/50 shadow-lg text-[10px] font-bold text-slate-400 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-rose-500" /> High Risk Area
        </div>
        <div className="bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/50 shadow-lg text-[10px] font-bold text-slate-400 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500" /> Vulnerable Zone
        </div>
      </div>
    </div>
  );
};

/**
 * A lightweight wrapper to handle Intersection Observer reveal logic
 */
const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string; as?: any }> = ({ children, delay = 0, className = "", as: Component = 'div' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const currentRef = domRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, []);

  return (
    <Component
      ref={domRef}
      className={`reveal ${isVisible ? 'visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Component>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 text-slate-200 p-3 rounded-lg text-xs shadow-xl border border-slate-700 max-w-[200px] backdrop-blur-sm bg-slate-900/95">
        <div className="font-bold border-b border-slate-700 pb-1 mb-2 flex justify-between items-center">
          <span className="text-slate-300">{data.year}</span>
        </div>
        <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0 shadow-[0_0_8px_rgba(167,139,250,0.6)]" />
                    <span className="text-slate-400">Severity</span>
                </div>
                <span className="font-mono font-bold text-violet-300">{data.intensityScore}</span>
            </div>
            <div className="flex justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0 shadow-[0_0_8px_rgba(96,165,250,0.6)]" />
                    <span className="text-slate-400">Rainfall</span>
                </div>
                <span className="font-mono font-bold text-blue-300">{data.rainfallAmount ? `${data.rainfallAmount} mm` : 'N/A'}</span>
            </div>
            {data.eventName && (
                <div className="mt-1 pt-1.5 border-t border-slate-800 text-[10px] text-slate-500 font-medium italic">
                    "{data.eventName}"
                </div>
            )}
        </div>
      </div>
    );
  }
  return null;
};

export const RiskDashboard: React.FC<RiskDashboardProps> = ({ result, params }) => {
  const [dashboardView, setDashboardView] = useState<'OVERVIEW' | 'DETAILS'>('OVERVIEW');
  const [showShareToast, setShowShareToast] = useState(false);
  const [currentWeather, setCurrentWeather] = useState<any>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const isHigh = result.riskCategory === 'High';
  const isMedium = result.riskCategory === 'Medium';
  const isLow = result.riskCategory === 'Low';

  // Fetch Real-time Weather
  useEffect(() => {
    if (!result?.cityCenter) return;
    
    const fetchWeather = async () => {
      try {
        const { lat, lng } = result.cityCenter;
        // Using Open-Meteo Free API (Non-Commercial use is free)
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation,weather_code,wind_speed_10m&timezone=auto`);
        if (res.ok) {
            const data = await res.json();
            setCurrentWeather(data.current);
        }
      } catch (e) {
        console.error("Failed to fetch weather data", e);
      }
    };
    
    fetchWeather();
  }, [result]);

  const scrollToTop = () => {
    if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: 'smooth' });
    } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleViewChange = (view: 'OVERVIEW' | 'DETAILS') => {
    setDashboardView(view);
    scrollToTop();
  };

  const handleShare = () => {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('city', params.city);
    url.searchParams.set('rainfallIntensity', params.rainfallIntensity.toString());
    url.searchParams.set('rainfallDuration', params.rainfallDuration.toString());
    if (params.drainageCapacity) {
        url.searchParams.set('drainageCapacity', params.drainageCapacity);
    }
    
    navigator.clipboard.writeText(url.toString());
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 3000);
  };

  const theme = {
    // Dark Theme Mapping
    bg: isHigh ? 'bg-rose-950/40' : isMedium ? 'bg-amber-950/40' : 'bg-emerald-950/40',
    border: isHigh ? 'border-rose-900/50' : isMedium ? 'border-amber-900/50' : 'border-emerald-900/50',
    text: isHigh ? 'text-rose-200' : isMedium ? 'text-amber-200' : 'text-emerald-200',
    subText: isHigh ? 'text-rose-400' : isMedium ? 'text-amber-400' : 'text-emerald-400',
    iconColor: isHigh ? 'text-rose-500' : isMedium ? 'text-amber-500' : 'text-emerald-500',
    chartFill: isHigh ? '#e11d48' : isMedium ? '#d97706' : '#059669',
    progressBg: isHigh ? 'bg-rose-900/50' : isMedium ? 'bg-amber-900/50' : 'bg-emerald-900/50',
    progressBar: isHigh ? 'bg-rose-600' : isMedium ? 'bg-amber-600' : 'bg-emerald-600',
    accent: isHigh ? 'rose' : isMedium ? 'amber' : 'emerald',
  };

  const Icon = isHigh ? AlertCircle : isMedium ? AlertTriangle : CheckCircle;

  const impactData = [
    { name: 'Rainfall', value: isHigh ? 85 : isMedium ? 60 : 30 },
    { name: 'Drainage', value: isHigh ? 90 : isMedium ? 75 : 40 },
    { name: 'Terrain', value: isHigh ? 80 : isMedium ? 50 : 20 },
  ];

  const getWeatherConfig = (code: number) => {
    // WMO Weather interpretation codes (WW)
    if (code === 0) return { label: 'Clear Sky', icon: Sun, color: 'text-amber-400', bg: 'bg-amber-950/30' };
    if (code <= 3) return { label: 'Partly Cloudy', icon: Cloud, color: 'text-slate-400', bg: 'bg-slate-800' };
    if (code <= 48) return { label: 'Foggy Conditions', icon: CloudFog, color: 'text-slate-500', bg: 'bg-slate-800' };
    if (code <= 57) return { label: 'Drizzle', icon: CloudRain, color: 'text-blue-400', bg: 'bg-blue-950/30' };
    if (code <= 67) return { label: 'Rain', icon: CloudRain, color: 'text-blue-500', bg: 'bg-blue-950/50' };
    if (code <= 77) return { label: 'Snow', icon: Snowflake, color: 'text-sky-400', bg: 'bg-sky-950/30' };
    if (code <= 82) return { label: 'Heavy Showers', icon: CloudRain, color: 'text-blue-600', bg: 'bg-blue-950/60' };
    if (code <= 86) return { label: 'Snow Showers', icon: Snowflake, color: 'text-sky-500', bg: 'bg-sky-950/50' };
    if (code <= 99) return { label: 'Thunderstorm', icon: CloudLightning, color: 'text-purple-500', bg: 'bg-purple-950/50' };
    return { label: 'Unknown', icon: AlertCircle, color: 'text-slate-500', bg: 'bg-slate-800' };
  };

  const getDepthStyle = (depth: string) => {
    switch(depth) {
      case 'Above waist': return 'bg-purple-950/50 text-purple-300 border-purple-900/50';
      case 'Waist-level': return 'bg-red-950/50 text-red-300 border-red-900/50';
      case 'Knee-level': return 'bg-orange-950/50 text-orange-300 border-orange-900/50';
      case 'Ankle-level': return 'bg-blue-950/50 text-blue-300 border-blue-900/50';
      case 'No flooding': return 'bg-emerald-950/50 text-emerald-300 border-emerald-900/50';
      default: return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getFactorExplanation = (factor: string) => {
    const f = factor.toLowerCase();
    if (f.includes('rain') || f.includes('precipit') || f.includes('monsoon'))
      return "Intense rainfall rates provide more water than the local environment or infrastructure can process in real-time.";
    if (f.includes('drain') || f.includes('infrastructure') || f.includes('sewer'))
      return "Aging or undersized drainage systems create bottlenecks, leading to rapid water accumulation on streets.";
    if (f.includes('urban') || f.includes('density') || f.includes('concrete') || f.includes('pavement'))
      return "Urbanization replaces permeable soil with impermeable concrete, forcing all rainwater to become surface runoff.";
    if (f.includes('soil') || f.includes('absorp') || f.includes('clay'))
      return "Low-permeability soils or existing saturation prevent the ground from acting as a natural buffer for rainfall.";
    if (f.includes('slope') || f.includes('elevation') || f.includes('terrain') || f.includes('low-lying'))
      return "Water naturally flows toward and pools in lower elevations, especially in areas with basin-like topography.";
    if (f.includes('river') || f.includes('coast') || f.includes('water body'))
      return "Proximity to rivers or coasts adds the risk of water backflow or overflow during high-volume storm events.";
    if (f.includes('history') || f.includes('past'))
      return "Historical patterns identify areas where geographical or structural conditions consistently fail to mitigate risk.";
    return "This environmental or structural factor contributes significantly to the cumulative flood vulnerability of the area.";
  };

  const getFactorIcon = (factor: string) => {
    const f = factor.toLowerCase();
    if (f.includes('rain') || f.includes('precipit') || f.includes('storm') || f.includes('monsoon')) 
      return <CloudRain size={18} className="text-blue-400" />;
    if (f.includes('drain') || f.includes('sewer') || f.includes('infrastructure') || f.includes('pipe')) 
      return <Droplets size={18} className="text-cyan-400" />;
    if (f.includes('urban') || f.includes('density') || f.includes('build') || f.includes('concrete') || f.includes('pavement')) 
      return <Building2 size={18} className="text-slate-400" />;
    if (f.includes('soil') || f.includes('absorp') || f.includes('clay') || f.includes('permeability')) 
      return <Sprout size={18} className="text-emerald-400" />;
    if (f.includes('slope') || f.includes('elevation') || f.includes('terrain') || f.includes('hill') || f.includes('topography')) 
      return <Mountain size={18} className="text-amber-500" />;
    if (f.includes('river') || f.includes('sea') || f.includes('coast') || f.includes('creek') || f.includes('water body')) 
      return <Waves size={18} className="text-indigo-400" />;
    if (f.includes('history') || f.includes('past') || f.includes('record')) 
      return <History size={18} className="text-purple-400" />;
    return <Zap size={18} className="text-amber-500" />;
  };

  return (
    <div className="space-y-6 w-full" ref={topRef}>
      
      {/* Toast Notification */}
      <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl shadow-black/50 border border-slate-700 z-[100] flex items-center gap-3 transition-all duration-300 ${showShareToast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
        <div className="bg-teal-500 rounded-full p-1 text-slate-900">
            <Check size={14} strokeWidth={3} />
        </div>
        <div className="flex flex-col">
            <span className="text-sm font-bold">Link copied to clipboard</span>
            <span className="text-[10px] text-slate-400">Analysis results ready to share</span>
        </div>
      </div>

      {/* --- PAGE 3: OVERVIEW --- */}
      {dashboardView === 'OVERVIEW' && (
        <div className="animate-fade-in space-y-6">
            {/* Header Summary Card */}
            <Reveal delay={0}>
                <div className={`relative overflow-hidden rounded-2xl border ${theme.border} ${theme.bg} p-6 md:p-8 transition-all shadow-lg shadow-black/20`}>
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-start gap-5 flex-grow">
                    <div className={`p-4 rounded-xl bg-slate-900/40 backdrop-blur-sm shadow-sm ${theme.iconColor} ring-1 ring-white/5`}>
                        <Icon size={36} strokeWidth={2} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h2 className={`text-sm font-bold uppercase tracking-wider ${theme.subText}`}>Analysis Findings</h2>
                            <button 
                                onClick={handleShare}
                                className={`p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-teal-400 transition-all border border-transparent hover:border-teal-500/30 active:scale-95`}
                                title="Share Analysis"
                            >
                                <Share2 size={14} />
                            </button>
                        </div>
                        <div className="flex items-baseline gap-3 flex-wrap">
                        <span className={`text-4xl md:text-5xl font-black ${theme.text} tracking-tight leading-none`}>{result.riskCategory}</span>
                        <span className={`text-lg font-semibold ${theme.subText} opacity-90`}>Risk</span>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-3">
                        <div className="inline-flex items-center px-2.5 py-1 rounded-md border border-white/5 bg-slate-900/30 text-slate-300 text-xs font-semibold shadow-sm backdrop-blur-sm">
                            <History size={14} className="mr-1.5 opacity-70" />
                            History: <span className="ml-1 uppercase tracking-wide opacity-90 text-white">{result.historicalFloodExposure}</span>
                        </div>
                        <div className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-bold shadow-sm backdrop-blur-sm ${getDepthStyle(result.indicativeFloodDepth)}`}>
                            <Ruler size={14} className="mr-1.5" />
                            Level: <span className="ml-1 uppercase tracking-wide">{result.indicativeFloodDepth}</span>
                        </div>
                        </div>
                    </div>
                    </div>
                    
                    <div className="flex flex-col w-full md:w-auto min-w-[200px] bg-slate-900/30 p-4 rounded-xl backdrop-blur-sm border border-white/5">
                    <div className="flex justify-between items-end mb-2">
                        <span className={`text-xs font-bold uppercase tracking-wide ${theme.subText}`}>Overall Risk Score</span>
                        <span className={`text-3xl font-black ${theme.text}`}>{result.riskScore}<span className="text-sm font-medium opacity-60 ml-1">/100</span></span>
                    </div>
                    <div className={`h-2.5 w-full rounded-full ${theme.progressBg} overflow-hidden mb-2`}>
                        <div className={`h-full rounded-full ${theme.progressBar} transition-all duration-1000 ease-out`} style={{ width: `${result.riskScore}%` }} />
                    </div>
                    {!params.drainageCapacity && (
                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-wide">
                            <Info size={10} />
                            <span>Drainage inferred</span>
                        </div>
                    )}
                    </div>
                </div>
                </div>
            </Reveal>

            {/* Weather Alerts & Monitor Section */}
            {currentWeather && (
                <Reveal delay={50}>
                    <div className="space-y-4">
                        {/* Severe Weather Banner */}
                        {(currentWeather.precipitation > 5 || currentWeather.weather_code >= 95 || currentWeather.wind_speed_10m > 45) && (
                            <div className="bg-rose-900/80 border border-rose-700/50 rounded-xl p-4 text-white shadow-lg shadow-rose-900/20 flex flex-col sm:flex-row items-center justify-between gap-4 animate-pulse">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-rose-500/20 rounded-full backdrop-blur-sm">
                                        <Megaphone size={24} className="text-rose-200" />
                                    </div>
                                    <div>
                                        <h3 className="font-black uppercase tracking-wider text-sm flex items-center gap-2 text-rose-100">
                                            Severe Weather Advisory
                                            <span className="bg-rose-100 text-rose-900 text-[10px] px-2 py-0.5 rounded-full">LIVE</span>
                                        </h3>
                                        <p className="text-sm font-medium text-rose-200 mt-1">
                                            Hazardous conditions detected: {getWeatherConfig(currentWeather.weather_code).label} ({currentWeather.precipitation}mm/hr)
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right hidden sm:block text-rose-100">
                                    <div className="text-xs font-bold opacity-80 uppercase tracking-widest">Wind Gusts</div>
                                    <div className="text-xl font-black">{currentWeather.wind_speed_10m} km/h</div>
                                </div>
                            </div>
                        )}

                        {/* Standard Monitor */}
                        <div className={`p-4 rounded-xl border flex items-center justify-between shadow-lg shadow-black/10 transition-all ${
                            currentWeather.precipitation > 2 || currentWeather.weather_code >= 51
                                ? 'bg-orange-950/30 border-orange-900/50 text-orange-200'
                                : 'bg-slate-900 border-slate-800 text-slate-300'
                        }`}>
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-full ${
                                    currentWeather.precipitation > 2 || currentWeather.weather_code >= 51
                                        ? 'bg-orange-900/50 text-orange-400'
                                        : 'bg-slate-800 text-slate-400'
                                }`}>
                                    {getWeatherConfig(currentWeather.weather_code).icon ? React.createElement(getWeatherConfig(currentWeather.weather_code).icon, { size: 24 }) : <Sun size={24} />}
                                </div>
                                <div>
                                    <h3 className="font-bold text-xs uppercase tracking-wider mb-1 opacity-70">Real-time Conditions</h3>
                                    <div className="flex items-center gap-2 text-sm font-bold">
                                        <span className="text-lg">{getWeatherConfig(currentWeather.weather_code).label}</span>
                                        <span className="opacity-40 font-light">|</span>
                                        <span className="text-xs opacity-80 flex items-center gap-1">
                                            <MapPin size={10} /> {params.city}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex gap-6 pr-4">
                                <div className="text-center">
                                    <div className="text-[10px] font-bold uppercase opacity-50 mb-1 flex items-center justify-center gap-1"><Thermometer size={10} /> Temp</div>
                                    <div className="font-bold text-lg">{currentWeather.temperature_2m}°</div>
                                </div>
                                <div className="text-center hidden sm:block">
                                    <div className="text-[10px] font-bold uppercase opacity-50 mb-1 flex items-center justify-center gap-1"><Wind size={10} /> Wind</div>
                                    <div className="font-bold text-lg">{currentWeather.wind_speed_10m} <span className="text-[10px]">km/h</span></div>
                                </div>
                                <div className="text-center">
                                    <div className="text-[10px] font-bold uppercase opacity-50 mb-1 flex items-center justify-center gap-1"><CloudRain size={10} /> Rain</div>
                                    <div className="font-bold text-lg">{currentWeather.precipitation} <span className="text-[10px]">mm</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Reveal>
            )}

            {/* Risk Mapping Core */}
            <div className="space-y-4">
                <Reveal delay={100}>
                <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <MapPin size={14} className="text-teal-500" />
                    Interactive Risk Map
                    </h3>
                    <div className="flex items-center gap-2">
                        <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 text-[10px] font-bold text-slate-400 border border-slate-700">
                            {result.analysisBasis?.includes('image') ? (
                                <>
                                    <Eye size={12} className="text-blue-400" />
                                    <span>Visual + Location Data</span>
                                </>
                            ) : (
                                <>
                                    <Database size={12} className="text-slate-500" />
                                    <span>Location Data Only</span>
                                </>
                            )}
                        </div>
                        <div className="px-2 py-0.5 rounded bg-teal-900/50 text-[10px] font-black text-teal-300 uppercase border border-teal-800/50">
                            Hotspots Identified: {result.riskHotspots.length}
                        </div>
                    </div>
                </div>
                <RiskMap center={result.cityCenter} hotspots={result.riskHotspots} />
                </Reveal>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                {result.riskHotspots.map((spot, idx) => {
                    const severityColor = spot.severity === 'High' ? 'text-rose-300 bg-rose-950/40 border-rose-900/50' : 
                                            spot.severity === 'Medium' ? 'text-amber-300 bg-amber-950/40 border-amber-900/50' : 
                                            'text-emerald-300 bg-emerald-950/40 border-emerald-900/50';
                    return (
                    <Reveal key={`hotspot-overview-${idx}`} delay={200 + (idx * 50)} className="h-full">
                        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col gap-2 transition-all hover:shadow-md hover:border-slate-700 h-full">
                        <div className="flex justify-between items-start">
                            <h4 className="font-bold text-slate-200 text-sm leading-tight pr-2">{spot.label}</h4>
                            <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md border ${severityColor} whitespace-nowrap`}>
                            {spot.severity} Risk
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                            {spot.explanation}
                        </p>
                        </div>
                    </Reveal>
                    );
                })}
                </div>
            </div>

            {/* CTA to Details */}
            <Reveal delay={300}>
                <div className="flex justify-center pt-4">
                    <button 
                        onClick={() => handleViewChange('DETAILS')}
                        className="group flex items-center gap-3 px-8 py-4 bg-slate-800 text-white rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg shadow-black/30 hover:bg-slate-700 hover:shadow-xl transition-all active:scale-95 border border-slate-700"
                    >
                        View Detailed Insights
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform text-teal-400" />
                    </button>
                </div>
            </Reveal>
        </div>
      )}

      {/* --- PAGE 4: DETAILED INSIGHTS --- */}
      {dashboardView === 'DETAILS' && (
        <div className="animate-fade-in space-y-8">
            {/* Nav Back */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <button 
                    onClick={() => handleViewChange('OVERVIEW')}
                    className="flex items-center text-slate-400 hover:text-teal-400 font-bold text-xs uppercase tracking-widest transition-colors group"
                >
                    <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                    Back to Risk Overview
                </button>
                <div className="text-xs font-black text-slate-500 uppercase tracking-widest">
                    Detailed Analysis Report
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    
                    <Reveal key="details-report" delay={0}>
                        <div className="bg-slate-900 p-6 md:p-7 rounded-2xl border border-slate-800 shadow-lg shadow-black/10 transition-shadow hover:shadow-xl">
                        <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
                            <div className="p-1.5 bg-teal-900/30 rounded-lg text-teal-400 border border-teal-800/30">
                            <FileText className="w-5 h-5" />
                            </div>
                            <span>Climate Insight Report</span>
                        </h3>
                        <div className="prose prose-invert prose-slate max-w-none">
                            <p className="text-slate-300 leading-relaxed text-[15px]">{result.reasoning}</p>
                            <div className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-2 text-xs text-slate-500 font-medium">
                                <span className="uppercase tracking-wider font-bold">Data Basis:</span>
                                <span className="bg-slate-800 px-2 py-1 rounded text-slate-400 border border-slate-700">{result.analysisBasis || 'Location-based data only'}</span>
                            </div>
                        </div>
                        </div>
                    </Reveal>

                    <Reveal key="details-chart" delay={100}>
                        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg shadow-black/10">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-slate-400 flex items-center gap-2 uppercase tracking-wider">
                            <History className="w-4 h-4 text-purple-400" /> Historical Severity & Rainfall Trend
                            </h3>
                        </div>
                        
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={result.historicalDataPoints} margin={{ top: 20, right: 0, left: -10, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" strokeOpacity={0.3} />
                                <XAxis 
                                dataKey="year" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 600}} 
                                dy={10}
                                />
                                <YAxis 
                                yAxisId="left"
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fontSize: 10, fill: '#a78bfa', fontWeight: 600}} 
                                domain={[0, 100]}
                                width={40}
                                label={{ 
                                    value: 'Severity Score', 
                                    angle: -90, 
                                    position: 'insideLeft', 
                                    style: { fill: '#a78bfa', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' },
                                    dx: 0
                                }}
                                />
                                <YAxis 
                                yAxisId="right"
                                orientation="right"
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fontSize: 10, fill: '#60a5fa', fontWeight: 600}} 
                                width={40}
                                label={{ 
                                    value: 'Rainfall (mm)', 
                                    angle: 90, 
                                    position: 'insideRight', 
                                    style: { fill: '#60a5fa', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' },
                                    dx: 0
                                }}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1e293b', opacity: 0.4 }} />
                                <Legend verticalAlign="top" height={36} iconSize={8} wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', paddingBottom: '10px' }}/>
                                <Bar yAxisId="right" dataKey="rainfallAmount" name="Rainfall (mm)" barSize={20} fill="#3b82f6" fillOpacity={0.3} radius={[4, 4, 0, 0]} />
                                <Bar yAxisId="left" dataKey="intensityScore" name="Severity Score" barSize={20} fill="#a78bfa" radius={[4, 4, 0, 0]} />
                            </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        </div>
                    </Reveal>

                    <Reveal key="details-soil" delay={200}>
                        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-lg shadow-black/10 overflow-hidden relative">
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-slate-400 flex items-center gap-2 uppercase tracking-wider">
                                <Globe2 className="w-4 h-4 text-emerald-400" /> Geophysical & Soil Profile
                            </h3>
                            <div className="flex items-center gap-2">
                                <div className="text-[10px] font-black bg-slate-800 text-slate-300 px-2 py-0.5 rounded uppercase tracking-wider border border-slate-700">
                                Soil Conf: {result.soilDetectionConfidence}%
                                </div>
                            </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                                {/* Auto-detected Terrain Info */}
                                <Reveal key="terrain-info" delay={250}>
                                    <div className="p-4 bg-slate-950/50 rounded-2xl border border-slate-700/50 mb-4 lg:mb-0">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Mountain size={14} className="text-amber-400" />
                                            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">Terrain Analysis</span>
                                        </div>
                                        <div className="text-xl font-black text-slate-100 mb-1">{result.terrainAnalysis?.profile || "Unknown Terrain"}</div>
                                        <div className="flex gap-2 mb-3">
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                                                result.terrainAnalysis?.confidence === 'High' ? 'bg-emerald-950/30 text-emerald-400 border-emerald-900/50' : 
                                                result.terrainAnalysis?.confidence === 'Medium' ? 'bg-amber-950/30 text-amber-400 border-amber-900/50' : 
                                                'bg-rose-950/30 text-rose-400 border-rose-900/50'
                                            }`}>
                                                {result.terrainAnalysis?.confidence} Confidence
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed mb-3">
                                            {result.terrainAnalysis?.influence}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {result.terrainAnalysis?.characteristics?.map((char, i) => (
                                                <span key={i} className="text-[10px] px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">
                                                    {char}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </Reveal>

                                <Reveal key="soil-info" delay={300}>
                                    <div>
                                    <div className="text-xl font-black text-slate-100 mb-1 leading-tight">{result.soilType}</div>
                                    <div className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <ShieldCheck size={12} className="text-emerald-500" /> Standard Classification
                                    </div>
                                    <p className="text-xs text-slate-400 leading-relaxed font-medium bg-slate-950/30 p-3 rounded-xl border border-slate-800 italic">
                                        "{result.soilWaterBehavior}"
                                    </p>
                                    </div>
                                </Reveal>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <Reveal key="soil-absorption" delay={500}>
                                <div className="space-y-2">
                                <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight text-slate-500">
                                    <span>Absorption</span>
                                    <span className="text-emerald-400">{result.soilTechnicalSpecs.absorptionScore}%</span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${result.soilTechnicalSpecs.absorptionScore}%` }} />
                                </div>
                                </div>
                            </Reveal>
                            <Reveal key="soil-retention" delay={550}>
                                <div className="space-y-2">
                                <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight text-slate-500">
                                    <span>Retention</span>
                                    <span className="text-blue-400">{result.soilTechnicalSpecs.retentionScore}%</span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${result.soilTechnicalSpecs.retentionScore}%` }} />
                                </div>
                                </div>
                            </Reveal>
                            <Reveal key="soil-runoff" delay={600}>
                                <div className="space-y-2">
                                <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight text-slate-500">
                                    <span>Runoff</span>
                                    <span className="text-rose-400">{result.soilTechnicalSpecs.runoffScore}%</span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-rose-500 rounded-full" style={{ width: `${result.soilTechnicalSpecs.runoffScore}%` }} />
                                </div>
                                </div>
                            </Reveal>
                            </div>
                        </div>
                        </div>
                    </Reveal>
                </div>

                <div className="space-y-6">
                    <Reveal key="details-drivers" delay={250}>
                        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg shadow-black/10 h-fit">
                            <h3 className="text-lg font-bold text-slate-100 mb-5 flex items-center gap-2">
                            <div className="p-1.5 bg-slate-800 rounded-lg text-slate-400">
                                <Wind className="w-5 h-5" />
                            </div>
                            <span>Risk Drivers</span>
                            </h3>
                            <ul className="space-y-2.5">
                            {result.contributingFactors && result.contributingFactors.map((factor, idx) => (
                                <Reveal as="li" key={`driver-${idx}`} delay={300 + (idx * 50)} className="relative flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800 border border-transparent hover:border-slate-700 hover:shadow-md hover:scale-[1.02] transition-all duration-200 group">
                                <div className="p-2 bg-slate-950/50 rounded-lg group-hover:bg-slate-900 group-hover:shadow-sm transition-all flex-shrink-0">
                                    {getFactorIcon(factor)}
                                </div>
                                <span className="text-[13px] text-slate-300 font-semibold leading-tight group-hover:text-slate-100 flex-grow">{factor}</span>
                                <div className="flex items-center gap-1.5">
                                    <div className="opacity-0 group-hover:opacity-40 transition-opacity">
                                    <Info size={12} className="text-slate-500" />
                                    </div>
                                    <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>

                                <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 w-64 p-4 bg-slate-800 text-white rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[70] pointer-events-none scale-95 group-hover:scale-100 origin-right border border-slate-700">
                                    <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-3 bg-slate-800 border-r border-t border-slate-700 rotate-45 rounded-sm" />
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
                                        <div className="p-1.5 bg-white/5 rounded-lg">
                                            {/* Fixed: Explicitly cast cloned icon to React.ReactElement<any> to resolve TypeScript 'size' property error */}
                                            {React.cloneElement(getFactorIcon(factor) as React.ReactElement<any>, { size: 14, className: "text-teal-400" })}
                                        </div>
                                        <span className="text-[11px] font-black uppercase tracking-widest text-teal-400">{factor}</span>
                                        </div>
                                        <p className="text-[12px] leading-relaxed font-medium text-slate-300">
                                        {getFactorExplanation(factor)}
                                        </p>
                                    </div>
                                </div>
                                </Reveal>
                            ))}
                            </ul>
                        </div>
                    </Reveal>

                    <Reveal key="details-metrics" delay={350}>
                        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg shadow-black/10 overflow-hidden flex flex-col h-fit">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <BarChart2 size={14} /> Metric Breakdown
                            {!params.drainageCapacity && (
                                <span className="ml-auto text-[10px] normal-case tracking-normal font-medium bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1 border border-slate-700">
                                    <Info size={10} /> Drainage inferred
                                </span>
                            )}
                        </h4>
                        <div className="h-64 w-full -ml-2">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={impactData} barSize={36} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b', fontWeight: 600}} dy={10} />
                                <YAxis hide={false} axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} domain={[0, 100]} />
                                <Tooltip 
                                    cursor={{ fill: '#1e293b', radius: 4 }}
                                    content={({ active, payload, label }) => {
                                    if (active && payload && payload.length) {
                                        return (
                                        <div className="bg-slate-800 border border-slate-700 shadow-xl rounded-xl p-3 min-w-[140px]">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">{label}</p>
                                            <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: payload[0].color }} />
                                            <span className="text-xl font-bold text-slate-100">{payload[0].value}</span>
                                            <span className="text-xs font-medium text-slate-500 self-end mb-0.5">/ 100</span>
                                            </div>
                                        </div>
                                        );
                                    }
                                    return null;
                                    }}
                                />
                                <Bar dataKey="value" radius={[6, 6, 6, 6]}>
                                    {impactData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={theme.chartFill} fillOpacity={0.85} />
                                    ))}
                                </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        </div>
                    </Reveal>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};