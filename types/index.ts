export interface SleepData {
  time_in_bed: number;
  total_sleep_time: number;
  stage_awake: number;
  stage_rem: number;
  stage_core: number;
  stage_deep: number;
  sleep_score: number;
  respiratory_rate: number;
  spo2: number;
  wrist_temp: number;
  avg_heart_rate: number;
  morning_energy_score: number;
}

export interface BookData {
  session_journey_1: number;
  session_journey_2: number;
  session_night: number;
  interruptions_zk: number;
  interruptions_fk: number;
  interruptions_kk: number;
  flow_recovery_count: number;
  flow_state_achieved: boolean;
  post_reading_mood: number;
}

export interface SportData {
  workout_type: "Push" | "Pull" | "Legs" | "Rest";
  set_quality: number;
  performance_trend: "Düşük" | "Nötr" | "Yüksek";
  energy_focus: number;
}

export interface SwimmingData {
  attended: boolean;
  duration: number;
  pre_swim_mood: number;
  post_swim_mood: number;
}

export interface Meal {
  id: number;
  content: string;
  calories: number | string;
  time: string;
}

export interface DietData {
  weight_morning: number;
  weight_evening: number;
  daily_plan_adherence: number;
  meals: Meal[];
}

export interface Supplement {
  id: number;
  name: string;
  dosage: string;
  time: string;
}

export interface VitaminData {
  adherence_score: number;
  supplements: Supplement[];
}

export interface DailyEntry {
  date: string;
  sleep: SleepData;
  book: BookData;
  sport: SportData;
  swimming: SwimmingData;
  diet: DietData;
  vitamin: VitaminData;
}
