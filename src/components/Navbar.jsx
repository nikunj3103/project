import { Link, useLocation } from "react-router-dom";

function Navbar({ session, onLogout }) {
  const location = useLocation();
  const isDashboard = location.pathname === "/";

  return (
    <header className="glass-card sticky top-4 z-20 mx-4 mt-4 flex flex-col gap-4 rounded-3xl px-5 py-4 lg:mx-6 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">Smart Mobility Command</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">
          {isDashboard ? "AI-Driven Road Intelligence Platform" : "Smart City Operations Console"}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
          Live backend: 127.0.0.1:8000
        </div>
        {session?.user ? (
          <>
            <div className="rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-2 text-sm text-slate-200">
              {session.user.name} · {session.user.role}
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="action-button border border-slate-700 bg-slate-950/70 text-slate-200 hover:border-rose-400 hover:text-white"
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="action-button border border-slate-700 bg-slate-950/70 text-slate-200 hover:border-sky-400 hover:text-white"
          >
            Login
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
