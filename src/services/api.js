import axios from "axios";
import { getAuthSession } from "./auth";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const session = getAuthSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

function normalizeRoute(route = {}) {
  return {
    ...route,
    strategy: route.strategy ?? route.type ?? "balanced",
    type: route.type ?? route.strategy ?? "balanced",
    distance_km: route.distance_km ?? route.distance ?? 0,
    distance: route.distance ?? route.distance_km ?? 0,
    estimated_delay_minutes:
      route.estimated_delay_minutes ?? route.duration ?? 0,
    duration: route.duration ?? route.estimated_delay_minutes ?? 0,
    dangerous_segments: route.dangerous_segments ?? [],
  };
}

function normalizeRouteResponse(data = {}) {
  const rawRoutes =
    data.routes ??
    [data.fastest, data.safest, data.balanced].filter(Boolean) ??
    [];
  const routes = rawRoutes.map(normalizeRoute);
  const byStrategy = Object.fromEntries(
    routes.map((route) => [route.strategy, route])
  );

  return {
    ...data,
    routes,
    source: data.source ?? null,
    destination: data.destination ?? null,
    fastest_route: data.fastest_route ?? data.fastest ?? byStrategy.fastest ?? null,
    safest_route: data.safest_route ?? data.safest ?? byStrategy.safest ?? null,
    balanced_route:
      data.balanced_route ?? data.balanced ?? byStrategy.balanced ?? null,
    recommended_route:
      data.recommended_route ??
      (data.mode && byStrategy[data.mode]
        ? {
            strategy: byStrategy[data.mode].strategy,
            risk_score: byStrategy[data.mode].risk_score,
            estimated_delay_minutes:
              byStrategy[data.mode].estimated_delay_minutes,
            reason: byStrategy[data.mode].reason,
          }
        : null),
  };
}

export const checkBackendHealth = async () => {
  const { data } = await api.get("/health");
  return data;
};

export const fetchRoads = async () => {
  const { data } = await api.get("/roads");
  return data;
};

export const searchRoadsNearMe = async (near_lat, near_lng, search = "") => {
  const { data } = await api.get("/roads", {
    params: { near_lat, near_lng, search },
  });
  return data;
};

export const fetchAlerts = async () => {
  const { data } = await api.get("/alerts");
  return data;
};

export const fetchComplaints = async () => {
  const { data } = await api.get("/complaints");
  return data;
};

export const fetchPrediction = async (params) => {
  const { data } = await api.get("/predict", { params });
  return data;
};

export const detectDamage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await api.post("/predict-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const submitComplaint = async (payload) => {
  const { data } = await api.post("/complaints", payload);
  return data;
};

export const voteComplaint = async (complaintId) => {
  const { data } = await api.post(`/complaints/${complaintId}/vote`);
  return data;
};

export const login = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const register = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const fetchRoutePlan = async (params) => {
  const { data } = await api.get("/route", { params });
  return normalizeRouteResponse(data);
};

export const fetchRoutesV2 = async (payload) => {
  const { data } = await api.post("/routes", payload);
  return normalizeRouteResponse(data?.data ?? data);
};

export const fetchSmartRoute = async (params) => {
  const { data } = await api.get("/smart-route", {
    params: {
      start_lat: params.start_lat,
      start_lng: params.start_lng,
      end_lat: params.end_lat,
      end_lng: params.end_lng,
      start: params.start,
      end: params.end,
      hour: params.travel_time,
      mode: params.mode,
    },
  });
  return normalizeRouteResponse(data);
};

export const fetchGeocodeSuggestions = async (query, limit = 6) => {
  const { data } = await api.get("/geocode/suggest", {
    params: { q: query, limit },
  });
  return data?.results ?? data ?? [];
};

export const fetchRouteLocations = async () => {
  const { data } = await api.get("/route/locations");
  return data;
};

export const fetchNavigationAlerts = async (params) => {
  const { data } = await api.get("/alerts/navigation", { params });
  return data;
};

export const fetchTimeMap = async (time) => {
  const { data } = await api.get("/time-map", { params: { time } });
  return data;
};

export const fetchHeatmapData = async (hour) => {
  const { data } = await api.get("/heatmap-data", { params: { hour } });
  return data;
};

export const fetchAdminSummary = async () => {
  const { data } = await api.get("/admin/summary");
  return data;
};

export const chatAssistant = async ({ message, location, hour }) => {
  const { data } = await api.post("/assistant/chat", null, {
    params: { message, location, hour },
  });
  return data;
};

export const buildGoogleMapsDirectionsUrl = (origin, destination) => {
  const safeOrigin = encodeURIComponent(origin || "India");
  const safeDestination = encodeURIComponent(destination || "India");
  return `https://www.google.com/maps/dir/?api=1&origin=${safeOrigin}&destination=${safeDestination}&travelmode=driving`;
};

export const buildGoogleMapsTrafficUrl = () =>
  "https://www.google.com/maps/@20.5937,78.9629,5z/data=!5m1!1e1";

export default api;
