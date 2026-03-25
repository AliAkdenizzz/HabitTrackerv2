"use client";

import { useState, useCallback } from "react";
import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { VitaminCard } from "@/components/trackers/vitamin-card";
import { getInitialState } from "@/lib/initial-state";
import { DailyEntry } from "@/types";

export default function VitaminPage() {
  const today = new Date().toISOString().split("T")[0];
  const [data, setData] = useState<DailyEntry>(() => getInitialState(today));

  const updateSection = useCallback(
    (key: keyof DailyEntry["vitamin"], value: any) => {
      setData((prev) => ({
        ...prev,
        vitamin: { ...prev.vitamin, [key]: value },
      }));
    },
    []
  );

  return (
    <DetailPageLayout title="Vitaminler & Supplementler">
      <div className="space-y-6">
        {/* Tracker Card */}
        <VitaminCard
          data={data.vitamin}
          updateSection={updateSection}
        />

        {/* Notes Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
            Notlar
          </h3>
          <textarea
            placeholder="Supplement almanız neden bu şekildeydi? Notlarınızı buraya yazın..."
            className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[120px] resize-none"
          />
        </div>
      </div>
    </DetailPageLayout>
  );
}
