import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { FaEnvelope, FaArrowLeft } from "react-icons/fa";
import Logo from "../components/Logo";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) return showToast("Please enter your email", "error");

    try {
      setIsLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast(data.message, "success");
      setEmail("");
    } catch (err) {
      showToast(err.message || "Failed to connect", "error");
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
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#b84a24] via-[#e07b53] to-[#df9a32]" />
        <h2
          className="text-2xl font-bold mb-2 text-[#f5f2ec]"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Reset Password
        </h2>
        <p className="text-[#a8a298] mb-6 text-sm leading-relaxed">
          Enter your email address and we'll send you a link to reset your password.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
            <FaEnvelope className="text-[#888278] text-sm" />
            <input
              type="email"
              placeholder="Email address"
              className="bg-transparent outline-none flex-1 text-sm text-[#f5f2ec] placeholder-[#6d675f]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="h-12 rounded-xl btn-primary-brand font-semibold disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <Link
          to="/login"
          className="inline-flex items-center gap-2 mt-6 text-sm text-[#e07b53] hover:text-[#ea9573] transition-colors"
        >
          <FaArrowLeft className="text-xs" /> Back to Login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
