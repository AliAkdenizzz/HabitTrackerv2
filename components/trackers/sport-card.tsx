"use client";

import { useRouter } from "next/navigation";
import { Activity, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RatingStars } from "@/components/ui/rating-stars";
import { Chip } from "@/components/ui/chip";
import { SportData } from "@/types";

interface SportCardProps {
  data: SportData;
  updateSection: (key: keyof SportData, value: any) => void;
}

export function SportCard({ data, updateSection }: SportCardProps) {
  const router = useRouter();

  return (
    <Card title="PPL Antrenman" icon={Activity}>
      {/* Navigation Button */}
      <button
        onClick={() => router.push("/sport")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="mb-6">
        <Label>Antrenman Tipi</Label>
        <div className="flex gap-2 mt-2 overflow-x-auto pb-2 scrollbar-hide">
          {(["Push", "Pull", "Legs", "Rest"] as const).map((type) => (
            <Chip
              key={type}
              label={type}
              selected={data.workout_type === type}
              onClick={() => updateSection("workout_type", type)}
            />
          ))}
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
    </Card>
  );
}
