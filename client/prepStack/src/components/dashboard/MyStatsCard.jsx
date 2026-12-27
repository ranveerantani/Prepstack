import { FaVideo, FaStar, FaCircle } from "react-icons/fa";

function MyStatsCard({ user, historyCount }) {
  return (
    <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
      <h2 className="text-xl font-semibold mb-5 text-[#f5f2ec]">My Stats</h2>

      <div className="space-y-3.5 flex-1 flex flex-col justify-between">
        <div className="glass-panel rounded-xl p-4 hover-lift">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#c85a32]/15 border border-[#e07b53]/20 flex items-center justify-center">
              <FaVideo className="text-[#e07b53]" />
            </div>
            <div>
              <p className="text-[#a8a298] text-xs font-medium">Completed Interviews</p>
              <h3 className="text-3xl font-bold text-[#f5f2ec] tabular-nums leading-tight mt-0.5">
                {historyCount}
              </h3>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 hover-lift">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#df9a32]/15 border border-[#f0b452]/20 flex items-center justify-center">
              <FaStar className="text-[#f0b452]" />
            </div>
            <div>
              <p className="text-[#a8a298] text-xs font-medium">Average Rating</p>
              <h3 className="text-3xl font-bold text-[#f5f2ec] tabular-nums leading-tight mt-0.5">
                {user?.rating?.toFixed(1) || "0.0"}
              </h3>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[#a8a298] text-xs font-medium">Availability</p>
            <div className="flex items-center gap-2 mt-1.5">
              <FaCircle
                className={`text-[9px] ${user?.isAvailable ? "text-[#52c894]" : "text-[#ee7a83]"}`}
              />
              <span
                className={`text-sm font-semibold ${
                  user?.isAvailable ? "text-[#52c894]" : "text-[#ee7a83]"
                }`}
              >
                {user?.isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyStatsCard;
