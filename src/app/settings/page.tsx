"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "react-toastify";
import { faqs } from "@/lib/faq";
import {
  User,
  Shield,
  Palette,
  Bell,
  Lock,
  Download,
  HelpCircle,
  ChevronRight,
  Camera,
  Mail,
  Check,
  Moon,
  Sun,
  Monitor,
  Settings as SettingsIcon,
  Eye,
  EyeOff,
  X,
  ChevronDown,
} from "lucide-react";
import { userdetailStore } from "@/store/user-detail-store";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useThemeStore } from "@/store/theme-store";
import { useNotificationStore } from "@/store/notification-store";
import {
  useRecentSearchStore,
  type RecentSearchItem,
} from "@/store/recent-search-store";

export default function SettingsPage() {
  const router = useRouter();

  const {
    emailNotifications,
    researchNotifications,
    productUpdates,
    setEmailNotifications,
    setResearchNotifications,
    setProductUpdates,
  } = useNotificationStore();

  const { userName, userEmail, profileImage, setUsername, setProfileImage } =
    userdetailStore();

  const { theme, toggleTheme, setTheme } = useThemeStore();
  const { recentSearches } = useRecentSearchStore();
  //const { userName, userEmail, setUsername } = userdetailStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [systemTheme, setSystemTheme] = useState<"dark" | "light">("light");

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(null);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileName, setProfileName] = useState(userName);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [savedResultsCount, setSavedResultsCount] = useState(0);
  const [researchHistoryCount, setResearchHistoryCount] = useState(0);

  //fetch data to database
  useEffect(() => {
    const fetchAccountCounts = async () => {
      try {
        const [savedResultsResponse, historyResponse] = await Promise.all([
          fetch("/api/saved-results"),
          fetch("/api/research-history"),
        ]);

        const savedResultsData = await savedResultsResponse.json();
        const historyData = await historyResponse.json();

        if (savedResultsData.success && Array.isArray(savedResultsData.data)) {
          setSavedResultsCount(savedResultsData.data.length);
        }

        if (historyData.success && Array.isArray(historyData.data)) {
          setResearchHistoryCount(historyData.data.length);
        }
      } catch (error) {
        console.error("Account counts fetch error:", error);
      }
    };

    fetchAccountCounts();
  }, []);

  //for light/dark/system theme
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      const resolvedTheme = mediaQuery.matches ? "dark" : "light";

      setSystemTheme(resolvedTheme);

      const isDark = theme === "system" ? mediaQuery.matches : theme === "dark";

      document.documentElement.classList.toggle("dark", isDark);
    };

    applyTheme();

    mediaQuery.addEventListener("change", applyTheme);

    return () => {
      mediaQuery.removeEventListener("change", applyTheme);
    };
  }, [theme]);

  //for faqs
  useEffect(() => {
    if (!showHelpModal) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowHelpModal(false);
        setActiveFaqIndex(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showHelpModal]);

  useEffect(() => {
    setProfileName(userName);
  }, [userName]);

  //for profile update
  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const trimmedName = profileName.trim();

    if (!trimmedName) {
      toast.error("Please enter your full name.");
      return;
    }

    if (trimmedName.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setIsUpdatingProfile(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.updateUser({
        data: {
          full_name: trimmedName,
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      setUsername(data.user.user_metadata?.full_name || trimmedName);

      toast.success("Profile updated successfully!");
      setShowProfileForm(false);
    } catch {
      toast.error("Unable to update profile. Please try again.");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  //for profile image upload

  const handleProfileImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Validate image type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    // Validate image size (2 MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2 MB.");
      event.target.value = "";
      return;
    }

    setIsUploadingImage(true);

    const supabase = createClient();

    let uploadedPath = "";

    try {
      // Get authenticated user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please login again to upload your profile image.");
      }

      // Get previous image path
      const oldAvatarUrl = user.user_metadata?.avatar_url as string | undefined;

      const bucketName = "profile-images";

      const oldImageMarker = `/storage/v1/object/public/${bucketName}/`;

      let oldImagePath = "";

      if (oldAvatarUrl?.includes(oldImageMarker)) {
        oldImagePath = decodeURIComponent(
          oldAvatarUrl.split(oldImageMarker)[1].split("?")[0],
        );
      }

      // Generate unique image path
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "jpg";

      uploadedPath = `${user.id}/${Date.now()}.${fileExtension}`;

      // Upload new image
      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(uploadedPath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public image URL
      const {
        data: { publicUrl },
      } = supabase.storage.from(bucketName).getPublicUrl(uploadedPath);

      // Save image URL in user metadata
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          avatar_url: publicUrl,
        },
      });

      if (updateError) {
        // Remove newly uploaded image if metadata update fails
        await supabase.storage.from(bucketName).remove([uploadedPath]);

        uploadedPath = "";

        throw updateError;
      }

      // Update Zustand store
      setProfileImage(publicUrl);

      // Delete previous image after successful update
      if (oldImagePath && oldImagePath.startsWith(`${user.id}/`)) {
        const { error: deleteError } = await supabase.storage
          .from(bucketName)
          .remove([oldImagePath]);

        if (deleteError) {
          console.error("Old profile image deletion failed:", deleteError);
        }
      }

      toast.success("Profile picture updated successfully!");
    } catch (error) {
      console.error("Profile Image Upload Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to upload profile picture.",
      );
    } finally {
      setIsUploadingImage(false);
      event.target.value = "";
    }
  };

  //for password update
  const handlePasswordUpdate = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("New password must be different from current password.");
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const supabase = createClient();

      // Get the currently authenticated user's email
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user?.email) {
        toast.error("Unable to verify your account. Please log in again.");
        return;
      }

      // Verify current password
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: userData.user.email,
        password: currentPassword,
      });

      if (signInError) {
        toast.error("Current password is incorrect.");
        return;
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        toast.error(updateError.message);
        return;
      }

      toast.success("Password updated successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  //for export data
  const handleExportData = async () => {
    setIsExporting(true);

    try {
      const supabase = createClient();

      // Verify currently logged-in user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        toast.error("Please login to export your data.");
        return;
      }

      // Fetch both database records in parallel
      const [historyResponse, savedResponse] = await Promise.all([
        fetch("/api/research-history", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/api/saved-results", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const historyResult = await historyResponse.json();
      const savedResult = await savedResponse.json();

      if (
        !historyResponse.ok ||
        !historyResult.success ||
        !Array.isArray(historyResult.data)
      ) {
        throw new Error(
          historyResult.message || "Unable to fetch research history.",
        );
      }

      if (
        !savedResponse.ok ||
        !savedResult.success ||
        !Array.isArray(savedResult.data)
      ) {
        throw new Error(
          savedResult.message || "Unable to fetch saved results.",
        );
      }

      // Prepare export data
      const exportData = {
        exportedAt: new Date().toISOString(),

        profile: {
          id: user.id,
          name:
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            userName ||
            "Name not available",
          email: user.email || userEmail || "Email not available",
        },

        researchHistory: historyResult.data,
        savedResults: savedResult.data,
        recentSearches: recentSearches,
      };

      // Create and download JSON file
      const jsonData = JSON.stringify(exportData, null, 2);

      const blob = new Blob([jsonData], {
        type: "application/json",
      });

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `ai-research-assistant-data-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(downloadUrl);

      toast.success("Your data has been exported successfully!");
    } catch (error) {
      console.error("Export Data Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to export your data. Please try again.",
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleSelectSearch = (search: RecentSearchItem) => {
    router.push("/research");
  };

  const handleNewChat = () => {
    router.push("/research");
  };

  const cardClass =
    "rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-sm";

  const headingClass = "text-base font-semibold text-slate-900 dark:text-white";

  const descriptionClass = "text-sm text-slate-500 dark:text-gray-400";

  const settingItemClass =
    "flex items-center justify-between gap-4 py-4 border-b border-slate-100 dark:border-gray-800 last:border-0";

  const Toggle = ({
    enabled,
    onChange,
  }: {
    enabled: boolean;
    onChange: () => void;
  }) => (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={enabled}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        enabled ? "bg-indigo-600" : "bg-slate-300 dark:bg-gray-700"
      }`}
    >
      <span
        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
          enabled ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#0b0f19] transition-colors duration-200">
      <Sidebar
        onSelectSearch={handleSelectSearch}
        onNewChat={handleNewChat}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          theme={theme === "system" ? systemTheme : theme}
          onToggleTheme={toggleTheme}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-7">
            {/* Page Heading */}
            <div>
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">
                <SettingsIcon size={19} />
                <span className="text-sm font-medium">Preferences</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Settings
              </h1>

              <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">
                Manage your profile, account preferences and security.
              </p>
            </div>

            {/* Profile and Account Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Card */}
              <section className={`${cardClass} lg:col-span-2`}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className={headingClass}>Profile Information</h2>
                    <p className={`${descriptionClass} mt-1`}>
                      Your personal account information
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                    <User
                      className="text-indigo-600 dark:text-indigo-400"
                      size={20}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div className="relative">
                    <div className="w-24 h-24 overflow-hidden rounded-full bg-linear-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        userName
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((word) => word[0].toUpperCase())
                          .join("") || "U"
                      )}
                    </div>

                    <input
                      ref={profileImageInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleProfileImageUpload}
                    />

                    <button
                      type="button"
                      onClick={() => profileImageInputRef.current?.click()}
                      disabled={isUploadingImage}
                      title={
                        isUploadingImage
                          ? "Uploading profile picture..."
                          : "Upload profile picture"
                      }
                      aria-label="Upload profile picture"
                      className="absolute cursor-pointer bottom-0 right-0 w-8 h-8 rounded-full bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Camera size={15} />
                    </button>
                  </div>

                  <div className="w-full text-center sm:text-left">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {userName || "Your Profile"}
                    </h3>
                    <div className="flex items-center justify-between">
                      <p className={`${descriptionClass} mt-1`}>
                        Your account details.
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setProfileName(userName);
                          setShowProfileForm(true);
                        }}
                        className="inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition dark:text-indigo-500 dark:hover:text-indigo-400"
                      >
                        {/* <User size={16} /> */}
                        Edit Profile
                      </button>
                    </div>

                    <span className="inline-flex mt-3 items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <Check size={14} />
                      Account active
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-7">
                  <div className="rounded-xl bg-slate-50 dark:bg-gray-900/70 p-4">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-gray-400 text-xs mb-2">
                      <User size={14} />
                      Full Name
                    </div>
                    <p className="text-sm font-medium text-slate-800 dark:text-gray-200">
                      {userName || "Name not available"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-gray-900/70 p-4">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-gray-400 text-xs mb-2">
                      <Mail size={14} />
                      Email Address
                    </div>
                    <p className="text-sm font-medium text-slate-800 dark:text-gray-200">
                      {userEmail || "Email not available"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Account Overview */}
              <section className={cardClass}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className={headingClass}>Account Overview</h2>
                    <p className={`${descriptionClass} mt-1`}>
                      Your account status
                    </p>
                  </div>

                  <Shield className="text-indigo-500" size={21} />
                </div>

                <div className="space-y-5">
                  <div>
                    <p className={descriptionClass}>Account Status</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-sm font-medium text-slate-800 dark:text-gray-200">
                        Active
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className={descriptionClass}>Authentication</p>
                    <p className="text-sm font-medium text-slate-800 dark:text-gray-200 mt-2">
                      Supabase Auth
                    </p>
                  </div>

                  <div>
                    <p className={descriptionClass}>Saved Results</p>
                    <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                      {savedResultsCount}
                    </p>
                  </div>

                  <div>
                    <p className={descriptionClass}>Research History</p>
                    <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                      {researchHistoryCount}
                    </p>
                  </div>

                  <div>
                    <p className={descriptionClass}>Recent Searches</p>
                    <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                      {recentSearches.length}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Appearance and Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Appearance */}
              <section className={`${cardClass} lg:col-span-2`}>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className={headingClass}>Appearance</h2>
                    <p className={`${descriptionClass} mt-1`}>
                      Customize your application appearance
                    </p>
                  </div>
                  <Palette className="text-indigo-500" size={21} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      theme === "light"
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                        : "border-slate-200 dark:border-gray-700"
                    }`}
                  >
                    <Sun className="text-amber-500 mb-3" size={22} />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Light Mode
                    </p>
                    <p className={descriptionClass}>
                      Clean and bright interface
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      theme === "dark"
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                        : "border-slate-200 dark:border-gray-700"
                    }`}
                  >
                    <Moon className="text-indigo-500 mb-3" size={22} />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Dark Mode
                    </p>
                    <p className={descriptionClass}>
                      Comfortable for low light
                    </p>
                  </button>

                  {/* System Mode */}
                  <button
                    type="button"
                    onClick={() => setTheme("system")}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      theme === "system"
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                        : "border-slate-200 dark:border-gray-700"
                    }`}
                  >
                    <Monitor className="text-emerald-500 mb-3" size={22} />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      System Mode
                    </p>
                    <p className={descriptionClass}>
                      Follow your device appearance
                    </p>
                  </button>
                </div>
              </section>

              {/* Quick Actions */}
              <section className={cardClass}>
                <h2 className={headingClass}>Quick Actions</h2>
                <p className={`${descriptionClass} mt-1 mb-4`}>
                  Useful account shortcuts
                </p>

                <div className="space-y-1">
                  {[
                    { label: "Privacy & Security", icon: Shield },
                    { label: "Export Your Data", icon: Download },
                    { label: "Help & Support", icon: HelpCircle },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={
                        item.label !== "Help & Support" &&
                        item.label !== "Privacy & Security" &&
                        isExporting &&
                        item.label === "Export Your Data"
                      }
                      onClick={() => {
                        if (item.label === "Help & Support") {
                          setShowHelpModal(true);
                        }
                        if (item.label === "Privacy & Security") {
                          setShowPrivacyModal(true);
                        }

                        if (item.label === "Export Your Data") {
                          handleExportData();
                        }
                      }}
                      className={`w-full flex items-center justify-between py-3 border-b border-slate-100 dark:border-gray-800 last:border-0 text-left ${
                        item.label === "Help & Support"
                          ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-900/70 rounded-lg px-2 transition-colors"
                          : "cursor-default"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={17} className="text-indigo-500" />
                        <span className="text-sm text-slate-700 dark:text-gray-300">
                          {item.label}
                        </span>
                      </div>

                      {item.label === "Export Your Data" && isExporting ? (
                        <span className="text-xs text-indigo-500">
                          Please wait
                        </span>
                      ) : (
                        <ChevronRight
                          size={16}
                          className="text-slate-400 cursor-pointer"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Notifications and Security */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Notifications */}
              <section className={cardClass}>
                <div className="flex items-center gap-3 mb-4">
                  <Bell className="text-indigo-500" size={21} />
                  <div>
                    <h2 className={headingClass}>Notifications</h2>
                    <p className={descriptionClass}>
                      Manage notification preferences
                    </p>
                  </div>
                </div>

                <div className={settingItemClass}>
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-gray-200">
                      Email Notifications
                    </p>
                    <p className={descriptionClass}>
                      Receive updates through email
                    </p>
                  </div>
                  <Toggle
                    enabled={emailNotifications}
                    onChange={() => setEmailNotifications(!emailNotifications)}
                  />
                </div>

                <div className={settingItemClass}>
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-gray-200">
                      Research Updates
                    </p>
                    <p className={descriptionClass}>
                      Get notified about research activity
                    </p>
                  </div>
                  <Toggle
                    enabled={researchNotifications}
                    onChange={() =>
                      setResearchNotifications(!researchNotifications)
                    }
                  />
                </div>

                <div className={settingItemClass}>
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-gray-200">
                      Product Updates
                    </p>
                    <p className={descriptionClass}>
                      Receive new feature announcements
                    </p>
                  </div>
                  <Toggle
                    enabled={productUpdates}
                    onChange={() => setProductUpdates(!productUpdates)}
                  />
                </div>
              </section>

              {/* Security */}

              {/* Security */}
              <section className={cardClass}>
                <div className="flex items-center gap-3 mb-5">
                  <Lock className="text-indigo-500" size={21} />
                  <div>
                    <h2 className={headingClass}>Security</h2>
                    <p className={descriptionClass}>
                      Manage your account security
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-gray-900/70 p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center">
                      <Lock
                        className="text-indigo-600 dark:text-indigo-400"
                        size={18}
                      />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-gray-200">
                        Password & Authentication
                      </p>
                      <p className={descriptionClass}>
                        Keep your account secure
                      </p>
                    </div>
                  </div>

                  {!showPasswordForm ? (
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(true)}
                      className="w-full mt-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer"
                    >
                      Change Password
                    </button>
                  ) : (
                    <form
                      onSubmit={handlePasswordUpdate}
                      className="mt-5 space-y-4"
                    >
                      {/* Current Password */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
                          Current Password
                        </label>

                        <div className="relative">
                          <input
                            type={showCurrentPassword ? "text" : "password"}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current password"
                            autoComplete="current-password"
                            className="w-full rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-[#111827] px-3 py-2.5 pr-11 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                            required
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowCurrentPassword(!showCurrentPassword)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                            aria-label="Toggle current password visibility"
                          >
                            {showCurrentPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* New Password */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
                          New Password
                        </label>

                        <div className="relative">
                          <input
                            type={showNewPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-[#111827] px-3 py-2.5 pr-11 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                            required
                          />

                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                            aria-label="Toggle new password visibility"
                          >
                            {showNewPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-gray-400 mt-1.5">
                          Minimum 8 characters.
                        </p>
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
                          Confirm New Password
                        </label>

                        <div className="relative">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-[#111827] px-3 py-2.5 pr-11 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                            required
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                            aria-label="Toggle confirm password visibility"
                          >
                            {showConfirmPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={isUpdatingPassword}
                          className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {isUpdatingPassword
                            ? "Updating..."
                            : "Update Password"}
                        </button>

                        <button
                          type="button"
                          disabled={isUpdatingPassword}
                          onClick={() => {
                            setShowPasswordForm(false);
                            setCurrentPassword("");
                            setNewPassword("");
                            setConfirmPassword("");
                          }}
                          className="flex-1 py-2.5 rounded-lg border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-4 text-xs text-slate-500 dark:text-gray-400">
                  <Shield size={14} />
                  Your password is securely managed by Supabase Authentication.
                </div>
              </section>
            </div>

            {/* Help & Support Modal */}
            {showHelpModal && (
              <div
                className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                onClick={() => {
                  setShowHelpModal(false);
                  setActiveFaqIndex(null);
                }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="help-modal-title"
                  className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] shadow-2xl"
                  onClick={(event) => event.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-100 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center">
                        <HelpCircle
                          className="text-indigo-600 dark:text-indigo-400"
                          size={23}
                        />
                      </div>

                      <div>
                        <h2
                          id="help-modal-title"
                          className="text-lg font-bold text-slate-900 dark:text-white"
                        >
                          Help & Support
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                          How can we help you today?
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowHelpModal(false);
                        setActiveFaqIndex(null);
                      }}
                      aria-label="Close help and support"
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* FAQ Section */}
                  <div className="p-5 sm:p-6">
                    <div className="mb-5">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        Frequently Asked Questions
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                        Find answers to common questions.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {faqs.map((faq, index) => (
                        <div
                          key={faq.question}
                          className="border border-slate-200 dark:border-gray-700 rounded-xl overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFaqIndex(
                                activeFaqIndex === index ? null : index,
                              )
                            }
                            aria-expanded={activeFaqIndex === index}
                            className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-gray-800/60 transition-colors"
                          >
                            <span className="text-sm font-medium text-slate-800 dark:text-gray-200">
                              {faq.question}
                            </span>

                            <ChevronDown
                              size={18}
                              className={`shrink-0 text-slate-500 transition-transform ${
                                activeFaqIndex === index ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          {activeFaqIndex === index && (
                            <div className="px-4 pb-4">
                              <p className="text-sm leading-6 text-slate-600 dark:text-gray-400">
                                {faq.answer}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="mt-6 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                      <p className="text-sm font-medium text-slate-800 dark:text-gray-200">
                        Still need help?
                      </p>
                      <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">
                        More support options will be available here soon.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowHelpModal(false);
                        setActiveFaqIndex(null);
                      }}
                      className="w-full mt-5 py-2.5 rounded-xl border border-slate-200 dark:border-gray-700 text-sm font-medium text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Privacy & Security Modal */}
            {showPrivacyModal && (
              <div
                className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                onClick={() => setShowPrivacyModal(false)}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="privacy-modal-title"
                  className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] shadow-2xl"
                  onClick={(event) => event.stopPropagation()}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-100 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center">
                        <Shield
                          className="text-indigo-600 dark:text-indigo-400"
                          size={23}
                        />
                      </div>

                      <div>
                        <h2
                          id="privacy-modal-title"
                          className="text-lg font-bold text-slate-900 dark:text-white"
                        >
                          Privacy & Security
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                          Manage your privacy and account security.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPrivacyModal(false)}
                      aria-label="Close privacy and security"
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Account Privacy */}
                    <div className="rounded-xl border border-slate-200 dark:border-gray-700 p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                          <User
                            className="text-blue-600 dark:text-blue-400"
                            size={19}
                          />
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Account Privacy
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-gray-400">
                            Your personal account information
                          </p>
                        </div>
                      </div>

                      <p className="text-sm leading-6 text-slate-600 dark:text-gray-400">
                        Your account information is associated with your
                        registered account. Your research data is stored
                        securely and linked to your authenticated user account.
                      </p>

                      <div className="mt-3 rounded-lg bg-slate-50 dark:bg-gray-900/70 p-3">
                        <p className="text-xs text-slate-500 dark:text-gray-400">
                          Registered Email
                        </p>
                        <p className="text-sm font-medium text-slate-800 dark:text-gray-200 mt-1 break-all">
                          {userEmail || "Email not available"}
                        </p>
                      </div>
                    </div>

                    {/* Data Protection */}
                    <div className="rounded-xl border border-slate-200 dark:border-gray-700 p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                          <Lock
                            className="text-emerald-600 dark:text-emerald-400"
                            size={19}
                          />
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Data Protection
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-gray-400">
                            Authentication and account security
                          </p>
                        </div>
                      </div>

                      <p className="text-sm leading-6 text-slate-600 dark:text-gray-400">
                        Your account authentication is managed through Supabase
                        Authentication. Access to your personal research data is
                        restricted according to your authenticated account.
                      </p>

                      <div className="flex items-center gap-2 mt-3 text-xs text-emerald-600 dark:text-emerald-400">
                        <Check size={15} />
                        Authentication service: Supabase
                      </div>
                    </div>

                    {/* Account Deletion */}
                    <div className="rounded-xl border border-red-200 dark:border-red-500/30 p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-500/10 flex items-center justify-center">
                          <Shield
                            className="text-red-600 dark:text-red-400"
                            size={19}
                          />
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Account Deletion
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-gray-400">
                            Permanently remove your account
                          </p>
                        </div>
                      </div>

                      <p className="text-sm leading-6 text-slate-600 dark:text-gray-400">
                        Account deletion will permanently remove your account
                        and associated data. This option is not available yet.
                      </p>

                      <button
                        type="button"
                        disabled
                        className="mt-4 w-full py-2.5 rounded-lg bg-red-600/10 text-red-500 text-sm font-medium cursor-not-allowed opacity-60"
                      >
                        Delete Account (Coming Soon)
                      </button>
                    </div>

                    {/* Close */}
                    <button
                      type="button"
                      onClick={() => setShowPrivacyModal(false)}
                      className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-gray-700 text-sm font-medium text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showProfileForm && (
              <div
                className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                onClick={() => {
                  if (!isUpdatingProfile) setShowProfileForm(false);
                }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="edit-profile-title"
                  onClick={(event) => event.stopPropagation()}
                  className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                >
                  {/* Modal Header */}
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <h2
                        id="edit-profile-title"
                        className="text-xl font-semibold text-gray-900 dark:text-white"
                      >
                        Edit Profile
                      </h2>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Update your personal information.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isUpdatingProfile}
                      onClick={() => setShowProfileForm(false)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-white"
                      aria-label="Close modal"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Edit Profile Form */}
                  <form onSubmit={handleProfileUpdate} className="space-y-5">
                    <div>
                      <label
                        htmlFor="profile-name"
                        className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Full Name
                      </label>

                      <input
                        id="profile-name"
                        type="text"
                        value={profileName}
                        onChange={(event) => setProfileName(event.target.value)}
                        placeholder="Enter your full name"
                        required
                        minLength={2}
                        maxLength={60}
                        disabled={isUpdatingProfile}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-email"
                        className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Email Address
                      </label>

                      <input
                        id="profile-email"
                        type="email"
                        value={userEmail}
                        readOnly
                        className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                      />

                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        Your registered email address cannot be changed here.
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        disabled={isUpdatingProfile}
                        onClick={() => setShowProfileForm(false)}
                        className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition cursor-pointer hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isUpdatingProfile}
                        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                      >
                        {isUpdatingProfile ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="text-center py-4">
              <p className="text-xs text-slate-400 dark:text-gray-500">
                AI Research Assistant · Settings
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
