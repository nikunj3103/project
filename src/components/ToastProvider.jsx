import { createContext, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const api = useMemo(
    () => ({
      push(message, tone = "info") {
        const id = `${Date.now()}-${Math.random()}`;
        setToasts((current) => [...current, { id, message, tone }]);
        window.setTimeout(() => {
          setToasts((current) => current.filter((toast) => toast.id !== id));
        }, 3200);
      },
    }),
    []
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-5 top-5 z-[100] space-y-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`min-w-[260px] rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${
              toast.tone === "error"
                ? "border-rose-400/30 bg-rose-500/15 text-rose-100"
                : toast.tone === "success"
                ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-100"
                : "border-sky-400/30 bg-sky-500/15 text-sky-100"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) {
    throw new Error("useToast must be used inside ToastProvider.");
  }
  return value;
}
