"use client";

import { useState, useCallback } from "react";
import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { SleepCard } from "@/components/trackers/sleep-card";
import { DayPlanner } from "@/components/ui/day-planner";
import { getInitialState } from "@/lib/initial-state";
import { DailyEntry } from "@/types";

export default function SleepPage() {
  const today = new Date().toISOString().split("T")[0];
  const [data, setData] = useState<DailyEntry>(() => getInitialState(today));

  const updateSection = useCallback(
    (key: keyof DailyEntry["sleep"], value: any) => {
      setData((prev) => ({
        ...prev,
        sleep: { ...prev.sleep, [key]: value },
      }));
    },
    []
  );

  return (
    <DetailPageLayout title="Uyku & Rejenerasyon">
      <div className="space-y-6">
        {/* Tracker Card */}
        <SleepCard data={data.sleep} updateSection={updateSection} />

        {/* Extra Info Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
            Ekstra Bilgiler
          </h3>

          {/* Sleep Improvement Note */}
          <div>
            <label className="block text-xs font-bold text-violet-400 uppercase tracking-wider mb-2">
              Uyku ile ilgili ne daha iyi olabilirdi?
            </label>
            <textarea
              value={data.sleep.sleep_improvement_note || ""}
              onChange={(e) => updateSection("sleep_improvement_note", e.target.value)}
              placeholder="Her gün bir fikir ya da ne kötü gitti..."
              className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[80px] resize-none"
            />
          </div>

          {/* Tomorrow Sleep Time */}
          <div>
            <label className="block text-xs font-bold text-violet-400 uppercase tracking-wider mb-2">
              Yarın Kaçta Uyumalısın?
            </label>
            <input
              type="time"
              value={data.sleep.tomorrow_sleep_time || ""}
              onChange={(e) => updateSection("tomorrow_sleep_time", e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white text-lg font-mono focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all"
            />
          </div>
        </div>

        {/* Tomorrow Plan Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
            Yarının Planı
          </h3>

          <DayPlanner
            activities={data.sleep.tomorrow_activities || []}
            onChange={(activities) => updateSection("tomorrow_activities", activities)}
          />

          {/* Additional Notes */}
          <div className="pt-4 border-t border-zinc-800">
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Ek Notlar
            </label>
            <textarea
              value={data.sleep.tomorrow_plan || ""}
              onChange={(e) => updateSection("tomorrow_plan", e.target.value)}
              placeholder="Yarın için ekstra notlar..."
              className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[80px] resize-none"
            />
          </div>
        </div>
      </div>
    </DetailPageLayout>
  );
}
