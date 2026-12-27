import {
  FaVideo,
  FaStar,
  FaClock,
  FaChartLine,
  FaCalendarCheck,
} from "react-icons/fa";
import { calculateProfileCompletion } from "../../utils/profileCompletion";
import SmallStatCard from "./SmallStatCard";

function TopStats({
  user,
  historyCount,
  pendingRequestsCount = 0,
  upcomingInterviewsCount = 0,
}) {
  return (
    <div className="glass-card rounded-2xl min-h-[100px] w-full grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#f5f0e8]/[0.08] overflow-hidden">
      <SmallStatCard
        icon={<FaVideo />}
        value={historyCount}
        label="Interviews Completed"
      />
      <SmallStatCard
        icon={<FaStar />}
        value={user?.rating > 0 ? user.rating.toFixed(1) : "0.0"}
        label="Average Rating"
        accent="amber"
      />
      {user?.role === "interviewer" ? (
        <SmallStatCard
          icon={<FaClock />}
          value={pendingRequestsCount}
          label="Pending Requests"
        />
      ) : (
        <SmallStatCard
          icon={<FaCalendarCheck />}
          value={upcomingInterviewsCount}
          label="Upcoming Interviews"
        />
      )}
      <SmallStatCard
        icon={<FaChartLine />}
        value={`${calculateProfileCompletion(user)}%`}
        label="Profile Complete"
        accent="sage"
      />
    </div>
  );
}

export default TopStats;
