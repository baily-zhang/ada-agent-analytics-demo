"use client";

import {
  createContext,
  ReactNode,
  startTransition,
  useContext,
  useDeferredValue,
  useEffect,
  useState,
} from "react";

import { mockRecommendations } from "@/lib/data/mock-data";
import { DashboardFilters } from "@/lib/data/types";

const FILTERS_STORAGE_KEY = "ada-demo-filters";
const RECOMMENDATION_STORAGE_KEY = "ada-demo-recommendation-status";

const defaultFilters: DashboardFilters = {
  dateRangeDays: 7,
  channel: "all",
  topic: "all",
  modelVersion: "all",
};

type RecommendationStatus = "accepted" | "dismissed" | "saved";

interface DashboardStoreValue {
  filters: DashboardFilters;
  deferredFilters: DashboardFilters;
  updateFilters: (nextFilters: Partial<DashboardFilters>) => void;
  recommendationStatus: Record<string, RecommendationStatus | undefined>;
  setRecommendationStatus: (recommendationId: string, status: RecommendationStatus) => void;
  clearRecommendationStatus: (recommendationId: string) => void;
}

const DashboardStoreContext = createContext<DashboardStoreValue | null>(null);

export function DashboardStoreProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<DashboardFilters>(defaultFilters);
  const [recommendationStatus, setRecommendationStatusState] = useState<
    Record<string, RecommendationStatus | undefined>
  >({});
  const deferredFilters = useDeferredValue(filters);

  useEffect(() => {
    const savedFilters = window.localStorage.getItem(FILTERS_STORAGE_KEY);
    const savedStatus = window.localStorage.getItem(RECOMMENDATION_STORAGE_KEY);

    if (savedFilters) {
      try {
        setFilters({ ...defaultFilters, ...JSON.parse(savedFilters) });
      } catch {
        setFilters(defaultFilters);
      }
    }

    if (savedStatus) {
      try {
        setRecommendationStatusState(
          JSON.parse(savedStatus) as Record<string, RecommendationStatus | undefined>,
        );
      } catch {
        setRecommendationStatusState({});
      }
    } else {
      const seededStatus: Record<string, RecommendationStatus> = Object.fromEntries(
        mockRecommendations.slice(0, 1).map((item) => [item.id, "saved" as const]),
      );
      setRecommendationStatusState(seededStatus);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    window.localStorage.setItem(
      RECOMMENDATION_STORAGE_KEY,
      JSON.stringify(recommendationStatus),
    );
  }, [recommendationStatus]);

  const value: DashboardStoreValue = {
    filters,
    deferredFilters,
    updateFilters(nextFilters) {
      startTransition(() => {
        setFilters((current) => ({ ...current, ...nextFilters }));
      });
    },
    recommendationStatus,
    setRecommendationStatus(recommendationId, status) {
      startTransition(() => {
        setRecommendationStatusState((current) => ({
          ...current,
          [recommendationId]: status,
        }));
      });
    },
    clearRecommendationStatus(recommendationId) {
      startTransition(() => {
        setRecommendationStatusState((current) => {
          const next = { ...current };
          delete next[recommendationId];
          return next;
        });
      });
    },
  };

  return (
    <DashboardStoreContext.Provider value={value}>
      {children}
    </DashboardStoreContext.Provider>
  );
}

export function useDashboardStore() {
  const context = useContext(DashboardStoreContext);

  if (!context) {
    throw new Error("useDashboardStore must be used within DashboardStoreProvider");
  }

  return context;
}
