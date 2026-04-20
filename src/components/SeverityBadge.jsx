function normalizeSeverity(value = "") {
  const normalized = value.toString().trim().toLowerCase();
  if (normalized === "high" || normalized === "critical") return "HIGH";
  if (normalized === "medium" || normalized === "warning") return "MEDIUM";
  return "LOW";
}

function SeverityBadge({ severity, children }) {
  const label = children ?? normalizeSeverity(severity);
  const tone = normalizeSeverity(severity ?? children);

  const styles = {
    HIGH: "bg-rose-500/20 text-rose-100 ring-1 ring-rose-400/30 shadow-[0_0_18px_rgba(244,63,94,0.22)] animate-pulse",
    MEDIUM: "bg-amber-400/20 text-amber-100 ring-1 ring-amber-300/30 shadow-[0_0_16px_rgba(251,191,36,0.18)]",
    LOW: "bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/30 shadow-[0_0_16px_rgba(34,197,94,0.16)]",
  };

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${styles[tone]}`}>
      {label}
    </span>
  );
}

export default SeverityBadge;
