"use client";

import { memo, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Pill, ChevronRight, Sun, Moon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { VitaminData, Supplement } from "@/types";

const VITAMIN_LIST = [
  { name: "D Vitamini", dosage: "1000 IU" },
  { name: "B Vitamini", dosage: "B12" },
  { name: "Omega 3", dosage: "1000mg" },
  { name: "Creatine", dosage: "5g" },
  { name: "Magnezyum", dosage: "400mg" },
  { name: "Melatonin", dosage: "3mg" },
  { name: "Spirulina", dosage: "" },
];

interface VitaminCardProps {
  data: VitaminData;
  updateSection: (key: keyof VitaminData, value: any) => void;
  onNavigate?: () => void;
}

function VitaminCardComponent({ data, updateSection, onNavigate }: VitaminCardProps) {
  const router = useRouter();

  const getVitaminState = (name: string): "none" | "morning" | "evening" => {
    const supp = data.supplements.find((s) => s.name === name);
    if (!supp) return "none";
    return supp.timeOfDay || "morning";
  };

  const toggleVitamin = (vitamin: { name: string; dosage: string }) => {
    const currentState = getVitaminState(vitamin.name);

    if (currentState === "none") {
      // First click -> morning (purple)
      const newSupp: Supplement = {
        id: Date.now(),
        name: vitamin.name,
        dosage: vitamin.dosage,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        timeOfDay: "morning",
      };
      updateSection("supplements", [...data.supplements, newSupp]);
    } else if (currentState === "morning") {
      // Second click -> evening (orange)
      updateSection(
        "supplements",
        data.supplements.map((s) =>
          s.name === vitamin.name ? { ...s, timeOfDay: "evening" as const } : s
        )
      );
    } else {
      // Third click -> remove
      updateSection(
        "supplements",
        data.supplements.filter((s) => s.name !== vitamin.name)
      );
    }
  };

  const { morningCount, eveningCount, takenCount } = useMemo(
    () => ({
      morningCount: data.supplements.filter((s) => s.timeOfDay === "morning").length,
      eveningCount: data.supplements.filter((s) => s.timeOfDay === "evening").length,
      takenCount: data.supplements.length,
    }),
    [data.supplements]
  );

  return (
    <Card title="Vitaminler & Supplementler" icon={Pill}>
      {/* Navigation Button */}
      <button
        onClick={() => onNavigate ? onNavigate() : router.push("/vitamin")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Progress indicator */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
          <span>Günlük İlerleme</span>
          <span className="text-violet-400 font-bold">{takenCount}/{VITAMIN_LIST.length}</span>
        </div>
        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-violet-600 transition-all duration-300"
            style={{ width: `${(morningCount / VITAMIN_LIST.length) * 100}%` }}
          />
          <div
            className="h-full bg-orange-500 transition-all duration-300"
            style={{ width: `${(eveningCount / VITAMIN_LIST.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Vitamin List */}
      <div className="space-y-2">
        {VITAMIN_LIST.map((vitamin) => {
          const state = getVitaminState(vitamin.name);
          const isMorning = state === "morning";
          const isEvening = state === "evening";
          const taken = state !== "none";

          return (
            <button
              key={vitamin.name}
              onClick={() => toggleVitamin(vitamin)}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                isMorning
                  ? "bg-violet-600/20 border border-violet-500/50"
                  : isEvening
                  ? "bg-orange-500/20 border border-orange-500/50"
                  : "bg-zinc-900 border border-zinc-800 hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                    isMorning
                      ? "bg-violet-600 text-white"
                      : isEvening
                      ? "bg-orange-500 text-white"
                      : "bg-zinc-800 text-zinc-600"
                  }`}
                >
                  {isMorning && <Sun className="w-4 h-4" />}
                  {isEvening && <Moon className="w-4 h-4" />}
                </div>
                <span
                  className={`font-medium ${
                    taken ? "text-white" : "text-zinc-400"
                  }`}
                >
                  {vitamin.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {taken && (
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      isMorning
                        ? "bg-violet-600/30 text-violet-300"
                        : "bg-orange-500/30 text-orange-300"
                    }`}
                  >
                    {isMorning ? "Sabah" : "Akşam"}
                  </span>
                )}
                <span
                  className={`text-xs font-mono ${
                    isMorning
                      ? "text-violet-400"
                      : isEvening
                      ? "text-orange-400"
                      : "text-zinc-600"
                  }`}
                >
                  {vitamin.dosage}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export const VitaminCard = memo(VitaminCardComponent);
