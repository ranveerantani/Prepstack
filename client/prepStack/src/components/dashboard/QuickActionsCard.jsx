import { FaUser, FaHistory, FaClock, FaUserTie } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import ActionItem from "./ActionItem";

function QuickActionsCard({ onToggleAvailability }) {
  const navigate = useNavigate();

  return (
    <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
      <h2 className="text-xl font-semibold mb-5 text-[#f5f2ec]">Quick Actions</h2>

      <div className="space-y-3 flex-1">
        <ActionItem
          icon={<FaUser />}
          title="My Profile"
          subtitle="View and edit profile"
          onClick={() => navigate("/profile")}
        />
        <ActionItem
          icon={<FaHistory />}
          title="Interview History"
          subtitle="View previous sessions"
          onClick={() => navigate("/history")}
        />
        <ActionItem
          icon={<FaClock />}
          title="Availability"
          subtitle="Toggle open status"
          onClick={onToggleAvailability}
        />
        <ActionItem
          icon={<FaUserTie />}
          title="Browse Interviewers"
          subtitle="Find peers & mentors"
          onClick={() => navigate("/interviewers-list")}
        />
      </div>
    </div>
  );
}

export default QuickActionsCard;
