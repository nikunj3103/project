import { useMemo, useState } from "react";
import MapView from "../components/MapView";
import SearchInput from "../components/SearchInput";
import SectionHeader from "../components/SectionHeader";
import { useToast } from "../components/ToastProvider";
import {
  buildGoogleMapsDirectionsUrl,
  fetchSmartRoute,
} from "../services/api";

function RouteCard({ route, active, onSelect }) {
  if (!route) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(route.strategy)}
      className={`w-full rounded-[1.5rem] border p-5 text-left transition ${
        active
          ? "border-emerald-400/40 bg-emerald-400/10 shadow-[0_18px_44px_rgba(16,185,129,0.12)]"
          : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
            {route.strategy}
          </p>
          <h3 className="mt-2 text-xl font-semibold text-white">
            {route.reason}
          </h3>
        </div>
        <div className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-200">
          {Math.round((route.risk_score ?? 0) * 100)}% risk
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-3">
          <p className="text-xs text-slate-400">Distance</p>
          <p className="mt-2 text-xl text-white">{route.distance_km} km</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-3">
          <p className="text-xs text-slate-400">Travel time</p>
          <p className="mt-2 text-xl text-white">
            {route.estimated_time ?? route.estimated_delay_minutes} min
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-3">
          <p className="text-xs text-slate-400">Traffic</p>
          <p className="mt-2 text-xl text-white">
            {Math.round((route.avg_traffic ?? route.traffic_score ?? 0) * 100)}%
          </p>
        </div>
      </div>
    </button>
  );
}

function SmartNavigation() {
  const [form, setForm] = useState({
    start: "",
    end: "",
    start_lat: null,
    start_lng: null,
    end_lat: null,
    end_lng: null,
    travel_time: 12,
    mode: "balanced",
  });
  const [routePlan, setRoutePlan] = useState(null);
  const [selectedStrategy, setSelectedStrategy] = useState("balanced");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();

  const handleSearch = async () => {
    if (
      !form.start.trim() ||
      !form.end.trim() ||
      form.start_lat == null ||
      form.start_lng == null ||
      form.end_lat == null ||
      form.end_lng == null
    ) {
      setError("Select start and destination from suggestions to calculate a smart route.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const payload = await fetchSmartRoute(form);
      setRoutePlan(payload);
      setSelectedStrategy(
        payload?.recommended_route?.strategy ?? payload?.routes?.[0]?.strategy ?? "balanced"
      );
      toast.push("Smart route updated successfully.", "success");
    } catch (apiError) {
      setError(
        apiError?.response?.data?.detail ??
          "Smart route service is unavailable for the selected trip."
      );
      setRoutePlan(null);
      toast.push("Unable to calculate route.", "error");
    } finally {
      setLoading(false);
    }
  };

  const routes = routePlan?.routes ?? [];
  const selectedRoute = useMemo(
    () =>
      routes.find((route) => route.strategy === selectedStrategy) ??
      routes[0] ??
      null,
    [routes, selectedStrategy]
  );

  const googleMapsUrl = buildGoogleMapsDirectionsUrl(
    routePlan?.source?.name ?? form.start,
    routePlan?.destination?.name ?? form.end
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Smart Navigation"
        title="Safer route planning with ML risk weighting"
        description="`/smart-route` now uses Dijkstra routing with live traffic plus ML risk scoring so route selection changes by mode and time."
      />

      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <div className="glass-card rounded-[1.75rem] p-6">
            <p className="text-xs uppercase tracking-[0.32em] text-cyan-300">
              Trip Builder
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              Real-time navigation setup
            </h2>

            <div className="mt-6 space-y-4">
              <SearchInput
                value={form.start}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    start: value,
                    start_lat: null,
                    start_lng: null,
                  }))
                }
                onSelect={(item) =>
                  setForm((current) => ({
                    ...current,
                    start: item.label,
                    start_lat: item.lat,
                    start_lng: item.lng,
                  }))
                }
                placeholder="Start location"
              />

              <SearchInput
                value={form.end}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    end: value,
                    end_lat: null,
                    end_lng: null,
                  }))
                }
                onSelect={(item) =>
                  setForm((current) => ({
                    ...current,
                    end: item.label,
                    end_lat: item.lat,
                    end_lng: item.lng,
                  }))
                }
                placeholder="Destination"
              />

              <select
                className="field-input"
                value={form.mode}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    mode: event.target.value,
                  }))
                }
              >
                <option value="balanced">Balanced</option>
                <option value="comfort">Comfort</option>
                <option value="emergency">Emergency</option>
              </select>

              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/55 p-5">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Traffic simulation hour</span>
                  <span className="rounded-full border border-white/10 px-3 py-1">
                    {String(form.travel_time).padStart(2, "0")}:00
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="23"
                  value={form.travel_time}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      travel_time: Number(event.target.value),
                    }))
                  }
                  className="mt-4 w-full accent-emerald-400"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={loading}
                  className="action-button bg-emerald-400 text-slate-950 hover:bg-emerald-300"
                >
                  {loading ? "Calculating route..." : "Find smart route"}
                </button>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="action-button border border-sky-400/25 bg-sky-400/10 text-sky-100 hover:border-sky-300 hover:bg-sky-400/20"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>

            {error ? (
              <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                {error}
              </div>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
            <div className="glass-card rounded-[1.75rem] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                Recommended
              </p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {(routePlan?.recommended_route?.strategy ?? "Pending").toUpperCase()}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Dijkstra weighs distance, ML risk, and live traffic for the selected mode.
              </p>
            </div>

            <div className="glass-card rounded-[1.75rem] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                Routing engine
              </p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {routePlan?.algorithm ?? "Dijkstra"}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Cost engine for production smart routing.
              </p>
            </div>

            <div className="glass-card rounded-[1.75rem] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                Traffic pressure
              </p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {Math.round((selectedRoute?.avg_traffic ?? selectedRoute?.traffic_score ?? 0) * 100)}%
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Live congestion weighting at the selected departure hour.
              </p>
            </div>
          </div>

          {selectedRoute ? (
            <div className="glass-card rounded-[1.75rem] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                Route stats
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">Distance</p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {selectedRoute.distance_km} km
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">ETA</p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {selectedRoute.estimated_time ?? selectedRoute.estimated_delay_minutes} min
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">Avg risk</p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {Math.round((selectedRoute.avg_risk ?? selectedRoute.risk_score ?? 0) * 100)}%
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">Avg traffic</p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {Math.round((selectedRoute.avg_traffic ?? selectedRoute.traffic_score ?? 0) * 100)}%
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <MapView
          routePlan={routePlan}
          roadSegments={
            selectedRoute?.road_segments ??
            routePlan?.selected_road_segments ??
            routePlan?.road_segments ??
            []
          }
          selectedStrategy={selectedStrategy}
          sourcePoint={routePlan?.source}
          destinationPoint={routePlan?.destination}
          loading={loading}
          error={error}
        />
      </section>

      {routes.length > 0 ? (
        <section className="grid gap-4 xl:grid-cols-3">
          {routes.map((route) => (
            <RouteCard
              key={route.strategy}
              route={route}
              active={route.strategy === selectedStrategy}
              onSelect={setSelectedStrategy}
            />
          ))}
        </section>
      ) : null}
    </div>
  );
}

export default SmartNavigation;
