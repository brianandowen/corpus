export interface User {
  id: number;
  username: string;
  display_name: string;
  baseline_weight: number;
}

export interface WeightRecord {
  id: number;
  user_id: number;
  record_date: string;
  weight_kg: number;
}

export interface RunningRecord {
  id: number;
  user_id: number;
  record_date: string;
  duration_minutes: number;
  distance_km: number | null;
  note: string | null;
}

export interface StairmasterRecord {
  id: number;
  user_id: number;
  record_date: string;
  duration_minutes: number;
  level: number | null;
  note: string | null;
}

export interface StrengthRecord {
  id: number;
  user_id: number;
  record_date: string;
  body_part: "upper" | "lower";
  exercises: string;
  total_sets: number | null;
  note: string | null;
}
