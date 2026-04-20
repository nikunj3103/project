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

const cityCenter = [22.9734, 78.6569];

const riskColor = (road) => {
  const risk = road?.time_adjusted_risk ?? road?.risk_score ?? 0;
  if (risk >= 0.7) return "#ef4444";
  if (risk >= 0.42) return "#f59e0b";
  return "#22c55e";
};

function FitBoundsController({ points = [] }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length < 2) {
      return;
    }

    try {
      map.flyToBounds(points, { padding: [40, 40], duration: 0.75 });
    } catch {
      // Leaflet can throw when the container is not fully hydrated yet.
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
        radius: 25,
        blur: 18,
        maxZoom: 10,
      });
      heatLayer.addTo(map);
    } catch {
      return undefined;
    }

    return () => {
      if (heatLayer) {
        try {
          map.removeLayer(heatLayer);
        } catch {
          // Ignore cleanup race conditions.
        }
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
}) {
  const routeOptions = useMemo(() => {
    if (!routePlan) {
      return [];
    }

    const colorByType = {
      comfort: "#22c55e",
      balanced: "#facc15",
      emergency: "#38bdf8",
    };

    return (routePlan.routes || [])
      .map((route) => {
        const type = route?.type ?? route?.strategy;
        const positions =
          route?.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) ??
          route?.path?.map((node) => [node.lat, node.lng]) ??
          [];

        if (!positions.length) {
          return null;
        }

        return {
          key: type || `route-${positions.length}`,
          color: colorByType[type] ?? "#38bdf8",
          label: type?.charAt(0).toUpperCase() + type?.slice(1),
          route,
          highlighted: selectedStrategy === type,
          positions,
          dangerous:
            route?.dangerous_segments?.map((segment) => [
              [segment.from_lat, segment.from_lng],
              [segment.to_lat, segment.to_lng],
            ]) || [],
        };
      })
      .filter(Boolean);
  }, [routePlan, selectedStrategy]);

  const selectedRoute = useMemo(
    () =>
      routeOptions.find((item) => {
        const strategy = item.route?.strategy ?? item.route?.type;
        return strategy === selectedStrategy;
      }) ?? routeOptions[0],
    [routeOptions, selectedStrategy]
  );

  const boundsPoints = useMemo(() => {
    if (selectedRoute?.positions?.length) {
      return selectedRoute.positions;
    }

    const points = [];
    if (sourcePoint?.lat && sourcePoint?.lng) {
      points.push([sourcePoint.lat, sourcePoint.lng]);
    }
    if (destinationPoint?.lat && destinationPoint?.lng) {
      points.push([destinationPoint.lat, destinationPoint.lng]);
    }

    return points;
  }, [selectedRoute, sourcePoint, destinationPoint]);

  const heatPoints = useMemo(
    () =>
      roads
        .filter((road) => road.lat && road.lng)
        .map((road) => [
          road.lat,
          road.lng,
          road.time_adjusted_risk ?? road.risk_score ?? 0.4,
        ]),
    [roads]
  );

  const segmentOverlays = useMemo(
    () =>
      roadSegments
        .filter(
          (segment) =>
            segment.start_lat != null &&
            segment.start_lng != null &&
            segment.end_lat != null &&
            segment.end_lng != null
        )
        .map((segment) => ({
          ...segment,
          positions: [
            [segment.start_lat, segment.start_lng],
            [segment.end_lat, segment.end_lng],
          ],
        })),
    [roadSegments]
  );

  return (
    <section className="glass-card rounded-[1.75rem] p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-sky-300">
            Geo Monitoring
          </p>
          <h3 className="section-title mt-2">
            Heatmap and route intelligence
          </h3>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-300">
          {timeLabel || "Live risk heatmap"}
        </div>
      </div>

      <div className="h-[32rem] overflow-hidden rounded-[1.75rem] border border-white/10">
        {loading ? (
          <div className="flex h-full items-center justify-center text-slate-300">
            Loading map data...
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center px-6 text-center text-rose-300">
            {error}
          </div>
        ) : (
          <MapContainer center={cityCenter} zoom={5} className="h-full w-full">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <FitBoundsController points={boundsPoints} />
            <HeatmapLayer points={heatPoints} />

            {segmentOverlays.map((segment) => (
              <Polyline
                key={`segment-${segment.id}`}
                positions={segment.positions}
                pathOptions={{
                  color: riskColor(segment),
                  weight: 5,
                  opacity: 0.45,
                }}
              >
                <Popup>
                  <strong>{segment.road_name ?? "Road segment"}</strong>
                  <br />
                  Risk: {Math.round((segment.risk_score ?? 0) * 100)}%
                  <br />
                  Distance: {segment.distance} km
                </Popup>
              </Polyline>
            ))}

            {roads.map((road) =>
              road.lat && road.lng ? (
                <CircleMarker
                  key={road.id}
                  center={[road.lat, road.lng]}
                  radius={10}
                  pathOptions={{
                    color: riskColor(road),
                    fillColor: riskColor(road),
                    fillOpacity: 0.45,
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
                  weight: option.highlighted ? 7 : 4,
                  opacity: option.highlighted ? 0.95 : 0.7,
                }}
              >
                <Tooltip sticky>{option.label} route</Tooltip>
              </Polyline>
            ))}

            {routeOptions.flatMap((option) =>
              option.dangerous.map((segment, index) => (
                <Polyline
                  key={`${option.key}-${index}`}
                  positions={segment}
                  pathOptions={{
                    color: "#ef4444",
                    weight: 6,
                    dashArray: "8 8",
                  }}
                />
              ))
            )}

            {sourcePoint?.lat && sourcePoint?.lng ? (
              <CircleMarker
                center={[sourcePoint.lat, sourcePoint.lng]}
                radius={10}
                pathOptions={{ color: "#22d3ee", fillColor: "#22d3ee" }}
              >
                <Tooltip>Source</Tooltip>
              </CircleMarker>
            ) : null}

            {destinationPoint?.lat && destinationPoint?.lng ? (
              <CircleMarker
                center={[destinationPoint.lat, destinationPoint.lng]}
                radius={10}
                pathOptions={{ color: "#a855f7", fillColor: "#a855f7" }}
              >
                <Tooltip>Destination</Tooltip>
              </CircleMarker>
            ) : null}
          </MapContainer>
        )}
      </div>
    </section>
  );
}

export default MapView;
