export interface SalesRecord {
  id: string;
  date: string; // YYYY-MM-DD
  product: string;
  category: string;
  region: string;
  country?: string; // added for enhanced geo analysis
  state?: string; // added for enhanced geo analysis
  channel: string; // e.g. Online Store, Retail Outlets, Amazon Marketplace, Websites, Mobile App, Wholesale, Partner
  quantity: number;
  unitPrice: number;
  discount: number; // proportion e.g. 0.1 for 10%
  cost: number; // total cost for quantity sold
  revenue: number; // final amount paid = quantity * unitPrice * (1 - discount)
  profit: number; // revenue - cost
  salesRep?: string;
  targetAchievement?: number; // e.g. 0.85 for 85% of target achievement
}

export interface MetricCard {
  id: string;
  title: string;
  value: string | number;
  change?: string;
  changeType?: "increase" | "decrease" | "neutral";
  previousValue?: string | number;
  iconName: string;
  colorClass: string;
}

export interface DashboardFilters {
  dateRange: { start: string; end: string };
  categories: string[];
  regions: string[];
  countries: string[];
  states: string[];
  channels: string[];
  products: string[];
  searchTerm: string;
  salesReps: string[];
  revenueRange: { min: number; max: number };
  profitRange: { min: number; max: number };
}

export interface DatasetMeta {
  id: string;
  name: string;
  industry: string;
  recordCount: number;
}

