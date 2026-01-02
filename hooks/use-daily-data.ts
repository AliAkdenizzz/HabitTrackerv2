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

  // Load from localStorage on mount and date change
  useEffect(() => {
    if (typeof window === "undefined") return;

    const saved = localStorage.getItem(`lifeos_${date}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const initialState = getInitialState(date);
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
        setData(getInitialState(date));
      }
    } else {
      setData(getInitialState(date));
    }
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

  return { data, setData, updateSection };
}
