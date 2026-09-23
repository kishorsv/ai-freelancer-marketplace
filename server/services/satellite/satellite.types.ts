export type FreshnessStatus = 'LIVE' | 'Near Real-Time' | 'Delayed' | 'Cached' | 'Offline';
export type DataQuality = 'verified' | 'interpolated' | 'degraded';

export interface SatelliteSource {
  id: string;
  name: string;
  slug: string;
  organization: string;
  apiEndpoint: string;
  authType: 'public' | 'api_key' | 'oauth2' | 'basic';
  status: 'active' | 'degraded' | 'offline';
  rateLimitRpm: number;
  lastCheckedAt?: string;
}

export interface SatelliteProduct {
  id: string;
  sourceId: string;
  productCode: string;
  name: string;
  category: 'imagery' | 'atmospheric' | 'cloud' | 'precipitation' | 'radiation';
  sensor: string;
  spatialResolution: string;
  temporalFrequency: string;
  tileMatrixSet?: string;
  format?: string;
  isActive: boolean;
}

export interface SatelliteObservation {
  id: string;
  sourceId: string;
  providerName: string;
  productCode: string;
  productName: string;
  latitude: number;
  longitude: number;
  observationTime: string; // ISO 8601 UTC
  retrievalTime: string;   // ISO 8601 UTC
  dataQuality: DataQuality;
  processingStatus: string;
  dataAgeSeconds: number;
  freshnessStatus: FreshnessStatus;
  metrics: {
    cloudCoverTotalPct: number;
    cloudCoverLowPct?: number;
    cloudCoverMidPct?: number;
    cloudCoverHighPct?: number;
    precipitationMm: number;
    solarIrradianceGhi: number; // W/m^2 Global Horizontal Irradiance
    solarIrradianceDni?: number; // W/m^2 Direct Normal Irradiance
    surfacePressureHpa: number; // hPa
    temperatureCelsius: number;
    relativeHumidityPct: number;
    windSpeedMs: number;
    windDirectionDeg?: number;
  };
  geographicArea?: string;
}

export interface SatelliteTileInfo {
  layer: string;
  productName: string;
  date: string;
  wmtsTemplate: string;
  attribution: string;
  supportedFormats: string[];
  maxZoom: number;
}

export interface EarthPrediction {
  id: string;
  modelVersion: string;
  latitude: number;
  longitude: number;
  solarYieldIndex: number;      // 0.0 to 100.0%
  atmosphericRiskIndex: number; // 0.0 to 100.0%
  confidenceScore: number;      // 0.0 to 1.0 (physical metric based on sensor age & quality)
  uncertaintyRange: number;     // +/- range percentage
  primaryRiskFactor: string;
  dataTimestamp: string;
  predictionTimestamp: string;
  predictionDetails: {
    expectedSolarKwhPerM2: number;
    atmosphericStabilityClass: 'Stable' | 'Marginal' | 'Convective Risk' | 'Severe Disruption Alert';
    cloudAttenuationLossPct: number;
    barometricPressureDeltaHpa: number;
  };
  sources: string[];
}

export interface SatelliteHealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  provider: 'connected' | 'degraded' | 'offline';
  providerName: string;
  lastUpdate: string;
  latencyMs: number;
  database: 'connected' | 'disconnected';
  cache: 'connected' | 'memory_fallback';
  activeObservationsCount: number;
  cacheHitRatio: number;
  timestamp: string;
}
