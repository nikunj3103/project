import { useEffect, useMemo, useState } from "react";
import AlertsPanel from "../components/AlertsPanel";
import MapView from "../components/MapView";
import SearchInput from "../components/SearchInput";
import SectionHeader from "../components/SectionHeader";
import SeverityBadge from "../components/SeverityBadge";
import {
  fetchNavigationAlerts,
  fetchRoads,
  fetchRouteLocations,
  fetchRoutesV2,
  fetchTimeMap,
} from "../services/api";

function formatHour(value) {
  return `${String(value).padStart(2, "0")}:00`;
}

function RouteResultCard({ title, color, route, highlighted = false }) {
  if (!route) return null;

  return (
    <article className={`glass-card rounded-3xl p-5 ${highlighted ? "ring-2 ring-emerald-400/40 shadow-[0_0_24px_rgba(52,211,153,0.18)]" : ""}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {highlighted ? <SeverityBadge severity="Low">Recommended</SeverityBadge> : null}
        </div>
        <span className="rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.24em]" style={{ backgroundColor: `${color}22`, color }}>
          {Math.round(route.risk_score * 100)}%
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-300">{route.reason}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
          <p className="text-xs text-slate-400">Distance</p>
          <p className="text-xl text-white">{route.distance_km} km</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
          <p className="text-xs text-slate-400">Delay</p>
          <p className="text-xl text-white">{route.estimated_delay_minutes} min</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
          <p className="text-xs text-slate-400">Risk</p>
          <p className="text-xl text-white">{Math.round(route.risk_score * 100)}%</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
          <p className="text-xs text-slate-400">Safety</p>
          <SeverityBadge severity={route.safety_rating} />
        </div>
      </div>
    </article>
  );
}

function RoutePage() {
  const [roads, setRoads] = useState([]);
  const [mapRoads, setMapRoads] = useState([]);
  const [locations, setLocations] = useState([]);
  const [routePlan, setRoutePlan] = useState(null);
  const [navigationAlerts, setNavigationAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    source: "",
    destination: "",
    travel_time: 12,
    mode: "balanced",
    source_lat: null,
    source_lng: null,
    destination_lat: null,
    destination_lng: null,
  });

  // 🔹 INIT LOAD
  useEffect(() => {
    const load = async () => {
      try {
        const roadsRes = await fetchRoads();
        setRoads(roadsRes.roads || []);
        setMapRoads(roadsRes.roads || []);

        const locRes = await fetchRouteLocations();
        setLocations(locRes.locations || []);
      } catch (e) {
        setError("Failed to load initial data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // 🔥 FIXED ROUTE SEARCH
  const runRouteSearch = async () => {
    if (!form.source || !form.destination) return;

    if (
      form.source_lat == null ||
      form.destination_lat == null
    ) {
      setError("Select locations from suggestions");
      return;
    }

    setFinding(true);

    try {
      const payload = {
        source: form.source,
        destination: form.destination,
        time: form.travel_time,
        mode: form.mode,
      };

      const response = await fetchRoutesV2(payload);

      const data = response?.data;

      if (!data || !data.routes) {
        throw new Error("Invalid response");
      }

      // 🔥 KEY FIX
      const formatted = {
        ...data,
        fastest_route: data.routes.find(r => r.type === "fastest"),
        safest_route: data.routes.find(r => r.type === "safest"),
        balanced_route: data.routes.find(r => r.type === "balanced"),
      };

      setRoutePlan(formatted);

      const alerts = await fetchNavigationAlerts(payload);
      setNavigationAlerts(alerts.alerts || []);

      setError("");
    } catch (e) {
      console.error(e);
      setError("Unable to calculate routes for these locations.");
      setRoutePlan(null);
    } finally {
      setFinding(false);
    }
  };

  // 🔁 AUTO RUN
  useEffect(() => {
    if (
      form.source_lat &&
      form.destination_lat
    ) {
      runRouteSearch();
    }
  }, [
    form.source_lat,
    form.destination_lat,
    form.travel_time,
    form.mode,
  ]);

  const dangerousCount = useMemo(() => {
    return routePlan?.recommended_route
      ? routePlan[`${routePlan.recommended_route.strategy}_route`]?.dangerous_segments?.length || 0
      : 0;
  }, [routePlan]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI Route Navigation"
        description="Smart routing based on road condition + AI risk"
      />

      <div className="grid xl:grid-cols-2 gap-6">

        {/* LEFT PANEL */}
        <div className="glass-card p-6 rounded-3xl space-y-4">

          <SearchInput
            value={form.source}
            onValueChange={(v) =>
              setForm({ ...form, source: v, source_lat: null })
            }
            onSelect={(loc) =>
              setForm({
                ...form,
                source: loc.title,
                source_lat: loc.lat,
                source_lng: loc.lng,
              })
            }
            placeholder="Source"
          />

          <SearchInput
            value={form.destination}
            onValueChange={(v) =>
              setForm({ ...form, destination: v, destination_lat: null })
            }
            onSelect={(loc) =>
              setForm({
                ...form,
                destination: loc.title,
                destination_lat: loc.lat,
                destination_lng: loc.lng,
              })
            }
            placeholder="Destination"
          />

          <select
            value={form.mode}
            onChange={(e) =>
              setForm({ ...form, mode: e.target.value })
            }
            className="field-input"
          >
            <option value="emergency">Emergency</option>
            <option value="comfort">Comfort</option>
            <option value="balanced">Balanced</option>
          </select>

          <input
            type="range"
            min="0"
            max="24"
            value={form.travel_time}
            onChange={(e) =>
              setForm({ ...form, travel_time: Number(e.target.value) })
            }
          />

          <button
            onClick={runRouteSearch}
            className="action-button"
          >
            {finding ? "Calculating..." : "Find Routes"}
          </button>

          {error && <div className="text-red-400">{error}</div>}

          <div>
            <p>Dangerous Segments: {dangerousCount}</p>
          </div>
        </div>

        {/* RIGHT MAP */}
        <MapView
          roads={mapRoads}
          loading={loading}
          routePlan={routePlan}
          sourcePoint={
            form.source_lat
              ? { lat: form.source_lat, lng: form.source_lng }
              : null
          }
          destinationPoint={
            form.destination_lat
              ? { lat: form.destination_lat, lng: form.destination_lng }
              : null
          }
        />
      </div>

      {/* ROUTE CARDS */}
      <div className="grid md:grid-cols-3 gap-6">
        <RouteResultCard title="Safest" color="#22c55e" route={routePlan?.safest_route} />
        <RouteResultCard title="Fastest" color="#38bdf8" route={routePlan?.fastest_route} />
        <RouteResultCard title="Balanced" color="#facc15" route={routePlan?.balanced_route} />
      </div>

      <AlertsPanel alerts={navigationAlerts} />
    </div>
  );
}

export default RoutePage;