import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ResearchData } from "@/types/research";

export interface RecentSearchItem {
  id: string;
  query: string;
  data: ResearchData;
  createdAt: string;
}

interface RecentSearchState {
  recentSearches: RecentSearchItem[];
  addRecentSearch: (query: string, data: ResearchData) => void;
  clearRecentSearches: () => void;
}

export const useRecentSearchStore = create<RecentSearchState>()(
  persist(
    (set) => ({
      recentSearches: [],

      addRecentSearch: (query, data) =>
        set((state) => ({
          recentSearches: [
            {
              id: `${Date.now()}-${query}`,
              query,
              data,
              createdAt: new Date().toISOString(),
            },
            ...state.recentSearches.filter(
              (item) => item.query !== query
            ),
          ].slice(0, 6),
        })),

      clearRecentSearches: () =>
        set({ recentSearches: [] }),
    }),
    {
      name: "recent-search-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
