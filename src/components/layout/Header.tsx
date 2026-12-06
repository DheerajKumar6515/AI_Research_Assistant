"use client";

import React, { useState, useEffect } from "react";
import { Sun, ChevronDown, Moon, Menu, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { createClient } from "@/lib/supabase/client";
import {userdetailStore} from '@/store/user-detail-store'

interface HeaderProps {
  theme: "dark" | "light" | "system";
  onToggleTheme: () => void;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  setIsSidebarOpen,
  onToggleTheme,
}) => {
  const router = useRouter();
  const {setUsername, setUseremail,profileImage,
  setProfileImage,}=userdetailStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [profileName, setProfileName] = useState("User");
  const [profileEmail, setProfileEmail] = useState("");

    useEffect(() => {
    const supabase = createClient();

    const updateUserProfile = (user: {
      user_metadata?: Record<string, unknown>;
      email?: string;
    }) => {
      const fullName =
        (user.user_metadata?.full_name as string) ||
        (user.user_metadata?.name as string) ||
        user.email?.split("@")[0] ||
        "User";

      const avatarUrl =
        (user.user_metadata?.avatar_url as string) || "";

      setProfileName(fullName);
      setProfileEmail(user.email || "");

      setUsername(fullName);
      setUseremail(user.email || "");
      setProfileImage(avatarUrl);
    };

    const fetchUserProfile = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) return;

      updateUserProfile(data.user);
    };

    fetchUserProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        setProfileName("User");
        setProfileEmail("");

        setUsername("");
        setUseremail("");
        setProfileImage("");
      }

      if (session?.user) {
        updateUserProfile(session.user);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setUsername, setUseremail, setProfileImage]);

  const initials =
    profileName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "U";

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Logged out successfully!");

      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-gray-800/80 bg-white/80 dark:bg-[#0b0f19]/80 backdrop-blur-md py-1 px-4 sm:px-6 flex items-center justify-between xl:justify-end sticky top-0 z-20 transition-colors duration-200">
      {/* Mobile Menu */}
      <div
        onClick={() => setIsSidebarOpen((prev) => !prev)}
        className="xl:hidden sm:flex items-center gap-2 text-xs md:text-sm cursor-pointer text-slate-600 dark:text-gray-400"
      >
        <Menu />
      </div>

      {/* Mobile Brand */}
      <div className="flex sm:hidden items-center gap-2">
        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
          AI Research
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="w-9 h-9 flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-indigo-600" />
          ) : (
            <Moon className="w-4 h-4 text-black" />
          )}
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-1 dark:bg-gray-900/90 border border-slate-100 dark:border-gray-800 px-2.5 sm:px-2 py-1.5 rounded-xl shadow-inner">
          <div className="w-7 h-7 rounded-full bg-black dark:bg-linear-to-tr from-indigo-600 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow shrink-0 overflow-hidden">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </div>

          <div>
            <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-gray-200 max-w-25 sm:max-w-none truncate">
              {profileName}
            </span>

            <span className="hidden sm:block text-[10px] md:text-xs text-slate-500 dark:text-gray-400 max-w-40 truncate">
              {profileEmail}
            </span>
          </div>

          <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-gray-400 hidden sm:block" />
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          aria-label="Logout"
          title="Logout"
          className="flex items-center justify-center px-2 py-2 rounded-xl dark:border-red-900/50 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
};

