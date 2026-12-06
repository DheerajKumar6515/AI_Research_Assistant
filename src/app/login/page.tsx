"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  Bot,
  Globe,
  ShieldCheck,
  Zap,
  Sparkles,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Search,
  LogIn,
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

export default function LoginPage() {
  const router = useRouter();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false); 
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!email.trim() || !password) {
    toast.error("Please enter your email and password.");
    return;
  }

  setIsLoading(true);

  try {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Login successful!");

    router.replace("/research");
  } catch {
    toast.error("Something went wrong. Please try again.");
  } finally {
    setIsLoading(false);
  }
};

 const handleGoogleLogin = async () => {
  setIsGoogleLoading(true);

  try {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      toast.error(error.message);
      setIsGoogleLoading(false);
    }
  } catch {
    toast.error("Unable to connect with Google. Please try again.");
    setIsGoogleLoading(false);
  }
};

  return (
    <main className="min-h-screen overflow-hidden bg-linear-to-br from-blue-50 via-white to-violet-100 text-slate-900">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-2">

        {/* LEFT SIDE - BRANDING */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative flex flex-col justify-between overflow-hidden px-6 py-10 sm:px-12 lg:px-9 lg:py-3"
        >
          {/* Background Effects */}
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
              Welcome Back
              <span className="mt-0 block bg-linear-to-r from-blue-500 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                to Smarter Research
              </span>
            </h1>

            <p className="mt-2 max-w-lg text-base leading-6 text-slate-600 sm:text-base">
              Access real-time information, intelligent analysis, and powerful
              research tools powered by Google Search and Gemini.
            </p>

            {/* Features */}
            <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 lg:gap-5">
              {[
                {
                  icon: Globe,
                  title: "Real-time Information",
                  description: "Get the latest data from the web",
                  color: "bg-sky-100 text-sky-600",
                },
                {
                  icon: ShieldCheck,
                  title: "Reliable Sources",
                  description: "Cited links and credible references",
                  color: "bg-emerald-100 text-emerald-600",
                },
                {
                  icon: Zap,
                  title: "AI-Powered Analysis",
                  description: "Clear, structured summaries",
                  color: "bg-violet-100 text-violet-600",
                },
                {
                  icon: Sparkles,
                  title: "Save Time",
                  description: "Get comprehensive insights in minutes",
                  color: "bg-purple-100 text-purple-600",
                },
              ].map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    variants={itemVariants}
                    whileHover={{ y: -7, scale: 1.03 }}
                    transition={{ duration: 0.25 }}
                    className="cursor-pointer"
                  >
                    <div
                      className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}
                    >
                      <Icon size={25} />
                    </div>

                    <h3 className="text-sm font-semibold">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {feature.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* AI Illustration */}
            <div className="relative mt-12 flex min-h-62.5 items-center justify-center">

              {/* Floating Search Card */}
              <motion.div
                animate={{ y: [0, -12, 0], rotate: [-2, 1, -2] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute left-0 top-5 z-20 hidden rounded-2xl border border-white bg-white/80 p-4 shadow-xl shadow-blue-100 sm:block"
              >
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Search size={17} className="text-blue-500" />
                  Ask anything...
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-2 w-44 rounded-full bg-blue-300" />
                  <div className="h-2 w-36 rounded-full bg-slate-200" />
                  <div className="h-2 w-40 rounded-full bg-slate-200" />
                </div>
              </motion.div>

              {/* Robot */}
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

              {/* Floating Research Card */}
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute bottom-4 right-0 z-20 hidden rounded-2xl border border-white bg-white/90 p-4 shadow-xl shadow-violet-100 sm:block"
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

          {/* Footer */}
          <motion.div
            variants={itemVariants}
            className="relative z-10 mt-10 flex items-center gap-2 text-sm text-slate-500"
          >
            <Sparkles size={18} className="text-blue-500" />
            Smarter Research · Better Decisions
          </motion.div>
        </motion.section>

        {/* RIGHT SIDE - LOGIN FORM */}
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
            {/* Signup Link */}
            <div className="mb-9 flex justify-end text-sm">
              <span className="text-slate-500">
                Don&apos;t have an account?
              </span>

              <Link
                href="/signup"
                className="ml-2 font-semibold text-blue-600 hover:text-violet-600"
              >
                Sign up →
              </Link>
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome Back
            </h2>

            <p className="mt-3 leading-7 text-slate-500">
              Sign in to your account and continue your research journey.
            </p>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="mt-8 space-y-6">

              {/* Email */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  Email Address
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <Mail size={19} className="shrink-0 text-slate-400" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    autoComplete="email"
                    className="w-full bg-transparent px-4 py-4 text-sm outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  Password
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <LockKeyhole
                    size={19}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full bg-transparent px-4 py-4 text-sm outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-blue-600"
                  />
                  Remember me
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-blue-600 transition hover:text-violet-600"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Sign In Button */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-linear-to-r from-violet-600 via-indigo-600 to-blue-500 py-4 font-semibold text-white shadow-lg shadow-blue-200 transition hover:shadow-xl"
              >
                <LogIn size={19} />
               {isLoading ? "Signing In..." : "Sign In"}

               {/* {!isLoading && <ArrowRight size={18} />} */}
              </motion.button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-sm text-slate-400">
                Or continue with
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Google Login */}
            <motion.button
              type="button"
              // disabled={isGoogleLoading}

              //onClick={handleGoogleLogin}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-slate-200 py-4 font-medium transition hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="text-xl font-bold text-blue-600">G</span>
             {isGoogleLoading ? "Connecting..." : "Continue with Google"}
            </motion.button>

            {/* Terms */}
            <p className="mt-8 text-center text-xs leading-6 text-slate-500">
              By signing in, you agree to our{" "}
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
