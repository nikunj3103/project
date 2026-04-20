import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  BarElement,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);

function Charts({ roads = [], prediction }) {
  const labels = roads.map((road) => road.name);

  const trafficVsDamage = {
    labels,
    datasets: [
      {
        label: "Traffic",
        data: roads.map((road) => road.traffic),
        borderColor: "#38bdf8",
        backgroundColor: "rgba(56, 189, 248, 0.18)",
        tension: 0.35,
      },
      {
        label: "Damage %",
        data: roads.map((road) => road.damage_percent),
        borderColor: "#22c55e",
        backgroundColor: "rgba(34, 197, 94, 0.18)",
        tension: 0.35,
      },
    ],
  };

  const rainfallVsDamage = {
    labels,
    datasets: [
      {
        label: "Rainfall",
        data: roads.map((road) => road.rainfall),
        backgroundColor: "#0ea5e9",
        borderRadius: 12,
      },
      {
        label: "Damage %",
        data: roads.map((road) => road.damage_percent),
        backgroundColor: "#f59e0b",
        borderRadius: 12,
      },
    ],
  };

  const trendLabels = prediction?.forecast?.map((point) => point.date) ?? [];
  const forecastTrend = {
    labels: trendLabels,
    datasets: [
      {
        label: "Forecast risk %",
        data: prediction?.forecast?.map((point) => point.risk_percent) ?? [],
        borderColor: "#a78bfa",
        backgroundColor: "rgba(167, 139, 250, 0.16)",
        tension: 0.35,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: "#cbd5e1",
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#94a3b8" },
        grid: { color: "rgba(148, 163, 184, 0.08)" },
      },
      y: {
        ticks: { color: "#94a3b8" },
        grid: { color: "rgba(148, 163, 184, 0.08)" },
      },
    },
  };

  return (
    <section className="grid gap-6 xl:grid-cols-3">
      <div className="glass-card rounded-3xl p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Traffic Intelligence</p>
        <h3 className="section-title mt-2">Traffic vs damage</h3>
        <div className="mt-6 h-80">
          <Line data={trafficVsDamage} options={options} />
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-amber-300">Climate Stress</p>
        <h3 className="section-title mt-2">Rainfall vs damage</h3>
        <div className="mt-6 h-80">
          <Bar data={rainfallVsDamage} options={options} />
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-violet-300">Time Series</p>
        <h3 className="section-title mt-2">Future risk trend</h3>
        <div className="mt-6 h-80">
          <Line data={forecastTrend} options={options} />
        </div>
      </div>
    </section>
  );
}

export default Charts;
