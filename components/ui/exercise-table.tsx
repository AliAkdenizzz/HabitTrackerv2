"use client";

import { useState } from "react";
import { Exercise } from "@/types";
import { WorkoutProgram } from "@/lib/workout-programs";

interface ExerciseTableProps {
  program: WorkoutProgram[];
  exercises: Exercise[];
  onChange: (exercises: Exercise[]) => void;
  isVolumeDay?: boolean;
}

export function ExerciseTable({ program, exercises, onChange, isVolumeDay = false }: ExerciseTableProps) {
  const [openRpeDropdown, setOpenRpeDropdown] = useState<{ exerciseIdx: number; setIdx: number } | null>(null);

  // Initialize exercises if empty or mismatched
  if (exercises.length === 0 && program.length > 0) {
    const initialExercises: Exercise[] = program.map((prog) => ({
      name: prog.name,
      sets: Array(prog.sets).fill(null).map(() => ({ reps: null, rpe: null })),
    }));
    onChange(initialExercises);
    return null;
  }

  if (program.length === 0) {
    return (
      <div className="text-center py-8 text-zinc-500">
        Bu antrenman tipi için henüz program tanımlanmamış.
      </div>
    );
  }

  const updateSet = (exerciseIdx: number, setIdx: number, field: "reps" | "rpe", value: number | null) => {
    const newExercises = [...exercises];
    if (!newExercises[exerciseIdx]) return;

    newExercises[exerciseIdx] = {
      ...newExercises[exerciseIdx],
      sets: [...newExercises[exerciseIdx].sets],
    };

    newExercises[exerciseIdx].sets[setIdx] = {
      ...newExercises[exerciseIdx].sets[setIdx],
      [field]: value,
    };

    onChange(newExercises);
  };

  // Volume days: Simple list with combined reps input
  if (isVolumeDay) {
    const getRepsText = (exercise: Exercise) => {
      return exercise.sets[0]?.repsText || "";
    };

    const setRepsText = (exerciseIdx: number, value: string) => {
      const newExercises = [...exercises];
      if (!newExercises[exerciseIdx]) return;

      newExercises[exerciseIdx] = {
        ...newExercises[exerciseIdx],
        sets: [{ reps: null, rpe: null, repsText: value }],
      };
      onChange(newExercises);
    };

    return (
      <div className="space-y-3">
        {exercises.map((exercise, exerciseIdx) => (
          <div
            key={exerciseIdx}
            className="flex items-center gap-4 bg-black/30 rounded-xl p-4 border border-zinc-800"
          >
            <div className="flex-1 text-sm text-white">
              {exercise.name}
            </div>
            <input
              type="text"
              value={getRepsText(exercise)}
              onChange={(e) => setRepsText(exerciseIdx, e.target.value)}
              placeholder="7-6-6-6"
              className="w-32 bg-zinc-800 border border-zinc-700 rounded-lg py-2 px-3 text-sm text-white text-center font-bold focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none placeholder-zinc-600"
            />
          </div>
        ))}
      </div>
    );
  }

  // Strength/Deadlift days: Table with RPE + Reps
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-zinc-800">
            <th className="text-left py-3 px-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Egzersiz
            </th>
            {Array.from({ length: Math.max(...exercises.map(e => e.sets.length), 1) }).map((_, idx) => (
              <th key={idx} className="py-3 px-2 text-center text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Set {idx + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {exercises.map((exercise, exerciseIdx) => (
            <tr key={exerciseIdx} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
              <td className="py-3 px-4 text-sm text-white">
                {exercise.name}
              </td>
              {exercise.sets.map((set, setIdx) => (
                <td key={setIdx} className="py-2 px-2">
                  <div className="flex flex-col gap-1.5 min-w-[70px]">
                    {/* RPE Button */}
                    <div className="relative">
                      <button
                        onClick={() => setOpenRpeDropdown(
                          openRpeDropdown?.exerciseIdx === exerciseIdx && openRpeDropdown?.setIdx === setIdx
                            ? null
                            : { exerciseIdx, setIdx }
                        )}
                        className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                          set.rpe
                            ? "bg-violet-600 text-white"
                            : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                        }`}
                      >
                        {set.rpe ? `RPE ${set.rpe}` : "RPE"}
                      </button>

                      {/* RPE Dropdown */}
                      {openRpeDropdown?.exerciseIdx === exerciseIdx && openRpeDropdown?.setIdx === setIdx && (
                        <div className="absolute top-full left-0 mt-1 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl z-50 overflow-hidden">
                          <div className="grid grid-cols-2 gap-0.5 p-1">
                            {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((rpe) => (
                              <button
                                key={rpe}
                                onClick={() => {
                                  updateSet(exerciseIdx, setIdx, "rpe", rpe);
                                  setOpenRpeDropdown(null);
                                }}
                                className={`px-3 py-1.5 text-xs font-bold rounded transition-all ${
                                  set.rpe === rpe
                                    ? "bg-violet-600 text-white"
                                    : "text-zinc-300 hover:bg-zinc-800"
                                }`}
                              >
                                {rpe}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Reps Input */}
                    <input
                      type="number"
                      value={set.reps ?? ""}
                      onChange={(e) => {
                        const val = e.target.value === "" ? null : parseInt(e.target.value);
                        updateSet(exerciseIdx, setIdx, "reps", val);
                      }}
                      placeholder="-"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-1.5 px-2 text-xs text-white text-center font-bold focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none placeholder-zinc-600"
                      min="0"
                    />
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
