"use client";

import { useState, useEffect } from "react";
import { DailyEntry } from "@/types";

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
    },
    book: {
      session_journey_1: 0,
      session_journey_2: 0,
      session_night: 0,
      interruptions_zk: 0,
      interruptions_fk: 0,
      interruptions_kk: 0,
      flow_recovery_count: 0,
      flow_state_achieved: false,
      post_reading_mood: 3,
    },
    sport: {
      workout_type: "Rest",
      set_quality: 3,
      performance_trend: "Nötr",
      energy_focus: 3,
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
  };
}

export function useDailyData(date: string) {
  const [data, setData] = useState<DailyEntry>(getInitialState(date));
  const [isLoading, setIsLoading] = useState(true);

  // Load from database first, then localStorage as fallback
  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadData = async () => {
      setIsLoading(true);
      const initialState = getInitialState(date);

      try {
        // First try to load from database
        const response = await fetch(`/api/entries?date=${date}`);
        if (response.ok) {
          const result = await response.json();
          if (result.data) {
            // Database has data - use it
            const merged = {
              ...initialState,
              ...result.data,
              sleep: { ...initialState.sleep, ...(result.data.sleep || {}) },
              book: { ...initialState.book, ...(result.data.book || {}) },
              sport: { ...initialState.sport, ...(result.data.sport || {}) },
              swimming: { ...initialState.swimming, ...(result.data.swimming || {}) },
              diet: { ...initialState.diet, ...(result.data.diet || {}) },
              vitamin: { ...initialState.vitamin, ...(result.data.vitamin || {}) },
            };
            setData(merged);
            // Also update localStorage
            localStorage.setItem(`lifeos_${date}`, JSON.stringify(merged));
            setIsLoading(false);
            return;
          }
        }
      } catch (error) {
        console.error("Failed to load from database:", error);
      }

      // Fallback to localStorage
      const saved = localStorage.getItem(`lifeos_${date}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const merged = {
            ...initialState,
            ...parsed,
            sleep: { ...initialState.sleep, ...(parsed.sleep || {}) },
            book: { ...initialState.book, ...(parsed.book || {}) },
            sport: { ...initialState.sport, ...(parsed.sport || {}) },
            swimming: { ...initialState.swimming, ...(parsed.swimming || {}) },
            diet: { ...initialState.diet, ...(parsed.diet || {}) },
            vitamin: { ...initialState.vitamin, ...(parsed.vitamin || {}) },
          };
          setData(merged);
        } catch (e) {
          setData(initialState);
        }
      } else {
        setData(initialState);
      }
      setIsLoading(false);
    };

    loadData();
  }, [date]);

  // Auto-save to localStorage whenever data changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    const dataToSave = { ...data, date };
    localStorage.setItem(`lifeos_${date}`, JSON.stringify(dataToSave));
  }, [data, date]);

  const updateSection = <T extends Exclude<keyof DailyEntry, "date">>(
    section: T,
    key: keyof DailyEntry[T],
    value: any
  ) => {
    setData((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as object),
        [key]: value,
      },
    }));
  };

  return { data, setData, updateSection, isLoading };
}
