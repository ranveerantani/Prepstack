import { fetchWithAuth } from "../api/api";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardContainer from "../components/dashboard/DashboardContainer";
import Avatar from "../components/ui/Avatar";
import { useToast } from "../context/ToastContext";
import { CATEGORIES } from "../constants/appConstants";
import { useState, useEffect } from "react";
import {
  FaUser,
  FaBriefcase,
  FaGithub,
  FaLinkedinIn,
  FaCamera,
  FaArrowLeft,
  FaSave,
  FaSpinner,
  FaCode,
  FaShieldAlt,
} from "react-icons/fa";

function profileStrength(fd, role) {
  const base = [fd.name, fd.bio, fd.linkedin, fd.github].filter(Boolean).length;
  const extra =
    role === "interviewer"
      ? [fd.currentCompany, fd.skills, fd.category].filter(Boolean).length
      : 0;
  const total = role === "interviewer" ? 7 : 4;
  return Math.round(((base + extra) / total) * 100);
}

const inputCls =
  "w-full bg-[#141413] border border-[#f5f0e8]/[0.1] rounded-xl h-11 px-4 text-[14px] text-[#f5f2ec] placeholder-[#6d675f] outline-none transition-all focus:border-[#e07b53]/70 focus:ring-2 focus:ring-[#e07b53]/15";

const labelCls =
  "block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#888278] mb-2";

