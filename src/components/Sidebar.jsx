import { NavLink } from "react-router-dom";

const navItems = [
  { name: "Dashboard", path: "/", badge: "01" },
  { name: "Map", path: "/map", badge: "02" },
  { name: "Smart Navigation", path: "/smart-navigation", badge: "03" },
  { name: "Analytics", path: "/analytics", badge: "04" },
  { name: "Prediction", path: "/prediction", badge: "05" },
  { name: "Alerts", path: "/alerts", badge: "06" },
  { name: "Complaints", path: "/complaints", badge: "07" },
  { name: "Admin", path: "/admin", badge: "08" },
  { name: "Login", path: "/login", badge: "09" },
];

function Sidebar() {
  return (
    <aside className="hidden xl:flex xl:w-[18.5rem] xl:flex-col xl:border-r xl:border-white/10 xl:bg-slate-950/80 xl:px-5 xl:py-6 xl:backdrop-blur-xl">
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.45)]">
        <p className="text-xs uppercase tracking-[0.38em] text-emerald-300">
          AI Road Intelligence
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-white">
          City command layer
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Premium control surface for roads, safety signals, and route
          optimization.
        </p>
      </div>

      <nav className="mt-6 flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            end={item.path === "/"}
            to={item.path}
            className={({ isActive }) =>
              [
                "group flex items-center justify-between rounded-2xl border px-4 py-3 transition",
                isActive
                  ? "border-emerald-400/30 bg-emerald-400/10 text-white shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
                  : "border-transparent bg-white/[0.03] text-slate-300 hover:border-white/10 hover:bg-white/[0.06] hover:text-white",
              ].join(" ")
            }
          >
            <span className="text-sm font-medium">{item.name}</span>
            <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] tracking-[0.2em] text-slate-400 group-hover:text-slate-200">
              {item.badge}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="rounded-[1.75rem] border border-sky-400/15 bg-sky-400/10 p-4">
        <p className="text-xs uppercase tracking-[0.32em] text-sky-300">
          Platform
        </p>
        <p className="mt-2 text-sm text-slate-200">
          Shared shell locked to a single router tree with persistent layout.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
