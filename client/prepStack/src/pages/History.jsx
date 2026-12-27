import React, { useEffect, useState } from "react";
import { fetchWithAuth } from "../api/api";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import { useToast } from "../context/ToastContext";
import {
  FaSearch,
  FaCheckCircle,
  FaStar,
  FaChevronDown,
  FaCalendarAlt,
  FaChartLine,
} from "react-icons/fa";
import { CATEGORIES, LEVELS } from "../constants/appConstants";

const History = () => {
  const [history, setHistory] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedInterviewId, setSelectedInterviewId] = useState(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All Category");
  const [filterLevel, setFilterLevel] = useState("All Level");
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        const userRes = await fetchWithAuth("/profile");
        setCurrentUser(userRes);

        const histRes = await fetchWithAuth("/interview/history");
        setHistory(histRes.history || []);
      } catch (err) {
        showToast(err.message || "Failed to load history", "error");
      }
    }
    fetchData();
  }, [showToast]);

  async function handleReviewSubmit(interviewId) {
    try {
      const data = await fetchWithAuth(`/interview/${interviewId}/review`, {
        method: "PUT",
        body: JSON.stringify({ rating, feedback }),
      });
      showToast(data.message || "Review submitted!", "success");
      setHistory((prev) =>
        prev.map((iv) => (iv._id === interviewId ? { ...iv, rating, feedback } : iv)),
      );
      setSelectedInterviewId(null);
      setRating(5);
      setFeedback("");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleRequestAgain(interviewerId, category) {
    try {
      await fetchWithAuth("/interview", {
        method: "POST",
        body: JSON.stringify({ interviewerId, category }),
      });
      showToast("Interview requested successfully!", "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  const totalCount = history.length;
  const passedCount = history.filter((i) => i.status === "completed").length;
  const ratedItems = history.filter((i) => i.rating);
  const avgRating = ratedItems.length
    ? (ratedItems.reduce((s, i) => s + i.rating, 0) / ratedItems.length).toFixed(1)
    : null;
  const passRate = totalCount ? Math.round((passedCount / totalCount) * 100) : null;

  const filteredHistory = history.filter((item) => {
    const isInterviewee = currentUser && item.intervieweeId?._id === currentUser._id;
    const displayUser = isInterviewee ? item.interviewerId : item.intervieweeId;

    const matchesSearch = displayUser?.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "All Category" || item.category === filterCategory;
    const matchesLevel = filterLevel === "All Level" || item.level === filterLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const renderLevelBadge = (level) => {
    const label = level || "General";
    const lower = label.toLowerCase();

    let cls = "bg-[#df9a32]/12 text-[#f0b452] border-[#df9a32]/25";
    if (lower === "expert" || lower === "pro") {
      cls = "bg-[#34a876]/12 text-[#52c894] border-[#34a876]/25";
    } else if (lower === "intermediate") {
      cls = "bg-[#c85a32]/14 text-[#e07b53] border-[#e07b53]/25";
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border ${cls}`}>
        {label}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="flex flex-col gap-1 mb-2 mt-1 fade-in">
          <h1 className="page-title">Interview History</h1>
          <p className="page-subtitle">
            Track your past sessions, ratings, and feedback notes.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 fade-in stagger-1">
          {[
            {
              icon: <FaCalendarAlt className="text-[#e07b53]" />,
              iconBg: "bg-[#c85a32]/15",
              label: "Total",
              value: totalCount,
            },
            {
              icon: <FaCheckCircle className="text-[#52c894]" />,
              iconBg: "bg-[#34a876]/15",
              label: "Completed",
              value: passedCount,
            },
            {
              icon: <FaStar className="text-[#f0b452]" />,
              iconBg: "bg-[#df9a32]/15",
              label: "Avg rating",
              value: avgRating ? `${avgRating} / 5` : "—",
            },
            {
              icon: <FaChartLine className="text-[#a8bfc6]" />,
              iconBg: "bg-[#7f979e]/18",
              label: "Completion rate",
              value: passRate !== null ? `${passRate}%` : "—",
            },
          ].map(({ icon, iconBg, label, value }) => (
            <div
              key={label}
              className="flex items-center gap-3.5 glass-card rounded-xl px-4 py-3.5 hover-lift"
            >
              <div className={`w-9 h-9 rounded-lg ${iconBg} flex items-center justify-center text-[14px] shrink-0`}>
                {icon}
              </div>
              <div>
                <p className="text-[11px] text-[#888278] font-semibold uppercase tracking-wide">
                  {label}
                </p>
                <p className="text-[19px] font-bold text-[#f5f2ec] leading-tight tabular-nums">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Controls Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex gap-2.5 flex-wrap">
            <div className="relative">
              <select
                aria-label="Filter by level"
                className="appearance-none bg-[#1d1c19] border border-[#f5f0e8]/[0.1] text-[#d4cfc6] rounded-xl h-10 pl-3.5 pr-8 text-[13px] outline-none cursor-pointer hover:border-[#f5f0e8]/20 transition-colors focus:border-[#e07b53]/70 min-w-[140px]"
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
              >
                <option value="All Level" className="bg-[#1d1c19]">All levels</option>
                {LEVELS.map((level) => (
                  <option key={level} value={level} className="bg-[#1d1c19]">
                    {level}
                  </option>
                ))}
              </select>
              <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888278] text-[10px] pointer-events-none" />
            </div>

            <div className="relative">
              <select
                aria-label="Filter by category"
                className="appearance-none bg-[#1d1c19] border border-[#f5f0e8]/[0.1] text-[#d4cfc6] rounded-xl h-10 pl-3.5 pr-8 text-[13px] outline-none cursor-pointer hover:border-[#f5f0e8]/20 transition-colors focus:border-[#e07b53]/70 min-w-[160px]"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="All Category" className="bg-[#1d1c19]">All categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category} className="bg-[#1d1c19]">
                    {category}
                  </option>
                ))}
              </select>
              <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888278] text-[10px] pointer-events-none" />
            </div>
          </div>

          <div className="relative flex items-center w-full md:w-[240px]">
            <FaSearch className="absolute left-3.5 text-[#888278] text-[12px] pointer-events-none" />
            <input
              type="text"
              placeholder="Search participant..."
              className="bg-[#1d1c19] border border-[#f5f0e8]/[0.1] rounded-xl h-10 pl-9 pr-3 text-[13px] text-[#f5f2ec] placeholder-[#6d675f] outline-none w-full hover:border-[#f5f0e8]/20 transition-colors focus:border-[#e07b53]/70"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Table Card */}
        <div className="glass-card rounded-2xl overflow-hidden fade-in stagger-2">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#f5f0e8]/[0.07] bg-[#141413]/70">
                  <th className="py-3.5 px-5 text-[11px] font-semibold text-[#888278] uppercase tracking-wider">Date</th>
                  <th className="py-3.5 px-4 text-[11px] font-semibold text-[#888278] uppercase tracking-wider">Participant</th>
                  <th className="py-3.5 px-4 text-[11px] font-semibold text-[#888278] uppercase tracking-wider">Level</th>
                  <th className="py-3.5 px-4 text-[11px] font-semibold text-[#888278] uppercase tracking-wider">Category</th>
                  <th className="py-3.5 px-4 text-[11px] font-semibold text-[#888278] uppercase tracking-wider">Status</th>
                  <th className="py-3.5 px-5 text-[11px] font-semibold text-[#888278] uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-14 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <img
                          src="/images/empty-interviews.svg"
                          alt="No interviews found"
                          className="w-36 h-28 object-contain opacity-80"
                          loading="lazy"
                        />
                        <p className="text-[#f5f2ec] text-[14.5px] font-semibold">
                          No interviews found
                        </p>
                        <p className="text-[#888278] text-[13px]">
                          Try adjusting your filters or book a new session.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((interview) => {
                    const isCompleted = interview.status === "completed";
                    const isInterviewee =
                      currentUser && interview.intervieweeId?._id === currentUser._id;
                    const displayUser = isInterviewee
                      ? interview.interviewerId
                      : interview.intervieweeId;

                    return (
                      <tr
                        key={interview._id}
                        className="border-b border-[#f5f0e8]/[0.05] hover:bg-[#f5f0e8]/[0.025] transition-colors"
                      >
                        <td className="py-4 px-5 text-[13px] text-[#d4cfc6] font-medium tabular-nums">
                          {interview.scheduledAt
                            ? new Date(interview.scheduledAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <Avatar
                              src={displayUser?.profilePicture}
                              name={displayUser?.name || "User"}
                              className="w-8 h-8 rounded-full border border-[#f5f0e8]/10"
                              textClassName="text-[11px] font-semibold"
                            />
                            <span className="font-medium text-[#f5f2ec] text-[14px]">
                              {displayUser?.name || "Unknown"}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">{renderLevelBadge(interview.level)}</td>
                        <td className="py-4 px-4 text-[13px] text-[#a8a298]">
                          {interview.category}
                        </td>
                        <td className="py-4 px-4">
                          <div
                            className={`flex items-center gap-2 text-[13px] font-medium ${
                              isCompleted ? "text-[#52c894]" : "text-[#ee7a83]"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isCompleted ? "bg-[#52c894]" : "bg-[#ee7a83]"
                              }`}
                            />
                            {isCompleted ? "Completed" : interview.status}
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {!interview.rating && isCompleted && isInterviewee && (
                              <button
                                type="button"
                                onClick={() => setSelectedInterviewId(interview._id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold border border-[#e07b53]/35 text-[#e07b53] hover:bg-[#c85a32]/15 transition-colors cursor-pointer"
                              >
                                <FaStar className="text-[10px]" />
                                Review
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => navigate(`/interviewers/${displayUser?._id}`)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border border-[#f5f0e8]/[0.1] text-[#d4cfc6] hover:text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.06] transition-colors cursor-pointer"
                            >
                              Profile
                            </button>
                            {isInterviewee && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRequestAgain(
                                    interview.interviewerId._id,
                                    interview.category,
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border border-[#f5f0e8]/[0.1] text-[#d4cfc6] hover:text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.06] transition-colors cursor-pointer"
                              >
                                Re-book
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DashboardContainer>

      {/* Review Modal */}
      {selectedInterviewId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0c0c0b]/75 backdrop-blur-sm px-4 ps-backdrop-enter">
          <div className="bg-[#1d1c19] border border-[#f5f0e8]/[0.12] rounded-2xl p-6 w-full max-w-[420px] shadow-[0_24px_64px_rgba(0,0,0,0.6)] ps-modal-enter">
            <h3
              className="text-[19px] font-bold text-[#f5f2ec] mb-5"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Leave feedback
            </h3>

            <p className="text-[11px] text-[#888278] font-semibold uppercase tracking-wider mb-3">
              Rating
            </p>
            <div className="flex items-center gap-2 mb-5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-label={`Rate ${num} stars`}
                  onClick={() => setRating(num)}
                  onMouseEnter={() => setHoverRating(num)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="bg-transparent border-none p-0.5 cursor-pointer transition-transform hover:scale-110"
                >
                  <FaStar
                    className={`text-[24px] transition-colors ${
                      (hoverRating || rating) >= num ? "text-[#f0b452]" : "text-[#3a3732]"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-[13px] text-[#a8a298] tabular-nums">
                {rating} / 5
              </span>
            </div>

            <p className="text-[11px] text-[#888278] font-semibold uppercase tracking-wider mb-2.5">
              Feedback
            </p>
            <textarea
              placeholder="Share specific highlights or suggestions…"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full bg-[#141413] rounded-xl p-3.5 text-[13.5px] text-[#f5f2ec] outline-none border border-[#f5f0e8]/[0.1] focus:border-[#e07b53]/70 min-h-[110px] resize-none mb-5 placeholder-[#6d675f] transition-colors"
            />

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSelectedInterviewId(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#f5f0e8]/[0.12] text-[#d4cfc6] hover:bg-[#f5f0e8]/[0.05] transition-colors text-[14px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleReviewSubmit(selectedInterviewId)}
                className="flex-1 py-2.5 rounded-xl btn-primary-brand text-[14px] font-semibold cursor-pointer"
              >
                Submit review
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default History;
