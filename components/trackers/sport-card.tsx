"use client";

import { useState, memo } from "react";
import { useRouter } from "next/navigation";
import { Activity, ChevronRight, Footprints, Flame, Check, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RatingStars } from "@/components/ui/rating-stars";
import { InputNumber } from "@/components/ui/input-number";
import { SportData } from "@/types";

interface SportCardProps {
  data: SportData;
  updateSection: (key: keyof SportData, value: any) => void;
  onNavigate?: () => void;
}

type WorkoutType = SportData["workout_type"];

const WORKOUT_TOGGLES: Record<string, [WorkoutType, WorkoutType]> = {
  Push: ["Push S", "Push V"],
  Pull: ["Pull S", "Pull V"],
  Legs: ["Legs S", "Legs D"],
};

function getButtonState(currentType: WorkoutType, buttonName: string): { label: string; isSelected: boolean; variant: "S" | "V" | null } {
  if (buttonName === "Rest") {
    return { label: "Rest", isSelected: currentType === "Rest", variant: null };
  }

  const togglePair = WORKOUT_TOGGLES[buttonName];
  if (!togglePair) return { label: buttonName, isSelected: false, variant: null };

  if (currentType === togglePair[0]) {
    return { label: `${buttonName} S`, isSelected: true, variant: "S" };
  }
  if (currentType === togglePair[1]) {
    return { label: buttonName === "Legs" ? `${buttonName} D` : `${buttonName} V`, isSelected: true, variant: "V" };
  }

  return { label: buttonName, isSelected: false, variant: null };
}

function getNextType(currentType: WorkoutType, buttonName: string): WorkoutType {
  if (buttonName === "Rest") return "Rest";

  const togglePair = WORKOUT_TOGGLES[buttonName];
  if (!togglePair) return currentType;

  // If not selected, select S variant
  if (currentType !== togglePair[0] && currentType !== togglePair[1]) {
    return togglePair[0];
  }
  // If S variant selected, switch to V/D variant
  if (currentType === togglePair[0]) {
    return togglePair[1];
  }
  // If V/D variant selected, switch back to S variant
  return togglePair[0];
}

// Circular Progress Ring Component
function StepRing({ steps, target, streak }: { steps: number; target: number; streak: number }) {
  const percentage = Math.min((steps / target) * 100, 100);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const isGoalReached = steps >= target;

  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-32 h-32 transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="64"
          cy="64"
          r="45"
          stroke="currentColor"
          strokeWidth="8"
          fill="none"
          className="text-zinc-800"
        />
        {/* Progress circle */}
        <circle
          cx="64"
          cy="64"
          r="45"
          stroke="currentColor"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={`transition-all duration-500 ${
            isGoalReached ? "text-green-500" : "text-violet-500"
          }`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Footprints className={`w-5 h-5 mb-1 ${isGoalReached ? "text-green-400" : "text-violet-400"}`} />
        <span className={`text-lg font-black ${isGoalReached ? "text-green-400" : "text-white"}`}>
          {steps.toLocaleString()}
        </span>
        <span className="text-[10px] text-zinc-500 font-medium">
          / {target.toLocaleString()}
        </span>
      </div>
      {/* Streak badge */}
      {streak > 0 && (
        <div className="absolute -top-1 -right-1 flex items-center gap-1 bg-orange-500/20 border border-orange-500/50 rounded-full px-2 py-0.5">
          <Flame className="w-3 h-3 text-orange-400" />
          <span className="text-xs font-bold text-orange-400">{streak}</span>
        </div>
      )}
    </div>
  );
}

