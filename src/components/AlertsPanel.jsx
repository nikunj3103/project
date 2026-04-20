import SeverityBadge from "./SeverityBadge";

function severityClasses(severity) {
  if (severity === "High") {
    return "border-rose-500/30 bg-rose-500/10 text-rose-100";
  }
  if (severity === "Medium") {
    return "border-amber-500/30 bg-amber-500/10 text-amber-100";
  }
  return "border-emerald-500/30 bg-emerald-500/10 text-emerald-100";
}

function AlertsPanel({ alerts = [], loading, error }) {
  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-rose-300">Incident Feed</p>
        <h3 className="section-title mt-2">Real-time and predictive alerts</h3>
      </div>

      {loading ? <p className="text-sm text-slate-300">Loading alerts...</p> : null}
      {error ? <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-100">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-2">
        {alerts.map((alert) => (
          <article key={alert.id} className={`rounded-3xl border p-5 ${severityClasses(alert.severity)}`}>
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-base font-semibold">{alert.title}</h4>
              <SeverityBadge severity={alert.severity} />
            </div>
            <p className="mt-3 text-xs uppercase tracking-[0.2em] opacity-75">{alert.category}</p>
            <p className="mt-2 text-sm opacity-90">{alert.road_name}</p>
            <p className="mt-2 text-sm leading-6 opacity-90">{alert.message}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default AlertsPanel;
