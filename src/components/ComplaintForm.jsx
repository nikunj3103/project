import { useState } from "react";
import { submitComplaint, voteComplaint } from "../services/api";

const emptyForm = {
  reporter: "",
  road_name: "",
  issue_type: "Pothole",
  priority: "Medium",
  description: "",
  status: "Pending",
  lat: 0,
  lng: 0,
  image_name: "",
};

function ComplaintForm({ complaints = [], metrics, onRefresh }) {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        }));
      },
      () => setError("Unable to access your location."),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");
    try {
      const payload = {
        ...form,
        reporter: form.reporter || "Anonymous",
        lat: Number(form.lat || 0),
        lng: Number(form.lng || 0),
      };
      const response = await submitComplaint(payload);
      setSuccess(`${response.message} Ticket #${response.complaint.id} created.`);
      setForm(emptyForm);
      onRefresh?.();
    } catch (apiError) {
      setError(apiError.response?.data?.detail ?? "Complaint submission failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (complaintId) => {
    await voteComplaint(complaintId);
    onRefresh?.();
  };

  return (
    <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="glass-card rounded-3xl p-6">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.3em] text-amber-300">Citizen Desk</p>
          <h3 className="section-title mt-2">Submit a pothole report</h3>
        </div>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <input className="field-input" name="reporter" value={form.reporter} onChange={handleChange} placeholder="Reporter name" />
          <input className="field-input" name="road_name" value={form.road_name} onChange={handleChange} placeholder="Road name" required />
          <div className="grid gap-4 md:grid-cols-2">
            <select className="field-input" name="issue_type" value={form.issue_type} onChange={handleChange}>
              <option>Pothole</option>
              <option>Crack</option>
              <option>Waterlogging</option>
              <option>Surface erosion</option>
            </select>
            <select className="field-input" name="priority" value={form.priority} onChange={handleChange}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          <textarea className="field-input min-h-32 resize-none" name="description" value={form.description} onChange={handleChange} placeholder="Describe the damage and safety impact." required />
          <div className="grid gap-4 md:grid-cols-2">
            <input className="field-input" name="lat" type="number" step="0.000001" value={form.lat} onChange={handleChange} placeholder="Latitude" />
            <input className="field-input" name="lng" type="number" step="0.000001" value={form.lng} onChange={handleChange} placeholder="Longitude" />
          </div>
          <input className="field-input" name="image_name" value={form.image_name} onChange={handleChange} placeholder="Optional image filename" />

          <div className="flex flex-wrap gap-3">
            <button className="action-button bg-sky-400 text-slate-950 hover:bg-sky-300" disabled={loading} type="submit">
              {loading ? "Submitting..." : "Submit complaint"}
            </button>
            <button className="action-button border border-slate-700 bg-slate-950/70 text-slate-200 hover:border-emerald-400" type="button" onClick={useCurrentLocation}>
              Use GPS
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          {success ? <span className="text-emerald-300">{success}</span> : null}
          {error ? <span className="text-rose-300">{error}</span> : null}
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6">
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Pending</p>
            <p className="mt-1 text-2xl font-semibold text-white">{metrics?.pending ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">In Progress</p>
            <p className="mt-1 text-2xl font-semibold text-white">{metrics?.in_progress ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Fixed</p>
            <p className="mt-1 text-2xl font-semibold text-white">{metrics?.fixed ?? 0}</p>
          </div>
        </div>

        <div className="space-y-4">
          {complaints.map((complaint) => (
            <article key={complaint.id} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-white">{complaint.road_name}</h4>
                  <p className="text-sm text-slate-400">{complaint.issue_type} · {complaint.reporter}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-slate-700 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                    {complaint.status}
                  </span>
                  <button className="action-button border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400" type="button" onClick={() => handleVote(complaint.id)}>
                    Vote {complaint.votes}
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300">{complaint.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ComplaintForm;
