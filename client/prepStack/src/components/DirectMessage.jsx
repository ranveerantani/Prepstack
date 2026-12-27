import React, { useState, useEffect, useRef } from "react";
import { fetchWithAuth } from "../api/api";
import Avatar from "./ui/Avatar";

const formatMessageTime = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const formatDayLabel = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { month: "long", day: "numeric" });
};

const MessageSkeleton = () => (
  <div className="flex flex-col gap-3 px-1 py-2">
    <div className="h-9 w-1/2 rounded-2xl ps-skeleton self-start" />
    <div className="h-9 w-2/5 rounded-2xl ps-skeleton self-end" />
    <div className="h-9 w-1/3 rounded-2xl ps-skeleton self-start" />
  </div>
);

const SendIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

const DirectMessage = ({ socket, currentUser, profileUserId, contact }) => {
  const [messages, setMessages] = useState([]);
  const [textInput, setTextInput] = useState("");
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const scrollAnchorRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoadingHistory(true);
      try {
        const data = await fetchWithAuth(`/messages/${profileUserId}`);
        setMessages(data);
      } catch (error) {
        console.error("Failed to load history", error);
      } finally {
        setIsLoadingHistory(false);
      }
    };
    if (profileUserId) fetchHistory();
  }, [profileUserId]);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMsg = (newMsg) => {
      if (newMsg.senderId === profileUserId || newMsg.receiverId === profileUserId) {
        setMessages((prev) => [...prev, newMsg]);
      }
    };

    socket.on("receive-direct-message", handleReceiveMsg);
    socket.on("message-sent-success", handleReceiveMsg);

    return () => {
      socket.off("receive-direct-message", handleReceiveMsg);
      socket.off("message-sent-success", handleReceiveMsg);
    };
  }, [socket, profileUserId]);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, profileUserId]);

  const sendDM = () => {
    if (!textInput.trim()) return;
    if (!socket || !currentUser) return;

    socket.emit("send-direct-message", {
      senderId: currentUser._id,
      receiverId: profileUserId,
      text: textInput,
    });
    setTextInput("");
  };

  const contactName = contact?.name || "this conversation";

  return (
    <div className="flex flex-col h-full w-full bg-transparent font-sans">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#161513] border-b border-[#f5f0e8]/[0.07] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            src={contact?.profilePicture}
            name={contact?.name || "User"}
            className="w-9 h-9 rounded-full border border-[#f5f0e8]/10"
            textClassName="text-[11px] font-bold"
          />
          <div className="min-w-0">
            <h3 className="text-[#f5f2ec] font-semibold text-[14px] truncate">
              {contact?.name || "Live Chat"}
            </h3>
            {contact?.role && (
              <p className="text-[#888278] text-[11.5px] capitalize truncate">
                {contact.role}
              </p>
            )}
          </div>
        </div>

        {typeof contact?.isOnline === "boolean" && (
          <div className="flex items-center gap-1.5 text-[11px] text-[#a8a298] shrink-0">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                contact.isOnline
                  ? "bg-[#52c894] shadow-[0_0_6px_rgba(52,168,118,0.8)]"
                  : "bg-[#888278]"
              }`}
            />
            {contact.isOnline ? "Online" : "Offline"}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col">
        {isLoadingHistory ? (
          <MessageSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-[#888278]">
            <img
              src="/images/empty-interviews.svg"
              alt="No messages yet"
              className="w-28 h-24 object-contain mb-3 opacity-80"
              loading="lazy"
            />
            <p className="text-[13.5px] font-medium text-[#d4cfc6]">
              No messages yet
            </p>
            <p className="text-[12px] text-[#888278] mt-1 max-w-[220px]">
              Say hello to {contactName} to start the conversation.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMine = msg.senderId === currentUser._id;
            const prevMsg = messages[index - 1];
            const nextMsg = messages[index + 1];
            const startsGroup = !prevMsg || prevMsg.senderId !== msg.senderId;
            const endsGroup = !nextMsg || nextMsg.senderId !== msg.senderId;
            const dayLabel = formatDayLabel(msg.createdAt);
            const prevDayLabel = formatDayLabel(prevMsg?.createdAt);
            const showDayDivider = dayLabel && dayLabel !== prevDayLabel;

            return (
              <React.Fragment key={msg._id || msg.id || index}>
                {showDayDivider && (
                  <div className="flex items-center gap-3 my-3">
                    <div className="flex-1 h-px bg-[#f5f0e8]/[0.07]" />
                    <span className="text-[11px] text-[#888278] shrink-0">
                      {dayLabel}
                    </span>
                    <div className="flex-1 h-px bg-[#f5f0e8]/[0.07]" />
                  </div>
                )}
                <div
                  className={`flex items-end gap-2 max-w-[75%] fade-in ${
                    isMine ? "self-end flex-row-reverse" : "self-start"
                  } ${startsGroup ? "mt-3" : "mt-0.5"}`}
                >
                  {!isMine && (
                    <div className="w-6 h-6 shrink-0">
                      {endsGroup && (
                        <Avatar
                          src={contact?.profilePicture}
                          name={contact?.name || "U"}
                          className="w-6 h-6 rounded-full"
                          textClassName="text-[9px] font-bold"
                        />
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div
                      className={`px-3.5 py-2 text-[13.5px] leading-snug break-words rounded-2xl ${
                        isMine
                          ? `bg-[#b84a24] text-white ${endsGroup ? "rounded-br-md" : ""}`
                          : `bg-[#252320] text-[#e8e3da] border border-[#f5f0e8]/[0.06] ${endsGroup ? "rounded-bl-md" : ""}`
                      }`}
                    >
                      {msg.text}
                    </div>
                    {endsGroup && formatMessageTime(msg.createdAt) && (
                      <p
                        className={`text-[10.5px] text-[#888278] mt-1 ${
                          isMine ? "text-right" : "text-left"
                        }`}
                      >
                        {formatMessageTime(msg.createdAt)}
                      </p>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
        <div ref={scrollAnchorRef} />
      </div>

      {/* Composer */}
      <div className="p-3 bg-[#161513] border-t border-[#f5f0e8]/[0.07] flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendDM()}
          placeholder="Type a message..."
          className="flex-1 bg-[#252320] border border-[#f5f0e8]/[0.1] rounded-full px-4 py-2.5 text-[13.5px] text-[#f5f2ec] placeholder:text-[#888278] focus:outline-none focus:ring-1 focus:ring-[#e07b53]/40 focus:border-[#e07b53]/60 transition-colors"
        />
        <button
          type="button"
          onClick={sendDM}
          disabled={!textInput.trim()}
          aria-label="Send message"
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all press-feedback ${
            textInput.trim()
              ? "bg-[#b84a24] text-white hover:bg-[#c9562e] cursor-pointer"
              : "bg-[#252320] text-[#6d675f] cursor-not-allowed"
          }`}
        >
          <SendIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default DirectMessage;
