// src/lib/api.ts

export type Building = {
  id: number;
  name: string;
  address: string;
  aliases: string[] | null;
  latitude: number | null;
  longitude: number | null;
};

export type CatalogItem = {
  id: number;
  image_path: string | null;
  description: string;
  found_at: string;
  building_id: number;
  location_detail: string | null;
  created_at: string;
  category: string;
  status: 'unclaimed' | 'claimed' | 'archived';
  front_desk_buildings?: Building | null;
};

export type User = {
  id: string;
  username: string;
  is_admin: boolean;
  weekly_requests_count: number;
  weekly_claims_count: number;
  last_limit_reset_at: string;
};

export type ClaimedItem = {
  id: string;
  user_id: string;
  item_id: number;
  claimed_at: string;
};

export type CatalogQuery = {
  id: string;
  user_id: string;
  description: string;
  category: string;
  date_lost: string;
  location_lost: string;
  submitted_at: string;
};

function check<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data as T;
}

