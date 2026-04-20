import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { checkBackendHealth } from "../services/api";

const pageCopy = {
  "/": {
    eyebrow: "Executive Overview",
    title: "AI Road Intelligence Platform",
    description:
      "Premium command center for damage prediction, live map monitoring, and safer mobility orchestration.",
  },
  "/map": {
    eyebrow: "Geo Monitoring",
    title: "Live risk heatmap",
    description:
      "Inspect monitored corridors, road-quality hotspots, and simulated traffic pressure across the network.",
  },
  "/smart-navigation": {
    eyebrow: "Route Intelligence",
    title: "ML-powered smart navigation",
    description:
      "Compare fastest, safest, and balanced route plans with traffic and road-risk weighting.",
  },
  "/analytics": {
    eyebrow: "Decision Science",
    title: "Predictive analytics",
    description:
      "Review damage forecasts, severity trends, and explainability signals from the ML layer.",
  },
  "/prediction": {
    eyebrow: "Predictive Suite",
    title: "Damage prediction + vision inference",
    description:
      "Run infrastructure risk scoring and image-based defect detection from one workflow.",
  },
  "/alerts": {
    eyebrow: "Response Center",
    title: "Alerts and escalations",
    description:
      "Surface operational warnings, predictive maintenance triggers, and navigation advisories.",
  },
  "/complaints": {
    eyebrow: "Citizen Signals",
    title: "Complaint operations",
    description:
      "Track reported issues, community validation, and field response priorities in one feed.",
  },
  "/admin": {
    eyebrow: "Authority Control",
    title: "Admin planning board",
    description:
      "Rank priorities, review budgets, and drive maintenance actions from the city operations layer.",
  },
  "/login": {
    eyebrow: "Secure Access",
    title: "Operator authentication",
    description:
      "Authenticate admins and city users without leaving the shared dashboard shell.",
  },
};

function Header({ session, onLogout }) {
  const location = useLocation();
  const copy = pageCopy[location.pathname] ?? {
    eyebrow: "Platform",
    title: "AI Road Intelligence Platform",
    description: "Unified smart city dashboard shell.",
  };
  const [health, setHealth] = useState({
    status: "checking",
    label: "Checking backend",
  });

  useEffect(() => {
    let mounted = true;

    const poll = async () => {
      try {
        const payload = await checkBackendHealth();
        if (!mounted) {
          return;
        }
        setHealth({
          status: "online",
          label: payload?.message ?? "Backend online",
        });
      } catch {
        if (!mounted) {
          return;
        }
        setHealth({
          status: "offline",
          label: "Backend offline",
        });
      }
    };

    poll();
    const timer = window.setInterval(poll, 20000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <header className="glass-card sticky top-4 z-30 rounded-[2rem] px-5 py-5 lg:px-7">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.36em] text-emerald-300">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-white lg:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            {copy.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200">
            <span
              className={`mr-2 inline-block h-2.5 w-2.5 rounded-full ${
                health.status === "online"
                  ? "bg-emerald-400 shadow-[0_0_14px_rgba(74,222,128,0.8)]"
                  : health.status === "offline"
                  ? "bg-rose-400 shadow-[0_0_14px_rgba(251,113,133,0.6)]"
                  : "bg-amber-300"
              }`}
            />
            {health.label}
          </div>

          {session?.user ? (
            <>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200">
                {session.user.name} · {session.user.role}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="action-button border border-white/10 bg-white/[0.04] text-slate-100 hover:border-rose-400/40 hover:bg-rose-400/10"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="action-button border border-sky-400/25 bg-sky-400/10 text-sky-100 hover:border-sky-300 hover:bg-sky-400/20"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
