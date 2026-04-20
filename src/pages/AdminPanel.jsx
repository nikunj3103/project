import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SectionHeader from "../components/SectionHeader";
import { fetchAdminSummary } from "../services/api";

function AdminPanel() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetchAdminSummary();
        setSummary(response);
        setError("");
      } catch (apiError) {
        setError(apiError.response?.data?.detail ?? "Unable to load admin summary.");
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Authority Dashboard"
        title="Repair prioritization, budgeting, and planning"
        description="This view ranks high-risk areas, estimates repair budgets, and summarizes staged maintenance planning for city authorities."
      />

      {error ? (
        <div className="glass-card rounded-3xl p-5 text-sm text-amber-200">
          <p>{error} Sign in as admin@smartcity.local / admin123.</p>
          <Link className="mt-3 inline-flex text-sky-300 hover:text-sky-200" to="/login">
            Open login
          </Link>
        </div>
      ) : null}

      {summary ? (
        <>
          <section className="grid gap-6 xl:grid-cols-2">
            <div className="glass-card rounded-3xl p-6">
              <h3 className="section-title">Road repair prioritization</h3>
              <div className="mt-5 space-y-4">
                {summary.top_risk_roads.map((item) => (
                  <div key={item.road_name} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-white">{item.road_name}</p>
                      <span className="rounded-full border border-slate-700 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">{item.priority}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">{item.recommended_action}</p>
                    <p className="mt-2 text-sm text-emerald-300">Budget estimate: Rs. {item.budget_estimate.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6">
              <h3 className="section-title">Area-wise risk ranking</h3>
              <div className="mt-5 space-y-4">
                {summary.area_ranking.map((item) => (
                  <div key={item.zone} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-white">{item.zone}</p>
                      <p className="text-sm text-slate-300">{Math.round(item.avg_risk * 100)}%</p>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">{item.roads} monitored roads</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="glass-card rounded-3xl p-6">
            <h3 className="section-title">Maintenance planning dashboard</h3>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {summary.maintenance_plan.map((item) => (
                <div key={item.phase} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.phase}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{item.action}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

export default AdminPanel;
