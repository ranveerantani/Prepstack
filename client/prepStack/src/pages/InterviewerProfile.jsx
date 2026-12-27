import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchWithAuth } from "../api/api";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import {
  FaStar,
  FaBriefcase,
  FaCode,
  FaCheckCircle,
  FaTimesCircle,
  FaArrowLeft,
  FaAward,
} from "react-icons/fa";
import { useToast } from "../context/ToastContext";
import { useSocket } from "../context/SocketContext";

const InterviewerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const socket = useSocket();

  const [interviewer, setInterviewer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isRequesting, setIsRequesting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    async function getProfile() {
      try {
        const data = await fetchWithAuth(`/interviewers/${id}`);
        const reviewData = await fetchWithAuth(`/interviewers/${id}/reviews`);
        const myProfile = await fetchWithAuth(`/profile`);
        setReviews(reviewData.reviews || []);
        setInterviewer(data);
        setCurrentUser(myProfile);
      } catch (err) {
        showToast(err.message, "error");
      }
    }
    getProfile();
  }, [id, showToast]);

  useEffect(() => {
    if (socket && currentUser) {
      socket.emit("register-user", currentUser._id);
    }
  }, [socket, currentUser]);

  if (!interviewer) {
    return (
      <DashboardLayout>
        <DashboardContainer>
          <div className="flex flex-col items-center justify-center h-[45vh] gap-4">
            <div className="ps-spinner" />
            <p className="text-[#a8a298] text-sm">Loading profile…</p>
          </div>
        </DashboardContainer>
      </DashboardLayout>
    );
  }

  async function handleInterviewRequest() {
    try {
      setIsRequesting(true);
      await fetchWithAuth("/interview", {
        method: "POST",
        body: JSON.stringify({
          interviewerId: interviewer._id,
          category: interviewer.category || "Tech",
        }),
      });
      showToast("Interview request sent successfully!", "success");
      navigate("/my-requests");
    } catch (err) {
      showToast(err.message || "Failed to send request", "error");
    } finally {
      setIsRequesting(false);
    }
  }

  const renderStars = (rating) => {
    const safeRating = rating || 0;
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((num) => (
          <FaStar
            key={num}
            className={`text-[13px] ${
              safeRating >= num ? "text-[#f0b452]" : "text-[#3a3732]"
            }`}
          />
        ))}
      </div>
    );
  };

  const skills =
    interviewer?.skills?.length > 0
      ? interviewer.skills
      : interviewer.category
        ? [interviewer.category]
        : ["General Interviewer"];

  const stats = [
    { label: "Rating", value: interviewer.rating ? interviewer.rating.toFixed(1) : "—" },
    {
      label: "Experience",
      value: `${interviewer.experience || 0}yr${interviewer.experience !== 1 ? "s" : ""}`,
    },
    { label: "Reviews", value: reviews.length },
  ];

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 mt-1 pb-16">
          <div className="flex flex-col gap-3 fade-in">
            <button
              type="button"
              onClick={() => navigate("/interviewers-list")}
              className="flex items-center gap-2 text-[#a8a298] hover:text-[#e07b53] w-fit transition-colors text-[14px] font-medium group cursor-pointer"
            >
              <FaArrowLeft className="text-xs group-hover:-translate-x-0.5 transition-transform" />
              Back to Interviewers
            </button>
            <h1 className="page-title">Interviewer Profile</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
            {/* Left Column */}
            <div className="flex flex-col gap-3.5 lg:sticky lg:top-6 fade-in stagger-1">
              <div className="relative rounded-3xl overflow-hidden border border-[#f5f0e8]/[0.09] bg-[#1d1c19] shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#b84a24] via-[#e07b53] to-[#df9a32]" />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage:
                      "radial-gradient(ellipse at 50% 15%, rgba(200,90,50,0.14) 0%, transparent 60%)",
                  }}
                />

                <div className="relative pt-8 pb-5 flex flex-col items-center gap-4 px-7">
                  <div className="relative">
                    <Avatar
                      src={interviewer.profilePicture}
                      name={interviewer.name}
                      className={`w-28 h-28 rounded-2xl ${
                        interviewer.isAvailable
                          ? "ring-2 ring-[#34a876]/60 shadow-[0_0_24px_rgba(52,168,118,0.18)]"
                          : "ring-2 ring-[#f5f0e8]/15"
                      }`}
                      textClassName="text-3xl font-bold"
                    />
                    <span
                      className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-[3px] border-[#1d1c19] ${
                        interviewer.isAvailable ? "bg-[#34a876]" : "bg-[#888278]"
                      }`}
                    />
                  </div>

                  <div className="flex flex-col items-center gap-2 text-center">
                    <h2
                      className="text-[22px] font-bold text-[#f5f2ec] tracking-tight"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {interviewer.name}
                    </h2>
                    <div className="flex items-center gap-2">
                      {renderStars(interviewer.rating)}
                      <span className="text-[#f5f2ec] font-semibold text-sm tabular-nums">
                        {interviewer.rating ? interviewer.rating.toFixed(1) : "New"}
                      </span>
                    </div>

                    {interviewer.isAvailable ? (
                      <span className="flex items-center gap-1.5 text-[#52c894] text-[11px] font-semibold bg-[#34a876]/12 border border-[#34a876]/25 px-3 py-1 rounded-full">
                        <FaCheckCircle className="text-[10px]" /> Available
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-[#ee7a83] text-[11px] font-semibold bg-[#d95862]/12 border border-[#d95862]/25 px-3 py-1 rounded-full">
                        <FaTimesCircle className="text-[10px]" /> Unavailable
                      </span>
                    )}
                  </div>
                </div>

                <div className="mx-7 border-t border-[#f5f0e8]/[0.07]" />

                <div className="px-7 py-5 flex flex-col gap-3.5">
                  <div className="flex items-center gap-2.5 text-[#d4cfc6] text-[13.5px]">
                    <FaBriefcase className="text-[#e07b53] shrink-0" />
                    <span>
                      <span className="text-[#f5f2ec] font-semibold">
                        {interviewer.experience || 0} yr
                        {interviewer.experience !== 1 ? "s" : ""}
                      </span>{" "}
                      experience
                      {interviewer.currentCompany && (
                        <span className="text-[#a8a298]">
                          {" "}
                          · {interviewer.currentCompany}
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <FaCode className="text-[#e07b53] shrink-0 text-[13px] mt-[3px]" />
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((skill, i) => (
                        <span
                          key={i}
                          className="bg-[#c85a32]/12 border border-[#e07b53]/25 text-[#ea9573] text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {interviewer.bio && (
                    <div className="mt-1 pl-3.5 border-l-2 border-[#e07b53]/45">
                      <p className="text-[#a8a298] text-[13px] italic leading-relaxed">
                        {interviewer.bio}
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-[#f5f0e8]/[0.07] grid grid-cols-3 divide-x divide-[#f5f0e8]/[0.07]">
                  {stats.map(({ label, value }) => (
                    <div key={label} className="flex flex-col items-center py-4 gap-0.5">
                      <span className="text-[20px] font-bold text-[#f5f2ec] leading-none tabular-nums">
                        {value}
                      </span>
                      <span className="text-[10px] text-[#888278] mt-1 uppercase tracking-wider font-semibold">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {interviewer.isAvailable ? (
                <button
                  type="button"
                  onClick={handleInterviewRequest}
                  disabled={isRequesting}
                  className="w-full py-3.5 rounded-2xl btn-primary-brand font-semibold text-[15px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isRequesting ? "Sending Request..." : "Request Interview"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-3.5 rounded-2xl bg-[#1d1c19] border border-[#f5f0e8]/[0.08] text-[#888278] font-semibold text-[15px] cursor-not-allowed"
                >
                  Currently Unavailable
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  navigate("/messages", {
                    state: {
                      newContact: {
                        _id: interviewer._id,
                        name: interviewer.name,
                        profilePicture: interviewer.profilePicture,
                        role: interviewer.role,
                      },
                    },
                  })
                }
                className="w-full py-3.5 rounded-2xl bg-[#252320] border border-[#f5f0e8]/[0.1] text-[#f5f2ec] font-semibold text-[14.5px] hover:bg-[#2c2925] transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </div>

            {/* Right Column: Reviews */}
            <div className="flex flex-col gap-4 fade-in stagger-2">
              <div className="flex items-center gap-2.5">
                <h3
                  className="text-[20px] font-bold text-[#f5f2ec]"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  Reviews
                </h3>
                {reviews.length > 0 && (
                  <span className="bg-[#c85a32]/14 border border-[#e07b53]/25 text-[#e07b53] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    {reviews.length}
                  </span>
                )}
              </div>

              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-[#f5f0e8]/[0.07] bg-[#1d1c19] p-14 flex flex-col items-center justify-center gap-2 text-center">
                  <FaAward className="text-4xl text-[#888278] mb-1" />
                  <p className="text-[#f5f2ec] text-[15px] font-semibold">No reviews yet</p>
                  <p className="text-[#888278] text-[13px]">
                    Be the first to share feedback after a mock session.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3.5">
                  {reviews.map((review) => (
                    <div
                      key={review._id}
                      className="rounded-2xl border border-[#f5f0e8]/[0.07] bg-[#1d1c19] p-5 flex gap-4 items-start hover-lift"
                    >
                      <Avatar
                        name={review.intervieweeId?.name || "Anonymous"}
                        className="w-11 h-11 rounded-full border border-[#f5f0e8]/10"
                        textClassName="text-sm font-bold"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <p className="text-[#f5f2ec] font-semibold text-[15px] leading-tight">
                            {review.intervieweeId?.name || "Anonymous"}
                          </p>
                          <span className="text-[#f0b452] font-bold text-[14px] shrink-0 tabular-nums">
                            {review.rating?.toFixed(1) || "—"}
                          </span>
                        </div>
                        <div className="mt-1.5 mb-2.5">{renderStars(review.rating)}</div>
                        <p className="text-[#d4cfc6] text-[14px] leading-relaxed">
                          {review.feedback || "Great session!"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default InterviewerProfile;
