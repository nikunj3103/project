import { useState } from "react";
import SeverityBadge from "./SeverityBadge";
import { detectDamage, fetchPrediction } from "../services/api";
import { useToast } from "./ToastProvider";

const initialValues = {
  rainfall: 120,
  traffic: 800,
  road_age: 10,
};

function PredictionForm({ onPredict }) {
  const [form, setForm] = useState(initialValues);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [detection, setDetection] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [detectionError, setDetectionError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const toast = useToast();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await fetchPrediction(form);
      const safeData = {
        damage_percent:
          data.damage_percent ?? Math.round((data.risk_score ?? 0) * 100),
        risk_label:
          data.risk_label ??
          ((data.risk_score ?? 0) < 0.3
            ? "Low"
            : (data.risk_score ?? 0) < 0.6
            ? "Medium"
            : "High"),
        message: data.message ?? "Prediction generated successfully.",
        explainability: {
          feature_importance:
            data.explainability?.feature_importance ?? [
              { feature: "rainfall", contribution: 0.3 },
              { feature: "traffic", contribution: 0.5 },
              { feature: "road_age", contribution: 0.2 },
            ],
        },
      };

      setResult(safeData);
      onPredict?.(safeData);
      toast.push("Damage prediction complete.", "success");
    } catch (apiError) {
      setError(
        apiError.response?.data?.detail ?? "Prediction service is unavailable."
      );
      toast.push("Prediction request failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setDetecting(true);
    setDetectionError("");
    setPreviewUrl(URL.createObjectURL(file));
    try {
      const data = await detectDamage(file);
      setDetection(data);
      toast.push("Image prediction complete.", "success");
    } catch (apiError) {
      setDetectionError(apiError.response?.data?.detail ?? "Detection failed.");
      toast.push("Image prediction failed.", "error");
    } finally {
      setDetecting(false);
    }
  };

  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-300">
            Predictive Maintenance
          </p>
          <h3 className="section-title mt-2">
            AI prediction and pothole detection
          </h3>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
          `/predict` + `/predict-image`
        </div>
      </div>

      <form className="mt-6 grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Rainfall (mm)</span>
          <input
            className="field-input"
            name="rainfall"
            type="number"
            min="0"
            value={form.rainfall}
            onChange={handleChange}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Traffic volume</span>
          <input
            className="field-input"
            name="traffic"
            type="number"
            min="0"
            value={form.traffic}
            onChange={handleChange}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Road age (years)</span>
          <input
            className="field-input"
            name="road_age"
            type="number"
            min="0"
            value={form.road_age}
            onChange={handleChange}
          />
        </label>

        <div className="md:col-span-3 flex flex-wrap gap-3">
          <button
            className="action-button bg-emerald-500 text-slate-950 hover:bg-emerald-400"
            type="submit"
            disabled={loading}
          >
            {loading ? "Predicting..." : "Run prediction"}
          </button>

          <label className="action-button cursor-pointer border border-slate-700 bg-slate-950/70 text-slate-200 hover:border-sky-400">
            {detecting ? "Analyzing image..." : "Upload road image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImage}
            />
          </label>
        </div>
      </form>

      {error ? (
        <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {detectionError ? (
        <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {detectionError}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
          <p className="text-sm text-slate-400">Damage prediction</p>

          {result ? (
            <div className="mt-4 space-y-4">
              <div className="flex items-end gap-3">
                <span className="text-4xl font-bold text-white">
                  {result.damage_percent}%
                </span>
                <SeverityBadge severity={result.risk_label} />
              </div>

              <p className="text-sm leading-6 text-slate-300">
                {result.message}
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                {result.explainability.feature_importance.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-800 bg-slate-900 p-3"
                  >
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      {item.feature}
                    </p>
                    <p className="mt-2 text-xl font-semibold text-white">
                      {Math.round(item.contribution * 100)}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              Run a prediction to view risk score, explainability, and forecast insight.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
          <p className="text-sm text-slate-400">Computer vision detection</p>

          {detection ? (
            <div className="mt-4 space-y-3">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded road surface"
                  className="h-48 w-full rounded-2xl object-cover"
                />
              ) : null}

              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-white">
                  Damage {detection.damage_percent}%
                </span>
                <SeverityBadge severity={detection.severity} />
              </div>

              <p className="text-sm text-slate-300">
                Edge density: {Math.round((detection.edge_density ?? 0) * 100)}%
              </p>

              <p className="text-sm leading-6 text-slate-400">
                Severity is derived from uploaded road-surface features and shown as a direct damage estimate.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              Upload a road surface image to estimate damage severity.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default PredictionForm;
