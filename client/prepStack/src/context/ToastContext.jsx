import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";

const DURATION = 4000;
const EXIT_MS = 220;
const MAX_STACK = 5;

const TYPE_CONFIG = {
  success: {
    Icon: FaCheckCircle,
    iconCls: "text-[#52c894]",
    barColor: "#34a876",
    border: "border-[#34a876]/30",
    glow: "0 12px 32px rgba(0, 0, 0, 0.45)",
  },
  error: {
    Icon: FaExclamationCircle,
    iconCls: "text-[#ee7a83]",
    barColor: "#d95862",
    border: "border-[#d95862]/30",
    glow: "0 12px 32px rgba(0, 0, 0, 0.45)",
  },
  warning: {
    Icon: FaExclamationTriangle,
    iconCls: "text-[#f0b452]",
    barColor: "#df9a32",
    border: "border-[#df9a32]/30",
    glow: "0 12px 32px rgba(0, 0, 0, 0.45)",
  },
  info: {
    Icon: FaInfoCircle,
    iconCls: "text-[#e07b53]",
    barColor: "#c85a32",
    border: "border-[#e07b53]/30",
    glow: "0 12px 32px rgba(0, 0, 0, 0.45)",
  },
};

const GLOBAL_STYLES = `
  @keyframes toast-shrink {
    from { transform: scaleX(1); }
    to   { transform: scaleX(0); }
  }
  @media (prefers-reduced-motion: reduce) {
    .toast-item {
      transition: opacity ${EXIT_MS}ms ease !important;
      transform: none !important;
    }
  }
`;

const ToastItem = ({ toast, onRemove }) => {
  const [phase, setPhase] = useState("entering");
  const [paused, setPaused] = useState(false);

  const timerRef = useRef(null);
  const startRef = useRef(null);
  const remainingRef = useRef(DURATION);

  const dismiss = useCallback(() => {
    clearTimeout(timerRef.current);
    setPhase("exiting");
    setTimeout(() => onRemove(toast.id), EXIT_MS);
  }, [toast.id, onRemove]);

  useEffect(() => {
    const r1 = requestAnimationFrame(() => {
      const r2 = requestAnimationFrame(() => setPhase("visible"));
      return () => cancelAnimationFrame(r2);
    });
    return () => cancelAnimationFrame(r1);
  }, []);

  useEffect(() => {
    if (phase !== "visible") return;

    if (paused) {
      clearTimeout(timerRef.current);
      if (startRef.current !== null) {
        remainingRef.current -= Date.now() - startRef.current;
        remainingRef.current = Math.max(0, remainingRef.current);
        startRef.current = null;
      }
    } else {
      startRef.current = Date.now();
      timerRef.current = setTimeout(dismiss, remainingRef.current);
    }

    return () => clearTimeout(timerRef.current);
  }, [paused, dismiss, phase]);

  const cfg = TYPE_CONFIG[toast.type] ?? TYPE_CONFIG.success;
  const isVisible = phase === "visible";
  const isExiting = phase === "exiting";

  const motionStyle = {
    transform: isVisible ? "translateX(0) scale(1)" : "translateX(110%) scale(0.96)",
    opacity: isVisible ? 1 : 0,
    transition: isExiting
      ? `transform ${EXIT_MS}ms ease-in, opacity ${EXIT_MS}ms ease-in`
      : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out",
    boxShadow: cfg.glow,
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      style={motionStyle}
      className={`toast-item relative flex items-center gap-3 px-4 py-3
        rounded-xl border backdrop-blur-xl
        bg-[#1d1c19]/95 text-[#f5f2ec] font-medium
        min-w-[290px] max-w-[400px] overflow-hidden
        cursor-default select-none
        ${cfg.border}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <cfg.Icon className={`${cfg.iconCls} text-[16px] shrink-0`} />
      <span className="flex-1 text-[13.5px] leading-snug text-[#e8e3da]">
        {toast.message}
      </span>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss notification"
        className="shrink-0 p-1.5 rounded-lg text-[#888278] hover:text-[#f5f2ec] hover:bg-[#f5f0e8]/10 transition-colors cursor-pointer"
      >
        <FaTimes className="text-[12px]" />
      </button>
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[2px] w-full origin-left rounded-full"
        style={{
          backgroundColor: cfg.barColor,
          animation: `toast-shrink ${DURATION}ms linear forwards`,
          animationPlayState: paused ? "paused" : "running",
        }}
      />
    </div>
  );
};

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).slice(2, 11);
    setToasts((prev) => {
      const next = [...prev, { id, message, type }];
      return next.length > MAX_STACK ? next.slice(next.length - MAX_STACK) : next;
    });
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      <style>{GLOBAL_STYLES}</style>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        className="fixed top-20 right-6 z-[200] flex flex-col gap-2.5 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
};
