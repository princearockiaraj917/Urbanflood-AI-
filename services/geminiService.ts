import { GoogleGenAI, Type } from "@google/genai";
import { FloodAnalysisResult, AnalysisParams } from "../types";

let ai: GoogleGenAI | null = null;

const getAiClient = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

const SYSTEM_INSTRUCTION = `
You are an AI climate risk analyst specializing in urban flood susceptibility (SDG 13).

**Task:**
Perform flood risk analysis for an Indian urban location using available inputs.

**Input handling rules:**
1. If the user provides a location name:
   - Proceed with flood risk analysis using location-based geospatial, historical, and environmental data.
   - **CRITICAL:** Automatically determine the Terrain Profile (elevation, slope, geomorphology) based on the location. Do NOT rely on user input for terrain.
2. If the user uploads a map or satellite image:
   - Incorporate visual information into the analysis (visual markers, terrain features).
3. If the user does NOT upload any image or map:
   - Do NOT ask the user to upload one.
   - Do NOT delay or block analysis.
   - Continue using non-visual authoritative data sources (IMD, SoilGrids, Topographic data).

**Analysis Tasks:**
1. **Terrain & Geography**: Auto-derive the dominant terrain profile (e.g., Coastal Plain, Plateau, Basin) using authoritative geospatial knowledge.
2. **Soil Analysis**: Retrieve authoritative soil type (ICAR/FAO). If image exists, corroborate with visual texture.
3. **Historical Data**: Retrieve real historical flood events with specific names and rainfall data.
4. **Hotspot Analysis**: Identify 3-5 specific risk hotspots with coordinates.

**Strict constraints:**
- Image or map input must be treated as an enhancement, not a requirement.
- The absence of an image must not reduce system functionality.
- Clearly indicate whether visual data was used in the output field 'analysisBasis'.

**Output requirements:**
- Flood Risk Level (High / Medium / Low)
- Indicative Flood Water Level
- Terrain Profile (Auto-detected)
- Analysis Basis ("Location-based data only" OR "Location-based data + user-provided image")
`;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const analyzeFloodRisk = async (params: AnalysisParams): Promise<FloodAnalysisResult> => {
  const modelId = "gemini-3-pro-preview";

  const drainageContext = params.drainageCapacity 
    ? `Infrastructure: ${params.drainageCapacity} drainage capacity.`
    : `Infrastructure: Infer drainage capacity from city infrastructure data and location.`;

  const promptText = `
    Conduct an expert-level soil detection, terrain profiling, and hydrological risk profile for: "${params.city}".
    
    **Scenario Parameters:**
    - Event: ${params.rainfallIntensity}mm/hr rain for ${params.rainfallDuration}hrs.
    - ${drainageContext}

    **Core Objectives:**
    1. AUTO-DETECT the Terrain Profile for this specific location (e.g., Coastal, Hilly, Flat, Low-lying).
    2. Determine risk score and indicative depth.
    3. PROVIDE ACCURATE GEOGRAPHICAL COORDINATES for the city center and 3-5 specific flood-prone hotspots.
    4. GENERATE ACCURATE HISTORICAL FLOOD DATA including estimated rainfall (mm) for the chart.
    5. Explicitly state the "analysisBasis".

    **Response Format:**
    Provide a valid JSON object matching the requested schema. Ensure coordinates are valid decimal numbers.
  `;

  const parts: any[] = [{ text: promptText }];

  if (params.imageBase64) {
    const base64Data = params.imageBase64.split(',')[1];
    const mimeType = params.imageBase64.split(';')[0].split(':')[1];
    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: base64Data,
      },
    });
  }

  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    try {
      const response = await getAiClient().models.generateContent({
        model: modelId,
        contents: {
          parts: parts,
        },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskCategory: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
              analysisBasis: { type: Type.STRING, enum: ["Location-based data only", "Location-based data + user-provided image"] },
              historicalFloodExposure: { type: Type.STRING, enum: ["Frequent", "Occasional", "Rare"] },
              historicalDataPoints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    year: { type: Type.INTEGER },
                    intensityScore: { type: Type.INTEGER },
                    eventName: { type: Type.STRING },
                    rainfallAmount: { type: Type.NUMBER, description: "Rainfall in mm during the event or year" }
                  },
                  required: ["year", "intensityScore", "eventName", "rainfallAmount"]
                }
              },
              riskScore: { type: Type.INTEGER },
              contributingFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
              reasoning: { type: Type.STRING },
              detectedPatterns: { type: Type.ARRAY, items: { type: Type.STRING } },
              waterStagnationZones: { type: Type.ARRAY, items: { type: Type.STRING } },
              
              terrainAnalysis: {
                type: Type.OBJECT,
                properties: {
                    profile: { type: Type.STRING, description: "Auto-detected terrain type (e.g. Coastal Plain, Plateau)" },
                    confidence: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                    characteristics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    influence: { type: Type.STRING, description: "How this terrain affects flooding" }
                },
                required: ["profile", "confidence", "characteristics", "influence"]
              },

              soilType: { type: Type.STRING },
              soilVisualAnalysis: { type: Type.STRING },
              soilWaterBehavior: { type: Type.STRING },
              soilImpactOnFlooding: { type: Type.STRING },
              soilDetectionConfidence: { type: Type.INTEGER },
              soilVisualMarkers: { type: Type.ARRAY, items: { type: Type.STRING } },
              soilTechnicalSpecs: {
                type: Type.OBJECT,
                properties: {
                  absorptionScore: { type: Type.INTEGER },
                  retentionScore: { type: Type.INTEGER },
                  runoffScore: { type: Type.INTEGER },
                  drainageClass: { type: Type.STRING }
                },
                required: ["absorptionScore", "retentionScore", "runoffScore", "drainageClass"]
              },
              indicativeFloodDepth: {
                type: Type.STRING,
                enum: ["No flooding", "Ankle-level", "Knee-level", "Waist-level", "Above waist"]
              },
              cityCenter: {
                type: Type.OBJECT,
                properties: {
                  lat: { type: Type.NUMBER },
                  lng: { type: Type.NUMBER }
                },
                required: ["lat", "lng"]
              },
              riskHotspots: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    lat: { type: Type.NUMBER },
                    lng: { type: Type.NUMBER },
                    label: { type: Type.STRING },
                    severity: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                    factors: { type: Type.ARRAY, items: { type: Type.STRING } },
                    explanation: { type: Type.STRING }
                  },
                  required: ["lat", "lng", "label", "severity", "factors", "explanation"]
                }
              }
            },
            required: [
              "riskCategory", "analysisBasis", "historicalFloodExposure", "historicalDataPoints", 
              "riskScore", "contributingFactors", "reasoning", "detectedPatterns", 
              "waterStagnationZones", "terrainAnalysis", "soilType", "soilVisualAnalysis", 
              "soilWaterBehavior", "soilImpactOnFlooding", "soilTechnicalSpecs", 
              "soilDetectionConfidence", "soilVisualMarkers", "indicativeFloodDepth",
              "cityCenter", "riskHotspots"
            ]
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text) as FloodAnalysisResult;
      } else {
        throw new Error("Empty response from AI model.");
      }
    } catch (error: any) {
      attempts++;
      
      const isRateLimit = 
        error?.status === 429 || 
        error?.code === 429 || 
        error?.message?.includes('429') ||
        error?.status === 'RESOURCE_EXHAUSTED' ||
        error?.message?.includes('quota');

      if (isRateLimit && attempts < maxAttempts) {
        const waitTime = 2000 * Math.pow(2, attempts - 1);
        console.warn(`Rate limit detected. Retrying in ${waitTime}ms...`);
        await delay(waitTime);
        continue;
      }

      console.error("Analysis failed:", error);
      
      if (isRateLimit) {
        throw new Error("API quota exceeded. Please check your billing plan or try again later.");
      }
      
      throw error;
    }
  }
  
  throw new Error("Failed to complete analysis. Please try again.");
};