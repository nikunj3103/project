import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

function AppLayout({ session, onLogout }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.14),transparent_24%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.16),transparent_26%),linear-gradient(180deg,#020617_0%,#081120_48%,#020617_100%)] text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-[1800px] gap-0 px-3 py-3 lg:px-4">
        <Sidebar />

        <div className="flex min-h-[calc(100vh-1.5rem)] flex-1 flex-col">
          <div className="px-2 pb-4 pt-1 lg:px-4">
            <Header session={session} onLogout={onLogout} />
          </div>

          <main className="flex-1 px-2 pb-6 lg:px-4">
            <div className="min-h-full rounded-[2rem] border border-white/10 bg-slate-950/45 p-5 shadow-[0_30px_120px_rgba(2,6,23,0.45)] backdrop-blur-md lg:p-7">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
