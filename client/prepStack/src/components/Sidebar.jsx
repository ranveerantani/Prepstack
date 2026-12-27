import {
  FaHome,
  FaThLarge,
  FaHistory,
  FaUserTie,
  FaTrophy,
  FaComments,
  FaUser,
  FaBars,
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useSocket } from "../context/SocketContext";

function Sidebar({ isOpen, toggleSidebar }) {
  const navigate = useNavigate();
  const location = useLocation();
  const socket = useSocket();
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = () => setHasUnreadMessages(true);
    socket.on("receive-direct-message", handleNewMessage);
    return () => socket.off("receive-direct-message", handleNewMessage);
  }, [socket]);

  return (
    <aside
      className={`glass-sidebar ${isOpen ? "w-[220px]" : "w-[78px]"} h-screen shrink-0 transition-[width] duration-250 ease-out flex flex-col border-r border-[#f5f0e8]/[0.07]`}
    >
      <div className={`h-20 flex items-center ${isOpen ? "px-5" : "justify-center"}`}>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
          className="w-11 h-11 glass-panel rounded-xl flex items-center justify-center hover:bg-[#f5f0e8]/[0.08] hover:border-[#e07b53]/30 transition-colors cursor-pointer"
        >
          <FaBars className="text-[#d4cfc6] text-[15px]" />
        </button>
      </div>

      <nav className={`pt-4 flex flex-col gap-1.5 ${isOpen ? "px-3" : "items-center"}`} aria-label="Main navigation">
        <SidebarButton
          icon={<FaHome />}
          text="Home"
          isOpen={isOpen}
          active={location.pathname === "/"}
          onClick={() => navigate("/")}
        />
        <SidebarButton
          icon={<FaThLarge />}
          text="Dashboard"
          isOpen={isOpen}
          active={location.pathname === "/dashboard"}
          onClick={() => navigate("/dashboard")}
        />
        <SidebarButton
          icon={<FaHistory />}
          text="History"
          isOpen={isOpen}
          active={location.pathname === "/history"}
          onClick={() => navigate("/history")}
        />
        <SidebarButton
          icon={<FaUserTie />}
          text="Interviewers"
          isOpen={isOpen}
          active={location.pathname === "/interviewers-list"}
          onClick={() => navigate("/interviewers-list")}
        />
        <SidebarButton
          icon={<FaTrophy />}
          text="Leaderboard"
          isOpen={isOpen}
          active={location.pathname === "/leaderboard"}
          onClick={() => navigate("/leaderboard")}
        />
        <SidebarButton
          icon={<FaComments />}
          text="Messages"
          isOpen={isOpen}
          active={location.pathname === "/messages"}
          hasBadge={hasUnreadMessages}
          onClick={() => {
            setHasUnreadMessages(false);
            navigate("/messages");
          }}
        />
        <SidebarButton
          icon={<FaUser />}
          text="Profile"
          isOpen={isOpen}
          active={location.pathname === "/profile"}
          onClick={() => navigate("/profile")}
        />
      </nav>
    </aside>
  );
}

function SidebarButton({
  icon,
  text,
  isOpen,
  active = false,
  onClick,
  hasBadge = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={!isOpen ? text : undefined}
      aria-current={active ? "page" : undefined}
      className={`relative h-11 transition-[background-color,color,border-color,transform] duration-150 flex items-center rounded-xl cursor-pointer press-feedback
        ${isOpen ? "w-full px-4 gap-3.5 justify-start" : "w-11 justify-center"}
        ${
          active
            ? "bg-[#c85a32]/18 text-[#f5f2ec] border border-[#e07b53]/30 shadow-[inset_0_1px_0_rgba(245,240,232,0.06)]"
            : "text-[#a8a298] border border-transparent hover:text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.05]"
        }`}
    >
      <span className={`text-[17px] shrink-0 ${active ? "text-[#e07b53]" : ""}`}>
        {icon}
      </span>
      {isOpen && (
        <span className="text-[14px] font-medium whitespace-nowrap truncate">
          {text}
        </span>
      )}

      {hasBadge && (
        <span
          className={`absolute rounded-full bg-[#e07b53] shadow-[0_0_8px_rgba(200,90,50,0.8)] animate-pulse
          ${isOpen ? "w-2 h-2 top-1/2 -translate-y-1/2 right-3.5" : "w-2.5 h-2.5 top-2 right-2 border-2 border-[#141413]"}`}
        />
      )}
    </button>
  );
}

export default Sidebar;
