const ACCENT_MAP = {
  terra: "bg-[#c85a32]/15 text-[#e07b53] border-[#e07b53]/20",
  amber: "bg-[#df9a32]/15 text-[#f0b452] border-[#f0b452]/20",
  sage: "bg-[#34a876]/15 text-[#52c894] border-[#52c894]/20",
};

function SmallStatCard({ icon, value, label, accent = "terra" }) {
  return (
    <div className="flex items-center justify-center gap-3.5 h-full py-5 px-4 hover:bg-[#f5f0e8]/[0.03] transition-colors">
      <div
        className={`w-11 h-11 rounded-xl flex shrink-0 items-center justify-center text-lg border ${ACCENT_MAP[accent] || ACCENT_MAP.terra}`}
      >
        {icon}
      </div>
      <div className="flex flex-col min-w-0">
        <h3 className="text-2xl font-bold text-[#f5f2ec] leading-none mb-1 tabular-nums">
          {value}
        </h3>
        <p className="text-[#a8a298] text-[12px] font-medium whitespace-nowrap truncate">
          {label}
        </p>
      </div>
    </div>
  );
}

export default SmallStatCard;
