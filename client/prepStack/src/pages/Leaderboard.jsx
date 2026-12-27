import React, { useEffect, useState } from "react";
import { fetchWithAuth } from "../api/api";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import { useToast } from "../context/ToastContext";
import { FaTrophy, FaStar, FaMedal, FaChevronRight } from "react-icons/fa";

const RANKS = [
  {
    label: "#1",
    icon: <FaTrophy size={18} />,
    color: "#F0B452",
    glow: "rgba(223,154,50,0.22)",
    bgFrom: "rgba(223,154,50,0.10)",
    border: "rgba(223,154,50,0.32)",
    badgeBg: "rgba(223,154,50,0.15)",
  },
  {
    label: "#2",
    icon: <FaMedal size={18} />,
    color: "#D4CFC6",
    glow: "rgba(212,207,198,0.14)",
    bgFrom: "rgba(212,207,198,0.06)",
    border: "rgba(212,207,198,0.22)",
    badgeBg: "rgba(212,207,198,0.1)",
  },
  {
    label: "#3",
    icon: <FaMedal size={18} />,
    color: "#E07B53",
    glow: "rgba(200,90,50,0.20)",
    bgFrom: "rgba(200,90,50,0.09)",
    border: "rgba(224,123,83,0.30)",
    badgeBg: "rgba(200,90,50,0.14)",
  },
];

