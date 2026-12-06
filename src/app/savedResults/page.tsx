"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Search,
  Trash2,
  ExternalLink,
  X,
  FileText,
  Globe,
  CalendarDays,
  Loader2,
  AlertCircle,
  BookmarkX,
} from "lucide-react";
import { toast } from "react-toastify";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useThemeStore } from "@/store/theme-store";
import { SavedResult } from "@/types/research";
import { useRecentSearchStore } from "@/store/recent-search-store";

export default function SavedResultsPage() {
  const router = useRouter();

  const { theme, toggleTheme } = useThemeStore();
  const { addRecentSearch } = useRecentSearchStore();

  const [savedResults, setSavedResults] = useState<SavedResult[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedResult, setSelectedResult] =
    useState<SavedResult | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Apply shared theme
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark",
    );
  }, [theme]);

  // Fetch saved results
  const fetchSavedResults = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch("/api/saved-results", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to fetch saved results.",
        );
      }

      setSavedResults(result.data || []);
    } catch (err) {
      console.error("Fetch Saved Results Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedResults();
  }, []);

  // Search filter
  const filteredResults = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return savedResults;

    return savedResults.filter(
      (result) =>
        result.query.toLowerCase().includes(search) ||
        result.answer.toLowerCase().includes(search) ||
        result.sources.some(
          (source) =>
            source.title.toLowerCase().includes(search),
        ),
    );
  }, [savedResults, searchTerm]);

  // Statistics
  const totalSources = savedResults.reduce(
    (total, result) => total + result.sources.length,
    0,
  );

  // Remove saved result
  const handleUnsave = async (id: string) => {
    try {
      setDeletingId(id);

      const response = await fetch(
        `/api/saved-results?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to remove saved result.",
        );
      }

      setSavedResults((previous) =>
        previous.filter((item) => item.id !== id),
      );

      if (selectedResult?.id === id) {
        setSelectedResult(null);
      }

      toast.success("Saved result removed successfully.");
    } catch (err) {
      console.error("Unsave Result Error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to remove saved result.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Restore research in Recent Searches
  const handleSelectSearch = (search: {
    id: string;
    query: string;
    data: {
      answer: string;
      sources: SavedResult["sources"];
      searchQueries: string[];
    };
  }) => {
    addRecentSearch(search.query, search.data);
    router.push("/research");
  };

  // New Chat
  const handleNewChat = () => {
    router.push("/research");
  };

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors duration-200">
      <Sidebar
        onSelectSearch={handleSelectSearch}
        onNewChat={handleNewChat}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex-1 flex flex-col min-w-0 h-screen">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto p-5 md:p-8 space-y-7">

            {/* Page Heading */}
            <div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-500/15 flex items-center justify-center">
                  <Bookmark className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>

                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                    Saved Results
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                    Your bookmarked research, all in one place.
                  </p>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-gray-800 rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 dark:text-gray-400">
                    Total Saved Results
                  </p>

                  <Bookmark className="w-5 h-5 text-indigo-500" />
                </div>

                <h2 className="text-3xl font-bold mt-3 text-slate-900 dark:text-white">
                  {savedResults.length}
                </h2>
              </div>

              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-gray-800 rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 dark:text-gray-400">
                    Total Sources
                  </p>

                  <Globe className="w-5 h-5 text-indigo-500" />
                </div>

                <h2 className="text-3xl font-bold mt-3 text-slate-900 dark:text-white">
                  {totalSources}
                </h2>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search saved research..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/40 transition"
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Loading */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-9 h-9 animate-spin text-indigo-500" />

                <p className="mt-4 text-sm text-slate-500 dark:text-gray-400">
                  Loading saved results...
                </p>
              </div>
            )}

            {/* Error */}
            {!isLoading && error && (
              <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl p-6 text-center">
                <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />

                <p className="text-red-600 dark:text-red-400 mt-3">
                  {error}
                </p>

                <button
                  onClick={fetchSavedResults}
                  className="mt-4 px-5 py-2 rounded-lg bg-red-500 text-white text-sm hover:bg-red-600 transition"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading &&
              !error &&
              savedResults.length === 0 && (
                <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-gray-800 rounded-2xl py-16 px-5 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-500/15 flex items-center justify-center mx-auto">
                    <BookmarkX className="w-8 h-8 text-indigo-500" />
                  </div>

                  <h2 className="text-xl font-bold mt-5 text-slate-900 dark:text-white">
                    No saved results yet
                  </h2>

                  <p className="text-sm text-slate-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
                    Save important research results to access them
                    quickly whenever you need them.
                  </p>

                  <button
                    onClick={handleNewChat}
                    className="mt-6 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
                  >
                    Start Research
                  </button>
                </div>
              )}

            {/* No Search Results */}
            {!isLoading &&
              !error &&
              savedResults.length > 0 &&
              filteredResults.length === 0 && (
                <div className="text-center py-16">
                  <Search className="w-9 h-9 text-slate-400 mx-auto" />

                  <h2 className="font-semibold mt-4 text-slate-800 dark:text-white">
                    No matching results found
                  </h2>

                  <p className="text-sm text-slate-500 dark:text-gray-400 mt-2">
                    Try searching with a different keyword.
                  </p>
                </div>
              )}

            {/* Saved Result Cards */}
            {!isLoading &&
              !error &&
              filteredResults.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {filteredResults.map((result) => (
                    <div
                      key={result.id}
                      className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-gray-800 rounded-2xl p-5 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-500/15 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-indigo-500" />
                          </div>

                          <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-2">
                            {result.query}
                          </h3>
                        </div>

                        <button
                          onClick={() => handleUnsave(result.id)}
                          disabled={deletingId === result.id}
                          title="Remove saved result"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition disabled:opacity-50 shrink-0"
                        >
                          {deletingId === result.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4 cursor-pointer" />
                          )}
                        </button>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-gray-400 leading-6 mt-4 line-clamp-3">
                        {result.answer}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 mt-5 text-xs text-slate-500 dark:text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5" />
                          {result.sources.length} Sources
                        </span>

                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="w-3.5 h-3.5" />
                          {formatDate(result.created_at)}
                        </span>
                      </div>

                      <div className="border-t border-slate-100 dark:border-gray-800 mt-5 pt-4 flex justify-between items-center gap-3">
                        <button
                          onClick={() => setSelectedResult(result)}
                          className="text-sm cursor-pointer font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition"
                        >
                          View Details →
                        </button>

                        <span className="text-xs text-slate-400">
                          Saved Research
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </main>
      </div>

      {/* Research Details Modal */}
      {selectedResult && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedResult(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#111827] border border-slate-200 dark:border-gray-700 rounded-2xl shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 p-5 border-b border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827]">
              <div className="min-w-0">
                <p className="text-xs text-indigo-500 font-semibold uppercase tracking-wide">
                  Saved Research
                </p>

                <h2 className="font-bold text-lg text-slate-900 dark:text-white mt-1">
                  {selectedResult.query}
                </h2>
              </div>

              <button
                onClick={() => setSelectedResult(null)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-500"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-7">
              {/* Answer */}
              <section>
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  Research Answer
                </h3>

                <p className="text-sm leading-7 text-slate-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedResult.answer}
                </p>
              </section>

              {/* Sources */}
              <section>
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <Globe className="w-4 h-4 text-indigo-500" />
                  Sources ({selectedResult.sources.length})
                </h3>

                <div className="space-y-3">
                  {selectedResult.sources.map((source, index) => (
                    <div
                      key={`${source.url}-${index}`}
                      className="border border-slate-200 dark:border-gray-700 rounded-xl p-4"
                    >
                      <h4 className="text-sm font-medium text-slate-900 dark:text-white">
                        {source.title}
                      </h4>

                      {source.snippet && (
                        <p className="text-xs text-slate-500 dark:text-gray-400 mt-2">
                          {source.snippet}
                        </p>
                      )}

                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-3 break-all"
                      >
                        Visit Source
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </div>
                  ))}

                  {selectedResult.sources.length === 0 && (
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      No sources available.
                    </p>
                  )}
                </div>
              </section>

              {/* Search Queries */}
              <section>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
                  Search Queries
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selectedResult.search_queries.map(
                    (query, index) => (
                      <span
                        key={`${query}-${index}`}
                        className="px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs"
                      >
                        {query}
                      </span>
                    ),
                  )}

                  {selectedResult.search_queries.length === 0 && (
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      No search queries available.
                    </p>
                  )}
                </div>
              </section>

              {/* Footer */}
              <div className="flex flex-col sm:flex-row justify-between gap-3 border-t border-slate-200 dark:border-gray-800 pt-5">
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Saved on {formatDate(selectedResult.created_at)}
                </p>

                <button
                  onClick={() => handleUnsave(selectedResult.id)}
                  disabled={deletingId === selectedResult.id}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 text-sm font-medium transition disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  {deletingId === selectedResult.id
                    ? "Removing..."
                    : "Unsave Result"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
