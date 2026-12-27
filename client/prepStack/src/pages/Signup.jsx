import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CATEGORIES } from "../constants/appConstants";
import { useToast } from "../context/ToastContext";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaChevronDown,
  FaUserGraduate,
  FaUserTie,
  FaArrowLeft,
} from "react-icons/fa";
import Logo from "../components/Logo";

const Signup = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "interviewee",
    category: "",
  });

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSignup(e) {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      showToast("Please fill in all required fields", "error");
      return;
    }

    if (formData.role === "interviewer" && !formData.category) {
      showToast("Please select a category for your interviewer profile", "error");
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message, "error");
        setIsLoading(false);
        return;
      }

      showToast("Account created successfully! Please log in.", "success");
      navigate("/login");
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
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#52c894] mb-2">
            Start Practicing Today
          </p>
          <h2
            className="text-2xl font-bold text-[#f5f2ec] leading-snug mb-2"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Join as a candidate, mentor, or both.
          </h2>
          <p className="text-[13.5px] text-[#a8a298] leading-relaxed">
            Switch between Interviewee and Interviewer roles anytime from your dashboard. Build confidence through structured mock sessions.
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
            className="inline-flex items-center gap-2 text-[13px] text-[#a8a298] hover:text-[#e07b53] transition-colors mb-6"
          >
            <FaArrowLeft className="text-[11px]" /> Back to home
          </Link>

          <div className="relative rounded-3xl border border-[#f5f0e8]/[0.09] bg-[#1d1c19]/90 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] p-8 md:p-10 overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#34a876] via-[#df9a32] to-[#c85a32]" />

            <div className="mb-7">
              <h1
                className="text-3xl font-bold tracking-tight text-[#f5f2ec]"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Create account
              </h1>
              <p className="text-[#a8a298] mt-1.5 text-[14.5px]">
                Join PrepStack and sharpen your interview skills
              </p>
            </div>

            <form onSubmit={handleSignup} className="flex flex-col gap-4">
              <div>
                <label htmlFor="signup-name" className="block text-[11px] font-semibold uppercase tracking-wider text-[#a8a298] mb-1.5">
                  Full name
                </label>
                <div className="group flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
                  <FaUser className="text-[#888278] group-focus-within:text-[#e07b53] transition-colors shrink-0 text-sm" />
                  <input
                    id="signup-name"
                    type="text"
                    name="name"
                    placeholder="Priya Nair"
                    className="flex-1 bg-transparent outline-none text-[14.5px] text-[#f5f2ec] placeholder-[#6d675f]"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-[11px] font-semibold uppercase tracking-wider text-[#a8a298] mb-1.5">
                  Email address
                </label>
                <div className="group flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
                  <FaEnvelope className="text-[#888278] group-focus-within:text-[#e07b53] transition-colors shrink-0 text-sm" />
                  <input
                    id="signup-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    className="flex-1 bg-transparent outline-none text-[14.5px] text-[#f5f2ec] placeholder-[#6d675f]"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-[11px] font-semibold uppercase tracking-wider text-[#a8a298] mb-1.5">
                  Password
                </label>
                <div className="group flex items-center gap-3 h-12 px-4 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] focus-within:border-[#e07b53]/70 focus-within:ring-2 focus-within:ring-[#e07b53]/15 transition-all">
                  <FaLock className="text-[#888278] group-focus-within:text-[#e07b53] transition-colors shrink-0 text-sm" />
                  <input
                    id="signup-password"
                    type="password"
                    name="password"
                    placeholder="Create a strong password"
                    className="flex-1 bg-transparent outline-none text-[14.5px] text-[#f5f2ec] placeholder-[#6d675f]"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Role Toggle */}
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#a8a298] mb-1.5">
                  Primary role
                </span>
                <div className="flex bg-[#141413] p-1 rounded-xl border border-[#f5f0e8]/[0.1] gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, role: "interviewee", category: "" })
                    }
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                      formData.role === "interviewee"
                        ? "bg-[#b84a24] text-white shadow-sm"
                        : "text-[#a8a298] hover:text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.04]"
                    }`}
                  >
                    <FaUserGraduate className="text-xs" />
                    Interviewee
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: "interviewer" })}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                      formData.role === "interviewer"
                        ? "bg-[#b84a24] text-white shadow-sm"
                        : "text-[#a8a298] hover:text-[#f5f2ec] hover:bg-[#f5f0e8]/[0.04]"
                    }`}
                  >
                    <FaUserTie className="text-xs" />
                    Interviewer
                  </button>
                </div>
              </div>

              {formData.role === "interviewer" && (
                <div className="relative fade-in">
                  <label htmlFor="signup-category" className="block text-[11px] font-semibold uppercase tracking-wider text-[#a8a298] mb-1.5">
                    Area of expertise
                  </label>
                  <select
                    id="signup-category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="appearance-none w-full h-12 px-4 pr-10 rounded-xl bg-[#141413] border border-[#f5f0e8]/[0.1] text-[14.5px] text-[#f5f2ec] outline-none focus:border-[#e07b53]/70 focus:ring-2 focus:ring-[#e07b53]/15 transition-all cursor-pointer"
                  >
                    <option value="" className="bg-[#1d1c19] text-[#888278]">
                      Select your expertise...
                    </option>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category} className="bg-[#1d1c19]">
                        {category}
                      </option>
                    ))}
                  </select>
                  <FaChevronDown className="absolute right-4 bottom-4 text-[#888278] text-xs pointer-events-none" />
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-xl btn-primary-brand font-semibold text-[15px] mt-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="text-center text-[#a8a298] mt-7 text-[14px]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#e07b53] font-semibold hover:text-[#ea9573] transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
