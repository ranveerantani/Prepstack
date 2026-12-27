import React, { useState, useEffect, useMemo } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import { FaBell, FaStar, FaCalendarCheck, FaCheckDouble } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { fetchWithAuth } from "../api/api";

const ICON_STYLES = {
  request: {
    icon: FaCalendarCheck,
    label: "Interview",
    color: "text-[#e07b53]",
    bg: "bg-[#c85a32]/15",
    border: "border-[#e07b53]/30",
  },
  review: {
    icon: FaStar,
    label: "Review",
    color: "text-[#f0b452]",
    bg: "bg-[#df9a32]/15",
    border: "border-[#df9a32]/30",
  },
  default: {
    icon: FaBell,
    label: null,
    color: "text-[#a8a298]",
    bg: "bg-[#f5f0e8]/[0.06]",
    border: "border-[#f5f0e8]/[0.1]",
  },
};

const getIconStyle = (type) => ICON_STYLES[type] || ICON_STYLES.default;

const NotificationSkeleton = () => (
  <div className="flex items-start gap-4 p-5 rounded-2xl bg-[#1d1c19]/70 border border-[#f5f0e8]/[0.07]">
    <div className="w-11 h-11 rounded-full ps-skeleton shrink-0" />
    <div className="flex-1 space-y-2 pt-1">
      <div className="h-3.5 w-1/3 ps-skeleton" />
      <div className="h-3 w-2/3 ps-skeleton" />
    </div>
  </div>
);

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await fetchWithAuth("/notifications");
      setNotifications(data || []);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetchWithAuth("/notifications/read-all", { method: "PUT" });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      try {
        await fetchWithAuth(`/notifications/${notif._id}/read`, { method: "PUT" });
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, read: true } : n)),
        );
      } catch (err) {
        console.error("Failed to mark as read:", err);
      }
    }
    if (notif.link) navigate(notif.link);
  };

  const timeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now - date) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);

    if (seconds < 60) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return "Yesterday";
    return `${days}d ago`;
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const visibleNotifications = useMemo(() => {
    if (filter === "unread") return notifications.filter((n) => !n.read);
    return notifications;
  }, [notifications, filter]);

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="w-full max-w-4xl mx-auto pt-2 pb-16">
          {/* Header */}
          <div className="flex justify-between items-start mb-8 gap-4 flex-wrap fade-in">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#c85a32]/15 border border-[#e07b53]/30 flex items-center justify-center shrink-0">
                <FaBell className="text-[18px] text-[#e07b53]" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1
                    className="text-[28px] font-bold text-[#f5f2ec] tracking-tight leading-none"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    Notifications
                  </h1>
                  {unreadCount > 0 && (
                    <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#e07b53] bg-[#c85a32]/15 border border-[#e07b53]/30 px-2.5 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e07b53]" />
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <p className="text-[#a8a298] text-[14px] mt-1">
                  Stay updated on your interviews and account activity.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className={`flex items-center gap-2 text-[13px] font-semibold px-4 py-2.5 rounded-xl border transition-colors shrink-0 ${
                unreadCount === 0
                  ? "text-[#888278] bg-[#1d1c19]/50 border-[#f5f0e8]/[0.06] cursor-not-allowed"
                  : "text-[#e07b53] hover:text-white bg-[#c85a32]/12 hover:bg-[#b84a24] border-[#e07b53]/30 cursor-pointer"
              }`}
            >
              <FaCheckDouble /> Mark all as read
            </button>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 mb-6 bg-[#1d1c19] border border-[#f5f0e8]/[0.08] rounded-xl p-1 w-fit">
            {[
              { key: "all", label: "All" },
              { key: "unread", label: `Unread${unreadCount ? ` (${unreadCount})` : ""}` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                  filter === tab.key
                    ? "bg-[#b84a24] text-white shadow-sm"
                    : "text-[#a8a298] hover:text-[#f5f2ec]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="flex flex-col gap-3.5">
            {isLoading ? (
              <>
                <NotificationSkeleton />
                <NotificationSkeleton />
                <NotificationSkeleton />
              </>
            ) : visibleNotifications.length === 0 ? (
              <div className="p-14 rounded-3xl text-center border border-[#f5f0e8]/[0.07] bg-[#1d1c19]/60 flex flex-col items-center">
                <img
                  src="/images/empty-interviews.svg"
                  alt="No notifications"
                  className="w-40 h-32 object-contain mb-3 opacity-80"
                  loading="lazy"
                />
                <h3 className="text-xl text-[#f5f2ec] font-semibold mb-1.5">
                  {filter === "unread" ? "Nothing unread" : "No notifications yet"}
                </h3>
                <p className="text-[14px] text-[#a8a298]">
                  {filter === "unread"
                    ? "You're all caught up!"
                    : "Interview and account updates will show up here."}
                </p>
              </div>
            ) : (
              visibleNotifications.map((notif) => {
                const style = getIconStyle(notif.type);
                const Icon = style.icon;
                return (
                  <div
                    key={notif._id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`relative flex items-start gap-4 p-5 pl-6 rounded-2xl border transition-all cursor-pointer group overflow-hidden hover-lift ${
                      notif.read
                        ? "bg-[#1d1c19]/70 border-[#f5f0e8]/[0.07] hover:bg-[#252320] hover:border-[#f5f0e8]/15"
                        : "bg-[#241f1b] border-[#e07b53]/35 hover:border-[#e07b53]/55"
                    }`}
                  >
                    {!notif.read && (
                      <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#c85a32]" />
                    )}

                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105 ${style.bg} ${style.border}`}
                    >
                      <Icon className={`text-[16px] ${style.color}`} />
                    </div>

                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex justify-between items-start mb-1 gap-4">
                        <div className="flex items-center gap-2 min-w-0">
                          <h3
                            className={`text-[15px] font-semibold truncate ${
                              notif.read ? "text-[#d4cfc6]" : "text-[#f5f2ec]"
                            }`}
                          >
                            {notif.title}
                          </h3>
                          {style.label && (
                            <span
                              className={`hidden sm:inline-block text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full shrink-0 ${style.bg} ${style.color} border ${style.border}`}
                            >
                              {style.label}
                            </span>
                          )}
                        </div>
                        <span className="text-[12px] text-[#888278] whitespace-nowrap shrink-0">
                          {timeAgo(notif.createdAt)}
                        </span>
                      </div>
                      <p
                        className={`text-[13.5px] leading-relaxed ${
                          notif.read ? "text-[#888278]" : "text-[#d4cfc6]"
                        }`}
                      >
                        {notif.message}
                      </p>
                    </div>

                    {!notif.read && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#e07b53] mt-2 shrink-0" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default Notifications;
