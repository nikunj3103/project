import { useEffect, useMemo } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

const defaultCenter = [22.9734, 78.6569];

const riskColor = (road) => {
  const risk = road?.time_adjusted_risk ?? road?.risk_score ?? 0;
  if (risk >= 0.7) return "#ef4444";
  if (risk >= 0.42) return "#f59e0b";
  return "#22c55e";
};

function ResizeController({ center }) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
    if (center?.length === 2) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [map, center]);

  return null;
}

function FitBoundsController({ points = [] }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length < 2) {
      return;
    }

    try {
      map.flyToBounds(points, { padding: [40, 40], duration: 0.75 });
    } catch {
      map.invalidateSize();
    }
  }, [map, points]);

  return null;
}

function HeatmapLayer({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !points?.length) {
      return undefined;
    }

    let heatLayer;
    try {
      heatLayer = L.heatLayer(points, {
        radius: 26,
        blur: 20,
        maxZoom: 15,
      }).addTo(map);
    } catch {
      return undefined;
    }

    return () => {
      if (heatLayer) {
        map.removeLayer(heatLayer);
      }
    };
  }, [map, points]);

  return null;
}

function MapView({
  roads = [],
  roadSegments = [],
  loading,
  error,
  routePlan,
  timeLabel = null,
  sourcePoint = null,
  destinationPoint = null,
  selectedStrategy = "balanced",
  centerPoint = null,
}) {
  const routeOptions = useMemo(() => {
    const colorByType = {
      balanced: "#3b82f6",
      comfort: "#22c55e",
      emergency: "#ef4444",
    };

    return (routePlan?.routes || [])
      .map((route) => {
        const type = route?.strategy ?? route?.type;
        const positions =
          route?.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) ??
          route?.route?.map(([lat, lng]) => [lat, lng]) ??
          route?.path?.map((node) => [node.lat, node.lng]) ??
          [];

        if (!positions.length) {
          return null;
        }

        return {
          key: type,
          color: colorByType[type] ?? "#3b82f6",
          label: type?.charAt(0).toUpperCase() + type?.slice(1),
          positions,
          route,
        };
      })
      .filter(Boolean);
  }, [routePlan]);

  const selectedRoute = useMemo(
    () =>
      routeOptions.find((option) => option.route.strategy === selectedStrategy) ??
      routeOptions[0] ??
      null,
    [routeOptions, selectedStrategy]
  );

  const boundsPoints = useMemo(() => {
    if (selectedRoute?.positions?.length) {
      return selectedRoute.positions;
    }

    const points = [];
    if (sourcePoint?.lat != null && sourcePoint?.lng != null) {
      points.push([sourcePoint.lat, sourcePoint.lng]);
    }
    if (destinationPoint?.lat != null && destinationPoint?.lng != null) {
      points.push([destinationPoint.lat, destinationPoint.lng]);
    }
    if (centerPoint?.lat != null && centerPoint?.lng != null) {
      points.push([centerPoint.lat, centerPoint.lng]);
    }
    return points;
  }, [centerPoint, destinationPoint, selectedRoute, sourcePoint]);

  const heatPoints = useMemo(
    () =>
      roads
        .filter((road) => road.lat != null && road.lng != null)
        .map((road) => [
          road.lat,
          road.lng,
          road.time_adjusted_risk ?? road.risk_score ?? road.intensity ?? 0.35,
        ]),
    [roads]
  );

  const mapCenter = useMemo(() => {
    if (centerPoint?.lat != null && centerPoint?.lng != null) {
      return [centerPoint.lat, centerPoint.lng];
    }
    if (sourcePoint?.lat != null && sourcePoint?.lng != null) {
      return [sourcePoint.lat, sourcePoint.lng];
    }
    return defaultCenter;
  }, [centerPoint, sourcePoint]);

  return (
    <section className="glass-card rounded-[1.75rem] p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-sky-300">
            Geo Monitoring
          </p>
          <h3 className="section-title mt-2">Heatmap and route intelligence</h3>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-300">
          {timeLabel || "Live risk heatmap"}
        </div>
      </div>

      <div className="relative h-[32rem] overflow-hidden rounded-[1.75rem] border border-white/10">
        <MapContainer center={mapCenter} zoom={13} className="h-full w-full">
          <ResizeController center={mapCenter} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBoundsController points={boundsPoints} />
          <HeatmapLayer points={heatPoints} />

          {roads.map((road) =>
            road.lat != null && road.lng != null ? (
              <CircleMarker
                key={road.id}
                center={[road.lat, road.lng]}
                radius={7}
                pathOptions={{
                  color: riskColor(road),
                  fillColor: riskColor(road),
                  fillOpacity: 0.38,
                }}
              >
                <Popup>
                  <strong>{road.name}</strong>
                  <br />
                  Risk: {Math.round((road.time_adjusted_risk ?? road.risk_score ?? 0) * 100)}%
                </Popup>
              </CircleMarker>
            ) : null
          )}

          {routeOptions.map((option) => (
            <Polyline
              key={option.key}
              positions={option.positions}
              pathOptions={{
                color: option.color,
                weight: option.route.strategy === selectedStrategy ? 7 : 4,
                opacity: option.route.strategy === selectedStrategy ? 0.95 : 0.72,
              }}
            >
              <Tooltip sticky>{option.label} route</Tooltip>
            </Polyline>
          ))}

          {roadSegments.map((segment, index) =>
            segment.start_lat != null &&
            segment.start_lng != null &&
            segment.end_lat != null &&
            segment.end_lng != null ? (
              <Polyline
                key={`${segment.id ?? "segment"}-${index}`}
                positions={[
                  [segment.start_lat, segment.start_lng],
                  [segment.end_lat, segment.end_lng],
                ]}
                pathOptions={{
                  color: riskColor(segment),
                  weight: 4,
                  opacity: 0.45,
                }}
              />
            ) : null
          )}

          {centerPoint?.lat != null && centerPoint?.lng != null ? (
            <CircleMarker
              center={[centerPoint.lat, centerPoint.lng]}
              radius={9}
              pathOptions={{ color: "#f8fafc", fillColor: "#f8fafc", fillOpacity: 0.9 }}
            >
              <Tooltip>Your location</Tooltip>
            </CircleMarker>
          ) : null}

          {sourcePoint?.lat != null && sourcePoint?.lng != null ? (
            <CircleMarker
              center={[sourcePoint.lat, sourcePoint.lng]}
              radius={8}
              pathOptions={{ color: "#22d3ee", fillColor: "#22d3ee", fillOpacity: 0.9 }}
            >
              <Tooltip>Source</Tooltip>
            </CircleMarker>
          ) : null}

          {destinationPoint?.lat != null && destinationPoint?.lng != null ? (
            <CircleMarker
              center={[destinationPoint.lat, destinationPoint.lng]}
              radius={8}
              pathOptions={{ color: "#a855f7", fillColor: "#a855f7", fillOpacity: 0.9 }}
            >
              <Tooltip>Destination</Tooltip>
            </CircleMarker>
          ) : null}
        </MapContainer>

        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/30 text-slate-100 backdrop-blur-[1px]">
            Loading map data...
          </div>
        ) : null}

        {error ? (
          <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default MapView;
