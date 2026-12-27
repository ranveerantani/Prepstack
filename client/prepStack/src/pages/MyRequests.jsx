import React, { useEffect, useState } from "react";
import { fetchWithAuth } from "../api/api";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import { useToast } from "../context/ToastContext";
import {
  FaCalendarAlt,
  FaTimes,
  FaClock,
  FaCheckCircle,
  FaBan,
  FaVideo,
} from "react-icons/fa";

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    async function getMyRequests() {
      try {
        const data = await fetchWithAuth("/interview/my");
        setRequests(data.requests || []);
      } catch (err) {
        showToast(err.message, "error");
      }
    }
    getMyRequests();
  }, [showToast]);

  async function handleCancel(interviewId) {
    try {
      await fetchWithAuth(`/interview/${interviewId}/cancel`, { method: "PUT" });
      setRequests((prev) =>
        prev.map((r) => (r._id === interviewId ? { ...r, status: "cancelled" } : r)),
      );
      showToast("Interview cancelled successfully", "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="flex items-center gap-1.5 text-[#f0b452] bg-[#df9a32]/12 border border-[#df9a32]/25 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider">
            <FaClock className="text-[10px]" /> Pending
          </span>
        );
      case "accepted":
      case "scheduled":
        return (
          <span className="flex items-center gap-1.5 text-[#e07b53] bg-[#c85a32]/14 border border-[#e07b53]/30 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider">
            <FaCalendarAlt className="text-[10px]" /> {status}
          </span>
        );
      case "completed":
        return (
          <span className="flex items-center gap-1.5 text-[#52c894] bg-[#34a876]/12 border border-[#34a876]/25 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider">
            <FaCheckCircle className="text-[10px]" /> Completed
          </span>
        );
      case "cancelled":
      case "rejected":
        return (
          <span className="flex items-center gap-1.5 text-[#ee7a83] bg-[#d95862]/12 border border-[#d95862]/25 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider">
            <FaBan className="text-[10px]" /> {status}
          </span>
        );
      default:
        return <span className="text-[#a8a298] text-xs uppercase">{status}</span>;
    }
  };

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="flex flex-col w-full mt-2">
          <div className="flex flex-col gap-1.5 w-full mb-8 fade-in">
            <h1 className="page-title">My Requests</h1>
            <p className="page-subtitle">
              Track your sent interview requests and join upcoming sessions.
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="glass-card p-14 rounded-3xl text-center flex flex-col items-center fade-in">
              <img
                src="/images/empty-interviews.svg"
                alt="No sent requests"
                className="w-44 h-36 object-contain mb-3 opacity-85"
                loading="lazy"
              />
              <h3 className="text-xl text-[#f5f2ec] font-semibold mb-1.5">
                No Requests Yet
              </h3>
              <p className="text-[14px] text-[#a8a298] mb-5">
                Browse mentors to schedule your first peer mock interview.
              </p>
              <button
                type="button"
                onClick={() => navigate("/interviewers-list")}
                className="btn-primary-brand px-6 py-2.5 rounded-xl font-semibold text-sm cursor-pointer"
              >
                Browse Interviewers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
              {requests.map((request) => (
                <div
                  key={request._id}
                  className="glass-card p-6 rounded-2xl hover:border-[#e07b53]/30 transition-all flex flex-col relative overflow-hidden hover-lift fade-in"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Avatar
                        src={request.interviewerId?.profilePicture}
                        name={request.interviewerId?.name || "Interviewer"}
                        className="w-12 h-12 rounded-full border border-[#f5f0e8]/10"
                        textClassName="text-sm font-bold"
                      />
                      <div className="min-w-0">
                        <p className="text-[10.5px] text-[#e07b53] font-bold uppercase tracking-wider mb-0.5">
                          Interviewer
                        </p>
                        <h3 className="text-[16.5px] font-bold text-[#f5f2ec] leading-tight truncate">
                          {request.interviewerId?.name || "Unknown User"}
                        </h3>
                      </div>
                    </div>
                    <div className="shrink-0">{getStatusBadge(request.status)}</div>
                  </div>

                  <div className="flex flex-col gap-2.5 mb-5 bg-[#141413]/70 p-4 rounded-xl border border-[#f5f0e8]/[0.06]">
                    <div className="flex justify-between items-center text-[13.5px]">
                      <span className="text-[#888278]">Category</span>
                      <span className="text-[#f5f2ec] font-medium">{request.category}</span>
                    </div>
                    <div className="flex justify-between items-center text-[13.5px]">
                      <span className="text-[#888278]">Date</span>
                      <span className="text-[#f5f2ec] font-medium">
                        {request.scheduledAt
                          ? new Date(request.scheduledAt).toLocaleString([], {
                              dateStyle: "short",
                              timeStyle: "short",
                            })
                          : "Pending schedule"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col gap-2.5">
                    {request.status === "scheduled" &&
                      (() => {
                        const scheduledTime = new Date(request.scheduledAt).getTime();
                        const isPastWindow = Date.now() > scheduledTime + 30 * 60 * 1000;

                        return isPastWindow ? (
                          <button
                            type="button"
                            disabled
                            className="w-full py-3 rounded-xl bg-[#d95862]/8 border border-[#d95862]/20 text-[#ee7a83]/70 font-medium cursor-not-allowed text-sm"
                          >
                            Interview Window Expired
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => navigate(`/interview-room/${request._id}`)}
                              className="w-full py-3 rounded-xl btn-primary-brand font-semibold flex items-center justify-center gap-2 text-sm cursor-pointer"
                            >
                              <FaVideo /> Join Interview Room
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancel(request._id)}
                              className="w-full py-2.5 rounded-xl bg-[#252320] hover:bg-[#d95862]/15 border border-[#f5f0e8]/[0.07] hover:border-[#d95862]/30 text-[#a8a298] hover:text-[#ee7a83] font-medium transition-all text-xs cursor-pointer"
                            >
                              Cancel Scheduled Interview
                            </button>
                          </>
                        );
                      })()}

                    {["pending", "accepted"].includes(request.status) && (
                      <button
                        type="button"
                        onClick={() => handleCancel(request._id)}
                        className="w-full py-2.5 rounded-xl bg-[#252320] hover:bg-[#d95862]/15 text-[#d4cfc6] hover:text-[#ee7a83] border border-[#f5f0e8]/[0.1] hover:border-[#d95862]/30 transition-all font-medium flex items-center justify-center gap-2 text-sm cursor-pointer"
                      >
                        <FaTimes className="text-xs" /> Cancel Request
                      </button>
                    )}

                    {["cancelled", "rejected", "completed"].includes(request.status) && (
                      <button
                        type="button"
                        disabled
                        className={`w-full py-2.5 rounded-xl font-medium cursor-not-allowed border capitalize text-sm ${
                          request.status === "completed"
                            ? "bg-[#34a876]/8 text-[#52c894]/70 border-[#34a876]/20"
                            : "bg-[#d95862]/8 text-[#ee7a83]/70 border-[#d95862]/20"
                        }`}
                      >
                        Interview {request.status}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default MyRequests;
