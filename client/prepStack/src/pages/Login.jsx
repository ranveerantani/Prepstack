import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { FaEnvelope, FaLock, FaArrowLeft } from "react-icons/fa";
import Logo from "../components/Logo";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  async function handleLogin(e) {
    e.preventDefault();
    if (!email || !password) {
      showToast("Please fill in all fields", "error");
      return;
    }
    try {
      setIsLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message, "error");
        setIsLoading(false);
        return;
      }

      showToast("Welcome back!", "success");
      navigate("/dashboard");
    } catch {
      showToast("Failed to connect to server", "error");
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#111110] text-[#f5f2ec] relative overflow-hidden">
      {/* Left editorial visual panel */}
      <div className="hidden lg:flex relative flex-col justify-between p-12 border-r border-[#f5f0e8]/[0.07] overflow-hidden bg-[#141413]">
        <img
          src="/images/auth-workspace.svg"
          alt="Warm editorial PrepStack workspace illustration"
          className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
        />
        <div className="relative z-10">
          <Logo />
        </div>
        <div className="relative z-10 max-w-md bg-[#141413]/70 backdrop-blur-md p-6 rounded-2xl border border-[#f5f0e8]/[0.08]">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e07b53] mb-2">
            Peer-to-Peer Practice
          </p>
          <h2
            className="text-2xl font-bold text-[#f5f2ec] leading-snug mb-2"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Sharp feedback from real engineers & mentors.
          </h2>
          <p className="text-[13.5px] text-[#a8a298] leading-relaxed">
            Pair up for live video mock interviews with a collaborative editor, honest ratings, and structured progress tracking.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center items-center px-6 py-12 relative">
        <div className="w-full max-w-md fade-in">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[13px] text-[#a8a298] hover:text-[#e07b53] transition-colors mb-8"
          >
            <FaArrowLeft className="text-[11px]" /> Back to home
          </Link>

          <div className="relative rounded-3xl border border-[#f5f0e8]/[0.09] bg-[#1d1c19]/90 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] p-8 md:p-10 overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#b84a24] via-[#e07b53] to-[#df9a32]" />

            <div className="mb-8">
              <h1
                className="text-3xl font-bold tracking-tight text-[#f5f2ec]"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Welcome back
              </h1>
              <p className="text-[#a8a298] mt-1.5 text-[14.5px]">
                Sign in to continue to your PrepStack workspace
              </p>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <label htmlFor="login-email" className="block text-[11px] font-semibold uppercase tracking-wider text-[#a8a298] mb-2">
                  Email address
                </label>
                <div className="group flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
                  <FaEnvelope className="text-[#888278] group-focus-within:text-[#e07b53] transition-colors shrink-0 text-sm" />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    className="flex-1 bg-transparent outline-none text-[14.5px] text-[#f5f2ec] placeholder-[#6d675f]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="login-password" className="block text-[11px] font-semibold uppercase tracking-wider text-[#a8a298]">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-[#e07b53] hover:text-[#ea9573] transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="group flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
                  <FaLock className="text-[#888278] group-focus-within:text-[#e07b53] transition-colors shrink-0 text-sm" />
                  <input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    className="flex-1 bg-transparent outline-none text-[14.5px] text-[#f5f2ec] placeholder-[#6d675f]"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-xl btn-primary-brand font-semibold text-[15px] mt-3 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="text-center text-[#a8a298] mt-7 text-[14px]">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-[#e07b53] font-semibold hover:text-[#ea9573] transition-colors"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
