import React, { useState, useEffect, useRef } from 'react';
import {
  Satellite,
  Globe,
  Radio,
  Sun,
  CloudRain,
  Wind,
  Compass,
  Activity,
  Layers,
  Calendar,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Clock,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';
import L from 'leaflet';
import {
  SatelliteObservation,
  EarthPrediction,
  SatelliteTileInfo,
  HistoryPoint,
  fetchSatelliteLatest,
  fetchSatelliteImagery,
  fetchSatelliteHistory,
  runEarthPrediction
} from '../lib/satelliteApi';

interface Station {
  name: string;
  lat: number;
  lon: number;
}

const STATIONS: Station[] = [
  { name: 'London Station', lat: 51.5074, lon: -0.1278 },
  { name: 'New York Hub', lat: 40.7128, lon: -74.0060 },
  { name: 'Tokyo Atmospheric Post', lat: 35.6762, lon: 139.6503 },
  { name: 'Bengaluru Tech Station', lat: 12.9716, lon: 77.5946 },
  { name: 'Dubai Solar Node', lat: 25.2048, lon: 55.2708 },
  { name: 'Singapore Station', lat: 1.3521, lon: 103.8198 }
];

export default function SatelliteIntelligence() {
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lon: number }>({ lat: 51.5074, lon: -0.1278 });
  const [selectedStation, setSelectedStation] = useState<string>('London Station');
  const [targetDate, setTargetDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [selectedLayer, setSelectedLayer] = useState<string>('MODIS_Terra_CorrectedReflectance_TrueColor');

  const [observation, setObservation] = useState<SatelliteObservation | null>(null);
  const [prediction, setPrediction] = useState<EarthPrediction | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [tileInfo, setTileInfo] = useState<SatelliteTileInfo | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isCached, setIsCached] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'map' | 'telemetry' | 'predictions' | 'history'>('map');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // 1. Fetch satellite observation and history
  const loadData = async (lat: number, lon: number, dateStr?: string) => {
    setLoading(true);
    setError(null);
    try {
      const [latestRes, historyRes, imageryRes] = await Promise.all([
        fetchSatelliteLatest(lat, lon),
        fetchSatelliteHistory(lat, lon).catch(() => ({ points: [] })),
        fetchSatelliteImagery(selectedLayer, dateStr || targetDate).catch(() => null)
      ]);

      setObservation(latestRes.observation);
      setPrediction(latestRes.prediction);
      setIsCached(latestRes.fromCache);
      setHistory(historyRes.points || []);
      if (imageryRes) setTileInfo(imageryRes);
    } catch (err: any) {
      console.error('Failed to load satellite observation:', err);
      setError(err.message || 'Satellite data temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(selectedCoords.lat, selectedCoords.lon, targetDate);
  }, [selectedCoords, targetDate, selectedLayer]);

  // 2. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [selectedCoords.lat, selectedCoords.lon],
        zoom: 4,
        maxZoom: 9,
        minZoom: 2
      });

      // Base OSM layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      // NASA GIBS WMTS Layer
      const nasaLayer = L.tileLayer(
        `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${selectedLayer}/default/${targetDate}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`,
        {
          attribution: 'Imagery © NASA EOSDIS GIBS',
          maxZoom: 9,
          opacity: 0.85
        }
      ).addTo(map);
      tileLayerRef.current = nasaLayer;

      // Pin marker
      const marker = L.marker([selectedCoords.lat, selectedCoords.lon]).addTo(map);
      markerRef.current = marker;

      // Click to pick location
      map.on('click', (e: L.LeafletMouseEvent) => {
        const lat = Math.round(e.latlng.lat * 10000) / 10000;
        const lon = Math.round(e.latlng.lng * 10000) / 10000;
        setSelectedCoords({ lat, lon });
        setSelectedStation('Custom Coordinates');
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lon]);
        }
      });

      mapInstanceRef.current = map;
    } else {
      const map = mapInstanceRef.current;
      map.setView([selectedCoords.lat, selectedCoords.lon]);
      if (markerRef.current) {
        markerRef.current.setLatLng([selectedCoords.lat, selectedCoords.lon]);
      }

      // Update NASA GIBS tile URL if layer or date changed
      if (tileLayerRef.current) {
        tileLayerRef.current.setUrl(
          `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${selectedLayer}/default/${targetDate}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`
        );
      }
    }

    return () => {
      // Intentionally keep map across re-renders unless unmounting
    };
  }, [selectedCoords, selectedLayer, targetDate]);

  // 3. WebSocket Realtime Updates
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}`);

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'satellite_observation_updated' && msg.payload) {
          const updated = msg.payload.observation as SatelliteObservation;
          // Check if coordinates match currently selected area within 1 degree
          if (
            Math.abs(updated.latitude - selectedCoords.lat) < 1.0 &&
            Math.abs(updated.longitude - selectedCoords.lon) < 1.0
          ) {
            setObservation(updated);
            if (msg.payload.prediction) {
              setPrediction(msg.payload.prediction);
            }
          }
        }
      } catch (err) {
        // Ignored
      }
    };

    return () => {
      socket.close();
    };
  }, [selectedCoords]);

  const handleSelectStation = (station: Station) => {
    setSelectedStation(station.name);
    setSelectedCoords({ lat: station.lat, lon: station.lon });
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([station.lat, station.lon], 6);
    }
  };

  const formatDataAge = (seconds?: number) => {
    if (seconds === undefined) return 'Just now';
    if (seconds < 60) return `${seconds}s ago`;
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    return `${hours}h ${mins % 60}m ago`;
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header Banner */}
      <div className="glass-premium p-6 rounded-2xl border border-white/10 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-3xl rounded-full -z-10" />
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Satellite className="w-5 h-5 animate-pulse" />
            </span>
            <h2 className="text-lg font-black tracking-widest uppercase text-white">
              SATELLITE INTELLIGENCE & EARTH OBSERVATION
            </h2>
          </div>
          <p className="text-[11px] text-white/50 uppercase tracking-wide">
            Real-time multispectral satellite telemetry, NASA GIBS TrueColor feeds & physical prediction engine
          </p>
        </div>

        {/* Live Freshness Indicator Badge */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl border bg-black/60 backdrop-blur-md flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                observation?.freshnessStatus === 'LIVE'
                  ? 'bg-neon-green animate-ping'
                  : observation?.freshnessStatus === 'Near Real-Time'
                  ? 'bg-neon-green'
                  : 'bg-amber-400'
              }`}
            />
            <span className="font-bold uppercase tracking-wider text-[10px] text-white">
              {observation?.freshnessStatus || 'CONNECTING...'}
            </span>
            <span className="text-white/40 text-[9px]">
              ({formatDataAge(observation?.dataAgeSeconds)})
            </span>
          </div>

          <button
            onClick={() => loadData(selectedCoords.lat, selectedCoords.lon)}
            disabled={loading}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition disabled:opacity-40"
            title="Refresh satellite observation"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-neon-green' : ''}`} />
          </button>
        </div>
      </div>

      {/* Station Selector Bar & Layer Controller */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Preset Stations */}
        <div className="lg:col-span-3 glass-premium p-3 rounded-xl border border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-[9px] font-bold text-white/40 uppercase px-2 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-cyan-400" /> Observation Stations:
          </span>
          {STATIONS.map((station) => (
            <button
              key={station.name}
              onClick={() => handleSelectStation(station)}
              className={`px-3 py-1.5 rounded-lg border text-[10px] uppercase font-bold transition ${
                selectedStation === station.name
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-black/40 border-white/10 text-white/60 hover:text-white hover:border-white/20'
              }`}
            >
              {station.name}
            </button>
          ))}
        </div>

        {/* Satellite Product Switcher */}
        <div className="glass-premium p-3 rounded-xl border border-white/10 flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold text-white/40 uppercase flex items-center gap-1">
            <Layers className="w-3 h-3 text-neon-green" /> Product:
          </span>
          <select
            value={selectedLayer}
            onChange={(e) => setSelectedLayer(e.target.value)}
            className="bg-black/60 border border-white/15 text-white text-[10px] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-400 uppercase"
          >
            <option value="MODIS_Terra_CorrectedReflectance_TrueColor">NASA MODIS Terra (250m)</option>
            <option value="VIIRS_SNPP_CorrectedReflectance_TrueColor">NASA/NOAA VIIRS (375m)</option>
            <option value="MODIS_Terra_Cloud_Top_Pressure_Day">MODIS Cloud Top (1km)</option>
          </select>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Satellite Map (7 Cols) */}
        <div className="lg:col-span-7 glass-premium rounded-2xl border border-white/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/40">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span className="font-bold uppercase tracking-wider text-white text-[11px]">
                Interactive NASA EOSDIS Satellite Viewer
              </span>
            </div>
            <span className="text-[9px] text-white/40 uppercase">
              Coords: {selectedCoords.lat.toFixed(4)}°N, {selectedCoords.lon.toFixed(4)}°E
            </span>
          </div>

          {/* Map canvas container */}
          <div className="relative flex-1 min-h-[420px]">
            <div ref={mapContainerRef} className="absolute inset-0 z-0 bg-[#080808]" />

            {/* Floating Map Legend */}
            <div className="absolute bottom-3 left-3 z-10 bg-black/80 backdrop-blur-md p-2.5 rounded-xl border border-white/15 text-[9px] space-y-1">
              <div className="font-bold text-white uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3 text-neon-green" /> Layer: {selectedLayer.split('_')[0]} TrueColor
              </div>
              <p className="text-white/50 text-[8px]">
                Click anywhere on the map to query physical telemetry & run Earth predictions.
              </p>
            </div>
          </div>

          {/* Map Footer Bar with Date Controls */}
          <div className="p-3 bg-black/60 border-t border-white/10 flex flex-wrap justify-between items-center gap-3 text-[10px]">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-white/40 uppercase">Imagery Pass Date:</span>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="bg-black border border-white/20 px-2 py-1 rounded text-white text-[10px]"
              />
            </div>
            <span className="text-[9px] text-white/40 uppercase">
              Attribution: NASA EOSDIS GIBS • OpenStreetMap
            </span>
          </div>
        </div>

        {/* Right Column: Real-Time Telemetry & Physical Prediction Engine (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Physical Earth Prediction Card */}
          <div className="glass-premium p-5 rounded-2xl border border-white/10 relative overflow-hidden space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-neon-green" />
                <h3 className="font-black text-white uppercase tracking-wider text-xs">
                  Physical Earth Prediction Model
                </h3>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-bold uppercase">
                {prediction?.modelVersion || 'v1.0-satellite-physical'}
              </span>
            </div>

            {/* Prediction Outputs */}
            <div className="grid grid-cols-2 gap-3">
              {/* Solar Yield Index */}
              <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 space-y-1">
                <span className="text-[9px] text-white/50 uppercase block font-bold flex items-center gap-1">
                  <Sun className="w-3 h-3 text-amber-400" /> Solar Yield Index
                </span>
                <div className="text-2xl font-black text-amber-400">
                  {prediction ? `${prediction.solarYieldIndex}%` : '--'}
                </div>
                <span className="text-[8.5px] text-white/40 block">
                  Est: {prediction?.expectedSolarKwhPerM2 || 0} kWh/m²/day
                </span>
              </div>

              {/* Atmospheric Disruption Risk */}
              <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 space-y-1">
                <span className="text-[9px] text-white/50 uppercase block font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-rose-400" /> Storm / Disruption Risk
                </span>
                <div
                  className={`text-2xl font-black ${
                    (prediction?.atmosphericRiskIndex || 0) > 50 ? 'text-rose-400' : 'text-neon-green'
                  }`}
                >
                  {prediction ? `${prediction.atmosphericRiskIndex}%` : '--'}
                </div>
                <span className="text-[8.5px] text-white/40 block">
                  Class: {prediction?.atmosphericStabilityClass || 'Nominal'}
                </span>
              </div>
            </div>

            {/* Model Confidence & Uncertainty (Strict Physical Metrics) */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-white/50 uppercase">Physical Model Confidence:</span>
                <span className="font-bold text-cyan-400">
                  {prediction ? `${Math.round(prediction.confidenceScore * 100)}%` : '--'}
                </span>
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-white/50 uppercase">Uncertainty Bounds:</span>
                <span className="font-bold text-white/70">
                  {prediction ? `±${prediction.uncertaintyRange}%` : '--'}
                </span>
              </div>
              <div className="flex justify-between items-center text-[10px] pt-1 border-t border-white/5">
                <span className="text-white/50 uppercase">Primary Atmospheric Driver:</span>
                <span className="font-bold text-white/90 truncate max-w-[180px]">
                  {prediction?.primaryRiskFactor || 'Clear Sky Equilibrium'}
                </span>
              </div>
            </div>
          </div>

          {/* Live Sensor Metrics Grid */}
          <div className="glass-premium p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                <h3 className="font-black text-white uppercase tracking-wider text-xs">
                  Near-Real-Time Satellite Matrix
                </h3>
              </div>
              <span className="text-[9px] text-white/40 uppercase">
                {observation?.dataQuality || 'verified'} telemetry
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {/* Cloud Cover */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[8.5px] text-white/40 uppercase block">Cloud Cover</span>
                <div className="text-lg font-bold text-white">
                  {observation ? `${observation.metrics.cloudCoverTotalPct}%` : '--'}
                </div>
                <span className="text-[8px] text-white/30 block">
                  Low: {observation?.metrics.cloudCoverLowPct || 0}% • Mid: {observation?.metrics.cloudCoverMidPct || 0}%
                </span>
              </div>

              {/* Surface Solar Irradiance */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[8.5px] text-white/40 uppercase block">Solar Irradiance</span>
                <div className="text-lg font-bold text-amber-400">
                  {observation ? `${observation.metrics.solarIrradianceGhi}` : '--'} <span className="text-[9px] font-normal text-white/50">W/m²</span>
                </div>
                <span className="text-[8px] text-white/30 block">
                  DNI: {observation?.metrics.solarIrradianceDni || 0} W/m²
                </span>
              </div>

              {/* Barometric Surface Pressure */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[8.5px] text-white/40 uppercase block">Surface Pressure</span>
                <div className="text-lg font-bold text-cyan-300">
                  {observation ? `${observation.metrics.surfacePressureHpa}` : '--'} <span className="text-[9px] font-normal text-white/50">hPa</span>
                </div>
                <span className="text-[8px] text-white/30 block">
                  Δ: {prediction?.barometricPressureDeltaHpa || 0} hPa
                </span>
              </div>

              {/* Temperature */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[8.5px] text-white/40 uppercase block">Surface Temp</span>
                <div className="text-lg font-bold text-white">
                  {observation ? `${observation.metrics.temperatureCelsius}°C` : '--'}
                </div>
                <span className="text-[8px] text-white/30 block">
                  Humidity: {observation?.metrics.relativeHumidityPct || 50}%
                </span>
              </div>

              {/* Precipitation */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[8.5px] text-white/40 uppercase block">Precipitation</span>
                <div className="text-lg font-bold text-white">
                  {observation ? `${observation.metrics.precipitationMm}` : '0'} <span className="text-[9px] font-normal text-white/50">mm</span>
                </div>
                <span className="text-[8px] text-white/30 block">Satellite-derived</span>
              </div>

              {/* Wind Speed */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[8.5px] text-white/40 uppercase block">Wind Velocity</span>
                <div className="text-lg font-bold text-white">
                  {observation ? `${observation.metrics.windSpeedMs}` : '--'} <span className="text-[9px] font-normal text-white/50">m/s</span>
                </div>
                <span className="text-[8px] text-white/30 block">
                  Dir: {observation?.metrics.windDirectionDeg || 0}°
                </span>
              </div>
            </div>

            {/* Provider and Timestamp Footer */}
            <div className="p-3 rounded-xl bg-black/30 border border-white/5 text-[9px] text-white/50 space-y-1">
              <div className="flex justify-between items-center">
                <span>AUTHORITATIVE SOURCE:</span>
                <span className="text-white font-bold">{observation?.providerName || 'NOAA / Copernicus / NASA'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>OBSERVATION TIME:</span>
                <span className="text-white font-mono">{observation?.observationTime || '--'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 24-Hour Historical Observation Trends */}
      {history.length > 0 && (
        <div className="glass-premium p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <h3 className="font-black text-white uppercase tracking-wider text-xs">
                24-Hour Earth-Observation Trendline (Solar Irradiance & Cloud Cover)
              </h3>
            </div>
            <span className="text-[9px] text-white/40 uppercase">Station: {selectedStation}</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="solarGhiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="#ffffff40" fontSize={10} tickLine={false} />
                <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#ffffff20', fontSize: '11px', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="solarGhi" name="Solar GHI (W/m²)" stroke="#f59e0b" fill="url(#solarGhiGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="cloudCoverPct" name="Cloud Cover (%)" stroke="#06b6d4" fill="url(#cloudGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