const Leaderboard = () => {
  const [interviewers, setInterviewers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    async function getLeaderboard() {
      try {
        const data = await fetchWithAuth("/leaderboard");
        setInterviewers(data.interviewers || []);
      } catch (err) {
        showToast(err.message || "Failed to load leaderboard", "error");
      } finally {
        setIsLoading(false);
      }
    }
    getLeaderboard();
  }, [showToast]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <DashboardContainer>
          <div className="flex flex-col items-center justify-center h-[45vh] gap-4">
            <div className="ps-spinner" />
            <p className="text-[#a8a298] text-sm">Loading rankings…</p>
          </div>
        </DashboardContainer>
      </DashboardLayout>
    );
  }

  const topThree = interviewers.slice(0, 3);
  const theRest = interviewers.slice(3);

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="w-full max-w-5xl mx-auto pb-12 pt-1 flex flex-col">
          {/* Header */}
          <div className="text-center mb-12 fade-in">
            <div className="w-16 h-16 rounded-2xl bg-[#df9a32]/14 border border-[#df9a32]/30 shadow-[0_0_32px_rgba(223,154,50,0.16)] flex items-center justify-center text-[#f0b452] text-2xl mx-auto mb-5">
              <FaTrophy />
            </div>
            <h1
              className="text-3xl font-bold text-[#f5f2ec] tracking-tight mb-2"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Top Interviewers
            </h1>
            <p className="text-[14px] text-[#a8a298] max-w-md mx-auto leading-relaxed">
              The highest-rated mentors on PrepStack, ranked by peer reviews and completed mock sessions.
            </p>
          </div>

          {interviewers.length === 0 ? (
            <div className="glass-card rounded-2xl p-14 text-center flex flex-col items-center">
              <img
                src="/images/empty-interviews.svg"
                alt="No ranked interviewers yet"
                className="w-40 h-32 object-contain mb-3 opacity-80"
                loading="lazy"
              />
              <p className="text-[#a8a298] text-sm">
                No ranked interviewers yet. Check back soon!
              </p>
            </div>
          ) : (
            <>
              {/* Podium */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end mb-10 fade-in stagger-1">
                {[1, 0, 2].map((dataIdx) => {
                  const user = topThree[dataIdx];
                  if (!user) return <div key={dataIdx} className="hidden md:block" />;

                  const r = RANKS[dataIdx];

                  return (
                    <div
                      key={user._id}
                      onClick={() => navigate(`/interviewers/${user._id}`)}
                      className={`rounded-3xl flex flex-col items-center text-center cursor-pointer hover-lift ${
                        dataIdx === 0 ? "px-6 pt-9 pb-7 md:-mt-5" : "px-5 pt-7 pb-6"
                      }`}
                      style={{
                        background: `linear-gradient(160deg, ${r.bgFrom} 0%, rgba(29,28,25,0.92) 100%)`,
                        border: `1px solid ${r.border}`,
                        boxShadow: `0 12px 32px rgba(0,0,0,0.35), 0 0 28px ${r.glow}`,
                      }}
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center mb-4"
                        style={{
                          background: r.badgeBg,
                          border: `1.5px solid ${r.border}`,
                          color: r.color,
                        }}
                      >
                        {r.icon}
                      </div>

                      <div
                        className="rounded-full p-[3px] mb-3.5"
                        style={{
                          width: dataIdx === 0 ? 88 : 74,
                          height: dataIdx === 0 ? 88 : 74,
                          background: `linear-gradient(135deg, ${r.color}, transparent)`,
                        }}
                      >
                        <Avatar
                          src={user.profilePicture}
                          name={user.name}
                          className="w-full h-full rounded-full"
                          textClassName="text-xl font-bold"
                        />
                      </div>

                      <h3 className="text-[17px] font-bold text-[#f5f2ec] truncate w-full mb-1">
                        {user.name}
                      </h3>
                      <p className="text-[12px] font-semibold mb-4" style={{ color: r.color }}>
                        {user.category || "General"}
                      </p>

                      <div className="w-full grid grid-cols-2 divide-x divide-[#f5f0e8]/[0.08] py-2.5 px-3 rounded-xl bg-[#141413]/70 border border-[#f5f0e8]/[0.06]">
                        <div>
                          <p className="text-[10px] text-[#888278] uppercase tracking-wider font-bold mb-1">
                            Rating
                          </p>
                          <div className="flex items-center justify-center gap-1">
                            <FaStar size={11} className="text-[#f0b452]" />
                            <span className="text-[14px] font-bold text-[#f5f2ec] tabular-nums">
                              {user.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#888278] uppercase tracking-wider font-bold mb-1">
                            Sessions
                          </p>
                          <span className="text-[14px] font-bold text-[#f5f2ec] tabular-nums">
                            {user.interviewsTaken}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Ranked list 4+ */}
              {theRest.length > 0 && (
                <div className="flex flex-col gap-2.5 fade-in stagger-2">
                  <div className="flex items-center gap-3 my-2">
                    <div className="flex-1 h-px bg-[#f5f0e8]/[0.08]" />
                    <span className="text-[11px] font-bold text-[#888278] uppercase tracking-widest">
                      More Interviewers
                    </span>
                    <div className="flex-1 h-px bg-[#f5f0e8]/[0.08]" />
                  </div>

                  {theRest.map((user, idx) => {
                    const rank = idx + 4;
                    return (
                      <div
                        key={user._id}
                        onClick={() => navigate(`/interviewers/${user._id}`)}
                        className="group flex items-center justify-between px-5 py-3.5 rounded-2xl border border-[#f5f0e8]/[0.07] bg-[#1d1c19]/75 hover:bg-[#252320] hover:border-[#e07b53]/30 cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-[#141413] border border-[#f5f0e8]/[0.08] flex items-center justify-center text-[12.5px] font-bold text-[#a8a298] shrink-0">
                            #{rank}
                          </div>
                          <Avatar
                            src={user.profilePicture}
                            name={user.name}
                            className="w-10 h-10 rounded-xl border border-[#f5f0e8]/[0.08]"
                            textClassName="text-xs font-bold"
                          />
                          <div className="min-w-0">
                            <p className="text-[14px] font-bold text-[#f5f2ec] truncate">
                              {user.name}
                            </p>
                            <p className="text-[12px] text-[#a8a298] truncate">
                              {user.category || "General"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 shrink-0">
                          <div className="text-right">
                            <p className="text-[10px] text-[#888278] uppercase tracking-wider font-bold">
                              Rating
                            </p>
                            <div className="flex items-center justify-end gap-1">
                              <FaStar size={10} className="text-[#f0b452]" />
                              <span className="text-[13px] font-bold text-[#f5f2ec] tabular-nums">
                                {user.rating.toFixed(2)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right hidden sm:block">
                            <p className="text-[10px] text-[#888278] uppercase tracking-wider font-bold">
                              Sessions
                            </p>
                            <span className="text-[13px] font-bold text-[#f5f2ec] tabular-nums">
                              {user.interviewsTaken}
                            </span>
                          </div>
                          <div className="w-8 h-8 rounded-full border border-[#f5f0e8]/[0.1] bg-[#141413] text-[#a8a298] group-hover:bg-[#c85a32]/20 group-hover:border-[#e07b53]/40 group-hover:text-[#e07b53] flex items-center justify-center transition-colors">
                            <FaChevronRight size={10} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default Leaderboard;
