"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bot,
  Globe,
  ShieldCheck,
  Zap,
  Sparkles,
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Search,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 25,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
};

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      if (data.user) {
        toast.success("Account created successfully!");

        setTimeout(() => {
          router.push("/login");
        }, 1500);

        setFullName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-blue-50 via-white to-violet-100 text-slate-900">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-2">
        {/* Left Side - Branding */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative flex flex-col justify-between overflow-hidden px-6 py-10 sm:px-12 lg:px-6"
        >
          <div className="absolute -left-32 top-40 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />
          <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-violet-200/50 blur-3xl" />

          {/* Logo */}
          <motion.div
            variants={itemVariants}
            className="relative z-10 flex items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-violet-600 text-white shadow-lg shadow-blue-200">
              <Bot size={29} />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">
                AI Research Assistant
              </h2>
              <p className="text-xs text-slate-500">
                Search · Research · Get Answers
              </p>
            </div>
          </motion.div>

          {/* Hero Content */}
          <motion.div
            variants={itemVariants}
            className="relative z-10 mt-14 lg:mt-0"
          >
            <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl xl:text-6xl">
              Join the Future of
              <span className="block bg-linear-to-r from-blue-500 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                AI-Powered Research
              </span>
            </h1>

            <p className="mt-3 max-w-lg text-sm tracking-wide leading-5 text-slate-600 sm:text-sm">
              Create your account and get instant access to real-time
              information, intelligent analysis, and powerful research tools
              powered by Google Search and Gemini.
            </p>

            {/* Features */}
            <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4 lg:gap-4">
              <motion.div
                variants={itemVariants}
                whileHover={{
                  y: -7,
                  scale: 1.03,
                }}
                transition={{ duration: 0.25 }}
                className="cursor-pointer"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <Globe size={25} />
                </div>
                <h3 className="text-sm font-semibold">Real-time Information</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Get the latest data from the web
                </p>
              </motion.div>

              <motion.div
                variants={itemVariants}
                whileHover={{
                  y: -7,
                  scale: 1.03,
                }}
                transition={{ duration: 0.25 }}
                className="cursor-pointer"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <ShieldCheck size={25} />
                </div>
                <h3 className="text-sm font-semibold">Reliable Sources</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Cited links and credible references
                </p>
              </motion.div>

              <motion.div
                variants={itemVariants}
                whileHover={{
                  y: -7,
                  scale: 1.03,
                }}
                transition={{ duration: 0.25 }}
                className="cursor-pointer"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                  <Zap size={25} />
                </div>
                <h3 className="text-sm font-semibold">AI-Powered Analysis</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Clear, structured summaries
                </p>
              </motion.div>

              <motion.div
                variants={itemVariants}
                whileHover={{
                  y: -7,
                  scale: 1.03,
                }}
                transition={{ duration: 0.25 }}
                className="cursor-pointer"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                  <Sparkles size={25} />
                </div>
                <h3 className="text-sm font-semibold">Save Time</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Get comprehensive insights in minutes
                </p>
              </motion.div>
            </div>

            {/* Illustration Area */}
            <div className="relative mt-12 flex min-h-62.5 items-center justify-center">
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute left-0 top-5 hidden rounded-2xl border border-white bg-white/80 p-4 shadow-xl shadow-blue-100 sm:block"
              >
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Search size={17} className="text-blue-500" />
                  Latest AI Trends 2026
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-2 w-44 rounded-full bg-blue-300" />
                  <div className="h-2 w-36 rounded-full bg-slate-200" />
                  <div className="h-2 w-40 rounded-full bg-slate-200" />
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative z-10 flex h-48 w-48 items-center justify-center rounded-full border border-white/80 bg-linear-to-br from-blue-100 via-white to-violet-200 shadow-2xl shadow-blue-200/60 sm:h-56 sm:w-56"
              >
                <div className="flex h-32 w-36 items-center justify-center rounded-[40%] border-4 border-blue-200 bg-linear-to-br from-white to-blue-100 shadow-xl sm:h-40 sm:w-44">
                  <div className="flex h-20 w-28 items-center justify-center rounded-[35%] bg-linear-to-br from-slate-900 to-blue-950 shadow-inner sm:h-24 sm:w-32">
                    <div className="flex gap-5">
                      <span className="h-4 w-3 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
                      <span className="h-4 w-3 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-3 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-linear-to-br from-blue-500 to-violet-600 text-white shadow-lg">
                  <Sparkles size={23} />
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute bottom-4 right-0 hidden rounded-2xl border border-white bg-white/90 p-4 shadow-xl shadow-violet-100 sm:block"
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles size={17} className="text-blue-500" />
                  Research Insights
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Accurate answers with real sources
                </p>
              </motion.div>
            </div>
          </motion.div>

          <div className="relative z-10 mt-10 flex items-center gap-2 text-sm text-slate-500">
            <Sparkles size={18} className="text-blue-500" />
            Smarter Research · Better Decisions
          </div>
        </motion.section>

        {/* Right Side - Signup Form */}
        <section className="flex items-center justify-center px-4 py-10 sm:px-10 lg:px-12">
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
              duration: 0.7,
              ease: "easeOut",
              delay: 0.2,
            }}
            className="w-full max-w-xl rounded-3xl border border-blue-100 bg-white/90 p-6 shadow-2xl shadow-blue-100/60 backdrop-blur-xl sm:p-10"
          >
            {/* Login Link */}
            <div className="mb-3 flex justify-end text-sm">
              <span className="text-slate-500">Already have an account?</span>
              <Link
                href="/login"
                className="ml-2 font-semibold text-blue-600 hover:text-violet-600"
              >
                Login →
              </Link>
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Create Your Account
            </h2>

            <p className="mt-1 leading-5.5 text-slate-500">
              Start your journey with AI-powered research and get access to the
              latest information.
            </p>

            {/* Signup Form */}
            <form onSubmit={handleSignup} className="mt-5 space-y-5">
              {/* Full Name */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <User size={15} />
                  Full Name
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <User size={19} className="shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent px-4 py-4 text-sm outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <Mail size={15} />
                  Email Address
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <Mail size={19} className="shrink-0 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full bg-transparent px-4 py-4 text-sm outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <LockKeyhole size={15} />
                  Password
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <LockKeyhole size={19} className="shrink-0 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full bg-transparent px-4 py-4 text-sm outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <LockKeyhole size={15} />
                  Confirm Password
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <LockKeyhole size={19} className="shrink-0 text-slate-400" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="w-full bg-transparent px-4 py-4 text-sm outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label="Toggle confirm password visibility"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Create Account */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-blue-500 via-indigo-600 to-purple-600 py-4 font-semibold text-white shadow-lg shadow-blue-200 transition hover:scale-[1.01] hover:shadow-xl cursor-pointer"
              >
                <User size={19} />
                {isLoading ? "Creating Account..." : "Create Account"}
                {!isLoading && <ArrowRight size={18} />}

              </motion.button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-sm text-slate-400">Or continue with</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Google Signup */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-4 font-medium transition hover:border-blue-300 hover:bg-blue-50 cursor-pointer"
            >
              <span className="text-xl font-bold text-blue-600">G</span>
              Continue with Google
            </motion.button>

            {/* Terms */}
            <p className="mt-8 text-center text-xs leading-6 text-slate-500">
              By creating an account, you agree to our{" "}
              <Link href="#" className="font-medium text-blue-600">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="#" className="font-medium text-blue-600">
                Privacy Policy
              </Link>
              .
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
