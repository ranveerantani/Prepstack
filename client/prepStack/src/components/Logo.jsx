import { useNavigate } from "react-router-dom";

function Logo({ collapsed = false }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate("/")}
      className="flex items-center gap-3 cursor-pointer bg-transparent border-none p-0 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e07b53]/60 rounded-xl"
      aria-label="PrepStack Home"
    >
      <div
        className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#d96b42] to-[#a8421e] flex items-center justify-center shadow-[0_6px_18px_rgba(184,74,36,0.35)] ring-1 ring-white/10 shrink-0 transition-transform duration-200 group-hover:scale-105"
      >
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.38" />
          <rect x="11" y="2" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.68" />
          <rect x="2" y="11" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.68" />
          <rect x="11" y="11" width="7" height="7" rx="1.6" fill="#F5F2EC" />
        </svg>
      </div>

      {!collapsed && (
        <span
          className="text-[1.45rem] font-bold tracking-tight text-[#f5f2ec] leading-none"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Prep<span className="text-[#e07b53]">Stack</span>
        </span>
      )}
    </button>
  );
}

export default Logo;
