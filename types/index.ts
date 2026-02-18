export interface DayActivity {
  id: string;
  startTime: string;
  endTime: string;
  activity: string;
  color?: string; // User-selected color override
}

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
  // Extra fields for sleep detail page
  sleep_improvement_note: string;
  tomorrow_sleep_time: string;
  tomorrow_plan: string;
  tomorrow_activities: DayActivity[];
}

export interface ReadingSession {
  id: string;
  label: string;
  minutes: number;
}

export interface BookData {
  sessions: ReadingSession[];
  session_night: number;
  interruptions_zk: number;
  interruptions_fk: number;
  interruptions_kk: number;
  flow_recovery_count: number;
  flow_state_achieved: boolean;
  post_reading_mood: number;
  streak_target: number;
  current_streak: number;
  // Reading reflection fields
  understanding: string;
  prediction: string;
  questions: string;
  unknown_words: string;
  general_notes: string;
}

export interface ExerciseSet {
  reps: number | null;
  rpe: number | null;
  repsText?: string; // For volume days: "7-6-6-6" format
}

export interface Exercise {
  name: string;
  sets: ExerciseSet[];
}

export type WorkoutType = "Push S" | "Pull S" | "Legs S" | "Legs D" | "Push V" | "Pull V" | "Rest";

export interface SportData {
  workout_type: WorkoutType;
  set_quality: number;
  performance_trend: "Düşük" | "Nötr" | "Yüksek";
  energy_focus: number;
  exercises: Record<string, Exercise[]>;
  daily_steps: number;
  step_target: number;
  step_streak: number;
}

export interface SwimmingData {
  attended: boolean;
  duration: number;
  pre_swim_mood: number;
  post_swim_mood: number;
}

export type MealUnit = "g" | "adet" | "porsiyon";

export interface Meal {
  id: number;
  content: string;
  calories: number;
  time: string;
  amount?: number;
  unit?: MealUnit;
  fat?: number;
  carb?: number;
  protein?: number;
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
  timeOfDay: "morning" | "evening";
}

export interface VitaminData {
  adherence_score: number;
  supplements: Supplement[];
}

export interface RoutineItem {
  completed: boolean;
  note: string;
}

export interface BagChecklist {
  okul: Record<string, boolean>;
  spor: Record<string, boolean>;
}

export interface RoutineData {
  sabah: RoutineItem;
  gece: RoutineItem;
  eveDonuş: RoutineItem;
  makarna: RoutineItem;
  canta: BagChecklist;
  sc2: RoutineItem;
}

export interface StudySession {
  id: string;
  subject: string;
  minutes: number;
  completed: boolean;
}

export interface StudyData {
  planned_subject: string; // Bugün planlanmış ders
  sessions: StudySession[]; // Çalışılan oturumlar
  total_target_minutes: number; // Günlük hedef (dk)
  focus_score: number; // 1-5 odaklanma puanı
  understanding_level: number; // 1-5 anlama seviyesi
  plan_order: string[]; // Ders planı sırası (döngüsel)
  current_plan_index: number; // Şu anki ders planı indexi
  notes: string; // Günlük notlar
  study_streak: number; // Ardışık çalışma günü sayısı
}

export interface DailyEntry {
  date: string;
  sleep: SleepData;
  book: BookData;
  sport: SportData;
  swimming: SwimmingData;
  diet: DietData;
  vitamin: VitaminData;
  routine: RoutineData;
  study: StudyData;
}
