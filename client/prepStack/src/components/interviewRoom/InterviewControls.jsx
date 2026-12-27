import React from "react";
import {
  FaMicrophone,
  FaMicrophoneSlash,
  FaVideo,
  FaVideoSlash,
  FaDesktop,
  FaStopCircle,
  FaPhoneSlash,
} from "react-icons/fa";

const InterviewControls = ({
  isMuted,
  toggleMute,
  isCameraOff,
  toggleCamera,
  isSharingScreen,
  shareScreen,
  stopScreenShare,
  handleEndInterview,
}) => {
  return (
    <div className="flex items-center justify-center gap-3 py-4 px-6">
      <div className="flex items-center gap-2.5 bg-[#f5f0e8]/[0.04] border border-[#f5f0e8]/[0.08] rounded-full px-2.5 py-2">
        <button
          type="button"
          onClick={toggleMute}
          title={isMuted ? "Unmute" : "Mute"}
          aria-label={isMuted ? "Unmute" : "Mute"}
          className={`w-11 h-11 rounded-full flex items-center justify-center text-[15px] transition-all active:scale-90 cursor-pointer ${
            isMuted
              ? "bg-[#d95862]/18 text-[#ee7a83] hover:bg-[#d95862]/28"
              : "bg-[#f5f0e8]/[0.07] text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.14]"
          }`}
        >
          {isMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
        </button>

        <button
          type="button"
          onClick={toggleCamera}
          title={isCameraOff ? "Turn camera on" : "Turn camera off"}
          aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
          className={`w-11 h-11 rounded-full flex items-center justify-center text-[15px] transition-all active:scale-90 cursor-pointer ${
            isCameraOff
              ? "bg-[#d95862]/18 text-[#ee7a83] hover:bg-[#d95862]/28"
              : "bg-[#f5f0e8]/[0.07] text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.14]"
          }`}
        >
          {isCameraOff ? <FaVideoSlash /> : <FaVideo />}
        </button>

        <button
          type="button"
          onClick={isSharingScreen ? stopScreenShare : shareScreen}
          title={isSharingScreen ? "Stop sharing" : "Share screen"}
          aria-label={isSharingScreen ? "Stop sharing" : "Share screen"}
          className={`w-11 h-11 rounded-full flex items-center justify-center text-[15px] transition-all active:scale-90 cursor-pointer ${
            isSharingScreen
              ? "bg-[#c85a32]/25 text-[#e07b53] hover:bg-[#c85a32]/35 shadow-[0_0_14px_rgba(200,90,50,0.35)]"
              : "bg-[#f5f0e8]/[0.07] text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.14]"
          }`}
        >
          {isSharingScreen ? <FaStopCircle /> : <FaDesktop />}
        </button>
      </div>

      <button
        type="button"
        onClick={handleEndInterview}
        title="End interview"
        className="h-11 px-6 rounded-full bg-[#c1414b] hover:bg-[#d95862] text-white font-bold text-[13px] flex items-center gap-2 shadow-[0_4px_18px_rgba(193,65,75,0.32)] transition-all active:scale-95 cursor-pointer"
      >
        <FaPhoneSlash className="text-[13px]" /> End
      </button>
    </div>
  );
};

export default InterviewControls;
