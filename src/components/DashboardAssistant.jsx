import { useState } from "react";
import { chatAssistant } from "../services/api";
import { useToast } from "./ToastProvider";

function DashboardAssistant() {
  const [location, setLocation] = useState("Bengaluru");
  const [hour, setHour] = useState(12);
  const [message, setMessage] = useState(
    "How much rainfall and vehicle density should I expect here?"
  );
  const [reply, setReply] = useState("");
  const [context, setContext] = useState(null);
  const [source, setSource] = useState("fallback");
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleAsk = async () => {
    try {
      setLoading(true);
      const response = await chatAssistant({ message, location, hour });
      setReply(response.reply);
      setContext(response.context);
      setSource(response.source ?? "fallback");
      toast.push("Assistant updated with live city context.", "success");
    } catch (error) {
      toast.push(
        error?.response?.data?.detail ?? "Assistant is unavailable right now.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">
            LLM Assistant
          </p>
          <h3 className="section-title mt-2">Rainfall and vehicle density copilot</h3>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            Ask about rainfall, congestion, and vehicle density for a location.
            The assistant uses live weather and traffic context from the backend.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-200">
          {source === "openai" ? "OpenAI + live data" : "Fallback intelligence + live context"}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <input
            className="field-input"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Enter city or corridor"
          />
          <textarea
            className="field-input min-h-32"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Ask about rainfall and traffic pressure"
          />
          <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-5">
            <div className="flex items-center justify-between text-sm text-slate-300">
              <span>Hour</span>
              <span>{String(hour).padStart(2, "0")}:00</span>
            </div>
            <input
              type="range"
              min="0"
              max="23"
              value={hour}
              onChange={(event) => setHour(Number(event.target.value))}
              className="mt-4 w-full accent-emerald-400"
            />
          </div>
          <button
            type="button"
            onClick={handleAsk}
            disabled={loading}
            className="action-button bg-sky-400 text-slate-950 hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Thinking..." : "Ask assistant"}
          </button>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
          {context ? (
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-xs text-slate-400">Rainfall</p>
                <p className="mt-2 text-xl text-white">{context.rainfall_mm} mm</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-xs text-slate-400">Traffic</p>
                <p className="mt-2 text-xl text-white">
                  {Math.round((context.traffic_density ?? 0) * 100)}%
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-xs text-slate-400">Vehicle density</p>
                <p className="mt-2 text-xl text-white">
                  {Math.round(context.vehicles_per_hour ?? 0)} veh/hr
                </p>
              </div>
            </div>
          ) : null}

          <p className="text-sm leading-7 text-slate-300">
            {loading
              ? "Analyzing rainfall, traffic, route risk, and citizen-signal context..."
              : reply ||
              "Ask the assistant to get a live operations summary for your selected location."}
          </p>
        </div>
      </div>
    </section>
  );
}

export default DashboardAssistant;
