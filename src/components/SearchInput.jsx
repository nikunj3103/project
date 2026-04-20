import { useEffect, useState } from "react";
import { fetchGeocodeSuggestions } from "../services/api";

const searchCache = new Map();

function formatSuggestion(item) {
  const label = item.display_name ?? "Unknown place";
  const parts = label.split(",");

  return {
    label,
    title: parts[0]?.trim() ?? label,
    subtitle: parts.slice(1).join(",").trim() || "Unknown region",
    lat: Number(item.lat),
    lng: Number(item.lng ?? item.lon),
  };
}

function SearchInput({
  value,
  onValueChange,
  onSelect,
  placeholder = "Search location...",
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!value || value.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;

    const loadSuggestions = async () => {
      try {
        setLoading(true);

        if (searchCache.has(value)) {
          setSuggestions(searchCache.get(value));
          return;
        }

        const results = await fetchGeocodeSuggestions(value);
        const formatted = results.map(formatSuggestion);

        searchCache.set(value, formatted);
        if (!cancelled) {
          setSuggestions(formatted);
        }
      } catch (error) {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const timeout = window.setTimeout(loadSuggestions, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [value]);

  return (
    <div className="relative w-full">
      <input
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
        className="field-input"
      />

      {loading ? (
        <div className="absolute top-full z-50 mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/95 p-3 text-sm text-slate-400 shadow-2xl">
          Searching locations...
        </div>
      ) : null}

      {!loading && suggestions.length > 0 ? (
        <div className="absolute top-full z-50 mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-white/10 bg-slate-950/95 p-2 shadow-2xl">
          {suggestions.map((item, index) => (
            <button
              key={`${item.label}-${index}`}
              type="button"
              onClick={() => {
                onValueChange(item.label);
                onSelect?.(item);
                setSuggestions([]);
              }}
              className="block w-full rounded-xl px-3 py-3 text-left transition hover:bg-white/[0.06]"
            >
              <div className="text-sm text-white">{item.title}</div>
              <div className="mt-1 text-xs text-slate-400">{item.subtitle}</div>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default SearchInput;
