import { FaChevronRight } from "react-icons/fa";

function ActionItem({
  icon,
  title,
  subtitle,
  color = "bg-[#f5f0e8]/[0.05] text-[#d4cfc6]",
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-panel w-full rounded-xl px-4 py-3 flex items-center justify-between hover:border-[#e07b53]/35 hover:bg-[#f5f0e8]/[0.06] transition-all group cursor-pointer press-feedback"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center text-[15px] transition-colors shrink-0 ${color} group-hover:text-[#e07b53] group-hover:bg-[#c85a32]/15`}
        >
          {icon}
        </div>
        <div className="text-left min-w-0">
          <h3 className="font-semibold text-[14px] text-[#f5f2ec] truncate">{title}</h3>
          <p className="text-[#888278] text-xs mt-0.5 truncate">{subtitle}</p>
        </div>
      </div>

      <FaChevronRight className="text-[#888278] group-hover:text-[#e07b53] group-hover:translate-x-0.5 transition-all text-xs shrink-0" />
    </button>
  );
}

export default ActionItem;
