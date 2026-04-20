import { useEffect, useState } from "react";
import Charts from "../components/Charts";
import PredictionForm from "../components/PredictionForm";
import SectionHeader from "../components/SectionHeader";
import { useToast } from "../components/ToastProvider";
import { fetchPrediction, fetchRoads } from "../services/api";

function PredictionPage() {
  const [roads, setRoads] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const [roadsResponse, predictionResponse] = await Promise.allSettled([
        fetchRoads(),
        fetchPrediction({ rainfall: 120, traffic: 750, road_age: 12 }),
      ]);

      if (!mounted) {
        return;
      }

      if (roadsResponse.status === "fulfilled") {
        setRoads(roadsResponse.value.roads ?? []);
      } else {
        setRoads([]);
        toast.push("Road summary is slow to load; prediction tools are still available.", "info");
      }

      if (predictionResponse.status === "fulfilled") {
        setPrediction(predictionResponse.value);
      } else {
        toast.push("Initial prediction snapshot could not be loaded.", "error");
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [toast]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="AI Prediction Suite"
        title="Damage prediction, explainability, and multi-model comparison"
        description="Review risk scoring, feature importance, time-series forecasts, and simulated pothole image detection in one workflow."
      />
      <PredictionForm onPredict={setPrediction} />
      <Charts roads={roads} prediction={prediction} />
    </div>
  );
}

export default PredictionPage;
