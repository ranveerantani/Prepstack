import { FaCalendarAlt, FaCheckCircle } from "react-icons/fa";
import Avatar from "../ui/Avatar";

function ProfileCard({ user }) {
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "Member";

  return (
    <div className="glass-card rounded-2xl p-7 h-full flex flex-col sm:flex-row items-center gap-6 hover-lift">
      {/* Avatar */}
      <div className="relative shrink-0">
        <Avatar
          src={user?.profilePicture}
          name={user?.name || "User"}
          className="w-24 h-24 rounded-2xl border-2 border-[#e07b53]/50 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
          textClassName="text-2xl font-bold"
        />
        <div
          title={user?.isAvailable !== false ? "Available" : "Unavailable"}
          className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-[3px] border-[#1d1c19] ${
            user?.isAvailable !== false ? "bg-[#34a876]" : "bg-[#d95862]"
          }`}
        />
      </div>

      {/* User Details */}
      <div className="flex-1 flex flex-col justify-center text-center sm:text-left min-w-0">
        <h2
          className="text-2xl font-bold tracking-tight text-[#f5f2ec] truncate"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {user?.name || "User"}
        </h2>

        <div className="flex items-center justify-center sm:justify-start gap-2 mt-1 min-w-0">
          <p className="text-[#a8a298] text-[13.5px] truncate">{user?.email}</p>
          <FaCheckCircle className="text-[#e07b53] text-xs shrink-0" />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <span className="inline-flex px-3.5 py-1 rounded-full bg-[#c85a32]/15 border border-[#e07b53]/25 text-[#e07b53] text-[11px] font-semibold uppercase tracking-wider">
            {user?.role || "Interviewee"}
          </span>

          <div className="flex items-center gap-1.5 text-[#888278] text-xs font-medium">
            <FaCalendarAlt className="text-[11px]" />
            <span>Joined {memberSince}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileCard;
