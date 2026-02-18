"use client";

import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { SportCard } from "@/components/trackers/sport-card";
import { useDailyData } from "@/hooks/use-daily-data";
import { useSaveEntry } from "@/hooks/use-save-entry";
import { Toast } from "@/components/ui/toast";
import { ExerciseTable } from "@/components/ui/exercise-table";
import { WORKOUT_PROGRAMS } from "@/lib/workout-programs";
import { Exercise } from "@/types";

export default function SportPage() {
  const today = new Date().toISOString().split("T")[0];
  const { data, updateSection } = useDailyData(today);
  const { saveEntry, isSaving, showToast, setShowToast } = useSaveEntry();

  const handleSave = async () => {
    await saveEntry(today, data);
  };

  return (
    <DetailPageLayout title="PPL Antrenman" onSave={handleSave} isSaving={isSaving}>
      <div className="space-y-6">
        {/* Tracker Card */}
        <SportCard
          data={data.sport}
          updateSection={(key, value) => updateSection("sport", key, value)}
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
                updateSection("sport", "exercises", newExercises);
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

      <Toast
        message="Veriler başarıyla kaydedildi!"
        show={showToast}
        onClose={() => setShowToast(false)}
      />
    </DetailPageLayout>
  );
}
