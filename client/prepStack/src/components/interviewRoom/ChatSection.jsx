import React, { useRef, useEffect } from "react";
import { FaPaperPlane, FaCommentDots } from "react-icons/fa";

const ChatSection = ({
  messages,
  messageInput,
  setMessageInput,
  handleSendMessage,
}) => {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#181715]">
      <div className="px-4 py-2.5 border-b border-[#f5f0e8]/[0.07] flex items-center gap-2">
        <FaCommentDots className="text-[#888278] text-[11px]" />
        <span className="text-[11px] font-bold text-[#888278] uppercase tracking-wider">
          Session Chat
        </span>
        {messages.length > 0 && (
          <span className="ml-auto text-[10px] font-semibold text-[#a8a298] bg-[#f5f0e8]/[0.07] rounded-full px-2 py-0.5">
            {messages.length}
          </span>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-center px-6">
            <FaCommentDots className="text-[#6d675f] text-2xl" />
            <p className="text-[#a8a298] text-[13px]">
              No messages yet. Say hello to get started.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.sender === "me";
            return (
              <div
                key={index}
                className={`flex items-end gap-2 iv-msg-in ${isMe ? "flex-row-reverse" : ""}`}
              >
                <span
                  className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isMe
                      ? "bg-[#c85a32]/20 text-[#e07b53]"
                      : "bg-[#f5f0e8]/10 text-[#d4cfc6]"
                  }`}
                >
                  {isMe ? "Y" : "P"}
                </span>
                <div
                  className={`px-3.5 py-2 rounded-2xl max-w-[78%] text-[13.5px] leading-relaxed break-words ${
                    isMe
                      ? "bg-[#b84a24] text-white rounded-br-md"
                      : "bg-[#252320] text-[#e8e3da] border border-[#f5f0e8]/[0.06] rounded-bl-md"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-3 bg-[#1d1c19] border-t border-[#f5f0e8]/[0.07]">
        <div className="flex items-end gap-2">
          <textarea
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message…"
            className="flex-1 bg-[#141413] border border-[#f5f0e8]/10 rounded-xl px-3.5 py-2.5 text-[13.5px] text-[#f5f2ec] placeholder:text-[#6d675f] focus:border-[#e07b53]/65 focus:ring-1 focus:ring-[#e07b53]/25 outline-none resize-none min-h-[42px] max-h-[110px] transition-colors"
            rows="1"
          />
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!messageInput.trim()}
            aria-label="Send message"
            className="w-10 h-10 shrink-0 rounded-xl bg-[#b84a24] hover:bg-[#c9562e] disabled:bg-[#252320] disabled:text-[#6d675f] text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
          >
            <FaPaperPlane className="text-[13px]" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSection;
