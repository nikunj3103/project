import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import MapPage from "./pages/MapPage";
import SmartNavigation from "./pages/SmartNavigation";
import AnalyticsPage from "./pages/AnalyticsPage";
import PredictionPage from "./pages/PredictionPage";
import AlertsPage from "./pages/AlertsPage";
import ComplaintsPage from "./pages/ComplaintsPage";
import AdminPanel from "./pages/AdminPanel";
import Login from "./pages/Login";
import { clearAuthSession, getAuthSession } from "./services/auth";
import { ToastProvider } from "./components/ToastProvider";

function NotFoundPage() {
  return (
    <div className="glass-card rounded-[2rem] p-10 text-center">
      <p className="text-xs uppercase tracking-[0.35em] text-sky-300">
        404
      </p>
      <h1 className="mt-4 text-3xl font-semibold text-white">
        Route not found
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-300">
        The page you requested is not part of the current dashboard shell.
        Use the sidebar to jump back into the monitored workflows.
      </p>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(() => getAuthSession());

  const handleAuthenticated = (nextSession) => {
    setSession(nextSession);
  };

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
  };

  return (
    <ToastProvider>
      <Routes>
        <Route
          element={<AppLayout session={session} onLogout={handleLogout} />}
        >
          <Route index element={<Dashboard />} />
          <Route path="map" element={<MapPage />} />
          <Route path="smart-navigation" element={<SmartNavigation />} />
          <Route path="navigation" element={<Navigate replace to="/smart-navigation" />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="prediction" element={<PredictionPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="complaints" element={<ComplaintsPage />} />
          <Route path="admin" element={<AdminPanel />} />
          <Route
            path="login"
            element={<Login onAuthenticated={handleAuthenticated} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}

export default App;