const EditProfile = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [userRole, setUserRole] = useState("interviewee");
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    linkedin: "",
    github: "",
    category: "",
    experience: "",
    currentCompany: "",
    skills: "",
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await fetchWithAuth("/profile");
        setUserRole(data.role);
        setImagePreview(data.profilePicture);
        setFormData({
          name: data.name || "",
          bio: data.bio || "",
          linkedin: data.linkedin || "",
          github: data.github || "",
          category: data.category || "",
          experience: data.experience || "",
          currentCompany: data.currentCompany || "",
          skills: data.skills ? data.skills.join(", ") : "",
        });
      } catch (err) {
        showToast(err.message || "Failed to load profile", "error");
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, [showToast]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image must be smaller than 5MB", "error");
      return;
    }
    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (selectedFile) {
        const imageFormData = new FormData();
        imageFormData.append("image", selectedFile);

        const imageRes = await fetch(
          `${import.meta.env.VITE_API_URL}/profile/upload-picture`,
          {
            method: "POST",
            credentials: "include",
            body: imageFormData,
          },
        );
        if (!imageRes.ok) throw new Error("Image upload failed.");
      }

      const profileData = {
        name: formData.name,
        bio: formData.bio,
        linkedin: formData.linkedin,
        github: formData.github,
      };

      if (userRole === "interviewer") {
        profileData.category = formData.category;
        profileData.experience = formData.experience;
        profileData.currentCompany = formData.currentCompany;
        profileData.skills = formData.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }

      await fetchWithAuth("/profile/edit", {
        method: "PUT",
        body: JSON.stringify(profileData),
      });

      showToast("Profile updated successfully!", "success");
      navigate("/profile");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <DashboardContainer>
          <div className="flex flex-col items-center justify-center h-[55vh] gap-4">
            <div className="ps-spinner" />
            <p className="text-[#a8a298] text-sm">Loading your profile…</p>
          </div>
        </DashboardContainer>
      </DashboardLayout>
    );
  }

  const strength = profileStrength(formData, userRole);
  const strengthColor =
    strength < 40 ? "#d95862" : strength < 70 ? "#df9a32" : "#34a876";
  const isInterviewer = userRole === "interviewer";

  return (
    <DashboardLayout>
      <DashboardContainer>
        <div className="max-w-5xl mx-auto pb-16 pt-1 fade-in">
          <div className="mb-7">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#a8a298] hover:text-[#e07b53] transition-colors mb-3 cursor-pointer"
            >
              <FaArrowLeft className="text-[11px]" /> Back to Profile
            </button>
            <h1 className="page-title">Edit Profile</h1>
            <p className="page-subtitle">
              Changes appear on your public profile right after saving.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-[276px_1fr] gap-5 items-start">
              {/* Left Preview Sidebar */}
              <div className="glass-card rounded-2xl p-6 lg:sticky lg:top-6">
                <div className="flex flex-col items-center mb-5">
                  <div className="relative mb-3.5">
                    <div className="p-[3px] rounded-full bg-gradient-to-br from-[#d96b42] via-[#df9a32] to-[#34a876]">
                      <Avatar
                        src={imagePreview}
                        name={formData.name || "User"}
                        className="w-28 h-28 rounded-full"
                        textClassName="text-3xl font-bold"
                      />
                    </div>
                    <label
                      title="Upload profile photo"
                      className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-[#b84a24] hover:bg-[#c9562e] border-[3px] border-[#1d1c19] flex items-center justify-center cursor-pointer transition-colors shadow-md"
                    >
                      <FaCamera className="text-white text-xs" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <p className="text-[#f5f2ec] font-bold text-lg text-center">
                    {formData.name || "Your Name"}
                  </p>
                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider border ${
                      isInterviewer
                        ? "bg-[#c85a32]/15 text-[#e07b53] border-[#e07b53]/30"
                        : "bg-[#34a876]/12 text-[#52c894] border-[#34a876]/25"
                    }`}
                  >
                    <FaShieldAlt className="text-[9px]" /> {userRole}
                  </span>
                </div>

                {formData.bio && (
                  <p className="text-[#a8a298] text-[12.5px] leading-relaxed text-center border-t border-[#f5f0e8]/[0.07] pt-4 mb-4">
                    {formData.bio}
                  </p>
                )}

                <div className="border-t border-[#f5f0e8]/[0.07] pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#888278]">
                      Profile strength
                    </span>
                    <span className="text-[12px] font-bold" style={{ color: strengthColor }}>
                      {strength}%
                    </span>
                  </div>
                  <div className="h-2 bg-[#141413] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${strength}%`, backgroundColor: strengthColor }}
                    />
                  </div>
                  <p className="text-[#888278] text-[11.5px] mt-2 leading-relaxed">
                    {strength < 50
                      ? "Add your bio and links to stand out."
                      : strength < 80
                        ? "Almost there — complete the remaining fields."
                        : "Strong profile! You're ready to connect."}
                  </p>
                </div>
              </div>

              {/* Right Form */}
              <div className="flex flex-col gap-5">
                {/* Basic Info */}
                <div className="glass-card rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#e07b53] to-[#b84a24]" />
                    <h2 className="text-[16px] font-bold text-[#f5f2ec]">
                      Basic Information
                    </h2>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="ep-name" className={labelCls}>Full Name</label>
                      <div className="relative">
                        <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                        <input
                          id="ep-name"
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          className={`${inputCls} pl-10`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label htmlFor="ep-bio" className={`${labelCls} mb-0`}>Bio</label>
                        <span
                          className={`text-[11px] font-semibold ${
                            formData.bio.length > 130 ? "text-[#f0b452]" : "text-[#888278]"
                          }`}
                        >
                          {formData.bio.length} / 150
                        </span>
                      </div>
                      <textarea
                        id="ep-bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        maxLength={150}
                        placeholder="A short intro that appears on your public profile..."
                        className="w-full bg-[#141413] border border-[#f5f0e8]/[0.1] rounded-xl p-3.5 text-[14px] text-[#f5f2ec] placeholder-[#6d675f] outline-none resize-y min-h-[96px] leading-relaxed focus:border-[#e07b53]/70 focus:ring-2 focus:ring-[#e07b53]/15 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Social Profiles */}
                <div className="glass-card rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#0a66c2] to-[#7f979e]" />
                    <h2 className="text-[16px] font-bold text-[#f5f2ec]">
                      Social Profiles
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ep-linkedin" className={labelCls}>LinkedIn URL</label>
                      <div className="relative">
                        <FaLinkedinIn className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                        <input
                          id="ep-linkedin"
                          type="url"
                          name="linkedin"
                          value={formData.linkedin}
                          onChange={handleChange}
                          placeholder="https://linkedin.com/in/yourname"
                          className={`${inputCls} pl-10`}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="ep-github" className={labelCls}>GitHub URL</label>
                      <div className="relative">
                        <FaGithub className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                        <input
                          id="ep-github"
                          type="url"
                          name="github"
                          value={formData.github}
                          onChange={handleChange}
                          placeholder="https://github.com/yourname"
                          className={`${inputCls} pl-10`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interviewer Details */}
                {isInterviewer && (
                  <div className="glass-card rounded-2xl p-6 border-[#df9a32]/25">
                    <div className="flex items-center gap-3 mb-5">
                      <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#f0b452] to-[#c85a32]" />
                      <h2 className="text-[16px] font-bold text-[#f0b452]">
                        Interviewer Details
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="ep-category" className={labelCls}>Primary Category</label>
                        <select
                          id="ep-category"
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                          className={`${inputCls} cursor-pointer`}
                          required
                        >
                          <option value="" className="bg-[#1d1c19]">Select category…</option>
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat} className="bg-[#1d1c19]">
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="ep-exp" className={labelCls}>Years of Experience</label>
                        <input
                          id="ep-exp"
                          type="number"
                          name="experience"
                          min="0"
                          value={formData.experience}
                          onChange={handleChange}
                          className={inputCls}
                          placeholder="e.g. 5"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="ep-company" className={labelCls}>Current Company</label>
                        <div className="relative">
                          <FaBriefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                          <input
                            id="ep-company"
                            type="text"
                            name="currentCompany"
                            value={formData.currentCompany}
                            onChange={handleChange}
                            placeholder="Company or organization"
                            className={`${inputCls} pl-10`}
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="flex justify-between items-center mb-2">
                          <label htmlFor="ep-skills" className={`${labelCls} mb-0`}>Skills</label>
                          <span className="text-[11px] text-[#888278]">comma-separated</span>
                        </div>
                        <div className="relative">
                          <FaCode className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888278] text-xs pointer-events-none" />
                          <input
                            id="ep-skills"
                            type="text"
                            name="skills"
                            value={formData.skills}
                            onChange={handleChange}
                            placeholder="React, Node.js, System Design, Python"
                            className={`${inputCls} pl-10`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate("/profile")}
                    className="flex-1 py-3.5 rounded-xl bg-[#252320] hover:bg-[#2c2925] border border-[#f5f0e8]/[0.1] text-[#d4cfc6] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-[2] py-3.5 rounded-xl btn-primary-brand font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSaving ? (
                      <>
                        <FaSpinner className="animate-spin" /> Saving…
                      </>
                    ) : (
                      <>
                        <FaSave /> Save Changes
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

export default EditProfile;
