import { useEffect, useMemo, useState } from "react";
import MapView from "../components/MapView";
import SectionHeader from "../components/SectionHeader";
import { useToast } from "../components/ToastProvider";
import { buildGoogleMapsTrafficUrl, fetchHeatmapData, fetchRoads } from "../services/api";

function MapMetricCard({ label, value, hint, accent }) {
  return (
    <div className="glass-card rounded-[1.75rem] p-5">
      <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{label}</p>
      <p className={`mt-3 text-3xl font-semibold ${accent}`}>{value}</p>
      <p className="mt-2 text-sm text-slate-400">{hint}</p>
    </div>
  );
}

function MapPage() {
  const [roads, setRoads] = useState([]);
  const [timeSlot, setTimeSlot] = useState(12);
  const [location, setLocation] = useState({ lat: 12.9716, lng: 77.5946 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const toast = useToast();

  useEffect(() => {
    if (!navigator.geolocation) {
      return undefined;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        toast.push("Using default city center because live location is unavailable.", "info");
      },
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [toast]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const response = await fetchHeatmapData({
          lat: location.lat,
          lng: location.lng,
          hour: timeSlot,
        });

        if (!active) {
          return;
        }

        setRoads(
          (response?.points ?? []).map((point, index) => ({
            id: `${point.road_name}-${index}`,
            name: point.road_name,
            lat: point.lat,
            lng: point.lng,
            rainfall: point.rainfall_mm,
            traffic: point.vehicles_per_hour,
            damage_percent: point.damage_percent,
            risk_score: point.intensity,
            time_adjusted_risk: point.intensity,
            traffic_density: point.traffic_density,
          }))
        );
        setError("");
      } catch (apiError) {
        try {
          const fallback = await fetchRoads();
          if (!active) {
            return;
          }
          setRoads(fallback?.roads ?? []);
          setError("Live heatmap is unavailable, showing fallback monitored risk.");
        } catch {
          if (!active) {
            return;
          }
          setError(apiError?.response?.data?.detail ?? "Unable to load live heatmap.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [location.lat, location.lng, timeSlot]);

  const metrics = useMemo(() => {
    const total = roads.length;
    const highRisk = roads.filter((road) => (road.risk_score ?? 0) >= 0.68).length;
    const average = total
      ? Math.round((roads.reduce((sum, road) => sum + (road.risk_score ?? 0), 0) / total) * 100)
      : 0;

    return [
      {
        label: "Heatmap points",
        value: total,
        hint: "Nearby road risk points around your live location",
        accent: "text-white",
      },
      {
        label: "High-intensity zones",
        value: highRisk,
        hint: "Segments currently above the escalation threshold",
        accent: "text-rose-300",
      },
      {
        label: "Average intensity",
        value: `${average}%`,
        hint: "Live risk score from traffic, weather, and damage pressure",
        accent: "text-amber-300",
      },
    ];
  }, [roads]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Map Operations"
        title="Risk heatmap, live roads, and traffic simulation"
        description="The map now uses your live location, updates heat intensity by hour, and renders the nearby road-risk field without breaking the existing dashboard design."
      />

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="glass-card rounded-[1.75rem] p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-cyan-300">Traffic Simulation</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Forecast network pressure</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                  Move the time slider to recalculate nearby road risk from live traffic, rainfall, and historical damage context.
                </p>
              </div>

              <a
                href={buildGoogleMapsTrafficUrl()}
                target="_blank"
                rel="noreferrer"
                className="action-button border border-sky-400/25 bg-sky-400/10 text-sky-100 hover:border-sky-300 hover:bg-sky-400/20"
              >
                Open Google Maps traffic
              </a>
            </div>

            <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-5">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Traffic hour</span>
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {String(timeSlot).padStart(2, "0")}:00
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="23"
                value={timeSlot}
                onChange={(event) => setTimeSlot(Number(event.target.value))}
                className="mt-4 w-full accent-emerald-400"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {metrics.map((metric) => (
              <MapMetricCard key={metric.label} {...metric} />
            ))}
          </div>
        </div>

        <div className="glass-card rounded-[1.75rem] p-6">
          <p className="text-xs uppercase tracking-[0.32em] text-emerald-300">Rendering Status</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Stable Leaflet container</h2>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            The heatmap stays mounted, updates on location and time changes, and uses the standard OpenStreetMap tile layer.
          </p>

          <div className="mt-5 space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
              Live location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
              Real-time layer: Leaflet heatmap driven by backend risk intensity
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
              Fallback-safe rendering: cached risk points load if live APIs are slow
            </div>
          </div>
        </div>
      </section>

      <MapView
        roads={roads}
        loading={loading}
        error={error}
        centerPoint={location}
        timeLabel={`Traffic simulation - ${String(timeSlot).padStart(2, "0")}:00`}
      />
    </div>
  );
}

export default MapPage;
