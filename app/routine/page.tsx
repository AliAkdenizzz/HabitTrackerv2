"use client";

import { useState, useCallback } from "react";
import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { RoutineCard } from "@/components/trackers/routine-card";
import { getInitialState } from "@/lib/initial-state";
import { DailyEntry } from "@/types";

export default function RoutinePage() {
  const today = new Date().toISOString().split("T")[0];
  const [data, setData] = useState<DailyEntry>(() => getInitialState(today));

  const updateSection = useCallback(
    (key: keyof DailyEntry["routine"], value: any) => {
      setData((prev) => ({
        ...prev,
        routine: { ...prev.routine, [key]: value },
      }));
    },
    []
  );

  return (
    <DetailPageLayout title="Genel Rutinler">
      <div className="space-y-6">
        {/* Tracker Card */}
        <RoutineCard
          data={data.routine}
          updateSection={updateSection}
        />

        {/* Notes Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
            Notlar
          </h3>
          <textarea
            placeholder="Rutinleriniz hakkında notlarınızı buraya yazın..."
            className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[120px] resize-none"
          />
        </div>
      </div>
    </DetailPageLayout>
  );
}
