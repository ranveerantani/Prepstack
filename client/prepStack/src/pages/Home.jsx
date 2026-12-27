import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FaVideo,
  FaCode,
  FaStar,
  FaChartBar,
  FaLinkedinIn,
  FaTwitter,
  FaInstagram,
  FaArrowRight,
  FaUser,
  FaExchangeAlt,
  FaCalendarCheck,
  FaPlayCircle,
} from "react-icons/fa";
import { HiOutlineMoon, HiOutlineSun } from "react-icons/hi";
import { MdOutlineVideoCall, MdCode, MdOutlineFeedback } from "react-icons/md";
import { fetchWithAuth } from "../api/api";
import Avatar from "../components/ui/Avatar";

const Home = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState("dark");
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const isLight = theme === "light";

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await fetchWithAuth("/profile");
        setCurrentUser(data);
      } catch {
        setCurrentUser(null);
      } finally {
        setAuthChecked(true);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await fetchWithAuth("/logout", { method: "POST" });
    } catch {
      // ignore
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    navigate("/");
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div
      data-theme={theme}
      className="min-h-screen flex flex-col relative overflow-x-hidden transition-colors duration-300"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* Subtle warm editorial ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: isLight
            ? "radial-gradient(circle at 85% 10%, rgba(200,90,50,0.09) 0%, transparent 40%), radial-gradient(circle at 12% 85%, rgba(223,154,50,0.07) 0%, transparent 35%)"
            : "radial-gradient(circle at 85% 8%, rgba(200,90,50,0.16) 0%, transparent 40%), radial-gradient(circle at 10% 80%, rgba(223,154,50,0.1) 0%, transparent 34%)",
        }}
      />

      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: isLight
            ? "radial-gradient(circle, rgba(20,20,19,0.08) 1px, transparent 1px)"
            : "radial-gradient(circle, rgba(245,240,232,0.06) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* ═══════════════ NAVBAR ═══════════════ */}
      <header
        className="sticky top-0 z-50 w-full backdrop-blur-md transition-colors duration-200"
        style={{
          backgroundColor: isLight
            ? "rgba(247, 246, 242, 0.85)"
            : "rgba(17, 17, 16, 0.82)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="max-w-6xl mx-auto w-full px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 no-underline group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#d96b42] to-[#a8421e] flex items-center justify-center shadow-[0_6px_18px_rgba(184,74,36,0.3)] transition-transform duration-200 group-hover:scale-105">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.38" />
              <rect x="11" y="2" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.68" />
              <rect x="2" y="11" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.68" />
              <rect x="11" y="11" width="7" height="7" rx="1.6" fill="#F5F2EC" />
            </svg>
          </div>
          <span
            className="text-[19px] font-bold tracking-tight"
            style={{ color: "var(--text)", fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Prep<span style={{ color: "var(--primaryLight)" }}>Stack</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {[
            { name: "Home", path: "/" },
            { name: "Interviewers", path: "/interviewers-list" },
            { name: "Leaderboard", path: "/leaderboard" },
            { name: "Dashboard", path: "/dashboard" },
          ].map((item) => {
            const active = item.path === "/";
            return (
              <Link
                key={item.name}
                to={item.path}
                className="text-[14px] font-medium relative py-1 transition-colors"
                style={{ color: active ? "var(--primaryLight)" : "var(--muted)" }}
              >
                {item.name}
                {active && (
                  <span
                    className="absolute left-0 right-0 -bottom-1 h-[2px] rounded-full"
                    style={{ backgroundColor: "var(--primaryLight)" }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer press-feedback"
            style={{
              backgroundColor: "var(--surface)",
              border: "1px solid var(--border)",
              color: "var(--muted)",
            }}
          >
            {isLight ? <HiOutlineMoon size={16} /> : <HiOutlineSun size={16} />}
          </button>

          {!authChecked ? (
            <div className="w-40 h-9" />
          ) : currentUser ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full cursor-pointer transition-colors"
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                <Avatar
                  src={currentUser.profilePicture}
                  name={currentUser.name || "Account"}
                  className="w-7 h-7 rounded-full"
                  textClassName="text-[10px] font-bold"
                />
                <span
                  className="text-[13px] font-semibold max-w-[110px] truncate hidden sm:inline"
                  style={{ color: "var(--text)" }}
                >
                  {currentUser.name || "Account"}
                </span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl text-[13px] font-semibold cursor-pointer transition-colors"
                style={{
                  border: "1px solid rgba(217, 88, 98, 0.35)",
                  backgroundColor: "rgba(217, 88, 98, 0.1)",
                  color: "var(--danger-text)",
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="px-4 py-2 rounded-xl text-[13.5px] font-semibold cursor-pointer transition-colors"
                style={{
                  border: "1px solid var(--border-strong)",
                  backgroundColor: "var(--surface)",
                  color: "var(--text)",
                }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="px-4 py-2 rounded-xl text-[13.5px] font-semibold btn-primary-brand cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
        </div>
      </header>

      {/* ═══════════════ HERO ═══════════════ */}
      <main className="relative z-10 flex-1">
        <section className="max-w-6xl mx-auto px-6 lg:px-10 pt-16 pb-20 lg:pt-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-5 fade-in">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.08em] mb-6"
              style={{
                backgroundColor: "var(--primary-tint)",
                border: "1px solid var(--primary-border)",
                color: "var(--primaryLight)",
              }}
            >
              <span className="w-2 h-2 rounded-full bg-[#34a876] animate-pulse" />
              Peer-to-Peer Mock Interviews
            </div>

            <h1
              className="text-[40px] sm:text-[50px] lg:text-[54px] font-bold leading-[1.08] tracking-[-0.03em] mb-5"
              style={{ color: "var(--text)", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Practice for{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: isLight
                    ? "linear-gradient(120deg, #b5451f, #c87a1c)"
                    : "linear-gradient(120deg, #e07b53, #f0b452)",
                }}
              >
                real interviews
              </span>{" "}
              with real people.
            </h1>

            <p
              className="text-[16px] leading-relaxed mb-8 max-w-md"
              style={{ color: "var(--muted)" }}
            >
              Run live video sessions with a synchronized multi-language code editor, structured feedback, and honest mentor ratings.
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-9">
              <button
                type="button"
                onClick={() => navigate(currentUser ? "/dashboard" : "/signup")}
                className="btn-primary-brand inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-semibold text-[15px] cursor-pointer"
              >
                {currentUser ? "Go to Dashboard" : "Start Practicing"}
                <FaArrowRight size={13} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/interviewers-list")}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-[14.5px] cursor-pointer transition-colors hover-lift"
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--text)",
                }}
              >
                Browse Mentors
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {[
                { icon: <MdOutlineVideoCall size={16} color="#34a876" />, label: "Live WebRTC Video" },
                { icon: <MdCode size={16} color="#e07b53" />, label: "Synced Code Editor" },
                { icon: <MdOutlineFeedback size={15} color="#df9a32" />, label: "Instant Reviews" },
              ].map((pill) => (
                <span
                  key={pill.label}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12.5px] font-medium"
                  style={{
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {pill.icon}
                  {pill.label}
                </span>
              ))}
            </div>
          </div>

          {/* Right Editorial Studio Visual */}
          <div className="lg:col-span-7 fade-in stagger-1">
            <div
              className="relative rounded-3xl overflow-hidden p-2 shadow-[0_28px_70px_rgba(0,0,0,0.42)] hover-lift"
              style={{
                backgroundColor: isLight ? "#1d1c19" : "var(--surface)",
                border: "1px solid var(--border-strong)",
              }}
            >
              <img
                src="/images/hero-studio.svg"
                alt="PrepStack live mock interview room showing collaborative code editor, dual video tiles, and instant feedback card"
                className="w-full h-auto aspect-[16/10] object-cover rounded-2xl block"
              />
            </div>
          </div>
        </section>

        {/* ═══════════════ FEATURES ═══════════════ */}
        <section className="max-w-6xl mx-auto px-6 lg:px-10 py-14">
          <div className="flex items-center justify-center gap-5 mb-10">
            <span className="h-px flex-1 max-w-[90px]" style={{ backgroundColor: "var(--border-strong)" }} />
            <h2
              className="text-[22px] sm:text-[26px] font-bold tracking-tight"
              style={{ color: "var(--text)", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Built for focused practice
            </h2>
            <span className="h-px flex-1 max-w-[90px]" style={{ backgroundColor: "var(--border-strong)" }} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: <FaVideo />,
                title: "Live Interviews",
                sub: "Low-latency video, audio, and screen sharing.",
                bg: "rgba(52,168,118,0.14)",
                border: "rgba(52,168,118,0.28)",
                color: "var(--success-text)",
              },
              {
                icon: <FaCode />,
                title: "Collaborative Editor",
                sub: "Monaco editor with multi-language cloud execution.",
                bg: "var(--primary-tint)",
                border: "var(--primary-border)",
                color: "var(--primaryLight)",
              },
              {
                icon: <FaStar />,
                title: "Peer Feedback",
                sub: "Honest ratings and actionable review notes.",
                bg: "rgba(223,154,50,0.14)",
                border: "rgba(223,154,50,0.28)",
                color: "var(--warning-text)",
              },
              {
                icon: <FaChartBar />,
                title: "Progress Tracking",
                sub: "Full session history and community rankings.",
                bg: "rgba(127,151,158,0.16)",
                border: "rgba(127,151,158,0.3)",
                color: isLight ? "#445a61" : "#a8bfc6",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl p-6 text-center flex flex-col items-center hover-lift"
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center text-lg mb-4"
                  style={{
                    backgroundColor: f.bg,
                    border: `1px solid ${f.border}`,
                    color: f.color,
                  }}
                >
                  {f.icon}
                </div>
                <h3 className="text-[15px] font-bold mb-1.5" style={{ color: "var(--text)" }}>
                  {f.title}
                </h3>
                <p className="text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
                  {f.sub}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════ HOW IT WORKS ═══════════════ */}
        <section className="max-w-6xl mx-auto px-6 lg:px-10 pt-12 pb-24">
          <div className="flex items-center justify-center gap-5 mb-12">
            <span className="h-px flex-1 max-w-[90px]" style={{ backgroundColor: "var(--border-strong)" }} />
            <h2
              className="text-[22px] sm:text-[26px] font-bold tracking-tight"
              style={{ color: "var(--text)", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              How it works
            </h2>
            <span className="h-px flex-1 max-w-[90px]" style={{ backgroundColor: "var(--border-strong)" }} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: "01",
                label: "Create Account",
                sub: "Sign up as a candidate, interviewer, or switch roles anytime.",
                icon: <FaUser size={18} />,
                bg: "#b84a24",
              },
              {
                num: "02",
                label: "Pick Your Track",
                sub: "Filter mentors across Tech, Finance, HR, Marketing, and more.",
                icon: <FaExchangeAlt size={18} />,
                bg: "#2d8a62",
              },
              {
                num: "03",
                label: "Schedule a Slot",
                sub: "Send a request, lock in a time, and prep via direct messages.",
                icon: <FaCalendarCheck size={18} />,
                bg: "#a66d18",
              },
              {
                num: "04",
                label: "Run the Session",
                sub: "Join the live room, solve problems together, and exchange feedback.",
                icon: <FaPlayCircle size={18} />,
                bg: "#5b6e75",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl p-6 relative overflow-hidden hover-lift"
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                <span
                  className="text-[11px] font-mono font-semibold tracking-widest"
                  style={{ color: "var(--primaryLight)" }}
                >
                  {step.num}
                </span>
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white my-3.5 shadow-md"
                  style={{ backgroundColor: step.bg }}
                >
                  {step.icon}
                </div>
                <h3 className="text-[15.5px] font-bold mb-1.5" style={{ color: "var(--text)" }}>
                  {step.label}
                </h3>
                <p className="text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
                  {step.sub}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer
        className="relative z-10 px-6 lg:px-10 py-8"
        style={{
          backgroundColor: "var(--bg-deep)",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#d96b42] to-[#a8421e] flex items-center justify-center">
              <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.4" />
                <rect x="11" y="2" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.7" />
                <rect x="2" y="11" width="7" height="7" rx="1.6" fill="#F5F2EC" fillOpacity="0.7" />
                <rect x="11" y="11" width="7" height="7" rx="1.6" fill="#F5F2EC" />
              </svg>
            </div>
            <span className="text-[15px] font-bold" style={{ color: "var(--text)" }}>
              Prep<span style={{ color: "var(--primaryLight)" }}>Stack</span>
            </span>
          </div>

          <p className="text-[12px]" style={{ color: "var(--muted)" }}>
            © 2026 PrepStack · Peer-to-Peer Mock Interview Platform
          </p>

          <div className="flex items-center gap-2.5">
            {[FaLinkedinIn, FaPlayCircle, FaTwitter, FaInstagram].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  color: "var(--muted)",
                }}
              >
                <Icon size={13} />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
