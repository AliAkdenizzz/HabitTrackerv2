"use client";

import { useState, useCallback } from "react";
import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { SportCard } from "@/components/trackers/sport-card";
import { getInitialState } from "@/lib/initial-state";
import { DailyEntry, Exercise } from "@/types";
import { ExerciseTable } from "@/components/ui/exercise-table";
import { WORKOUT_PROGRAMS } from "@/lib/workout-programs";

export default function SportPage() {
  const today = new Date().toISOString().split("T")[0];
  const [data, setData] = useState<DailyEntry>(() => getInitialState(today));

  const updateSection = useCallback(
    (key: keyof DailyEntry["sport"], value: any) => {
      setData((prev) => ({
        ...prev,
        sport: { ...prev.sport, [key]: value },
      }));
    },
    []
  );

  return (
    <DetailPageLayout title="PPL Antrenman">
      <div className="space-y-6">
        {/* Tracker Card */}
        <SportCard
          data={data.sport}
          updateSection={updateSection}
        />

        {/* Exercise Table */}
        {data.sport.workout_type !== "Rest" && WORKOUT_PROGRAMS[data.sport.workout_type] && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">
              {data.sport.workout_type} Program
            </h3>
            <ExerciseTable
              program={WORKOUT_PROGRAMS[data.sport.workout_type]}
              exercises={data.sport.exercises?.[data.sport.workout_type] || []}
              onChange={(exercises: Exercise[]) => {
                const newExercises = {
                  ...data.sport.exercises,
                  [data.sport.workout_type]: exercises,
                };
                updateSection("exercises", newExercises);
              }}
              isVolumeDay={data.sport.workout_type === "Push V" || data.sport.workout_type === "Pull V"}
            />
          </div>
        )}

        {/* Notes Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
            Notlar
          </h3>
          <textarea
            placeholder="Bugün antrenmanınız neden bu şekildeydi? Notlarınızı buraya yazın..."
            className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[120px] resize-none"
          />
        </div>
      </div>
    </DetailPageLayout>
  );
}
