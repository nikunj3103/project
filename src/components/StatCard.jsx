function StatCard({ label, value, hint, accent }) {
  return (
    <article className="metric-card">
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-3 text-4xl font-bold ${accent}`}>{value}</p>
      <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-500">{hint}</p>
    </article>
  );
}

export default StatCard;
