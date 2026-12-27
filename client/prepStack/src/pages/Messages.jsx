import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import DirectMessage from "../components/DirectMessage";
import Avatar from "../components/ui/Avatar";
import { useSocket } from "../context/SocketContext";
import { fetchWithAuth } from "../api/api";

const ROLE_STYLES = {
  interviewer: "bg-[#c85a32]/15 text-[#e07b53]",
  interviewee: "bg-[#34a876]/15 text-[#52c894]",
  candidate: "bg-[#34a876]/15 text-[#52c894]",
  default: "bg-[#f5f0e8]/10 text-[#a8a298]",
};

const getRoleStyle = (role) => {
  if (!role) return ROLE_STYLES.default;
  return ROLE_STYLES[role.toLowerCase()] || ROLE_STYLES.default;
};

const formatTimestamp = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  const diffDays = Math.round((now - date) / 86400000);
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "short" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

const ContactSkeleton = () => (
  <div className="flex items-center gap-3 p-4 border-b border-[#f5f0e8]/[0.05]">
    <div className="w-11 h-11 rounded-full ps-skeleton shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-2/3 ps-skeleton" />
      <div className="h-2.5 w-1/3 ps-skeleton" />
    </div>
  </div>
);

const Messages = () => {
  const socket = useSocket();
  const location = useLocation();
  const newContact = location.state?.newContact;

  const [currentUser, setCurrentUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const convData = await fetchWithAuth("/conversations");
        const userData = await fetchWithAuth("/profile");

        let updatedConvs = [...convData];
        if (newContact) {
          const exists = updatedConvs.find((c) => c._id === newContact._id);
          if (!exists) {
            updatedConvs = [newContact, ...updatedConvs];
          }
          setActiveContact(exists || newContact);
          setShowChatOnMobile(true);
        }

        setConversations(updatedConvs);
        setCurrentUser(userData);
      } catch (error) {
        console.error("Failed to load data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [newContact]);

  const filteredConversations = useMemo(() => {
    if (!query.trim()) return conversations;
    const q = query.trim().toLowerCase();
    return conversations.filter((c) => c.name?.toLowerCase().includes(q));
  }, [conversations, query]);

  const handleSelectContact = (contact) => {
    if (activeContact && activeContact._id === contact._id) {
      setActiveContact(null);
      setShowChatOnMobile(false);
    } else {
      setActiveContact(contact);
      setShowChatOnMobile(true);
    }
  };

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="w-full flex flex-col items-center min-h-[82vh] h-full pb-8">
          <div className="w-full max-w-6xl flex-1 flex flex-col">
            <div className="mb-6 mt-1 fade-in">
              <h1
                className="text-[28px] font-bold text-[#f5f2ec] tracking-tight"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Inbox
              </h1>
              <p className="text-[#a8a298] text-[13.5px] mt-1">
                Direct messages with your interviewers and candidates
              </p>
            </div>

            <div className="flex-1 flex bg-[#1d1c19] border border-[#f5f0e8]/[0.09] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
              {/* LEFT PANE */}
              <div
                className={`w-full sm:w-[320px] sm:flex border-r border-[#f5f0e8]/[0.08] flex-col bg-[#161513] ${
                  showChatOnMobile ? "hidden" : "flex"
                }`}
              >
                <div className="p-4 border-b border-[#f5f0e8]/[0.07] space-y-3">
                  <h2 className="text-[#f5f2ec] font-semibold text-[14.5px]">
                    Recent Conversations
                  </h2>
                  <div className="flex items-center gap-2 bg-[#252320] border border-[#f5f0e8]/[0.08] rounded-xl px-3 py-2 focus-within:ring-1 focus-within:ring-[#e07b53]/40 focus-within:border-[#e07b53]/60 transition-colors">
                    <svg
                      className="w-4 h-4 text-[#888278] shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                      />
                    </svg>
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search conversations"
                      className="flex-1 min-w-0 bg-transparent text-[13px] text-[#f5f2ec] placeholder:text-[#888278] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {isLoading ? (
                    <div>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <ContactSkeleton key={i} />
                      ))}
                    </div>
                  ) : filteredConversations.length === 0 ? (
                    <div className="flex flex-col items-center text-center px-6 py-12">
                      <img
                        src="/images/empty-interviews.svg"
                        alt="No conversations"
                        className="w-32 h-24 object-contain mb-3 opacity-75"
                        loading="lazy"
                      />
                      <p className="text-[#d4cfc6] text-[14px] font-medium">
                        {query ? "No matches" : "No messages yet"}
                      </p>
                      <p className="text-[#888278] text-[12px] mt-1 max-w-[200px]">
                        {query
                          ? "Try a different name."
                          : "Conversations with interviewers will appear here."}
                      </p>
                    </div>
                  ) : (
                    filteredConversations.map((contact) => {
                      const isActive = activeContact?._id === contact._id;
                      const timestamp = formatTimestamp(
                        contact.lastMessage?.createdAt || contact.updatedAt,
                      );
                      return (
                        <button
                          key={contact._id}
                          type="button"
                          onClick={() => handleSelectContact(contact)}
                          className={`w-full flex items-center gap-3 p-4 border-b border-[#f5f0e8]/[0.04] transition-all text-left cursor-pointer ${
                            isActive
                              ? "bg-[#c85a32]/15 border-l-4 border-l-[#c85a32]"
                              : "hover:bg-[#f5f0e8]/[0.03] border-l-4 border-l-transparent"
                          }`}
                        >
                          <div className="relative shrink-0">
                            <Avatar
                              src={contact.profilePicture}
                              name={contact.name}
                              className="w-11 h-11 rounded-full border border-[#f5f0e8]/10"
                              textClassName="text-xs font-bold"
                            />
                            {contact.isOnline && (
                              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#34a876] border-2 border-[#161513]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[#f5f2ec] font-medium text-[14.5px] truncate">
                                {contact.name}
                              </p>
                              {timestamp && (
                                <span className="text-[#888278] text-[11px] shrink-0 tabular-nums">
                                  {timestamp}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-2 mt-1">
                              {contact.lastMessage?.text ? (
                                <p className="text-[#a8a298] text-[12.5px] truncate">
                                  {contact.lastMessage.text}
                                </p>
                              ) : (
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium capitalize ${getRoleStyle(
                                    contact.role,
                                  )}`}
                                >
                                  {contact.role || "User"}
                                </span>
                              )}
                              {contact.unreadCount > 0 && (
                                <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-[#c85a32] text-white text-[10px] font-semibold flex items-center justify-center">
                                  {contact.unreadCount > 9 ? "9+" : contact.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* RIGHT PANE */}
              <div
                className={`flex-1 bg-[#181715] flex-col relative ${
                  showChatOnMobile ? "flex" : "hidden sm:flex"
                }`}
              >
                {activeContact && currentUser ? (
                  <div className="absolute inset-0 flex flex-col">
                    <button
                      type="button"
                      onClick={() => setShowChatOnMobile(false)}
                      className="sm:hidden flex items-center gap-2 px-4 py-3 border-b border-[#f5f0e8]/[0.07] text-[#a8a298] text-[13px] shrink-0"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                      </svg>
                      Back to conversations
                    </button>
                    <div className="flex-1 min-h-0">
                      <DirectMessage
                        socket={socket}
                        currentUser={currentUser}
                        profileUserId={activeContact._id}
                        contact={activeContact}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-[#888278] px-6">
                    <img
                      src="/images/empty-interviews.svg"
                      alt="Select a conversation"
                      className="w-44 h-36 object-contain mb-3 opacity-80"
                      loading="lazy"
                    />
                    <p className="font-semibold text-[15px] text-[#d4cfc6] text-center">
                      Select a conversation to start messaging
                    </p>
                    <p className="text-[#888278] text-[13px] mt-1 text-center max-w-[260px]">
                      Pick someone from the list to coordinate your next mock interview.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default Messages;
