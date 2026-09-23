export interface SatelliteObservation {
  id: string;
  sourceId: string;
  providerName: string;
  productCode: string;
  productName: string;
  latitude: number;
  longitude: number;
  observationTime: string;
  retrievalTime: string;
  dataQuality: 'verified' | 'interpolated' | 'degraded';
  processingStatus: string;
  dataAgeSeconds: number;
  freshnessStatus: 'LIVE' | 'Near Real-Time' | 'Delayed' | 'Cached' | 'Offline';
  metrics: {
    cloudCoverTotalPct: number;
    cloudCoverLowPct?: number;
    cloudCoverMidPct?: number;
    cloudCoverHighPct?: number;
    precipitationMm: number;
    solarIrradianceGhi: number;
    solarIrradianceDni?: number;
    surfacePressureHpa: number;
    temperatureCelsius: number;
    relativeHumidityPct: number;
    windSpeedMs: number;
    windDirectionDeg?: number;
  };
  geographicArea?: string;
}

export interface EarthPrediction {
  solarYieldIndex: number;
  atmosphericRiskIndex: number;
  primaryRiskFactor: string;
  expectedSolarKwhPerM2: number;
  atmosphericStabilityClass: 'Stable' | 'Marginal' | 'Convective Risk' | 'Severe Disruption Alert';
  cloudAttenuationLossPct: number;
  barometricPressureDeltaHpa: number;
}

export interface PredictionResponse {
  success: boolean;
  prediction: EarthPrediction;
  confidence: number;
  uncertaintyRange: number;
  modelVersion: string;
  dataTimestamp: string;
  predictionTimestamp: string;
  sources: string[];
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

export interface HistoryPoint {
  time: string;
  hour: string;
  cloudCoverPct: number;
  solarGhi: number;
  surfacePressureHpa: number;
  temperatureC: number;
}

export async function fetchSatelliteLatest(lat: number, lon: number): Promise<{
  observation: SatelliteObservation;
  prediction: any;
  fromCache: boolean;
}> {
  const res = await fetch(`/api/satellite/latest?lat=${lat}&lon=${lon}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Failed to fetch satellite data' }));
    throw new Error(err.error || `HTTP error ${res.status}`);
  }
  return res.json();
}

export async function fetchSatelliteImagery(layer?: string, date?: string): Promise<SatelliteTileInfo> {
  const params = new URLSearchParams();
  if (layer) params.set('layer', layer);
  if (date) params.set('date', date);

  const res = await fetch(`/api/satellite/imagery?${params.toString()}`);
  if (!res.ok) {
    throw new Error('Failed to fetch satellite imagery specs');
  }
  return res.json();
}

export async function fetchSatelliteHistory(lat: number, lon: number): Promise<{
  location: { latitude: number; longitude: number };
  interval: string;
  points: HistoryPoint[];
}> {
  const res = await fetch(`/api/satellite/history?lat=${lat}&lon=${lon}`);
  if (!res.ok) {
    throw new Error('Failed to fetch satellite history');
  }
  return res.json();
}

export async function fetchSatelliteHealth(): Promise<SatelliteHealthStatus> {
  const res = await fetch('/api/satellite/health');
  if (!res.ok) {
    throw new Error('Failed to fetch satellite health');
  }
  return res.json();
}

export async function fetchSatelliteStatus(): Promise<any> {
  const res = await fetch('/api/satellite/status');
  if (!res.ok) {
    throw new Error('Failed to fetch satellite status');
  }
  return res.json();
}

export async function runEarthPrediction(latitude: number, longitude: number): Promise<PredictionResponse> {
  const res = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ latitude, longitude })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Prediction model error' }));
    throw new Error(err.error || 'Failed to generate Earth prediction');
  }

  return res.json();
}
