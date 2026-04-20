import { useEffect, useMemo, useState } from "react";
import AlertsPanel from "../components/AlertsPanel";
import Charts from "../components/Charts";
import DashboardAssistant from "../components/DashboardAssistant";
import SectionHeader from "../components/SectionHeader";
import StatCard from "../components/StatCard";
import { fetchAlerts, fetchComplaints, fetchPrediction, fetchRoads } from "../services/api";

function Dashboard() {
  const [roads, setRoads] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const [roadsResponse, alertsResponse, complaintsResponse, predictionResponse] = await Promise.all([
          fetchRoads(),
          fetchAlerts(),
          fetchComplaints(),
          fetchPrediction({ rainfall: 130, traffic: 780, road_age: 11 }),
        ]);

        if (!mounted) return;

        setRoads(roadsResponse?.roads ?? []);
        setAlerts(alertsResponse?.alerts ?? []);
        setComplaints(complaintsResponse?.complaints ?? []);
        setPrediction(predictionResponse ?? null);
        setError("");
      } catch (apiError) {
        if (!mounted) return;
        setError(apiError?.response?.data?.detail ?? "Unable to load dashboard data.");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    load();
    const timer = setInterval(load, 30000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const metrics = useMemo(() => {
    const riskyRoads = (roads ?? []).filter((road) => (road?.risk_score ?? 0) >= 0.65).length;

    const avgRisk = (roads ?? []).length
      ? Math.round(
          (roads.reduce((sum, road) => sum + (road?.damage_percent ?? 0), 0) / roads.length)
        )
      : 0;

    return [
      { label: "Total risky roads", value: riskyRoads, hint: "roads above 0.65 risk", accent: "text-rose-300" },
      { label: "Alerts", value: alerts.length, hint: "real-time + predictive", accent: "text-amber-300" },
      { label: "Complaints", value: complaints.length, hint: "citizen reported issues", accent: "text-sky-300" },
      { label: "Average risk", value: `${avgRisk}%`, hint: "network-wide score", accent: "text-emerald-300" },
    ];
  }, [roads, alerts, complaints]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Executive Overview"
        title="Live smart city road dashboard"
        description="This dashboard combines AI scoring, citizen signals, and predictive monitoring into a single operational command view."
      />

      {error ? <div className="glass-card rounded-3xl p-4 text-sm text-rose-200">{error}</div> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="glass-card rounded-3xl p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-violet-300">AI Snapshot</p>
          <h3 className="section-title mt-2">Latest model insight</h3>

          {loading ? (
            <p className="mt-4 text-sm text-slate-400">Refreshing live dashboard...</p>
          ) : prediction ? (
            <div className="mt-4 space-y-4">
              <div className="flex items-end gap-3">
                <span className="text-5xl font-bold text-white">
                  {prediction?.damage_percent ?? 0}%
                </span>
                <span className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-200">
                  {prediction?.risk_label ?? "Unknown"}
                </span>
              </div>

              <p className="text-sm leading-6 text-slate-300">
                {prediction?.explainability?.summary ?? "No explanation available."}
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                {(prediction?.model_comparison ?? []).map((model) => (
                  <div key={model.model} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{model.model}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">
                      {Math.round((model?.score ?? 0) * 100)}%
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{model?.status ?? "-"}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <Charts roads={roads ?? []} prediction={prediction ?? null} />
      </section>

      <DashboardAssistant />

      <AlertsPanel alerts={(alerts ?? []).slice(0, 4)} loading={loading} error="" />
    </div>
  );
}

export default Dashboard;
