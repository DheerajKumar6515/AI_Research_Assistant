import React, { useState, useEffect } from "react";
import { ResearchApiResponse } from "@/types/research";
import Markdown from "react-markdown";
import {
  ExternalLink,
  Layers,
  Copy,
  Download,
  Share2,
  Bookmark,
  BookmarkCheck,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";

interface SourcesPanelProps {
  currentResearch: ResearchApiResponse | null;
  currentQuery: string;
}

export const SourcesPanel: React.FC<SourcesPanelProps> = ({
  currentResearch,
  currentQuery,
}) => {
  const [activeTab, setActiveTab] = useState<"Summary" | "Sources">("Summary");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  };

  const handleCopyAnswer = async () => {
    const answer = currentResearch?.data?.answer;

    if (!answer) {
      toast.error("No research answer available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(answer);
      toast.success("copied!");
    } catch (error) {
      console.error("Copy error:", error);
      toast.error("Unable to copy answer.");
    }
  };

  const handleDownloadAnswer = () => {
    const research = currentResearch?.data;

    if (!research) {
      toast.error("No research available to download.");
      return;
    }

    const content = `# Research Answer

${research.answer}

## Sources

${research.sources
  .map((source, index) => `${index + 1}. [${source.title}](${source.url})`)
  .join("\n")}
`;

    const blob = new Blob([content], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "research-answer.md";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    toast.success("Research downloaded successfully!");
  };

  const handleShareResearch = async () => {
    const research = currentResearch?.data;

    if (!research) {
      toast.error("No research available to share.");
      return;
    }

    const sourceText = research.sources
      .map((source, index) => `${index + 1}. ${source.title}\n${source.url}`)
      .join("\n\n");

    const shareText = `${research.answer}\n\nSources:\n\n${sourceText}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "AI Research Assistant - Research",
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        toast.success("Research copied! You can share it now.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      console.error("Share error:", error);
      toast.error("Unable to share research.");
    }
  };

  const handleSaveResult = async () => {
    if (!currentResearch?.data || !currentQuery || isSaving || isSaved) {
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/saved-results", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: currentQuery,
          answer: currentResearch.data.answer,
          sources: currentResearch.data.sources,
          searchQueries: currentResearch.data.searchQueries,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        toast.error(result.message || "Unable to save research.");
        return;
      }

      setIsSaved(true);
      toast.success("Research saved successfully!");
    } catch (error) {
      console.error("Saved Result Error:", error);
      toast.error("Something went wrong while saving research.");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    setIsSaved(false);
  }, [currentQuery]);

  return (
    <aside className="w-80 dark:bg-[#0d1322] border-l border-gray-300 flex flex-col h-screen select-none shrink-0 p-2">
      {/* Panel Top Header */}
      <div className="px-2 py-1 border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 dark:text-indigo-400" />
          <h3 className="font-bold font-sans text-sm dark:text-white">
            Search Results
          </h3>
        </div>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 cursor-pointer bg-gray-200/60 dark:bg-gray-800 px-2.5 py-1 rounded-xl">
          {currentResearch?.data ? currentResearch.data.sources?.length : ""}{" "}
          sources
        </span>
      </div>

      {/* Tab Switcher */}
      <div className="flex mt-1 bg-gray-100 rounded-2xl dark:border-gray-800 p-1 gap-2 dark:bg-[#121829]/50">
        <button
          onClick={() => setActiveTab("Summary")}
          className={`flex-1 py-1.5 text-xs cursor-pointer font-medium rounded-xl transition-all ${
            activeTab === "Summary"
              ? "dark:bg-indigo-600 bg-white/70 text-indigo-700 dark:text-white shadow-sm"
              : "dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-800/60 hover:bg-white"
          }`}
        >
          Summary
        </button>
        <button
          onClick={() => setActiveTab("Sources")}
          className={`flex-1 py-1.5 cursor-pointer text-xs font-medium rounded-lg transition-all ${
            activeTab === "Sources"
              ? "dark:bg-indigo-600 bg-white rounded-xl text-indigo-500 shadow-sm dark:text-white"
              : "text-gray-500 dark:hover:text-gray-200 hover:text-indigo-700 rounded-xl hover:bg-white dark:hover:bg-gray-800/60"
          }`}
        >
          Sources
        </button>
      </div>

      <div className="relative p-1.5 mt-2 border overflow-y-scroll scrollbar-none rounded-lg border-gray-400/30 shadow">
        {/*copy button */}
        {activeTab === "Summary" ? (
          <div className="absolute z-50 top-0 right-0 flex gap-1 px-4 ">
            {/* Bookmark button */}
            <button
              onClick={handleSaveResult}
              disabled={!currentResearch?.data || isSaving || isSaved}
              title={isSaved ? "Saved" : "Save Result"}
              aria-label={isSaved ? "Research saved" : "Save research"}
              className="flex items-center justify-center p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isSaved ? (
                <BookmarkCheck className="w-3.5 h-3.5 cursor-pointer text-emerald-500" />
              ) : (
                <Bookmark className="w-3.5 h-3.5 cursor-pointer" />
              )}
            </button>

            <button
              onClick={handleCopyAnswer}
              disabled={!currentResearch?.data?.answer}
              className=" text-xs py-1 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            {/* Download button */}
            <button
              onClick={handleDownloadAnswer}
              disabled={!currentResearch?.data}
              className="flex items-center justify-center cursor-pointer text-xs rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            {/* share button */}
            <button
              onClick={handleShareResearch}
              disabled={!currentResearch?.data}
              className="flex items-center text-xs py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>

          </div>
        ) : (
          ""
        )}

        {/*Search result answer */}
        <div className=" overflow-y-scroll scroll-smooth max-h-138 h-auto">
          {/*search result */}
          <div
            className={`z-0 text-sm tracking-wide text-black/60 dark:text-gray-400 ${activeTab === "Sources" ? "hidden" : "block pt-3"}`}
          >
            <Markdown>
              {currentResearch?.data
                ? currentResearch.data.answer
                : "search anythings ?"}
            </Markdown>
          </div>
        </div>

        {/* Panel Content Body */}
        <div className="flex-1 overflow-y-auto mt-3 p-0 space-y-4">
          {activeTab === "Summary" ? (
            ""
          ) : (
            <div className="space-y-3">
              <h4
                className={`text-xs font-semibold dark:text-gray-400 uppercase tracking-wider`}
              >
                {currentResearch
                  ? `All Indexed Sources (${currentResearch?.data?.sources?.length})`
                  : "No Source link.."}
              </h4>
              {currentResearch?.data?.sources.map((source, index) => {
                const domain = getDomain(source.url);
                return (
                  <div
                    key={source.url}
                    className="p-2 rounded-xl dark:bg-[#121829] border border-gray-200 shadow space-y-1"
                  >
                    {/* Website information */}
                    <div className="flex items-center gap-2">
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`}
                        alt=""
                        className="w-4 h-4 rounded-sm"
                      />

                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {domain}
                      </span>

                      <span className="ml-auto text-xs text-gray-400">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="">
                      {/* <span className="text-xs font-semibold dark:text-indigo-400 flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        Source
                      </span> */}
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dark:text-gray-400 dark:hover:text-white transition-colors hover:text-black/60"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="flex justify-end">
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-indigo-500"
                        aria-label={`Open ${source.title}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    {/* <p className="text-xs font-medium dark:text-gray-200">
                      {source.title}
                    </p>
                    <p className="text-[10px] text-blue-500 dark:text-gray-400 truncate dark:bg-gray-900  rounded">
                      {source.url}
                    </p> */}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
