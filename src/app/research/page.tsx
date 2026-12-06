"use client";
import Split from "react-split";
import React, { useState,useEffect } from "react";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { SearchInput } from "@/components/research/SearchInput";
import { SuggestedPrompts } from "@/components/research/SuggestedPrompts";
import { SourcesPanel } from "@/components/research/SourcesPanel";
import { mockSuggestedPrompts, mockExampleQuestions } from "@/lib/mock-data";
import {
  useRecentSearchStore,
  type RecentSearchItem,
} from "@/store/recent-search-store";
import {userdetailStore} from "@/store/user-detail-store"
import { ResearchApiResponse } from "@/types/research";
import SuggestedCard from "@/components/research/SuggestedCard";
import {useThemeStore} from '@/store/theme-store';
import { toast } from "react-toastify";

export default function research() {
  const {userName}=userdetailStore()
  const { theme, toggleTheme } = useThemeStore();
  const { addRecentSearch } = useRecentSearchStore();
  const [currentResearch, setCurrentResearch] =
    useState<ResearchApiResponse | null>(null);

  const [currentQuery, setCurrentQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Toggle theme state and update root HTML element classes
  useEffect(() => {
  document.documentElement.classList.toggle("dark", theme === "dark");
}, [theme]);

  // Handle user executing a search query
  const handleSearch = async (
    query: string,
    file: File | null,
    searchWeb: boolean,
  ) => {
    setIsLoading(true);

    const formData = new FormData();

    formData.append("query", query);
    formData.append("searchWeb", String(searchWeb));

    if (file) {
      formData.append("file", file);
    }

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        body: formData,
      });

      const result: ResearchApiResponse = await response.json();

      // Handle API errors
      if (response.status === 429) {
        toast.error(
          "You've reached the API usage limit. Please try again later.",
        );
        return;
      }

      if (response.status === 413) {
        toast.error("File size must be less than 10MB.");
        return;
      }

      if (!response.ok || !result.success || !result.data) {
        toast.error(result.message || "Unable to complete your research.");
        return;
      }

      // Save successful research result
      setCurrentResearch(result);
      setCurrentQuery(query);


      // Update recent searches
      addRecentSearch(query, result.data);


    } catch (error) {
      console.error("Fetch error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  //Restore search data
  const handleSelectRecentSearch = (search: RecentSearchItem) => {
    setCurrentResearch({
      success: true,
      data: search.data,
    });
    setCurrentQuery(search.query);
  };

  // Reset view for "New Chat"
  const handleNewChat = () => {
    setCurrentResearch(null);
    setCurrentQuery("");
  };


  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors duration-200">
      <Sidebar
        onSelectSearch={handleSelectRecentSearch}
        onNewChat={handleNewChat}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex-1 flex flex-col h-screen">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        <Split
          className="split"
          minSize={300}
          direction="horizontal"
          sizes={[90, 10]}
          gutterSize={5}
          gutterAlign="end"
        >
          <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-8 space-y-8">
            <div className="space-y-6 pt-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  Good morning, {userName} <span className="text-2xl">👋</span>
                </h2>
                <p className="text-[13px] font-sans font-medium text-slate-600 dark:text-gray-400 mt-1">
                  Ask anything, and I&apos;ll search the web to give you the
                  most accurate and up-to-date information.
                </p>
              </div>

              <SuggestedCard
                prompts={mockSuggestedPrompts}
                onSelectQuery={handleSearch}
              />

              <SearchInput onSearch={handleSearch} isLoading={isLoading} />

              <SuggestedPrompts
                exampleQuestions={mockExampleQuestions}
                onSelectQuery={handleSearch}
              />

            </div>
          </main>

          <SourcesPanel currentResearch={currentResearch}   currentQuery={currentQuery}/>
        </Split>
      </div>
    </div>
  );
}
