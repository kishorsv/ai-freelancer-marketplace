import { SatelliteObservation, EarthPrediction, SatelliteTileInfo, SatelliteHealthStatus } from './satellite.types';
import { SatelliteClient } from './satellite.client';
import { satelliteCache } from './satellite.cache';
import { EarthPredictionEngine } from './prediction.engine';
import { validateCoordinates, validateDateString } from './satellite.validation';
import { query, getDatabaseHealth } from '../../db';

export class SatelliteService {
  private static subscribers: Set<(event: string, payload: any) => void> = new Set();
  private static totalObservationsProcessed: number = 0;
  private static defaultStations = [
    { name: 'London Station', lat: 51.5074, lon: -0.1278 },
    { name: 'New York Hub', lat: 40.7128, lon: -74.0060 },
    { name: 'Tokyo Atmospheric Post', lat: 35.6762, lon: 139.6503 },
    { name: 'Bengaluru Tech Station', lat: 12.9716, lon: 77.5946 },
    { name: 'Dubai Solar Node', lat: 25.2048, lon: 55.2708 },
    { name: 'Singapore Station', lat: 1.3521, lon: 103.8198 }
  ];

  public static onEvent(callback: (event: string, payload: any) => void) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  private static emitEvent(event: string, payload: any) {
    for (const sub of this.subscribers) {
      try {
        sub(event, payload);
      } catch (err) {
        console.error('Error emitting satellite subscriber event:', err);
      }
    }
  }

  /**
   * Retrieves or fetches the latest satellite observation for given coordinates.
   */
  public static async getLatestObservation(lat: number, lon: number): Promise<{
    observation: SatelliteObservation;
    prediction: EarthPrediction;
    fromCache: boolean;
  }> {
    const valid = validateCoordinates(lat, lon);
    if (!valid.valid || !valid.coords) {
      throw new Error(valid.error || 'Invalid coordinates supplied');
    }

    const { latitude, longitude } = valid.coords;
    const cacheKey = `obs:${latitude.toFixed(2)},${longitude.toFixed(2)}`;

    // 1. Check Cache
    const cached = satelliteCache.get<{ observation: SatelliteObservation; prediction: EarthPrediction }>(cacheKey);
    if (cached) {
      // Recalculate freshness status for cached data
      const now = Date.now();
      const obsTime = new Date(cached.observation.observationTime).getTime();
      cached.observation.dataAgeSeconds = Math.max(0, Math.floor((now - obsTime) / 1000));
      return {
        observation: cached.observation,
        prediction: cached.prediction,
        fromCache: true
      };
    }

    // 2. Fetch fresh real satellite data
    const observation = await SatelliteClient.fetchObservations(latitude, longitude);
    const prediction = EarthPredictionEngine.calculatePrediction(observation);

    // 3. Cache result (15 minutes TTL)
    satelliteCache.set(cacheKey, { observation, prediction }, 900);
    this.totalObservationsProcessed++;

    // 4. Asynchronously persist into PostgreSQL (without blocking request if DB is slow)
    this.persistToDatabase(observation, prediction).catch((err) => {
      console.warn('Database observation persistence skipped/error:', err.message);
    });

    // 5. Broadcast real-time update event
    this.emitEvent('satellite_observation_updated', { observation, prediction });

    return {
      observation,
      prediction,
      fromCache: false
    };
  }

  /**
   * Generates satellite imagery tile configurations for NASA GIBS WMTS.
   */
  public static getImageryLayer(layer?: string, dateStr?: string): SatelliteTileInfo {
    const validDate = validateDateString(dateStr);
    const selectedLayer = layer || 'MODIS_Terra_CorrectedReflectance_TrueColor';
    return SatelliteClient.getTileLayerConfig(selectedLayer, validDate.formattedDate);
  }

  /**
   * Returns list of predefined observation stations.
   */
  public static getStations() {
    return this.defaultStations;
  }

