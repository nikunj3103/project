import { useEffect, useState } from "react";
import AlertsPanel from "../components/AlertsPanel";
import SectionHeader from "../components/SectionHeader";
import { fetchAlerts } from "../services/api";

function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetchAlerts();
        setAlerts(response.alerts ?? []);
      } catch (apiError) {
        setError(apiError.response?.data?.detail ?? "Unable to load alerts.");
      } finally {
        setLoading(false);
      }
    };

    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Alert Center"
        title="Live warnings and predictive notifications"
        description="The alert feed surfaces structural risk, rainfall impact, and forward-looking maintenance signals."
      />
      <AlertsPanel alerts={alerts} loading={loading} error={error} />
    </div>
  );
}

export default AlertsPage;
