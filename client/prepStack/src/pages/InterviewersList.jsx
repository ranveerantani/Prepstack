import React, { useEffect, useState } from "react";
import { fetchWithAuth } from "../api/api";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import { useToast } from "../context/ToastContext";
import { CATEGORIES, LEVELS } from "../constants/appConstants";
import {
  FaSearch,
  FaStar,
  FaChevronDown,
  FaCheckCircle,
  FaInbox,
  FaPaperPlane,
} from "react-icons/fa";

const InterviewersList = () => {
  const [interviewers, setInterviewers] = useState([]);
  const [requestSent, setRequestSent] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  async function handleInterviewRequest(interviewerId) {
    if (!selectedCategory || !selectedLevel) {
      showToast("Please select a category and level before requesting.", "warning");
      return;
    }
    try {
      await fetchWithAuth("/interview", {
        method: "POST",
        body: JSON.stringify({
          interviewerId,
          category: selectedCategory,
          level: selectedLevel,
        }),
      });
      setRequestSent((prev) => [...prev, interviewerId]);
      showToast("Interview request sent!", "success");
    } catch (err) {
      showToast(err.message || "Could not send request", "error");
    }
  }

  function getInterviewerLevel(interviewer) {
    if (interviewer.interviewsTaken >= 20 && interviewer.rating >= 4) {
      return "Pro";
    }
    if (interviewer.interviewsTaken >= 5) {
      return "Intermediate";
    }
    return "Beginner";
  }

  async function getInterviewers() {
    if (!selectedCategory) {
      showToast("Please select a category to find interviewers.", "warning");
      return;
    }

    setIsLoading(true);
    try {
      const data = await fetchWithAuth(
        `/interviewers?category=${encodeURIComponent(selectedCategory)}`,
      );
      const filtered = data.filter((interviewer) => {
        if (!selectedLevel) return true;
        return getInterviewerLevel(interviewer) === selectedLevel;
      });
      setInterviewers(filtered);
      setHasSearched(true);
    } catch (err) {
      showToast(err.message || "Failed to load interviewers", "error");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function getMyRequests() {
      try {
        const data = await fetchWithAuth("/interview/my");
        const myRequests = data.requests || [];
        const ids = myRequests
          .filter(
            (request) =>
              request.interviewerId &&
              ["pending", "accepted", "scheduled"].includes(request.status),
          )
          .map((request) => request.interviewerId._id);
        setRequestSent(ids);
      } catch (err) {
        console.log(err.message);
      }
    }
    getMyRequests();
  }, []);

  const displayInterviewers = interviewers.filter((i) =>
    i.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <DashboardLayout>
      <DashboardContainer>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full mt-2 fade-in">
          <div>
            <h1 className="page-title">Interviewers</h1>
            <p className="page-subtitle">
              Discover experienced professionals ready to practice with you.
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => navigate("/my-requests")}
              className="flex items-center gap-2 text-sm text-[#d4cfc6] bg-[#1d1c19] hover:bg-[#252320] border border-[#f5f0e8]/[0.1] px-4 py-2.5 rounded-xl transition-colors cursor-pointer press-feedback"
            >
              <FaPaperPlane className="text-[#e07b53]" /> My Requests
            </button>
            <button
              type="button"
              onClick={() => navigate("/received-requests")}
              className="flex items-center gap-2 text-sm text-[#d4cfc6] bg-[#1d1c19] hover:bg-[#252320] border border-[#f5f0e8]/[0.1] px-4 py-2.5 rounded-xl transition-colors cursor-pointer press-feedback"
            >
              <FaInbox className="text-[#52c894]" /> Received Requests
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3.5 w-full glass-card p-4 rounded-2xl fade-in stagger-1">
          <div className="relative group flex-1 min-w-[180px]">
            <select
              aria-label="Filter by category"
              className="appearance-none w-full bg-[#141413] border border-[#f5f0e8]/[0.1] text-[#f5f2ec] rounded-xl h-11 px-4 pr-10 text-[14px] outline-none cursor-pointer hover:border-[#f5f0e8]/20 transition-colors focus:border-[#e07b53]/70"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="" className="bg-[#1d1c19]">Select Category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category} className="bg-[#1d1c19]">
                  {category}
                </option>
              ))}
            </select>
            <FaChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
          </div>

          <div className="relative group flex-1 min-w-[180px]">
            <select
              aria-label="Filter by level"
              className="appearance-none w-full bg-[#141413] border border-[#f5f0e8]/[0.1] text-[#f5f2ec] rounded-xl h-11 px-4 pr-10 text-[14px] outline-none cursor-pointer hover:border-[#f5f0e8]/20 transition-colors focus:border-[#e07b53]/70"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
            >
              <option value="" className="bg-[#1d1c19]">All Levels</option>
              {LEVELS.map((level) => (
                <option key={level} value={level} className="bg-[#1d1c19]">
                  {level}
                </option>
              ))}
            </select>
            <FaChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={getInterviewers}
            disabled={isLoading}
            className="h-11 px-7 rounded-xl btn-primary-brand font-semibold text-[14px] cursor-pointer disabled:opacity-60"
          >
            {isLoading ? "Searching..." : "Find Interviewers"}
          </button>

          <div className="bg-[#141413] border border-[#f5f0e8]/[0.1] flex items-center h-11 px-4 rounded-xl w-full lg:w-[260px] hover:border-[#f5f0e8]/20 transition-colors focus-within:border-[#e07b53]/70 ml-auto">
            <FaSearch className="text-[#888278] mr-2.5 text-[13px] shrink-0" />
            <input
              type="text"
              placeholder="Search by name..."
              className="bg-transparent border-none outline-none text-[14px] text-[#f5f2ec] w-full placeholder-[#6d675f]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Results */}
        <div className="flex flex-col gap-4 w-full mt-1">
          {isLoading ? (
            [0, 1, 2].map((i) => (
              <div key={i} className="glass-card rounded-2xl p-6 flex items-center gap-6">
                <div className="w-20 h-20 rounded-2xl ps-skeleton shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-48 ps-skeleton" />
                  <div className="h-4 w-72 ps-skeleton" />
                  <div className="h-3.5 w-60 ps-skeleton" />
                </div>
              </div>
            ))
          ) : !hasSearched ? (
            <div className="glass-card rounded-3xl p-14 flex flex-col items-center justify-center text-center fade-in">
              <img
                src="/images/empty-interviews.svg"
                alt="Illustration of interview preparation notebook"
                className="w-52 h-40 object-contain mb-4 opacity-90"
                loading="lazy"
              />
              <h3
                className="text-2xl text-[#f5f2ec] font-bold mb-2 tracking-tight"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Find Your Ideal Interviewer
              </h3>
              <p className="text-[14.5px] text-[#a8a298] max-w-md leading-relaxed">
                Choose a category and optional level above to discover mentors ready to run live mock sessions and share honest feedback.
              </p>
            </div>
          ) : displayInterviewers.length === 0 ? (
            <div className="glass-card rounded-2xl p-14 flex flex-col items-center justify-center text-center fade-in">
              <img
                src="/images/empty-interviews.svg"
                alt="No interviewers found"
                className="w-40 h-32 object-contain mb-3 opacity-75"
                loading="lazy"
              />
              <p className="text-[#f5f2ec] font-semibold text-lg mb-1">
                No interviewers matched
              </p>
              <p className="text-[#a8a298] text-sm">
                Try choosing "All Levels" or a different category.
              </p>
            </div>
          ) : (
            displayInterviewers.map((interviewer) => {
              const level = getInterviewerLevel(interviewer);
              const hasRequested = requestSent.includes(interviewer._id);

              return (
                <div
                  key={interviewer._id}
                  className="glass-card rounded-2xl p-6 hover:border-[#e07b53]/30 transition-all flex flex-col md:flex-row md:items-center gap-6 hover-lift fade-in"
                >
                  <Avatar
                    src={interviewer.profilePicture}
                    name={interviewer.name}
                    className="w-20 h-20 rounded-2xl border border-[#f5f0e8]/10"
                    textClassName="text-xl font-bold"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                      <h3 className="text-xl font-bold text-[#f5f2ec] tracking-tight">
                        {interviewer.name}
                      </h3>
                      <div className="flex items-center gap-1.5 bg-[#252320] border border-[#f5f0e8]/[0.07] px-2.5 py-0.5 rounded-md">
                        <FaStar className="text-[#f0b452] text-xs" />
                        <span className="text-[#f5f2ec] font-semibold text-xs">
                          {interviewer.rating > 0 ? interviewer.rating.toFixed(1) : "New"}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f5f0e8]/[0.06] text-[#d4cfc6]">
                        {level}
                      </span>
                    </div>

                    <p className="text-[#e07b53] font-medium text-[14px] mb-2.5 truncate">
                      {interviewer?.skills?.length > 0
                        ? interviewer.skills.join(" · ")
                        : interviewer.category || "General Interviewer"}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#a8a298] text-[13px]">
                      <span>
                        Sessions:{" "}
                        <strong className="text-[#f5f2ec]">
                          {interviewer.interviewsTaken || 0}
                        </strong>
                      </span>
                      {interviewer.currentCompany && (
                        <span>
                          Company:{" "}
                          <strong className="text-[#f5f2ec]">
                            {interviewer.currentCompany}
                          </strong>
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        {interviewer.isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 text-[#52c894] font-medium bg-[#34a876]/12 border border-[#34a876]/25 px-2.5 py-0.5 rounded-full text-xs">
                            <FaCheckCircle className="text-[10px]" /> Available
                          </span>
                        ) : (
                          <span className="text-[#ee7a83] font-medium bg-[#d95862]/12 border border-[#d95862]/25 px-2.5 py-0.5 rounded-full text-xs">
                            Unavailable
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/interviewers/${interviewer._id}`)}
                      className="flex-1 md:flex-none text-sm text-[#f5f2ec] bg-[#252320] border border-[#f5f0e8]/10 hover:bg-[#2c2925] hover:border-[#f5f0e8]/20 px-5 py-2.5 rounded-xl transition-colors font-medium text-center cursor-pointer"
                    >
                      View Profile
                    </button>

                    {interviewer.isAvailable ? (
                      <button
                        type="button"
                        onClick={() => handleInterviewRequest(interviewer._id)}
                        disabled={hasRequested}
                        className={`flex-1 md:flex-none text-sm font-semibold px-5 py-2.5 rounded-xl transition-all text-center ${
                          hasRequested
                            ? "bg-[#34a876]/15 text-[#52c894] border border-[#34a876]/30 cursor-not-allowed"
                            : "btn-primary-brand cursor-pointer"
                        }`}
                      >
                        {hasRequested ? "Request Sent" : "Request Interview"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex-1 md:flex-none text-sm text-[#888278] bg-[#252320]/60 border border-[#f5f0e8]/[0.06] px-5 py-2.5 rounded-xl cursor-not-allowed text-center"
                      >
                        Unavailable
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default InterviewersList;
