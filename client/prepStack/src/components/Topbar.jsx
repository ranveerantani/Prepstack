import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBell,
  FaCommentDots,
  FaSignOutAlt,
  FaUser,
  FaPaperPlane,
  FaInbox,
  FaSearch,
} from "react-icons/fa";
import Logo from "./Logo";
import Avatar from "./ui/Avatar";
import { fetchWithAuth } from "../api/api";
import { useSocket } from "../context/SocketContext";

function Topbar({ user }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const socket = useSocket();

  useEffect(() => {
    async function fetchUnreadCount() {
      try {
        const data = await fetchWithAuth("/notifications");
        const unread = Array.isArray(data) ? data.filter((n) => !n.read).length : 0;
        setUnreadCount(unread);
      } catch (err) {
        console.error("Failed to fetch notifications for topbar:", err);
      }
    }
    fetchUnreadCount();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleNewNotification = () => setUnreadCount((prev) => prev + 1);
    socket.on("new-notification", handleNewNotification);
    return () => socket.off("new-notification", handleNewNotification);
  }, [socket]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        try {
          const data = await fetchWithAuth(
            `/users/search?query=${encodeURIComponent(searchQuery.trim())}`,
          );
          setSearchResults(data || []);
          setShowSearchResults(true);
        } catch (err) {
          console.error("Search failed:", err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
      }
    }, 280);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  async function handleLogout() {
    try {
      await fetchWithAuth("/logout", { method: "POST" });
    } catch {
      // Ignore logout network error and still redirect
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  function handleUserClick(userId) {
    setShowSearchResults(false);
    setSearchQuery("");
    navigate(`/interviewers/${userId}`);
  }

  return (
    <header className="h-16 border-b border-[#f5f0e8]/[0.07] bg-[#141413]/75 backdrop-blur-md px-6 lg:px-10 flex items-center justify-between gap-4 shrink-0 relative z-30">
      {/* Left: Logo + Search */}
      <div className="flex items-center gap-6 lg:gap-10 flex-1 min-w-0">
        <Logo />

        <div className="hidden md:flex relative items-center w-full max-w-xs" ref={searchRef}>
          <FaSearch className="absolute left-3.5 text-[#888278] text-[12px] pointer-events-none z-10" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchQuery.trim().length > 0) setShowSearchResults(true);
            }}
            placeholder="Search interviewers & peers..."
            aria-label="Search users"
            className="bg-[#1d1c19] border border-[#f5f0e8]/[0.09] rounded-full h-9 pl-9 pr-4 text-[13px] text-[#f5f2ec] placeholder-[#888278] outline-none w-full hover:border-[#f5f0e8]/[0.18] transition-colors focus:border-[#e07b53]/60 focus:ring-1 focus:ring-[#e07b53]/25"
          />

          {showSearchResults && (
            <div className="absolute top-full mt-2 left-0 w-full bg-[#1d1c19] border border-[#f5f0e8]/[0.12] rounded-xl shadow-[0_18px_40px_rgba(0,0,0,0.5)] py-1.5 z-50 flex flex-col max-h-[300px] overflow-y-auto ps-modal-enter">
              {isSearching ? (
                <div className="px-4 py-3 text-[12px] text-[#a8a298] text-center font-medium">
                  Searching...
                </div>
              ) : searchResults.length > 0 ? (
                searchResults.map((resultUser) => (
                  <button
                    key={resultUser._id}
                    type="button"
                    onClick={() => handleUserClick(resultUser._id)}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#f5f0e8]/[0.05] transition-colors text-left group cursor-pointer"
                  >
                    <Avatar
                      src={resultUser.profilePicture}
                      name={resultUser.name}
                      className="w-8 h-8 rounded-full border border-[#f5f0e8]/10"
                      textClassName="text-[10px] font-bold"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-[#f5f2ec] truncate group-hover:text-[#e07b53] transition-colors">
                        {resultUser.name}
                      </p>
                      <p className="text-[11px] text-[#888278] truncate capitalize">
                        {resultUser.role}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-[12px] text-[#888278] text-center font-medium">
                  No users found.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <IconButton
          label="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <FaBell className="text-[#a8a298] group-hover:text-[#f5f2ec] transition-colors text-[15px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-[#c85a32] text-white text-[9px] font-bold min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full border-2 border-[#141413]">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </IconButton>

        <IconButton label="Messages" onClick={() => navigate("/messages")}>
          <FaCommentDots className="text-[#a8a298] group-hover:text-[#f5f2ec] transition-colors text-[15px]" />
        </IconButton>

        <div className="w-px h-5 bg-[#f5f0e8]/[0.12] mx-1.5" />

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            className="flex items-center gap-2.5 pl-1 pr-2.5 py-1 rounded-xl hover:bg-[#f5f0e8]/[0.06] transition-colors group cursor-pointer"
          >
            <Avatar
              src={user?.profilePicture}
              name={user?.name || "Account"}
              className="w-8 h-8 rounded-full border border-[#f5f0e8]/15"
              textClassName="text-[11px] font-semibold"
            />
            <span className="hidden md:block text-[13px] font-medium text-[#d4cfc6] group-hover:text-[#f5f2ec] transition-colors max-w-[120px] truncate">
              {user?.name || "Account"}
            </span>
            <svg
              className={`text-[#888278] w-3 h-3 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-[#1d1c19] border border-[#f5f0e8]/[0.12] rounded-xl shadow-[0_18px_40px_rgba(0,0,0,0.5)] py-1.5 z-50 flex flex-col ps-modal-enter">
              <div className="px-4 py-2.5 border-b border-[#f5f0e8]/[0.07] mb-1">
                <p className="text-[13px] font-semibold text-[#f5f2ec] truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-[11px] text-[#888278] truncate">
                  {user?.email || ""}
                </p>
              </div>

              <DropdownItem
                icon={<FaUser className="text-[12px]" />}
                label="Profile"
                onClick={() => {
                  navigate("/profile");
                  setDropdownOpen(false);
                }}
              />
              <DropdownItem
                icon={<FaPaperPlane className="text-[12px]" />}
                label="My Requests"
                onClick={() => {
                  navigate("/my-requests");
                  setDropdownOpen(false);
                }}
              />
              <DropdownItem
                icon={<FaInbox className="text-[12px]" />}
                label="Received Requests"
                onClick={() => {
                  navigate("/received-requests");
                  setDropdownOpen(false);
                }}
              />

              <div className="my-1 border-t border-[#f5f0e8]/[0.07]" />

              <DropdownItem
                icon={<FaSignOutAlt className="text-[12px]" />}
                label="Log out"
                onClick={handleLogout}
                danger
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function IconButton({ children, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#f5f0e8]/[0.06] transition-colors relative cursor-pointer press-feedback"
    >
      {children}
    </button>
  );
}

function DropdownItem({ icon, label, onClick, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2 text-[13px] font-medium transition-colors text-left cursor-pointer
        ${
          danger
            ? "text-[#ee7a83] hover:bg-[#d95862]/12"
            : "text-[#d4cfc6] hover:text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.05]"
        }`}
    >
      <span className={danger ? "text-[#ee7a83]" : "text-[#888278]"}>{icon}</span>
      {label}
    </button>
  );
}

export default Topbar;
