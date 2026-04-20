import { useEffect, useMemo, useState } from "react";
import AlertsPanel from "../components/AlertsPanel";
import MapView from "../components/MapView";
import SearchInput from "../components/SearchInput";
import SectionHeader from "../components/SectionHeader";
import SeverityBadge from "../components/SeverityBadge";
import {
  fetchNavigationAlerts,
  fetchRoads,
  fetchRoutesV2,
  fetchTimeMap,
} from "../services/api";

function formatHour(value) {
  return `${String(value).padStart(2, "0")}:00`;
}

function NavigationPage() {
  const [routePlan, setRoutePlan] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [form, setForm] = useState({
    source: "",
    destination: "",
    travel_time: 12,
    mode: "balanced",
  });

  const modeToStrategy = {
    emergency: "fastest",
    comfort: "safest",
    balanced: "balanced",
  };

  useEffect(() => {
    if (!form.source || !form.destination) return;

    const load = async () => {
      try {
        setLoading(true);

        const payload = {
          source: form.source,
          destination: form.destination,
          time: form.travel_time,
          mode: form.mode,
        };

        console.log("REQUEST:", payload);

        const [routeResponse, alertResponse] = await Promise.all([
          fetchRoutesV2(payload),
          fetchNavigationAlerts(payload),
        ]);

        console.log("API RESPONSE:", routeResponse);

        // ✅ FIXED RESPONSE HANDLING
        const routes = routeResponse?.data?.routes;

        if (!routes || routes.length === 0) {
          setLocationError("No routes found for this trip.");
          setRoutePlan(null);
          return;
        }

        // ✅ IMPORTANT FIX
        setRoutePlan(routeResponse.data);

        setAlerts(
          alertResponse?.feed ??
          alertResponse?.alerts ??
          []
        );

        setLocationError("");
      } catch (err) {
        console.error(err);
        setLocationError("Unable to calculate routes for these locations.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [form.source, form.destination, form.travel_time, form.mode]);

  // ✅ FIXED ROUTE SELECTION
  const activeRoute = useMemo(() => {
    if (!routePlan?.routes) return null;
    return (
      routePlan.routes.find(
        (r) => r.type === modeToStrategy[form.mode]
      ) || routePlan.routes[0]
    );
  }, [routePlan, form.mode]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Live Navigation"
        title="AI-assisted trip guidance"
        description="Dynamic routing with AI."
      />

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <section className="glass-card rounded-3xl p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">
              Trip Setup
            </p>

            <div className="mt-5 grid gap-4">
              <SearchInput
                value={form.source}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, source: value }))
                }
                placeholder="Enter source"
                icon="📍"
              />

              <SearchInput
                value={form.destination}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, destination: value }))
                }
                placeholder="Enter destination"
                icon="🎯"
              />

              <select
                className="field-input"
                value={form.mode}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, mode: e.target.value }))
                }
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
                  setForm((prev) => ({
                    ...prev,
                    travel_time: Number(e.target.value),
                  }))
                }
              />
            </div>

            {locationError && (
              <div className="mt-4 text-red-400">{locationError}</div>
            )}
          </section>

          <AlertsPanel alerts={alerts} loading={loading} error="" />
        </div>

        {/* ✅ PASS CORRECT DATA */}
        <MapView
          routePlan={routePlan}
          activeRoute={activeRoute}
          loading={loading}
          error={locationError}
        />
      </div>
    </div>
  );
}

export default NavigationPage;