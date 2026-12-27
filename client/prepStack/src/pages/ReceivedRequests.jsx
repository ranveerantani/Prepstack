import React, { useEffect, useState } from "react";
import { fetchWithAuth } from "../api/api";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import { useToast } from "../context/ToastContext";
import {
  FaCalendarAlt,
  FaCheck,
  FaTimes,
  FaVideo,
  FaEnvelope,
  FaUserGraduate,
  FaClock,
  FaCalendarCheck,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const ReceivedRequests = () => {
  const [requests, setRequests] = useState([]);
  const [selectedInterviewId, setSelectedInterviewId] = useState(null);
  const [scheduledDateTime, setScheduledDateTime] = useState("");
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    async function getReceiveRequests() {
      try {
        const data = await fetchWithAuth("/interview/received");
        setRequests(data.requests || []);
      } catch (err) {
        showToast(err.message, "error");
      }
    }
    getReceiveRequests();
  }, [showToast]);

  async function handleStatusUpdate(interviewId, status) {
    try {
      await fetchWithAuth(`/interview/${interviewId}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setRequests((prev) =>
        prev.map((r) => (r._id === interviewId ? { ...r, status } : r)),
      );
      showToast(
        `Request ${status} successfully!`,
        status === "accepted" ? "success" : "warning",
      );
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  function openScheduleForm(interviewId) {
    if (selectedInterviewId === interviewId) {
      setSelectedInterviewId(null);
    } else {
      setSelectedInterviewId(interviewId);
      setScheduledDateTime("");
    }
  }

  async function handleScheduleSubmit() {
    if (!scheduledDateTime) {
      showToast("Please select a date and time to schedule.", "error");
      return;
    }

    try {
      const data = await fetchWithAuth(
        `/interview/${selectedInterviewId}/schedule`,
        {
          method: "PUT",
          body: JSON.stringify({ scheduledAt: scheduledDateTime }),
        },
      );

      setRequests((prev) =>
        prev.map((r) =>
          r._id === selectedInterviewId
            ? {
                ...r,
                scheduledAt: data.interview.scheduledAt,
                status: data.interview.status,
              }
            : r,
        ),
      );
      showToast("Interview scheduled successfully!", "success");
      setSelectedInterviewId(null);
      setScheduledDateTime("");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleCancel(interviewId) {
    try {
      await fetchWithAuth(`/interview/${interviewId}/cancel`, { method: "PUT" });
      setRequests((prev) =>
        prev.map((r) => (r._id === interviewId ? { ...r, status: "cancelled" } : r)),
      );
      showToast("Interview cancelled.", "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="text-[#f0b452] bg-[#df9a32]/12 border border-[#df9a32]/25 px-2.5 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider">
            Pending
          </span>
        );
      case "accepted":
        return (
          <span className="text-[#e07b53] bg-[#c85a32]/14 border border-[#e07b53]/30 px-2.5 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider">
            Needs Slot
          </span>
        );
      case "scheduled":
        return (
          <span className="text-[#52c894] bg-[#34a876]/12 border border-[#34a876]/25 px-2.5 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider">
            Scheduled
          </span>
        );
      case "cancelled":
      case "rejected":
        return (
          <span className="text-[#ee7a83] bg-[#d95862]/12 border border-[#d95862]/25 px-2.5 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider">
            {status}
          </span>
        );
      default:
        return (
          <span className="text-[#a8a298] bg-[#f5f0e8]/[0.06] px-2.5 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider">
            {status}
          </span>
        );
    }
  };

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="flex flex-col w-full mt-2">
          <div className="flex flex-col gap-1.5 w-full mb-8 fade-in">
            <h1 className="page-title">Received Requests</h1>
            <p className="page-subtitle">
              Manage incoming requests from candidates wanting to interview with you.
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="glass-card p-14 rounded-3xl text-center flex flex-col items-center fade-in">
              <img
                src="/images/empty-interviews.svg"
                alt="No received requests"
                className="w-44 h-36 object-contain mb-3 opacity-85"
                loading="lazy"
              />
              <h3 className="text-xl text-[#f5f2ec] font-semibold mb-1.5">
                Inbox Empty
              </h3>
              <p className="text-[14px] text-[#a8a298]">
                You don't have any incoming interview requests right now.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5 w-full">
              {requests.map((request) => (
                <div
                  key={request._id}
                  className="glass-card p-6 rounded-2xl hover:border-[#e07b53]/30 transition-all flex flex-col hover-lift fade-in"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Avatar
                        src={request.intervieweeId?.profilePicture}
                        name={request.intervieweeId?.name || "Candidate"}
                        className="w-12 h-12 rounded-full border border-[#f5f0e8]/10"
                        textClassName="text-sm font-bold"
                      />
                      <div className="min-w-0">
                        <h3 className="text-[16.5px] font-bold text-[#f5f2ec] leading-tight truncate">
                          {request.intervieweeId?.name || "Unknown Candidate"}
                        </h3>
                        <p className="text-[12px] text-[#a8a298] flex items-center gap-1.5 truncate mt-0.5">
                          <FaEnvelope className="text-[#888278] shrink-0 text-[10px]" />
                          <span className="truncate">{request.intervieweeId?.email}</span>
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0">{getStatusBadge(request.status)}</div>
                  </div>

                  <div className="flex flex-col gap-3 mb-5 bg-[#141413]/70 p-4 rounded-xl border border-[#f5f0e8]/[0.06]">
                    <div className="flex items-center gap-3 text-[13.5px]">
                      <div className="w-8 h-8 rounded-lg bg-[#c85a32]/15 flex items-center justify-center text-[#e07b53] shrink-0">
                        <FaUserGraduate className="text-sm" />
                      </div>
                      <div>
                        <p className="text-[10.5px] text-[#888278] uppercase tracking-wide">
                          Category
                        </p>
                        <p className="text-[#f5f2ec] font-medium">{request.category}</p>
                      </div>
                    </div>

                    {request.scheduledAt ? (
                      <div className="flex items-center gap-3 text-[13.5px]">
                        <div className="w-8 h-8 rounded-lg bg-[#34a876]/15 flex items-center justify-center text-[#52c894] shrink-0">
                          <FaCalendarCheck className="text-sm" />
                        </div>
                        <div>
                          <p className="text-[10.5px] text-[#888278] uppercase tracking-wide">
                            Scheduled For
                          </p>
                          <p className="text-[#f5f2ec] font-medium">
                            {new Date(request.scheduledAt).toLocaleString([], {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 text-[13.5px]">
                        <div className="w-8 h-8 rounded-lg bg-[#f5f0e8]/[0.05] flex items-center justify-center text-[#a8a298] shrink-0">
                          <FaClock className="text-sm" />
                        </div>
                        <div>
                          <p className="text-[10.5px] text-[#888278] uppercase tracking-wide">
                            Requested On
                          </p>
                          <p className="text-[#d4cfc6]">
                            {new Date(request.requestedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-auto flex flex-col gap-2.5">
                    {request.status === "pending" && (
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(request._id, "accepted")}
                          className="flex-1 py-2.5 rounded-xl btn-primary-brand font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FaCheck className="text-xs" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(request._id, "rejected")}
                          className="flex-1 py-2.5 rounded-xl bg-[#252320] hover:bg-[#d95862]/15 border border-[#f5f0e8]/[0.1] hover:border-[#d95862]/30 text-[#d4cfc6] hover:text-[#ee7a83] font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FaTimes className="text-xs" /> Reject
                        </button>
                      </div>
                    )}

                    {request.status === "accepted" &&
                      selectedInterviewId !== request._id && (
                        <button
                          type="button"
                          onClick={() => openScheduleForm(request._id)}
                          className="w-full py-2.5 rounded-xl bg-[#34a876]/15 hover:bg-[#34a876]/25 border border-[#34a876]/30 text-[#52c894] font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FaCalendarAlt className="text-xs" /> Schedule Interview
                        </button>
                      )}

                    {selectedInterviewId === request._id && (
                      <div className="flex flex-col gap-2.5 bg-[#141413] p-4 rounded-xl border border-[#f5f0e8]/[0.1] fade-in">
                        <label className="text-[12px] text-[#a8a298] font-medium">
                          Select Date & Time
                        </label>
                        <input
                          type="datetime-local"
                          className="w-full bg-[#1d1c19] border border-[#f5f0e8]/[0.12] rounded-lg p-2.5 text-sm text-[#f5f2ec] outline-none focus:border-[#e07b53]/70 [color-scheme:dark]"
                          value={scheduledDateTime}
                          onChange={(e) => setScheduledDateTime(e.target.value)}
                        />
                        <div className="flex gap-2 mt-1">
                          <button
                            type="button"
                            onClick={() => openScheduleForm(request._id)}
                            className="flex-1 py-2 rounded-lg bg-[#252320] hover:bg-[#2c2925] text-[#d4cfc6] transition-colors text-xs font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleScheduleSubmit}
                            className="flex-1 py-2 rounded-lg bg-[#27825a] hover:bg-[#2d9668] text-white font-semibold transition-colors text-xs cursor-pointer"
                          >
                            Confirm Time
                          </button>
                        </div>
                      </div>
                    )}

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

                    {["cancelled", "rejected", "completed"].includes(request.status) && (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 rounded-xl bg-[#252320]/60 border border-[#f5f0e8]/[0.06] text-[#888278] font-medium cursor-not-allowed capitalize text-sm"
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

export default ReceivedRequests;
