import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { FaLock } from "react-icons/fa";
import Logo from "../components/Logo";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirmPassword) {
      return showToast("Passwords do not match", "error");
    }
    if (password.length < 6) {
      return showToast("Password must be at least 6 characters", "error");
    }

    try {
      setIsLoading(true);
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/reset-password/${token}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast(data.message, "success");
      navigate("/login");
    } catch (err) {
      showToast(err.message || "Failed to reset password", "error");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#111110] text-[#f5f2ec] px-4">
      <div className="mb-8">
        <Logo />
      </div>
      <div className="w-full max-w-md p-8 rounded-3xl bg-[#1d1c19] border border-[#f5f0e8]/[0.09] shadow-[0_24px_60px_rgba(0,0,0,0.45)] relative overflow-hidden fade-in">
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#34a876] via-[#df9a32] to-[#c85a32]" />
        <h2
          className="text-2xl font-bold mb-6 text-[#f5f2ec]"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Create New Password
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
            <FaLock className="text-[#888278] text-sm" />
            <input
              type="password"
              placeholder="New Password"
              className="bg-transparent outline-none flex-1 text-sm text-[#f5f2ec] placeholder-[#6d675f]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
            <FaLock className="text-[#888278] text-sm" />
            <input
              type="password"
              placeholder="Confirm New Password"
              className="bg-transparent outline-none flex-1 text-sm text-[#f5f2ec] placeholder-[#6d675f]"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="h-12 mt-2 rounded-xl bg-[#27825a] hover:bg-[#2d9668] text-white font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? "Updating..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
