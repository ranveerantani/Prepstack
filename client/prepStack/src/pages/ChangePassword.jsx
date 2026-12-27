import React, { useState } from "react";
import { fetchWithAuth } from "../api/api";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import { useToast } from "../context/ToastContext";
import {
  FaLock,
  FaArrowLeft,
  FaSpinner,
  FaShieldAlt,
  FaEye,
  FaEyeSlash,
  FaCheck,
  FaExclamationTriangle,
} from "react-icons/fa";

function getStrength(pwd) {
  if (!pwd) return { score: 0, label: "", color: "#3a3732" };
  let s = 0;
  if (pwd.length >= 6) s++;
  if (pwd.length >= 10) s++;
  if (/[A-Z]/.test(pwd)) s++;
  if (/[0-9]/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  const map = [
    null,
    { label: "Too weak", color: "#d95862" },
    { label: "Weak", color: "#e07b53" },
    { label: "Fair", color: "#df9a32" },
    { label: "Good", color: "#52c894" },
    { label: "Strong", color: "#34a876" },
  ];
  return { score: s, ...(map[s] || { label: "", color: "#3a3732" }) };
}

const ChangePassword = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isSaving, setIsSaving] = useState(false);
  const [show, setShow] = useState({ current: false, newPwd: false, confirm: false });
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const toggleShow = (field) => setShow((prev) => ({ ...prev, [field]: !prev[field] }));
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
      showToast("Please fill in all fields", "error");
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      showToast("New passwords do not match!", "error");
      return;
    }
    if (formData.newPassword.length < 6) {
      showToast("New password must be at least 6 characters long", "error");
      return;
    }
    setIsSaving(true);
    try {
      await fetchWithAuth("/profile/change-password", {
        method: "PUT",
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });
      showToast("Password updated successfully!", "success");
      navigate("/profile");
    } catch (err) {
      showToast(err.message || "Failed to change password", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const strength = getStrength(formData.newPassword);
  const hasNewPwd = formData.newPassword.length > 0;
  const hasConfirm = formData.confirmPassword.length > 0;
  const isMatch = hasConfirm && formData.newPassword === formData.confirmPassword;
  const isNoMatch = hasConfirm && formData.newPassword !== formData.confirmPassword;

  const requirements = [
    { label: "At least 6 characters", met: formData.newPassword.length >= 6 },
    { label: "Contains a number", met: /[0-9]/.test(formData.newPassword) },
    { label: "Contains uppercase letter", met: /[A-Z]/.test(formData.newPassword) },
    { label: "Contains special character", met: /[^A-Za-z0-9]/.test(formData.newPassword) },
    { label: "Passwords match", met: isMatch },
  ];

  const inputBase =
    "w-full bg-[#141413] border rounded-xl h-12 pl-11 pr-11 text-[14.5px] text-[#f5f2ec] placeholder-[#6d675f] outline-none transition-all focus:ring-2";

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="max-w-3xl mx-auto pb-16 pt-1 fade-in">
          <div className="text-center mb-8">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#a8a298] hover:text-[#e07b53] transition-colors mb-5 cursor-pointer"
            >
              <FaArrowLeft className="text-[11px]" /> Back to Profile
            </button>

            <div className="w-16 h-16 rounded-2xl bg-[#c85a32]/15 border border-[#e07b53]/30 flex items-center justify-center text-[#e07b53] text-2xl mx-auto mb-4 shadow-[0_0_28px_rgba(200,90,50,0.16)]">
              <FaShieldAlt />
            </div>

            <h1
              className="text-3xl font-bold text-[#f5f2ec] tracking-tight mb-2"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Change Password
            </h1>
            <p className="text-[#a8a298] text-sm max-w-sm mx-auto">
              Choose a strong, unique password to keep your PrepStack account secure.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="glass-card rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-[240px_1fr]">
              {/* Left panel */}
              <div className="bg-[#161513] border-b md:border-b-0 md:border-r border-[#f5f0e8]/[0.07] p-7 flex flex-col">
                <p className="text-[10.5px] font-bold tracking-[0.1em] uppercase text-[#888278] mb-4">
                  Requirements
                </p>
                <div className="space-y-2.5">
                  {requirements.map((req) => (
                    <div
                      key={req.label}
                      className={`flex items-center gap-2.5 text-[12.5px] ${
                        req.met ? "text-[#f5f2ec]" : "text-[#888278]"
                      }`}
                    >
                      <span
                        className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-[9px] shrink-0 border ${
                          req.met
                            ? "bg-[#34a876]/18 text-[#52c894] border-[#34a876]/35"
                            : "bg-[#252320] text-transparent border-[#f5f0e8]/[0.08]"
                        }`}
                      >
                        {req.met && <FaCheck />}
                      </span>
                      {req.label}
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-8 hidden md:block">
                  <p className="text-[10.5px] font-bold tracking-[0.1em] uppercase text-[#888278] mb-3">
                    Security Tips
                  </p>
                  <ul className="space-y-2 text-[12px] text-[#888278] leading-relaxed">
                    <li>• Use a unique password per service.</li>
                    <li>• Avoid names or common words.</li>
                    <li>• Consider a password manager.</li>
                  </ul>
                </div>
              </div>

              {/* Right form */}
              <div className="p-7 md:p-8 flex flex-col gap-5">
                <div>
                  <label htmlFor="cp-current" className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#888278] mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                    <input
                      id="cp-current"
                      type={show.current ? "text" : "password"}
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      placeholder="Enter your current password"
                      className={`${inputBase} border-[#f5f0e8]/[0.1] focus:border-[#e07b53]/70 focus:ring-[#e07b53]/15`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => toggleShow("current")}
                      aria-label="Toggle current password visibility"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#888278] hover:text-[#e07b53] p-1 cursor-pointer"
                    >
                      {show.current ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <div className="h-px bg-[#f5f0e8]/[0.07]" />

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label htmlFor="cp-new" className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#888278]">
                      New Password
                    </label>
                    {hasNewPwd && (
                      <span className="text-[11px] font-bold" style={{ color: strength.color }}>
                        {strength.label}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                    <input
                      id="cp-new"
                      type={show.newPwd ? "text" : "password"}
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      className={`${inputBase} border-[#f5f0e8]/[0.1] focus:border-[#e07b53]/70 focus:ring-[#e07b53]/15`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => toggleShow("newPwd")}
                      aria-label="Toggle new password visibility"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#888278] hover:text-[#e07b53] p-1 cursor-pointer"
                    >
                      {show.newPwd ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  <div className="flex gap-1.5 mt-2.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className="flex-1 h-1 rounded-full transition-colors duration-300"
                        style={{
                          backgroundColor:
                            i <= strength.score ? strength.color : "rgba(245,240,232,0.08)",
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="cp-confirm" className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#888278] mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                    <input
                      id="cp-confirm"
                      type={show.confirm ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your new password"
                      className={`${inputBase} ${
                        isMatch
                          ? "border-[#34a876]/55 focus:ring-[#34a876]/15"
                          : isNoMatch
                            ? "border-[#d95862]/55 focus:ring-[#d95862]/15"
                            : "border-[#f5f0e8]/[0.1] focus:border-[#e07b53]/70 focus:ring-[#e07b53]/15"
                      }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => toggleShow("confirm")}
                      aria-label="Toggle confirm password visibility"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#888278] hover:text-[#e07b53] p-1 cursor-pointer"
                    >
                      {show.confirm ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {isMatch && (
                    <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#52c894] mt-2">
                      <FaCheck className="text-[10px]" /> Passwords match
                    </p>
                  )}
                  {isNoMatch && (
                    <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#ee7a83] mt-2">
                      <FaExclamationTriangle className="text-[10px]" /> Passwords don't match
                    </p>
                  )}
                </div>

                <div className="flex gap-3 pt-2 mt-auto">
                  <button
                    type="button"
                    onClick={() => navigate("/profile")}
                    className="flex-1 py-3 rounded-xl bg-[#252320] hover:bg-[#2c2925] border border-[#f5f0e8]/[0.1] text-[#d4cfc6] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FaArrowLeft className="text-[11px]" /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-[2] py-3 rounded-xl btn-primary-brand font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSaving ? (
                      <>
                        <FaSpinner className="animate-spin" /> Updating…
                      </>
                    ) : (
                      <>
                        <FaShieldAlt /> Update Password
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </DashboardContainer>
    </DashboardLayout>
  );
};

export default ChangePassword;
