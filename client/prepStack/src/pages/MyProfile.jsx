import React, { useEffect, useState } from "react";
import { fetchWithAuth } from "../api/api";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import { useToast } from "../context/ToastContext";
import {
  FaEnvelope,
  FaGithub,
  FaLinkedin,
  FaBriefcase,
  FaStar,
  FaEdit,
  FaKey,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

const StatPill = ({ label, value, color, icon }) => (
  <div className="flex items-center justify-between py-3 border-b border-[#f5f0e8]/[0.06] last:border-b-0">
    <span className="text-[13px] text-[#a8a298] font-medium">{label}</span>
    <span
      className="flex items-center gap-1.5 text-[13.5px] font-bold"
      style={{ color: color || "#f5f2ec" }}
    >
      {icon}
      {value}
    </span>
  </div>
);

const MyProfile = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    async function getProfile() {
      try {
        const data = await fetchWithAuth("/profile");
        setUser(data);
      } catch (err) {
        showToast(err.message || "Failed to load profile", "error");
      }
    }
    getProfile();
  }, [showToast]);

  if (!user) {
    return (
      <DashboardLayout>
        <DashboardContainer>
          <div className="flex flex-col items-center justify-center h-[45vh] gap-4">
            <div className="ps-spinner" />
            <p className="text-[#a8a298] text-sm">Loading profile…</p>
          </div>
        </DashboardContainer>
      </DashboardLayout>
    );
  }

  const isInterviewer = user.role === "interviewer";
  const isIncompleteInterviewer =
    isInterviewer && (!user.category || !user.skills || user.skills.length === 0);

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="flex flex-col w-full max-w-5xl mx-auto gap-5 pb-14 pt-1">
          {/* Header */}
          <div className="fade-in">
            <h1 className="page-title">My Profile</h1>
            <p className="page-subtitle">
              Manage your personal information and platform settings.
            </p>
          </div>

          {/* Incomplete Banner */}
          {isIncompleteInterviewer && (
            <div className="bg-[#df9a32]/10 border border-[#df9a32]/30 rounded-2xl p-4 px-5 flex items-center justify-between gap-4 flex-wrap fade-in">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#df9a32]/18 flex items-center justify-center text-[#f0b452] shrink-0">
                  <FaExclamationTriangle size={14} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#f0b452]">Profile Incomplete</p>
                  <p className="text-[13px] text-[#d4cfc6]">
                    Your interviewer profile is missing a category or skills.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate("/edit-profile")}
                className="px-4 py-2 rounded-xl bg-[#a66d18] hover:bg-[#b87a1c] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Complete Profile
              </button>
            </div>
          )}

          {/* Hero Card */}
          <div className="glass-card rounded-3xl overflow-hidden relative fade-in stagger-1">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#b84a24] via-[#e07b53] to-[#df9a32]" />
            <div className="p-7 md:p-8 flex flex-col sm:flex-row gap-6 items-center sm:items-start">
              <div className="relative shrink-0">
                <div className="p-[3px] rounded-2xl bg-gradient-to-br from-[#d96b42] to-[#df9a32]">
                  <Avatar
                    src={user.profilePicture}
                    name={user.name}
                    className="w-24 h-24 rounded-[13px]"
                    textClassName="text-2xl font-bold"
                  />
                </div>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#34a876] border-[3px] border-[#1d1c19]" />
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap mb-1.5">
                  <h2
                    className="text-2xl font-bold text-[#f5f2ec] tracking-tight"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {user.name}
                  </h2>
                  <span
                    className={`text-[10.5px] font-bold tracking-wider uppercase px-3 py-1 rounded-full border ${
                      isInterviewer
                        ? "bg-[#c85a32]/15 text-[#e07b53] border-[#e07b53]/30"
                        : "bg-[#34a876]/12 text-[#52c894] border-[#34a876]/25"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>

                <a
                  href={`mailto:${user.email}`}
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-[#e07b53] mb-4 px-3 py-1 rounded-lg bg-[#c85a32]/10 border border-[#e07b53]/20 hover:bg-[#c85a32]/18 transition-colors"
                >
                  <FaEnvelope size={11} /> {user.email}
                </a>

                <div className="bg-[#141413]/70 border border-[#f5f0e8]/[0.06] border-l-[3px] border-l-[#e07b53]/55 rounded-xl p-3.5 text-left">
                  <p
                    className={`text-[13.5px] leading-relaxed ${
                      user.bio ? "text-[#d4cfc6]" : "text-[#888278] italic"
                    }`}
                  >
                    {user.bio
                      ? `"${user.bio}"`
                      : "No bio added yet — tell others a bit about yourself!"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Lower Grid */}
          <div
            className={`grid grid-cols-1 ${
              isInterviewer ? "md:grid-cols-2" : ""
            } gap-5 fade-in stagger-2`}
          >
            {/* Contact & Socials */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[#f5f0e8]/[0.07]">
                <div className="w-8 h-8 rounded-lg bg-[#c85a32]/15 border border-[#e07b53]/25 flex items-center justify-center text-[#e07b53]">
                  <FaEnvelope size={12} />
                </div>
                <h3 className="text-[15.5px] font-bold text-[#f5f2ec]">
                  Contact & Socials
                </h3>
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#888278] mb-2">
                    LinkedIn
                  </p>
                  {user.linkedin ? (
                    <a
                      href={user.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0A66C2]/12 border border-[#0A66C2]/30 text-[#70b5f9] text-[13px] font-semibold hover:bg-[#0A66C2]/20 transition-colors"
                    >
                      <FaLinkedin size={15} />
                      View LinkedIn Profile
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141413] border border-dashed border-[#f5f0e8]/[0.12] text-[#888278] text-[13px]">
                      <FaLinkedin size={14} /> Not connected
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#888278] mb-2">
                    GitHub
                  </p>
                  {user.github ? (
                    <a
                      href={user.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#252320] border border-[#f5f0e8]/[0.12] text-[#f5f2ec] text-[13px] font-semibold hover:bg-[#2c2925] transition-colors"
                    >
                      <FaGithub size={15} />
                      View GitHub Profile
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141413] border border-dashed border-[#f5f0e8]/[0.12] text-[#888278] text-[13px]">
                      <FaGithub size={14} /> Not connected
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Interviewer Stats */}
            {isInterviewer && (
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#f5f0e8]/[0.07]">
                  <div className="w-8 h-8 rounded-lg bg-[#df9a32]/15 border border-[#df9a32]/25 flex items-center justify-center text-[#f0b452]">
                    <FaStar size={12} />
                  </div>
                  <h3 className="text-[15.5px] font-bold text-[#f5f2ec]">
                    Interviewer Stats
                  </h3>
                </div>

                <div>
                  <StatPill
                    label="Status"
                    value={
                      user.isAvailable ? (
                        <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#34a876]/12 border border-[#34a876]/25 text-[#52c894] text-xs font-bold">
                          <FaCheckCircle size={10} /> Available
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#d95862]/12 border border-[#d95862]/25 text-[#ee7a83] text-xs font-bold">
                          <FaTimesCircle size={10} /> Unavailable
                        </span>
                      )
                    }
                  />
                  <StatPill label="Category" value={user.category || "Not selected"} />
                  <StatPill
                    label="Experience"
                    value={`${user.experience || 0} Years`}
                    icon={<FaBriefcase size={11} className="text-[#888278]" />}
                  />
                  <StatPill label="Company" value={user.currentCompany || "Not added"} />
                  <StatPill
                    label="Rating"
                    color="#f0b452"
                    icon={<FaStar size={11} className="text-[#f0b452]" />}
                    value={user.rating ? user.rating.toFixed(2) : "New"}
                  />
                  <StatPill
                    label="Interviews Taken"
                    value={user.interviewsTaken || 0}
                    color="#e07b53"
                  />

                  <div className="pt-4">
                    <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#888278] mb-2.5">
                      Skills
                    </p>
                    {user.skills?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {user.skills.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 rounded-lg text-[12px] font-semibold bg-[#c85a32]/12 border border-[#e07b53]/25 text-[#ea9573]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[13px] text-[#888278] italic">
                        No skills added yet
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3.5 flex-wrap fade-in stagger-3">
            <button
              type="button"
              onClick={() => navigate("/edit-profile")}
              className="flex-1 min-w-[170px] flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl btn-primary-brand font-semibold text-[14.5px] cursor-pointer"
            >
              <FaEdit size={13} /> Edit Profile
            </button>
            <button
              type="button"
              onClick={() => navigate("/change-password")}
              className="flex-1 min-w-[170px] flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#252320] hover:bg-[#2c2925] border border-[#f5f0e8]/[0.1] text-[#f5f2ec] font-semibold text-[14.5px] transition-colors cursor-pointer"
            >
              <FaKey size={12} /> Change Password
            </button>
          </div>
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default MyProfile;
