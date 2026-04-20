import { useEffect, useState } from "react";
import ComplaintForm from "../components/ComplaintForm";
import SectionHeader from "../components/SectionHeader";
import { fetchComplaints } from "../services/api";

function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [metrics, setMetrics] = useState(null);

  const loadComplaints = async () => {
    const response = await fetchComplaints();
    setComplaints(response.complaints ?? []);
    setMetrics(response.metrics ?? null);
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Citizen Interaction"
        title="Complaint tracking, GPS tagging, and public validation"
        description="Collect pothole reports, use approximate location capture, and let citizens validate issue severity through voting."
      />
      <ComplaintForm complaints={complaints} metrics={metrics} onRefresh={loadComplaints} />
    </div>
  );
}

export default ComplaintsPage;
