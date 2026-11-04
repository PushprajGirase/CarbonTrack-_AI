export interface UserInfo {
  id: number;
  username: string;
  email: string;
  role: string;
  wallet_balance: number;
}

export interface ActivityItem {
  id: number;
  activity_type: string;
  value: number;
  co2_saved_kg: number;
  credits_earned: number;
  timestamp: string;
  is_verified: boolean;
  is_flagged: boolean;
  review_status: string;
}

export interface DashboardData {
  username: string;
  wallet_balance: number;
  total_co2_saved_kg: number;
  total_credits: number;
  recent_activities: ActivityItem[];
}

export interface Listing {
  id: number;
  seller_name: string;
  amount: number;
  price_per_credit: number;
  is_active: boolean;
  timestamp: string;
}

export interface AdminStats {
  total_users: number;
  total_co2_saved: number;
  total_credits_issued: number;
  total_listings: number;
  total_transactions: number;
  flagged_count: number;
}

export interface FlaggedActivity {
  id: number;
  username: string;
  activity_type: string;
  value: number;
  co2_saved_kg: number;
  credits_earned: number;
  flag_reason: string;
  review_status: string;
  timestamp: string;
}

export interface CompanyStats {
  username: string;
  wallet_balance: number;
  total_offset: number;
  total_spent: number;
  credits_held: number;
  recent_purchases: {
    id: number;
    seller: string;
    amount: number;
    total_price: number;
    timestamp: string;
  }[];
}
