import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Compass,
  ExternalLink,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Route,
  ShieldCheck,
  Truck,
  Warehouse,
} from 'lucide-react';
import type { DriverRecord, LogisticsTrip, TripStop, VehicleRecord } from '../logisticsMgmt/types';
import {
  LatLngPoint,
  WAREHOUSE_HUBS,
  estimateTripFuelAndCost,
  interpolateRoutePosition,
} from './logic';

export interface ComputedRouteSummary {
  distanceKm: number;
  durationMins: number;
  optimizedStopOrder: number[];
  steps: { instruction: string; distanceLabel: string }[];
  path: LatLngPoint[];
  source: 'google-routes' | 'fallback';
}

interface LiveGoogleFleetMapProps {
  trip: LogisticsTrip;
  vehicle?: VehicleRecord;
  driver?: DriverRecord;
  compact?: boolean;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

type ComputeRoutesPromise = ReturnType<typeof google.maps.routes.Route.computeRoutes>;

interface RouteLayerProps {
  origin: LatLngPoint;
  stops: TripStop[];
  optimizeOrder: boolean;
  avoidTolls: boolean;
  computeNonce: number;
  onRouteComputed: (summary: ComputedRouteSummary) => void;
  onRouteError: (msg: string | null) => void;
}

const RouteEngineLayer: React.FC<RouteLayerProps> = ({
  origin,
  stops,
  optimizeOrder,
  avoidTolls,
  computeNonce,
  onRouteComputed,
  onRouteError,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  const onRouteComputedRef = useRef(onRouteComputed);
  const onRouteErrorRef = useRef(onRouteError);
  onRouteComputedRef.current = onRouteComputed;
  onRouteErrorRef.current = onRouteError;

  const originLat = origin.lat;
  const originLng = origin.lng;
  const stopsKey = stops.map((s) => `${s.id}:${s.lat.toFixed(5)},${s.lng.toFixed(5)}`).join('|');
  const destStop = stops[stops.length - 1];
  const destLat = destStop ? destStop.lat : originLat;
  const destLng = destStop ? destStop.lng : originLng;
  const intermediatesList = useMemo(
    () => (stops.length > 1 ? stops.slice(0, -1).map((s) => ({ lat: s.lat, lng: s.lng })) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stopsKey]
  );

  useEffect(() => {
    if (!routesLib || !map || stops.length === 0) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      return;
    }

    const requestKey = `${originLat},${originLng}|${stopsKey}|opt:${optimizeOrder}|tolls:${avoidTolls}|n:${computeNonce}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      onRouteErrorRef.current(null);

      const fields: string[] = [
        'path',
        'legs',
        'distanceMeters',
        'durationMillis',
        'viewport',
      ];
      if (intermediatesList.length > 1 && optimizeOrder) {
        fields.push('optimizedIntermediateWaypointIndices');
      }

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        ...(intermediatesList.length > 0
          ? {
              intermediates: intermediatesList.map((pt) => ({ location: pt })),
              ...(intermediatesList.length > 1 && optimizeOrder ? { optimizeWaypointOrder: true } : {}),
            }
          : {}),
        travelMode: 'DRIVING',
        routingPreference: 'TRAFFIC_AWARE',
        routeModifiers: { avoidTolls },
        fields,
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then((response) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const routes = response?.routes;
        if (!routes || routes.length === 0) {
          onRouteErrorRef.current('No driving route returned for the selected stops.');
          return;
        }

        const route = routes[0];
        const newPolylines = route.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#f6d48f',
            strokeOpacity: 0.95,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (route.viewport) {
          map.fitBounds(route.viewport, 48);
        }

        const rawPath: LatLngPoint[] = (route.path || []).map(
          (pt: google.maps.LatLngAltitude | google.maps.LatLng) => ({
            lat: typeof pt.lat === 'function' ? pt.lat() : pt.lat,
            lng: typeof pt.lng === 'function' ? pt.lng() : pt.lng,
          })
        );

        const steps: { instruction: string; distanceLabel: string }[] = [];
        for (const leg of route.legs || []) {
          for (const st of leg.steps || []) {
            const inst = st.instructions || 'Continue along recommended highway';
            const dm = st.distanceMeters ?? 0;
            const distanceLabel = dm >= 1000 ? `${(dm / 1000).toFixed(1)} km` : `${dm} m`;
            steps.push({ instruction: inst, distanceLabel });
          }
        }

        const rawIndices: number[] | undefined = route.optimizedIntermediateWaypointIndices;
        const optimizedOrder =
          rawIndices && rawIndices.length === intermediatesList.length
            ? [...rawIndices, stops.length - 1]
            : stops.map((_, idx) => idx);

        onRouteComputedRef.current({
          distanceKm: Number(((route.distanceMeters ?? 0) / 1000).toFixed(1)),
          durationMins: Math.max(1, Math.round((route.durationMillis ?? 0) / 60000)),
          optimizedStopOrder: optimizedOrder,
          steps: steps.slice(0, 12),
          path: rawPath.length >= 2 ? rawPath : [{ lat: originLat, lng: originLng }, ...stops.map((s) => ({ lat: s.lat, lng: s.lng }))],
          source: 'google-routes',
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const msg = String((error as { message?: string })?.message || error || '');
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('QuotaExceeded') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteErrorRef.current('Unable to compute live route right now. Showing direct waypoint telemetry.');
        const fallbackPath: LatLngPoint[] = [
          { lat: originLat, lng: originLng },
          ...stops.map((s) => ({ lat: s.lat, lng: s.lng })),
        ];
        const approx = interpolateRoutePosition(fallbackPath, 1);
        onRouteComputedRef.current({
          distanceKm: approx.totalKm,
          durationMins: Math.max(12, Math.round((approx.totalKm / 34) * 60)),
          optimizedStopOrder: stops.map((_, idx) => idx),
          steps: stops.map((s, idx) => ({
            instruction: `Stop ${idx + 1}: Proceed to ${s.schoolName} (${s.district})`,
            distanceLabel: `${s.plannedQty} ${s.uom}`,
          })),
          path: fallbackPath,
          source: 'fallback',
        });
      });

    return () => {
      cancelled = true;
    };
    // Depend on primitive keys only to prevent request loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routesLib, map, originLat, originLng, destLat, destLng, stopsKey, optimizeOrder, avoidTolls, computeNonce]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

const MapStatusOverlay: React.FC = () => {
  const status = useApiLoadingStatus();
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="absolute inset-x-3 top-3 z-20 px-3 py-2 rounded-xl bg-amber-950/90 border border-amber-400/40 text-amber-100 text-xs flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-300" />
        <span>Google Maps tiles could not authenticate. Verify API key restrictions or quota.</span>
      </div>
    );
  }
  return null;
};

export const LiveGoogleFleetMap: React.FC<LiveGoogleFleetMapProps> = ({
  trip,
  vehicle,
  driver,
  compact = false,
}) => {
  const hub = WAREHOUSE_HUBS[trip.warehouseCode] || WAREHOUSE_HUBS['RW-CHN-01'];
  const originPoint = useMemo(() => ({ lat: hub.lat, lng: hub.lng }), [hub.lat, hub.lng]);

  const [optimizeOrder, setOptimizeOrder] = useState(true);
  const [avoidTolls, setAvoidTolls] = useState(false);
  const [computeNonce, setComputeNonce] = useState(0);
  const [routeSummary, setRouteSummary] = useState<ComputedRouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Live vehicle tracking playback state
  const [driverConsent, setDriverConsent] = useState(true);
  const [isTracking, setIsTracking] = useState(false);
  const [progress01, setProgress01] = useState(0.18);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);

  useEffect(() => {
    setProgress01(trip.status === 'Closed' ? 1 : trip.status === 'Reached Delivery Location' ? 0.62 : 0.18);
    setIsTracking(false);
    setSelectedMarkerId(null);
  }, [trip.id, trip.status]);

  useEffect(() => {
    if (!isTracking || !driverConsent) return;
    const timer = window.setInterval(() => {
      setProgress01((prev) => {
        if (prev >= 1) {
          setIsTracking(false);
          return 1;
        }
        return Math.min(1, prev + 0.025);
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [isTracking, driverConsent]);

  const activePath = useMemo<LatLngPoint[]>(() => {
    if (routeSummary && routeSummary.path.length >= 2) return routeSummary.path;
    return [originPoint, ...trip.stops.map((s) => ({ lat: s.lat, lng: s.lng }))];
  }, [routeSummary, originPoint, trip.stops]);

  const liveVehicle = useMemo(
    () => interpolateRoutePosition(activePath, progress01),
    [activePath, progress01]
  );

  const orderedStops = useMemo(() => {
    if (!routeSummary || routeSummary.optimizedStopOrder.length !== trip.stops.length) {
      return trip.stops;
    }
    return routeSummary.optimizedStopOrder.map((idx) => trip.stops[idx]).filter(Boolean);
  }, [routeSummary, trip.stops]);

  const displayDistanceKm = routeSummary ? routeSummary.distanceKm : trip.distanceKm;
  const displayDurationMins = routeSummary ? routeSummary.durationMins : Math.max(20, Math.round((trip.distanceKm / 34) * 60));
  const fuelEstimate = estimateTripFuelAndCost(displayDistanceKm, trip.shipmentWeightKg);

  const googleMapsNavUrl = useMemo(() => {
    const dest = orderedStops[orderedStops.length - 1];
    if (!dest) return 'https://www.google.com/maps';
    const waypoints = orderedStops
      .slice(0, -1)
      .map((s) => `${s.lat},${s.lng}`)
      .join('|');
    const params = new URLSearchParams({
      api: '1',
      origin: `${hub.lat},${hub.lng}`,
      destination: `${dest.lat},${dest.lng}`,
      travelmode: 'driving',
    });
    if (waypoints) params.set('waypoints', waypoints);
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }, [hub.lat, hub.lng, orderedStops]);

  const selectedStop = orderedStops.find((s) => s.id === selectedMarkerId) || null;

  return (
    <div className="space-y-4">
      {/* Control Strip */}
      <div className="p-3.5 sm:p-4 rounded-[22px] lg-glass flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <Route className="w-4 h-4 text-[#f6d48f]" />
              Live Google Maps Route &amp; Vehicle Tracker
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f6d48f]/15 text-[#fff1d0] border border-[#f6d48f]/35">
              {trip.tripRef}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
              {routeSummary?.source === 'google-routes' ? 'Routes API Traffic-Aware' : 'Multi-Stop Ready'}
            </span>
          </div>
          <div className="text-[11px] text-[#cdc3b6]">
            {hub.name} → {orderedStops.map((s) => s.schoolName).join(' → ')}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/6 border border-white/15 text-[11px] text-[#efe8de] cursor-pointer">
            <input
              type="checkbox"
              checked={optimizeOrder}
              onChange={(e) => setOptimizeOrder(e.target.checked)}
              className="accent-[#f6d48f]"
            />
            <span>Optimize Stops</span>
          </label>
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/6 border border-white/15 text-[11px] text-[#efe8de] cursor-pointer">
            <input
              type="checkbox"
              checked={avoidTolls}
              onChange={(e) => setAvoidTolls(e.target.checked)}
              className="accent-[#f6d48f]"
            />
            <span>Avoid Tolls</span>
          </label>
          <button
            type="button"
            onClick={() => setComputeNonce((n) => n + 1)}
            className="px-3.5 py-1.5 rounded-full lg-primary-btn text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Suggest Best Route</span>
          </button>
          <a
            href={googleMapsNavUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-full lg-tool text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#f6d48f]" />
            <span>Driver Nav Link</span>
          </a>
        </div>
      </div>

      {routeError && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/12 border border-amber-400/35 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{routeError}</span>
        </div>
      )}

      {/* Map + Live Route Telemetry Split */}
      <div className={`grid grid-cols-1 ${compact ? 'xl:grid-cols-3' : 'lg:grid-cols-3'} gap-4`}>
        {/* Real Google Map Container (explicit height satisfies CF2) */}
        <div className={`${compact ? 'xl:col-span-2' : 'lg:col-span-2'} relative rounded-[24px] overflow-hidden border border-white/18 bg-[#12100e] shadow-2xl`}>
          {MAPS_API_KEY ? (
            <div className="relative w-full h-[380px] sm:h-[460px]">
              <APIProvider
                apiKey={MAPS_API_KEY}
                libraries={['routes', 'marker']}
                language="en"
                region="IN"
              >
                <MapStatusOverlay />
                <GoogleMap
                  defaultCenter={originPoint}
                  defaultZoom={11}
                  mapId="DEMO_MAP_ID"
                  gestureHandling="greedy"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <RouteEngineLayer
                    origin={originPoint}
                    stops={trip.stops}
                    optimizeOrder={optimizeOrder}
                    avoidTolls={avoidTolls}
                    computeNonce={computeNonce}
                    onRouteComputed={setRouteSummary}
                    onRouteError={setRouteError}
                  />

                  {/* Regional Warehouse Origin Marker */}
                  <AdvancedMarker
                    position={originPoint}
                    title={hub.name}
                    onClick={() => setSelectedMarkerId('origin')}
                  >
                    <div className="px-2.5 py-1 rounded-full bg-emerald-600 text-white border-2 border-white shadow-lg text-[10px] font-bold flex items-center gap-1">
                      <Warehouse className="w-3 h-3" />
                      <span>{hub.code}</span>
                    </div>
                  </AdvancedMarker>

                  {/* Numbered School Delivery Stops */}
                  {orderedStops.map((stop, index) => (
                    <AdvancedMarker
                      key={stop.id}
                      position={{ lat: stop.lat, lng: stop.lng }}
                      title={`Stop ${index + 1}: ${stop.schoolName}`}
                      onClick={() => setSelectedMarkerId(stop.id)}
                    >
                      <div
                        className={`px-2.5 py-1 rounded-full border-2 border-white shadow-lg text-[10px] font-bold flex items-center gap-1 ${
                          stop.status === 'Delivered'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#d9a441] text-[#141008]'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[9px]">
                          {index + 1}
                        </span>
                        <span className="max-w-[110px] truncate">{stop.schoolName}</span>
                      </div>
                    </AdvancedMarker>
                  ))}

                  {/* Live Tracked Vehicle Marker */}
                  {driverConsent && (
                    <AdvancedMarker
                      position={liveVehicle.position}
                      title={`Vehicle ${vehicle?.regNo || trip.vehicleId} • Driver ${driver?.name || trip.driverId}`}
                      onClick={() => setSelectedMarkerId('vehicle')}
                    >
                      <div className="px-2.5 py-1.5 rounded-full bg-[#110f0d] text-[#f6d48f] border-2 border-[#f6d48f] shadow-xl text-[10px] font-extrabold flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-[#f6d48f]" />
                        <span>{vehicle?.regNo || 'LIVE'}</span>
                      </div>
                    </AdvancedMarker>
                  )}

                  {selectedMarkerId === 'origin' && (
                    <InfoWindow position={originPoint} onCloseClick={() => setSelectedMarkerId(null)}>
                      <div className="text-xs text-slate-900 p-1 min-w-[170px]">
                        <div className="font-bold">{hub.name}</div>
                        <div className="text-[11px] text-slate-600">{hub.zone} • Origin Depot</div>
                      </div>
                    </InfoWindow>
                  )}

                  {selectedStop && (
                    <InfoWindow
                      position={{ lat: selectedStop.lat, lng: selectedStop.lng }}
                      onCloseClick={() => setSelectedMarkerId(null)}
                    >
                      <div className="text-xs text-slate-900 p-1 min-w-[190px] space-y-0.5">
                        <div className="font-bold">{selectedStop.schoolName}</div>
                        <div className="text-[11px] text-slate-600">
                          {selectedStop.schoolCode} • {selectedStop.district}
                        </div>
                        <div className="text-[11px]">
                          Qty: <strong>{selectedStop.deliveredQty}/{selectedStop.plannedQty} {selectedStop.uom}</strong>
                        </div>
                        <div className="text-[11px]">
                          Status: <strong>{selectedStop.status}</strong> • ePOD: {selectedStop.ePodSigned ? 'Signed' : 'Pending'}
                        </div>
                      </div>
                    </InfoWindow>
                  )}

                  {selectedMarkerId === 'vehicle' && driverConsent && (
                    <InfoWindow position={liveVehicle.position} onCloseClick={() => setSelectedMarkerId(null)}>
                      <div className="text-xs text-slate-900 p-1 min-w-[195px] space-y-0.5">
                        <div className="font-bold">{vehicle?.regNo || trip.vehicleId}</div>
                        <div className="text-[11px] text-slate-600">
                          Driver: {driver?.name || 'Assigned Driver'} ({driver?.phone || 'On Duty'})
                        </div>
                        <div className="text-[11px]">
                          Covered: <strong>{liveVehicle.coveredKm} km</strong> • Remaining: <strong>{liveVehicle.remainingKm} km</strong>
                        </div>
                        <div className="text-[11px]">
                          Load: <strong>{trip.shipmentWeightKg} kg</strong> • Heading {liveVehicle.headingDeg}°
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              </APIProvider>
            </div>
          ) : (
            <div className="h-[380px] sm:h-[460px] flex flex-col items-center justify-center p-6 text-center space-y-2 text-xs text-[#d6cec3]">
              <Compass className="w-8 h-8 text-[#f6d48f]" />
              <div className="font-bold text-white text-sm">Google Maps API Key Not Loaded</div>
              <p className="max-w-md text-[#b8ae9f]">
                Set <code className="text-[#f6d48f]">VITE_GOOGLE_MAPS_API_KEY</code> in your environment to render live Google Maps tracking and Routes API directions.
              </p>
            </div>
          )}

          {/* Live Vehicle Tracking Controls Footer */}
          <div className="px-4 py-3 bg-[#12100e]/95 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!driverConsent}
                onClick={() => setIsTracking((t) => !t)}
                className="px-3.5 py-1.5 rounded-full lg-primary-btn font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-45"
              >
                {isTracking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isTracking ? 'Pause Live Tracking' : 'Start Live Tracking'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTracking(false);
                  setProgress01(0);
                }}
                className="px-2.5 py-1.5 rounded-full lg-tool text-white text-xs inline-flex items-center gap-1"
                title="Reset vehicle to origin warehouse"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#cdc3b6] cursor-pointer ml-1">
                <input
                  type="checkbox"
                  checked={driverConsent}
                  onChange={(e) => {
                    setDriverConsent(e.target.checked);
                    if (!e.target.checked) setIsTracking(false);
                  }}
                  className="accent-[#f6d48f]"
                />
                <span>Driver GPS Consent Active</span>
              </label>
            </div>

            <div className="flex items-center gap-3 font-mono text-[11px] text-[#efe8de]">
              <span>Progress: <strong className="text-[#f6d48f]">{Math.round(progress01 * 100)}%</strong></span>
              <span>Rem: <strong className="text-emerald-300">{liveVehicle.remainingKm} km</strong></span>
              <span className="hidden sm:inline text-[#b8ae9f]">
                {liveVehicle.position.lat.toFixed(4)}, {liveVehicle.position.lng.toFixed(4)}
              </span>
            </div>
          </div>
        </div>

        {/* Best Route Suggestion & Turn-by-Turn Panel */}
        <div className="p-4 rounded-[24px] lg-glass flex flex-col justify-between gap-4 text-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#f6d48f]" />
                Recommended Best Route
              </h3>
              <span className="font-mono text-[10px] text-[#f6d48f]">
                {Math.round(progress01 * 100)}% Done
              </span>
            </div>

            {/* Key Route Metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl lg-surface">
                <div className="text-[10px] uppercase text-[#b8ae9f]">Optimal Distance</div>
                <div className="text-lg font-mono font-bold text-white mt-0.5">{displayDistanceKm} km</div>
              </div>
              <div className="p-2.5 rounded-xl lg-surface">
                <div className="text-[10px] uppercase text-[#b8ae9f]">Traffic ETA</div>
                <div className="text-lg font-mono font-bold text-[#f6d48f] mt-0.5">{displayDurationMins} min</div>
              </div>
              <div className="p-2.5 rounded-xl lg-surface">
                <div className="text-[10px] uppercase text-[#b8ae9f]">Est. Fuel Cost</div>
                <div className="text-sm font-mono font-bold text-emerald-300 mt-0.5">
                  ₹{fuelEstimate.fuelCostInr.toLocaleString('en-IN')} ({fuelEstimate.fuelLitres}L)
                </div>
              </div>
              <div className="p-2.5 rounded-xl lg-surface">
                <div className="text-[10px] uppercase text-[#b8ae9f]">Driver &amp; Truck</div>
                <div className="text-[11px] font-semibold text-white truncate mt-0.5">
                  {driver?.name || 'Assigned'}
                </div>
                <div className="text-[10px] font-mono text-[#cdc3b6] truncate">
                  {vehicle?.regNo || trip.vehicleId}
                </div>
              </div>
            </div>

            {/* Optimal Stop Sequence */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#f6d48f]">
                Optimal Stop Sequence ({orderedStops.length} School{orderedStops.length === 1 ? '' : 's'})
              </div>
              <div className="space-y-1.5 max-h-[155px] overflow-y-auto pr-1">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-200 truncate">0. {hub.name}</span>
                  <span className="text-[10px] font-mono text-emerald-300 shrink-0">Origin</span>
                </div>
                {orderedStops.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedMarkerId(s.id)}
                    className="w-full text-left p-2 rounded-xl lg-surface hover:border-[#f6d48f]/45 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">
                        {idx + 1}. {s.schoolName}
                      </div>
                      <div className="text-[10px] text-[#b8ae9f] truncate">
                        {s.district} • {s.plannedQty} {s.uom}
                      </div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                        s.status === 'Delivered'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-[#f6d48f]/15 text-[#fff1d0]'
                      }`}
                    >
                      {s.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Turn-by-Turn Directions Preview */}
            {routeSummary && routeSummary.steps.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#cdc3b6]">
                  Turn-by-Turn Driver Guidance
                </div>
                <ol className="space-y-1 max-h-[120px] overflow-y-auto pr-1 text-[11px] text-[#dfd7ce]">
                  {routeSummary.steps.map((st, idx) => (
                    <li key={idx} className="flex items-start justify-between gap-2 p-1.5 rounded-lg bg-white/4">
                      <span className="leading-snug">{idx + 1}. {st.instruction}</span>
                      <span className="font-mono text-[10px] text-[#f6d48f] shrink-0">{st.distanceLabel}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] text-[#b8ae9f]">
            Interactive routing powered by Google Maps Platform. Driver live GPS sharing requires active driver consent.
          </div>
        </div>
      </div>
    </div>
  );
};
