"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Clock3,
  FileText,
  Moon,
  Search,
  Sun,
  Trash2,
  X,
  ExternalLink,
  Loader2,
  Sparkles,
} from "lucide-react";
import { toast } from "react-toastify";
import { useThemeStore } from "@/store/theme-store";

interface HistorySource {
  id?: number;
  title: string;
  url: string;
  snippet?: string;
}

interface HistoryItem {
  id: string;
  user_id: string;
  query: string;
  answer: string;
  sources: HistorySource[];
  search_queries: string[];
  created_at: string;
}

interface HistoryApiResponse {
  success: boolean;
  data?: HistoryItem[];
  message?: string;
}

export default function HistoryPage() {
  const router = useRouter();

  const { theme, toggleTheme } = useThemeStore();

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Synchronize the selected theme with the HTML root element.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // Fetch permanent research history from Supabase.
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch("/api/research-history", {
          method: "GET",
        });

        const result: HistoryApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch research history.",
          );
        }

        setHistory(result.data || []);
      } catch (err) {
        console.error("History Fetch Error:", err);

        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while fetching history.";

        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // Filter history using the search query.
  const filteredHistory = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return history;

    return history.filter(
      (item) =>
        item.query.toLowerCase().includes(search) ||
        item.answer.toLowerCase().includes(search),
    );
  }, [history, searchTerm]);

  // Delete a single research history record.
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this research history?",
    );

    if (!confirmed) return;

    try {
      setIsDeleting(id);

      const response = await fetch(
        `/api/research-history?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete research.");
      }

      setHistory((prev) => prev.filter((item) => item.id !== id));

      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }

      toast.success("Research history deleted successfully.");
    } catch (err) {
      console.error("History Delete Error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to delete research history.",
      );
    } finally {
      setIsDeleting(null);
    }
  };

  // Format the saved research date.
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b0f19] dark:text-gray-100 transition-colors duration-200">

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-gray-800 bg-white/80 dark:bg-[#0b0f19]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

             <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Sparkles size={17} className="text-white" />
              </div>

              <span className="font-bold text-sm">
                AI Research Assistant
              </span>
            </div>

         
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun size={18} className="text-indigo-500" />
              ) : (
                <Moon size={18} className="text-slate-700" />
              )}
            </button>

             <button
            type="button"
            onClick={() => router.push("/research")}
            className="flex items-center cursor-pointer gap-2 text-sm font-medium text-slate-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft size={18} />
            Back to Research
          </button>
           
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-3">
            <BookOpen size={19} />
            <span className="text-sm font-semibold tracking-wide">
              YOUR LIBRARY
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
            Research History
          </h1>

          <p className="text-sm md:text-base text-slate-600 dark:text-gray-400 max-w-2xl">
            Explore your previously completed research, revisit answers,
            and access your saved sources anytime.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-slate-500 dark:text-gray-400">
                Total Research
              </span>

              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                <FileText size={19} className="text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>

            <p className="text-3xl font-bold tabular-nums">
              {history.length}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-slate-500 dark:text-gray-400">
                Total Sources
              </span>

              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                <BookOpen size={19} className="text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>

            <p className="text-3xl font-bold tabular-nums">
              {history.reduce(
                (total, item) => total + (item.sources?.length || 0),
                0,
              )}
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search your research history..."
            className="w-full h-12 pl-12 pr-4 rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500"
          />
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 size={35} className="animate-spin text-indigo-500 mb-4" />
            <p className="text-sm text-slate-500 dark:text-gray-400">
              Loading your research history...
            </p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="text-center py-16 rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20">
            <p className="text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && history.length === 0 && (
          <div className="text-center py-20 rounded-2xl border border-dashed border-slate-300 dark:border-gray-700 bg-white/50 dark:bg-[#111827]/50">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-5">
              <BookOpen size={28} className="text-indigo-500" />
            </div>

            <h2 className="text-xl font-bold mb-2">
              No Research History Yet
            </h2>

            <p className="text-sm text-slate-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              Your completed research will appear here. Start your first
              research to build your personal library.
            </p>

            <button
              type="button"
              onClick={() => router.push("/research")}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              Start Research
            </button>
          </div>
        )}

        {/* No Search Results */}
        {!isLoading &&
          !error &&
          history.length > 0 &&
          filteredHistory.length === 0 && (
            <div className="text-center py-16">
              <Search size={30} className="mx-auto text-slate-400 mb-3" />

              <h3 className="font-semibold mb-2">
                No matching research found
              </h3>

              <p className="text-sm text-slate-500 dark:text-gray-400">
                Try searching with a different keyword.
              </p>
            </div>
          )}

        {/* Research Cards */}
        {!isLoading && !error && filteredHistory.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                Saved Research
              </h2>

              <span className="text-xs text-slate-500 dark:text-gray-400">
                {filteredHistory.length} results
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredHistory.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                      <FileText size={19} className="text-indigo-600 dark:text-indigo-400" />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={isDeleting === item.id}
                      aria-label="Delete research"
                      title="Delete research"
                      className="w-9 h-9 cursor-pointer shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors disabled:opacity-50"
                    >
                      {isDeleting === item.id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold leading-snug mb-3 line-clamp-2">
                    {item.query}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-gray-400 leading-relaxed line-clamp-3 mb-5">
                    {item.answer}
                  </p>

                  <div className="mt-auto pt-4 border-t border-slate-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-gray-400">
                      <span className="flex items-center gap-1.5">
                        <Clock3 size={14} />
                        {formatDate(item.created_at)}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <BookOpen size={14} />
                        {item.sources?.length || 0} Sources
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="flex items-center cursor-pointer gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    >
                      View Details
                      <ExternalLink size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Research Details Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 p-5 sm:p-6 border-b border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827]">
              <div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                  RESEARCH DETAILS
                </p>

                <h2 className="text-lg font-bold">
                  Saved Research
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close details"
                className="w-9 h-9 cursor-pointer flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Query */}
              <section>
                <h3 className="text-sm font-semibold text-slate-500 dark:text-gray-400 mb-2">
                  YOUR QUESTION
                </h3>

                <p className="text-base sm:text-lg font-bold leading-relaxed">
                  {selectedItem.query}
                </p>

                <p className="text-xs text-slate-500 dark:text-gray-400 mt-3">
                  {formatDate(selectedItem.created_at)}
                </p>
              </section>

              {/* Answer */}
              <section>
                <h3 className="text-sm font-semibold text-slate-500 dark:text-gray-400 mb-3">
                  RESEARCH ANSWER
                </h3>

                <div className="text-sm leading-7 text-slate-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedItem.answer}
                </div>
              </section>

              {/* Sources */}
              <section>
                <h3 className="text-sm font-semibold text-slate-500 dark:text-gray-400 mb-3">
                  SOURCES ({selectedItem.sources?.length || 0})
                </h3>

                {selectedItem.sources?.length ? (
                  <div className="space-y-3">
                    {selectedItem.sources.map((source, index) => (
                      <a
                        key={source.id ?? `${source.url}-${index}`}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-4 rounded-xl border border-slate-200 dark:border-gray-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                            {source.title}
                          </p>

                          <ExternalLink
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                        </div>

                        {source.snippet && (
                          <p className="text-xs text-slate-500 dark:text-gray-400 mt-2 leading-relaxed">
                            {source.snippet}
                          </p>
                        )}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-gray-400">
                    No sources available for this research.
                  </p>
                )}
              </section>

              {/* Search Queries */}
              {selectedItem.search_queries?.length > 0 && (
                <section>
                  <h3 className="text-sm font-semibold text-slate-500 dark:text-gray-400 mb-3">
                    SEARCH QUERIES
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {selectedItem.search_queries.map((query, index) => (
                      <span
                        key={`${query}-${index}`}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-gray-800 text-xs text-slate-600 dark:text-gray-300"
                      >
                        {query}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
