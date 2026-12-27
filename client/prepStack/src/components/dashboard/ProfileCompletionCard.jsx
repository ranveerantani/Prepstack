import { FaChartLine, FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { calculateProfileCompletion } from "../../utils/profileCompletion";

function ProfileCompletionCard({ user }) {
  const completion = calculateProfileCompletion(user);

  return (
    <div className="glass-card rounded-2xl p-7 h-full flex flex-col justify-between w-full hover-lift">
      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-11 h-11 rounded-xl bg-[#c85a32]/15 border border-[#e07b53]/25 flex items-center justify-center">
          <FaChartLine className="text-[#e07b53] text-lg" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-[#f5f2ec]">Profile Completion</h2>
          <p className="text-[12.5px] text-[#888278]">Complete details to attract better matches</p>
        </div>
      </div>

      <div className="flex items-center gap-5 mb-6">
        <div className="flex-1 h-3 rounded-full bg-[#2a2824] overflow-hidden relative shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#b84a24] via-[#d96b42] to-[#df9a32] transition-[width] duration-500 ease-out"
            style={{ width: `${completion}%` }}
          />
        </div>
        <span className="text-2xl font-bold w-14 text-right text-[#f5f2ec] tabular-nums">
          {completion}%
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[13px]">
        {["Basic Info", "Skills", "Experience", "Preferences"].map((item, index) => {
          const isDone = completion >= (index + 1) * 25;
          return (
            <div key={item} className="flex items-center gap-2">
              {isDone ? (
                <FaCheckCircle className="text-[#52c894] text-sm shrink-0" />
              ) : (
                <FaRegCircle className="text-[#888278] text-sm shrink-0" />
              )}
              <span className={isDone ? "text-[#d4cfc6]" : "text-[#888278]"}>
                {item}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ProfileCompletionCard;
