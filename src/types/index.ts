export interface LinkWithCount {
  id: string;
  slug: string;
  destination: string;
  title: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count: { clicks: number };
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface AnalyticsSeriesPoint {
  date: string;
  count: number;
}

export interface ReferrerCount {
  referrer: string;
  count: number;
}

export interface LinkAnalytics {
  totalClicks: number;
  series: AnalyticsSeriesPoint[];
  referrers: ReferrerCount[];
}
