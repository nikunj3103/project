import { useEffect, useRef, useState } from "react";
import { fetchGeocodeSuggestions } from "../services/api";

const searchCache = new Map();

function formatSuggestion(item) {
  const label = item.display_name ?? item.label ?? "Unknown place";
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
  const [focused, setFocused] = useState(false);
  const blurTimerRef = useRef(null);

  useEffect(() => {
    if (!value || value.trim().length < 2 || !focused) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;

    const loadSuggestions = async () => {
      try {
        setLoading(true);
        const cacheKey = value.trim().toLowerCase();

        if (searchCache.has(cacheKey)) {
          setSuggestions(searchCache.get(cacheKey));
          return;
        }

        const results = await fetchGeocodeSuggestions(value, 6);
        const formatted = results.map(formatSuggestion);
        searchCache.set(cacheKey, formatted);

        if (!cancelled) {
          setSuggestions(formatted);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const timeout = window.setTimeout(loadSuggestions, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [focused, value]);

  const closeDropdown = () => {
    setSuggestions([]);
    setLoading(false);
    setFocused(false);
  };

  return (
    <div className="relative w-full">
      <input
        value={value}
        onFocus={() => {
          if (blurTimerRef.current) {
            window.clearTimeout(blurTimerRef.current);
          }
          setFocused(true);
        }}
        onBlur={() => {
          blurTimerRef.current = window.setTimeout(() => {
            closeDropdown();
          }, 120);
        }}
        onChange={(event) => {
          onValueChange(event.target.value);
          setFocused(true);
        }}
        placeholder={placeholder}
        className="field-input"
      />

      {loading && focused ? (
        <div className="absolute top-full z-50 mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/95 p-3 text-sm text-slate-400 shadow-2xl">
          Searching locations...
        </div>
      ) : null}

      {!loading && focused && suggestions.length > 0 ? (
        <div className="absolute top-full z-50 mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-white/10 bg-slate-950/95 p-2 shadow-2xl">
          {suggestions.map((item, index) => (
            <button
              key={`${item.label}-${index}`}
              type="button"
              onMouseDown={(event) => {
                event.preventDefault();
                onValueChange(item.label);
                onSelect?.(item);
                closeDropdown();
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
