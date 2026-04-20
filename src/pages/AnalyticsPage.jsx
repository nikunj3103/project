import { useEffect, useState } from "react";
import SectionHeader from "../components/SectionHeader";
import Charts from "../components/Charts";
import { fetchPrediction } from "../services/api";

function AnalyticsPage() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const response = await fetchPrediction({
          rainfall: 130,
          traffic: 780,
          road_age: 11,
        });

        if (!mounted) return;

        setPrediction(response ?? null);
        setError("");
      } catch (err) {
        if (!mounted) return;
        setError(err?.response?.data?.detail ?? "Failed to load analytics.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => (mounted = false);
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Analytics"
        title="AI risk analytics"
        description="Detailed predictive insights based on traffic, rainfall, and road conditions."
      />

      {error && (
        <div className="glass-card rounded-3xl p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="glass-card rounded-3xl p-6">
        {loading ? (
          <p className="text-slate-400">Loading analytics...</p>
        ) : prediction ? (
          <div className="space-y-4">
            <div className="flex items-end gap-3">
              <span className="text-5xl font-bold text-white">
                {prediction?.damage_percent ?? 0}%
              </span>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-200">
                {prediction?.risk_label ?? "Unknown"}
              </span>
            </div>

            <p className="text-sm text-slate-300">
              {prediction?.explainability?.summary ?? "No insights available."}
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              {(prediction?.model_comparison ?? []).map((model) => (
                <div
                  key={model.model}
                  className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <p className="text-xs text-slate-400">{model.model}</p>
                  <p className="text-xl text-white">
                    {Math.round((model?.score ?? 0) * 100)}%
                  </p>
                  <p className="text-xs text-slate-500">
                    {model?.status ?? "-"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <Charts roads={[]} prediction={prediction ?? null} />
    </div>
  );
}

export default AnalyticsPage;