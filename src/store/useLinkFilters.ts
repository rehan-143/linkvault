import { create } from "zustand";

export type SortOption = "newest" | "oldest" | "most-clicked";

interface LinkFiltersState {
  query: string;
  sort: SortOption;
  page: number;
  setQuery: (q: string) => void;
  setSort: (s: SortOption) => void;
  setPage: (p: number) => void;
  reset: () => void;
}

export const useLinkFilters = create<LinkFiltersState>((set) => ({
  query: "",
  sort: "newest",
  page: 1,
  setQuery: (query) => set({ query, page: 1 }),
  setSort: (sort) => set({ sort, page: 1 }),
  setPage: (page) => set({ page }),
  reset: () => set({ query: "", sort: "newest", page: 1 }),
}));
