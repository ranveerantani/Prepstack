import { FaExchangeAlt } from "react-icons/fa";

function SwitchRoleBanner({ handleRoleSwitch, currentRole }) {
  const nextRole = currentRole === "interviewer" ? "Interviewee" : "Interviewer";

  return (
    <div className="glass-card rounded-2xl p-6 w-full flex flex-col md:flex-row items-center justify-between gap-5 fade-in stagger-3">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 shrink-0 rounded-xl border border-[#e07b53]/25 bg-[#c85a32]/12 flex items-center justify-center text-[#e07b53]">
          <FaExchangeAlt className="text-lg" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#f5f2ec] mb-0.5">
            Switch Your Role
          </h2>
          <p className="text-[#a8a298] text-[13.5px]">
            Currently viewing as{" "}
            <span className="text-[#e07b53] font-semibold capitalize">
              {currentRole || "Interviewee"}
            </span>
            . Toggle to {nextRole} mode anytime.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleRoleSwitch}
        className="shrink-0 btn-primary-brand px-6 py-2.5 rounded-xl font-semibold text-[14px] flex items-center gap-2.5 cursor-pointer"
      >
        <FaExchangeAlt className="text-xs" />
        Switch to {nextRole}
      </button>
    </div>
  );
}

export default SwitchRoleBanner;