function SportCardComponent({ data, updateSection, onNavigate }: SportCardProps) {
  const router = useRouter();
  const [editingTarget, setEditingTarget] = useState(false);
  const [tempTarget, setTempTarget] = useState("");

  const handleButtonClick = (buttonName: string) => {
    const nextType = getNextType(data.workout_type, buttonName);
    updateSection("workout_type", nextType);
  };

  const steps = data.daily_steps || 0;
  const stepTarget = data.step_target || 10000;
  const stepStreak = data.step_streak || 0;
  const isStepGoalReached = steps >= stepTarget;

  const handleTargetDoubleClick = () => {
    setTempTarget(String(stepTarget));
    setEditingTarget(true);
  };

  const saveTarget = () => {
    const newTarget = parseInt(tempTarget) || 10000;
    updateSection("step_target", newTarget);
    setEditingTarget(false);
  };

  return (
    <Card title="PPL Antrenman" icon={Activity}>
      {/* Navigation Button */}
      <button
        onClick={() => onNavigate ? onNavigate() : router.push("/sport")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="mb-6">
        <Label>Antrenman Tipi</Label>
        <div className="flex gap-2 mt-2 overflow-x-auto pb-2 scrollbar-hide">
          {["Push", "Pull", "Legs", "Rest"].map((buttonName) => {
            const state = getButtonState(data.workout_type, buttonName);
            return (
              <button
                key={buttonName}
                onClick={() => handleButtonClick(buttonName)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                  state.isSelected
                    ? state.variant === "V"
                      ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                      : "bg-violet-600 text-white shadow-lg shadow-violet-500/30"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                }`}
              >
                {state.label}
              </button>
            );
          })}
        </div>
      </div>

      {data.workout_type !== "Rest" && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <Label>Set Kalitesi</Label>
            <div className="flex justify-center mt-2">
              <RatingStars
                value={data.set_quality}
                onChange={(v) => updateSection("set_quality", v)}
              />
            </div>
          </div>

          <div>
            <Label>Performans Trendi</Label>
            <div className="flex bg-black rounded-xl p-1.5 mt-2 border border-zinc-800">
              {(["Düşük", "Nötr", "Yüksek"] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => updateSection("performance_trend", opt)}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                    data.performance_trend === opt
                      ? "bg-violet-600 text-white shadow-md"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Enerji ve Odak</Label>
            <div className="flex justify-center mt-2">
              <RatingStars
                value={data.energy_focus}
                onChange={(v) => updateSection("energy_focus", v)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Daily Steps Section */}
      <div className="mt-6 pt-6 border-t border-zinc-800/50">
        <div className="flex items-center justify-between mb-4">
          <Label className="mb-0">Günlük Adım</Label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Hedef:</span>
            {editingTarget ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={tempTarget}
                  onChange={(e) => setTempTarget(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveTarget();
                    if (e.key === "Escape") setEditingTarget(false);
                  }}
                  className="w-20 bg-zinc-800 border border-violet-500 rounded-lg px-2 py-1 text-xs text-center text-violet-400 font-bold focus:outline-none"
                />
                <button onClick={saveTarget} className="p-1 text-green-500 hover:text-green-400">
                  <Check className="w-3 h-3" />
                </button>
                <button onClick={() => setEditingTarget(false)} className="p-1 text-red-500 hover:text-red-400">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <span
                onDoubleClick={handleTargetDoubleClick}
                className="text-xs text-violet-400 font-bold cursor-pointer hover:text-violet-300 transition-colors"
                title="Çift tıkla düzenle"
              >
                {stepTarget.toLocaleString()}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-6">
          <StepRing steps={steps} target={stepTarget} streak={stepStreak} />
          <div className="flex-1 space-y-3">
            <InputNumber
              value={steps}
              onChange={(v) => updateSection("daily_steps", v)}
              placeholder="0"
            />
            {isStepGoalReached && (
              <div className="flex items-center gap-2 text-green-400 text-xs font-bold">
                <Flame className="w-4 h-4" />
                Hedef tamamlandı!
              </div>
            )}
            {!isStepGoalReached && steps > 0 && (
              <div className="text-xs text-zinc-500">
                Hedefe <span className="text-violet-400 font-bold">{(stepTarget - steps).toLocaleString()}</span> adım kaldı
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export const SportCard = memo(SportCardComponent);
