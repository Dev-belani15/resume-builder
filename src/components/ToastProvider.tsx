"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "success" | "info" | "error";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
  action?: ToastAction;
}

interface ToastItem extends Required<Pick<ToastOptions, "message" | "variant">> {
  id: string;
  action?: ToastAction;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ message, variant = "info", durationMs = 4200, action }: ToastOptions) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant, action }]);

      const timer = setTimeout(() => {
        dismiss(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismiss],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="no-print pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const Icon =
            item.variant === "success"
              ? CheckCircle2
              : item.variant === "error"
                ? AlertCircle
                : Info;

          const toneCls =
            item.variant === "success"
              ? "border-[#1B4332]/30 bg-white text-[#141413] dark:border-[#74C69D]/35 dark:bg-[#181816] dark:text-[#F4F3EE]"
              : item.variant === "error"
                ? "border-red-300 bg-white text-[#141413] dark:border-red-800/80 dark:bg-[#181816] dark:text-[#F4F3EE]"
                : "border-[#E4E1D9] bg-white text-[#141413] dark:border-[#2C2B27] dark:bg-[#181816] dark:text-[#F4F3EE]";

          const iconCls =
            item.variant === "success"
              ? "text-[#1B4332] dark:text-[#74C69D]"
              : item.variant === "error"
                ? "text-red-700 dark:text-red-400"
                : "text-[#57534E] dark:text-[#A6A29A]";

          return (
            <div
              key={item.id}
              role={item.variant === "error" ? "alert" : "status"}
              className={`toast-enter pointer-events-auto flex items-center gap-2.5 rounded-lg border px-3.5 py-3 shadow-lg shadow-[#141413]/10 ${toneCls}`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${iconCls}`} aria-hidden="true" />
              <p className="min-w-0 flex-1 text-xs font-medium leading-snug">
                {item.message}
              </p>
              {item.action && (
                <button
                  type="button"
                  onClick={() => {
                    item.action?.onClick();
                    dismiss(item.id);
                  }}
                  className="shrink-0 rounded-md bg-[#EEF4F0] px-2 py-1 text-xs font-semibold text-[#1B4332] hover:bg-[#DCEAE0] dark:bg-[#14261D] dark:text-[#74C69D] dark:hover:bg-[#1B3327]"
                >
                  {item.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-1 text-[#8A847A] hover:bg-[#F2F0EB] hover:text-[#141413] dark:hover:bg-[#262521] dark:hover:text-[#F4F3EE]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return ctx;
}
