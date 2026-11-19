import React, { useState, useRef } from "react";
import {
  Globe,
  Paperclip,
  Mic,
  ArrowRight,
  MicOff,
  X,
  FileText,
  FileImage,
} from "lucide-react";
import { toast } from "react-toastify";

interface SearchInputProps {
  onSearch: (query: string, file: File | null, searchWeb: boolean) => void;
  isLoading?: boolean;
}
//for voice Input
interface RecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((event: {
        results: ArrayLike<
          ArrayLike<{ transcript: string }> & { isFinal: boolean }
        >;
        resultIndex: number;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionInstance;
  webkitSpeechRecognition?: new () => RecognitionInstance;
};

export const SearchInput: React.FC<SearchInputProps> = ({
  onSearch,
  isLoading,
}) => {
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [query, setQuery] = useState("");
  const [searchWeb, setSearchWeb] = useState(false);
  // const [searchScope, setSearchScope] = useState("Search the web");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  //for voice Input
  const handleVoiceInput = () => {
    const speechWindow = window as SpeechWindow;

    const SpeechRecognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript;
        }
      }

      if (transcript.trim()) {
        setQuery((prev) =>
          prev ? `${prev} ${transcript.trim()}` : transcript.trim(),
        );
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      toast.error(`Voice recognition error: ${event.error}`);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      toast.error("Unable to start voice recognition.");
    }
  };

  //submit query
  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;
    onSearch(query.trim(), selectedFile, searchWeb);
    setQuery("");
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(e);
      }}
      className="dark:bg-[#121829] border border-gray-200 dark:border-gray-800/90 rounded-2xl p-4 shadow-lg hover:border-gray-700/80 transition-all focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/20"
    >
      {/* Uploaded File Preview */}
      {selectedFile && (
        <div className="mb-2 relative group w-12 flex items-center gap-2 p-1 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 max-w-xs cursor-pointer">
          <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 cursor-pointer">
            {selectedFile.type.startsWith("image/") ? (
              <FileImage size={20} />
            ) : (
              <FileText size={20} />
            )}
          </div>

          {/* Hover Tooltip */}
          <div className="absolute top-8 left-3 mb-2 hidden group-hover:block z-50 min-w-20 max-w-64 p-1.5 rounded-lg bg-white dark:bg-gray-800 text-black/70 dark:text-white/70 shadow-xl ">
            <p className="text-[10px] font-medium truncate">
              {selectedFile.name}
            </p>

            <p className="text-[10px] text-gray-400 ">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
          </div>

          <button
            type="button"
            title="Remove file"
            onClick={() => {
              setSelectedFile(null);

              if (fileInputRef.current) {
                fileInputRef.current.value = "";
              }
            }}
            className="p-1 z-50 absolute top-0 right-0 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <X size={12} />
          </button>
        </div>
      )}

      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
          }
        }}
        placeholder="Ask a question..."
        rows={2}
        className="w-full bg-transparent dark:text-gray-100 placeholder-gray-500 text-sm focus:outline-none resize-none"
      />

      <div className="flex items-center justify-between pt-3 mt-2">
        {/* Scope Dropdown Selector */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Search the web"
            onClick={() => setSearchWeb((prev) => !prev)}
            className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-200 dark:hover:bg-indigo-500/70 dark:hover:text-white transition-colors ${
              searchWeb
                ? "bg-blue-500/10 text-blue-500"
                : "bg-gray-100 text-gray-500 dark:bg-gray-800"
            }`}
          >
            <Globe
              className={`w-3.5 h-3.5 ${searchWeb ? "text-indigo-600 dark:text-indigo-400" : ""}`}
            />
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 text-gray-400">
          <div className="w-6.25 h-6.25 flex items-center justify-center">
            <input
              type="file"
              accept=".pdf,.txt,.docx,.png,.jpg,.jpeg,.webp"
              id="file-upload"
              hidden
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                if (file) {
                  setSelectedFile(file);
                }
              }}
            />
            <label
              htmlFor="file-upload"
              title="Attach file"
              className="p-2 dark:hover:text-gray-200 text-gray-500 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800/60 rounded-lg transition-colors"
            >
              <Paperclip className="w-4 h-4" />
            </label>
          </div>

          {/* Voice Input */}
          <button
            type="button"
            onClick={handleVoiceInput}
            title={isListening ? "Stop recording" : "Voice search"}
            className={`p-2 cursor-pointer rounded-lg transition-colors ${
              isListening
                ? "bg-red-500 text-white animate-pulse"
                : "text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800"
            }`}
          >
            {isListening ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>
          <button
            type="submit"
            disabled={(!query.trim() && !selectedFile) || isLoading}
            className={`p-2 rounded-xl text-white transition-all shadow-md cursor-pointer ${
              query.trim() && !isLoading
                ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30 scale-100 active:scale-95"
            }`}
          >
            {isLoading ? (
              <div className="flex flex-col items-center justify-center">
                <div
                  className={`w-4 h-4 rounded-full border-4 ${isLoading ? "border-white border-t-indigo-500" : "border-indigo-500/20 border-t-indigo-500"}  animate-spin`}
                />
              </div>
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
