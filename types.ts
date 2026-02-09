
export interface SoilTechnicalSpecs {
  absorptionScore: number; // 0-100
  retentionScore: number; // 0-100
  runoffScore: number; // 0-100
  drainageClass: string; // e.g., 'Well-drained', 'Poorly-drained'
}

export interface TerrainAnalysis {
  profile: string; // e.g., "Coastal Plain", "Low-lying Basin"
  confidence: 'High' | 'Medium' | 'Low';
  characteristics: string[];
  influence: string; // How this terrain affects flooding
}

export interface HistoricalDataPoint {
  year: number;
  intensityScore: number; // 0-100, where 100 is catastrophic
  eventName: string; // e.g. "July 2005 Deluge" or "Monsoon Surplus"
  rainfallAmount: number; // in mm
}

export interface RiskHotspot {
  lat: number;
  lng: number;
  label: string;
  severity: 'High' | 'Medium' | 'Low';
  factors: string[];
  explanation: string;
}

export interface FloodAnalysisResult {
  riskCategory: 'High' | 'Medium' | 'Low';
  analysisBasis: 'Location-based data only' | 'Location-based data + user-provided image';
  historicalFloodExposure: 'Frequent' | 'Occasional' | 'Rare';
  historicalDataPoints: HistoricalDataPoint[];
  riskScore: number; // 0-100
  contributingFactors: string[];
  reasoning: string;
  detectedPatterns: string[];
  waterStagnationZones: string[];
  
  // Terrain Analysis (Auto-detected)
  terrainAnalysis: TerrainAnalysis;

  // Soil Analysis Fields
  soilType: string;
  soilVisualAnalysis: string;
  soilWaterBehavior: string;
  soilImpactOnFlooding: string;
  soilTechnicalSpecs: SoilTechnicalSpecs;
  soilDetectionConfidence: number; // 0-100
  soilVisualMarkers: string[]; // Specific visual cues identified
  // Flood Level
  indicativeFloodDepth: 'No flooding' | 'Ankle-level' | 'Knee-level' | 'Waist-level' | 'Above waist';
  // Geography
  cityCenter: { lat: number, lng: number };
  riskHotspots: RiskHotspot[];
}

export interface AnalysisParams {
  city: string;
  rainfallIntensity: number; // mm/hr
  rainfallDuration: number; // hrs
  drainageCapacity: 'Poor' | 'Average' | 'Good' | null;
  imageBase64: string | null;
}

export enum RiskLevel {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}
