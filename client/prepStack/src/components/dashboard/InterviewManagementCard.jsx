import { FaUserTie, FaClipboardList, FaTrophy } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import ActionItem from "./ActionItem";

function InterviewManagementCard({ user }) {
  const navigate = useNavigate();

  const isInterviewer = user?.role === "interviewer";
  const requestsRoute = isInterviewer ? "/received-requests" : "/my-requests";
  const requestsTitle = isInterviewer ? "Received Requests" : "My Requests";

  return (
    <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
      <h2 className="text-xl font-semibold mb-5 text-[#f5f2ec]">Interview Management</h2>

      <div className="space-y-3 flex-1">
        <ActionItem
          icon={<FaUserTie />}
          title="Received Requests"
          subtitle="Manage incoming sessions"
          onClick={() => navigate("/received-requests")}
        />
        <ActionItem
          icon={<FaClipboardList />}
          title={requestsTitle}
          subtitle="Track request status"
          onClick={() => navigate(requestsRoute)}
        />
        <ActionItem
          icon={<FaTrophy />}
          title="Leaderboard"
          subtitle="Explore top mentors"
          onClick={() => navigate("/leaderboard")}
        />
      </div>
    </div>
  );
}

export default InterviewManagementCard;