  /**
   * Persists observation & prediction to PostgreSQL.
   */
  private static async persistToDatabase(obs: SatelliteObservation, pred: EarthPrediction): Promise<void> {
    const dbHealth = getDatabaseHealth();
    if (!dbHealth.connected) return;

    try {
      // 1. Insert Satellite Observation
      await query(
        `INSERT INTO satellite_observations 
         (id, source_id, product_id, latitude, longitude, observation_time, retrieved_at, data_quality, processing_status, data_age_seconds, freshness_status, payload)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         ON CONFLICT (product_id, latitude, longitude, observation_time) 
         DO UPDATE SET retrieved_at = EXCLUDED.retrieved_at, data_age_seconds = EXCLUDED.data_age_seconds`,
        [
          obs.id,
          obs.sourceId,
          'prod-eo-atmospheric',
          obs.latitude,
          obs.longitude,
          obs.observationTime,
          obs.retrievalTime,
          obs.dataQuality,
          obs.processingStatus,
          obs.dataAgeSeconds,
          obs.freshnessStatus,
          JSON.stringify(obs.metrics)
        ]
      );

      // 2. Insert Weather Observation
      await query(
        `INSERT INTO weather_observations
         (id, satellite_obs_id, latitude, longitude, observation_time, cloud_cover_total_pct, cloud_cover_low_pct, precipitation_mm, solar_irradiance_ghi, solar_irradiance_dni, surface_pressure_hpa, temperature_celsius, relative_humidity_pct, wind_speed_ms)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (id) DO NOTHING`,
        [
          `wx-${obs.id}`,
          obs.id,
          obs.latitude,
          obs.longitude,
          obs.observationTime,
          obs.metrics.cloudCoverTotalPct,
          obs.metrics.cloudCoverLowPct || 0,
          obs.metrics.precipitationMm,
          obs.metrics.solarIrradianceGhi,
          obs.metrics.solarIrradianceDni || 0,
          obs.metrics.surfacePressureHpa,
          obs.metrics.temperatureCelsius,
          obs.metrics.relativeHumidityPct,
          obs.metrics.windSpeedMs
        ]
      );

      // 3. Insert Prediction
      await query(
        `INSERT INTO predictions
         (id, model_version_id, latitude, longitude, solar_yield_index, atmospheric_risk_index, confidence_score, uncertainty_range, primary_risk_factor, data_timestamp, prediction_timestamp, prediction_details, sources)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         ON CONFLICT (id) DO NOTHING`,
        [
          pred.id,
          'model-v1-physical',
          pred.latitude,
          pred.longitude,
          pred.solarYieldIndex,
          pred.atmosphericRiskIndex,
          pred.confidenceScore,
          pred.uncertaintyRange,
          pred.primaryRiskFactor,
          pred.dataTimestamp,
          pred.predictionTimestamp,
          JSON.stringify(pred.predictionDetails),
          JSON.stringify(pred.sources)
        ]
      );
    } catch (err: any) {
      console.warn('PostgreSQL persistence error:', err.message);
    }
  }

  /**
   * Health monitoring endpoint information.
   */
  public static getHealth(): SatelliteHealthStatus {
    const telemetry = SatelliteClient.getTelemetry();
    const dbHealth = getDatabaseHealth();
    const cacheStats = satelliteCache.getStats();

    let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
    if (!dbHealth.connected) {
      overallStatus = 'degraded';
    }

    return {
      status: overallStatus,
      provider: 'connected',
      providerName: telemetry.provider,
      lastUpdate: telemetry.lastPing,
      latencyMs: telemetry.latencyMs,
      database: dbHealth.connected ? 'connected' : 'disconnected',
      cache: 'connected',
      activeObservationsCount: this.totalObservationsProcessed,
      cacheHitRatio: cacheStats.hitRatio,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Starts background scheduled ingestion cycle (runs every 15 minutes).
   */
  public static startBackgroundIngestion() {
    console.log('Satellite background ingestion scheduler started (15m cycle).');
    
    // Initial fetch for the first station
    this.getLatestObservation(this.defaultStations[0].lat, this.defaultStations[0].lon).catch(() => {});

    // Scheduled recurring ingest
    setInterval(async () => {
      try {
        for (const station of this.defaultStations) {
          await this.getLatestObservation(station.lat, station.lon);
        }
      } catch (err: any) {
        console.warn('Scheduled satellite ingestion batch warning:', err.message);
      }
    }, 15 * 60 * 1000).unref();
  }
}
