import { useMemo, useState } from "react";
import MapView from "../components/MapView";
import SearchInput from "../components/SearchInput";
import SectionHeader from "../components/SectionHeader";
import { useToast } from "../components/ToastProvider";
import { buildGoogleMapsDirectionsUrl, getRoute } from "../services/api";

function RouteCard({ route, active, onSelect }) {
  if (!route) {
    return null;
  }

  const accentStyles = {
    balanced: {
      border: "border-blue-500",
      shadow: "shadow-lg shadow-blue-500/20",
    },
    comfort: {
      border: "border-green-500",
      shadow: "shadow-lg shadow-green-500/20",
    },
    emergency: {
      border: "border-red-500",
      shadow: "shadow-lg shadow-red-500/20",
    },
  };

  const accent = accentStyles[route.strategy] ?? accentStyles.balanced;

  return (
    <button
      type="button"
      onClick={() => onSelect(route.strategy)}
      className={`w-full rounded-[1.5rem] border p-5 text-left transition ${
        active
          ? `${accent.border} ${accent.shadow} bg-slate-900/60 scale-[1.02]`
          : "border-slate-700/40 bg-slate-900/60 hover:scale-[1.02]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{route.strategy}</p>
          <h3 className="mt-1 text-lg font-semibold text-white">
            {route.strategy === "balanced"
              ? "Balanced smart route"
              : route.strategy === "comfort"
                ? "Comfort smart route"
                : "Emergency smart route"}
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            {route.strategy === "balanced"
              ? "Optimized mix of travel time, traffic, and safety."
              : route.strategy === "comfort"
                ? "Prioritizes smoother and lower-risk travel."
                : "Favors faster movement for urgent trips."}
          </p>
        </div>
        <div className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
          {Math.round(route.risk)}% risk
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-800/40 p-3 text-center">
          <p className="text-xs text-slate-400">Distance</p>
          <p className="text-base font-semibold text-white">{route.distance.toFixed(1)} km</p>
        </div>
        <div className="rounded-lg bg-slate-800/40 p-3 text-center">
          <p className="text-xs text-slate-400">ETA</p>
          <p className="text-base font-semibold text-white">{Math.round(route.eta)} min</p>
        </div>
        <div className="rounded-lg bg-slate-800/40 p-3 text-center">
          <p className="text-xs text-slate-400">Traffic</p>
          <p className="text-base font-semibold text-white">{`${route.traffic}%`}</p>
        </div>
        <div className="rounded-lg bg-slate-800/40 p-3 text-center">
          <p className="text-xs text-slate-400">Risk</p>
          <p className="text-base font-semibold text-white">{`${route.risk}%`}</p>
        </div>
      </div>
    </button>
  );
}

function SmartNavigation() {
  const [form, setForm] = useState({
    start: "",
    end: "",
    mode: "balanced",
  });
  const [balancedRoute, setBalancedRoute] = useState(null);
  const [comfortRoute, setComfortRoute] = useState(null);
  const [emergencyRoute, setEmergencyRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();

  const handleSearch = async () => {
    if (!form.start.trim() || !form.end.trim()) {
      setError("Enter both start and destination to calculate a smart route.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const balanced = await getRoute(form.start, form.end, "balanced");
      const comfort = await getRoute(form.start, form.end, "comfort");
      const emergency = await getRoute(form.start, form.end, "emergency");

      setBalancedRoute(balanced);
      setComfortRoute(comfort);
      setEmergencyRoute(emergency);
      toast.push("Smart route updated successfully.", "success");
    } catch (apiError) {
      setError(apiError?.message ?? "Smart route service is unavailable.");
      setBalancedRoute(null);
      setComfortRoute(null);
      setEmergencyRoute(null);
      toast.push("Unable to calculate route.", "error");
    } finally {
      setLoading(false);
    }
  };

  const routePlan = useMemo(() => {
    const routes = [balancedRoute, comfortRoute, emergencyRoute].filter(Boolean);
    const selected = routes.find((route) => route.strategy === form.mode) ?? routes[0] ?? null;

    if (!selected) {
      return null;
    }

    return {
      source: {
        name: form.start,
        lat: selected?.geometry?.[0]?.[0] ?? null,
        lng: selected?.geometry?.[0]?.[1] ?? null,
      },
      destination: {
        name: form.end,
        lat: selected?.geometry?.[selected.geometry.length - 1]?.[0] ?? null,
        lng: selected?.geometry?.[selected.geometry.length - 1]?.[1] ?? null,
      },
      routes,
      recommended_route: {
        strategy: form.mode,
      },
      algorithm: "OpenRouteService + Smart Weighting",
    };
  }, [balancedRoute, comfortRoute, emergencyRoute, form.end, form.mode, form.start]);

  const routes = routePlan?.routes ?? [];
  const selectedRoute =
    routes.find((route) => route.strategy === form.mode) ?? routes[0] ?? null;

  const googleMapsUrl = buildGoogleMapsDirectionsUrl(form.start, form.end);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Smart Navigation"
        title="Safer route planning with ML risk weighting"
        description="Balanced, Comfort, and Emergency navigation now load live route data with map overlays and separate route scores."
      />

      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <div className="glass-card rounded-[1.75rem] p-6">
            <p className="text-xs uppercase tracking-[0.32em] text-cyan-300">Trip Builder</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Real-time navigation setup</h2>

            <div className="mt-6 space-y-4">
              <SearchInput
                value={form.start}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    start: value,
                  }))
                }
                onSelect={(item) =>
                  setForm((current) => ({
                    ...current,
                    start: item.label,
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
                  }))
                }
                onSelect={(item) =>
                  setForm((current) => ({
                    ...current,
                    end: item.label,
                  }))
                }
                placeholder="Destination"
              />

              <select
                className="field-input"
                value={form.mode}
                onChange={(event) => setForm((current) => ({ ...current, mode: event.target.value }))}
              >
                <option value="balanced">Balanced</option>
                <option value="comfort">Comfort</option>
                <option value="emergency">Emergency</option>
              </select>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={loading}
                  className="action-button bg-emerald-400 text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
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
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Recommended</p>
              <p className="mt-3 text-2xl font-semibold text-white">{form.mode.toUpperCase()}</p>
              <p className="mt-2 text-sm text-slate-400">
                The active route card and map line follow your selected travel mode.
              </p>
            </div>

            <div className="glass-card rounded-[1.75rem] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Routing engine</p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {routePlan?.algorithm ?? "OpenRouteService"}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Live geocoding, route calculation, and mode-specific route weighting.
              </p>
            </div>

            <div className="glass-card rounded-[1.75rem] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Traffic pressure</p>
              <p className="mt-3 text-2xl font-semibold text-white">{selectedRoute?.traffic ?? 0}%</p>
              <p className="mt-2 text-sm text-slate-400">
                Traffic is recalculated for each route mode separately.
              </p>
            </div>
          </div>

          {selectedRoute ? (
            <div className="glass-card rounded-[1.75rem] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Route stats</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">Distance</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{selectedRoute.distance} km</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">ETA</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{selectedRoute.eta} min</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">Traffic</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{selectedRoute.traffic}%</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs text-slate-400">Risk</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{selectedRoute.risk}%</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <MapView
          routePlan={routePlan}
          roadSegments={[]}
          selectedStrategy={form.mode}
          sourcePoint={routePlan?.source}
          destinationPoint={routePlan?.destination}
          loading={loading}
          error={error}
        />
      </section>

      {routes.length > 0 ? (
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-700/40 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Route Stats</p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-800/40 p-4 text-center">
                <p className="text-xs text-slate-400">Distance</p>
                <p className="text-xl font-semibold text-white">{selectedRoute.distance.toFixed(1)} km</p>
              </div>
              <div className="rounded-xl bg-slate-800/40 p-4 text-center">
                <p className="text-xs text-slate-400">ETA</p>
                <p className="text-xl font-semibold text-white">{Math.round(selectedRoute.eta)} min</p>
              </div>
              <div className="rounded-xl bg-slate-800/40 p-4 text-center">
                <p className="text-xs text-slate-400">Active Mode</p>
                <p className="text-xl font-semibold text-white capitalize">{form.mode}</p>
              </div>
              <div className="rounded-xl bg-slate-800/40 p-4 text-center">
                <p className="text-xs text-slate-400">Provider</p>
                <p className="text-xl font-semibold text-white capitalize">{selectedRoute.provider}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {routes.map((route) => (
                <RouteCard
                  key={route.strategy}
                  route={route}
                  active={route.strategy === form.mode}
                  onSelect={(strategy) => setForm((current) => ({ ...current, mode: strategy }))}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default SmartNavigation;
