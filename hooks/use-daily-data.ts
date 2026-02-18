"use client";

import { useState, useEffect, useCallback } from "react";
import { DailyEntry, BookData, ReadingSession } from "@/types";
import { useDebouncedCallback } from "./use-debounce";

// Module-level session cache — survives component re-mounts within the same browser tab
const sessionCache = new Map<string, DailyEntry>();

// Migrate old book data format to new format
function migrateBookData(bookData: any, initialBook: BookData): BookData {
  // If already has sessions array, return merged data
  if (bookData.sessions && Array.isArray(bookData.sessions)) {
    return { ...initialBook, ...bookData };
  }

  // Migrate old format (session_journey_1, session_journey_2) to new format
  const sessions: ReadingSession[] = [];

  if (bookData.session_journey_1 !== undefined && bookData.session_journey_1 > 0) {
    sessions.push({ id: "1", label: "Yolculuk 1", minutes: bookData.session_journey_1 });
  }
  if (bookData.session_journey_2 !== undefined && bookData.session_journey_2 > 0) {
    sessions.push({ id: "2", label: "Yolculuk 2", minutes: bookData.session_journey_2 });
  }

  // If no sessions from old data, use default
  if (sessions.length === 0) {
    sessions.push({ id: "1", label: "Yolculuk", minutes: 0 });
  }

  return {
    ...initialBook,
    ...bookData,
    sessions,
  };
}

function mergeWithInitial(initialState: DailyEntry, raw: any): DailyEntry {
  return {
    ...initialState,
    ...raw,
    sleep: { ...initialState.sleep, ...(raw.sleep || {}) },
    book: migrateBookData(raw.book || {}, initialState.book),
    sport: { ...initialState.sport, ...(raw.sport || {}) },
    swimming: { ...initialState.swimming, ...(raw.swimming || {}) },
    diet: { ...initialState.diet, ...(raw.diet || {}) },
    vitamin: { ...initialState.vitamin, ...(raw.vitamin || {}) },
    routine: { ...initialState.routine, ...(raw.routine || {}) },
    study: { ...initialState.study, ...(raw.study || {}) },
  };
}

export function getInitialState(dateStr: string): DailyEntry {
  return {
    date: dateStr,
    sleep: {
      time_in_bed: 480,
      total_sleep_time: 420,
      stage_awake: 30,
      stage_rem: 90,
      stage_core: 240,
      stage_deep: 60,
      sleep_score: 80,
      respiratory_rate: 14.5,
      spo2: 98,
      wrist_temp: 36.6,
      avg_heart_rate: 58,
      morning_energy_score: 3,
      sleep_improvement_note: "",
      tomorrow_sleep_time: "",
      tomorrow_plan: "",
      tomorrow_activities: [],
    },
    book: {
      sessions: [{ id: "1", label: "Yolculuk", minutes: 0 }],
      session_night: 0,
      interruptions_zk: 0,
      interruptions_fk: 0,
      interruptions_kk: 0,
      flow_recovery_count: 0,
      flow_state_achieved: false,
      post_reading_mood: 3,
      streak_target: 75,
      current_streak: 0,
      understanding: "",
      prediction: "",
      questions: "",
      unknown_words: "",
      general_notes: "",
    },
    sport: {
      workout_type: "Rest",
      set_quality: 3,
      performance_trend: "Nötr",
      energy_focus: 3,
      exercises: {},
      daily_steps: 0,
      step_target: 10000,
      step_streak: 0,
    },
    swimming: {
      attended: false,
      duration: 0,
      pre_swim_mood: 3,
      post_swim_mood: 3,
    },
    diet: {
      weight_morning: 0,
      weight_evening: 0,
      daily_plan_adherence: 80,
      meals: [],
    },
    vitamin: {
      adherence_score: 0,
      supplements: [],
    },
    routine: {
      sabah: { completed: false, note: "" },
      gece: { completed: false, note: "" },
      eveDonuş: { completed: false, note: "" },
      makarna: { completed: false, note: "" },
      canta: { okul: {}, spor: {} },
      sc2: { completed: false, note: "" },
    },
    study: {
      planned_subject: "",
      sessions: [],
      total_target_minutes: 120,
      focus_score: 3,
      understanding_level: 3,
      plan_order: [
        "Signal & Systems",
        "Analysis of Algorithms II",
        "Computer Architecture",
        "Formal Languages & Automata",
        "Operating Systems",
        "System Simulation",
        "Human Resource Management",
        "Atatürk İlk. & İnkılap Trh II",
        "Türk Dili II",
        "Ekstra",
      ],
      current_plan_index: 0,
      notes: "",
      study_streak: 0,
    },
  };
}

export function useDailyData(date: string) {
  const [data, setData] = useState<DailyEntry>(getInitialState(date));
  const [isLoading, setIsLoading] = useState(true);

  // Load priority: memory cache → localStorage → DB
  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadData = async () => {
      const initialState = getInitialState(date);

      // 1. Memory cache — instant, no loading state
      const cached = sessionCache.get(date);
      if (cached) {
        setData(cached);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      // 2. localStorage — instant render, avoids DB round-trip
      const saved = localStorage.getItem(`lifeos_${date}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const merged = mergeWithInitial(initialState, parsed);
          sessionCache.set(date, merged);
          setData(merged);
          setIsLoading(false);
          return;
        } catch {
          // corrupted localStorage entry — fall through to DB
        }
      }

      // 3. DB fetch — only when neither cache has data
      try {
        const response = await fetch(`/api/entries?date=${date}`);
        if (response.ok) {
          const result = await response.json();
          if (result.data) {
            const merged = mergeWithInitial(initialState, result.data);
            sessionCache.set(date, merged);
            localStorage.setItem(`lifeos_${date}`, JSON.stringify(merged));
            setData(merged);
            setIsLoading(false);
            return;
          }
        }
      } catch (error) {
        console.error("Failed to load from database:", error);
      }

      // Nothing found anywhere — use initial state
      setData(initialState);
      setIsLoading(false);
    };

    loadData();
  }, [date]);

  // Debounced auto-save to localStorage (500ms delay)
  const saveToLocalStorage = useDebouncedCallback(
    (dataToSave: DailyEntry, dateStr: string) => {
      if (typeof window === "undefined") return;
      localStorage.setItem(`lifeos_${dateStr}`, JSON.stringify(dataToSave));
    },
    500
  );

  useEffect(() => {
    saveToLocalStorage({ ...data, date }, date);
  }, [data, date, saveToLocalStorage]);

  const updateSection = useCallback(
    <T extends Exclude<keyof DailyEntry, "date">>(
      section: T,
      key: keyof DailyEntry[T],
      value: any
    ) => {
      setData((prev) => {
        const next = {
          ...prev,
          [section]: {
            ...(prev[section] as object),
            [key]: value,
          },
        };
        // Keep session cache in sync so detail pages see updates immediately
        sessionCache.set(prev.date, next);
        return next;
      });
    },
    []
  );

  return { data, setData, updateSection, isLoading };
}
