"use client";

import { useState, memo } from "react";
import { useRouter } from "next/navigation";
import { ListChecks, Check, ChevronDown, ChevronRight, Backpack, Dumbbell } from "lucide-react";
import { Card } from "@/components/ui/card";
import { RoutineData, RoutineItem, BagChecklist } from "@/types";

const OKUL_CANTASI = [
  "Laptop",
  "Kalem kutusu",
  "Boş A4 kâğıtlar (veya defter)",
  "Cüzdan",
  "Anahtar",
  "Kulaklık",
  "Telefon",
  "Şarj aleti (telefon & laptop için)",
  "Su şişesi (yarı dolu)",
  "Kahve termosu",
  "Parfüm",
  "Tony & Guy sea salt spray",
  "Spirulina ve tarçın (kan şekeri için)",
  "Ekstra tişört",
  "Okuma kitabı (keyfi)",
];

const SPOR_CANTASI = [
  "Mayo, bone, gözlük",
  "Palet",
  "Havlu",
  "Wet bag (ıslak eşyalar için)",
  "Spor ayakkabısı",
  "SBD",
  "Ekstra küçük havlu",
  "Peçete",
  "Islak mendil",
  "Deodorant",
  "O günkü yiyecekler",
  "Şort (eğer o gün pantolon giyildiyse)",
];

const ROUTINES = [
  { key: "sabah", label: "Sabah Rutini", placeholder: "Ne daha iyi olabilirdi?" },
  { key: "gece", label: "Gece Rutini", placeholder: "Ne daha iyi olabilirdi?" },
  { key: "eveDonuş", label: "Eve Dönüş Rutini", placeholder: "Ne daha iyi olabilirdi?" },
  { key: "makarna", label: "Makarna Rutini", placeholder: "Ne daha iyi olabilirdi?" },
  { key: "canta", label: "Çanta Rutini", placeholder: "" },
  { key: "sc2", label: "Sc2 Rutini", placeholder: "Ne daha iyi olabilirdi?" },
] as const;

interface RoutineCardProps {
  data: RoutineData;
  updateSection: (key: keyof RoutineData, value: RoutineItem | BagChecklist) => void;
  onNavigate?: () => void;
}

function RoutineCardComponent({ data, updateSection, onNavigate }: RoutineCardProps) {
  const router = useRouter();
  const [expandedRoutine, setExpandedRoutine] = useState<string | null>(null);

  const isRoutineCompleted = (key: string): boolean => {
    if (key === "canta") {
      const canta = data.canta as BagChecklist;
      const okulCompleted = OKUL_CANTASI.every((item) => canta.okul?.[item]);
      const sporCompleted = SPOR_CANTASI.every((item) => canta.spor?.[item]);
      return okulCompleted && sporCompleted;
    }
    return (data[key as keyof RoutineData] as RoutineItem)?.completed || false;
  };

  const completedCount = ROUTINES.filter((r) => isRoutineCompleted(r.key)).length;

  const toggleRoutine = (key: string) => {
    if (key === "canta") {
      setExpandedRoutine(expandedRoutine === key ? null : key);
      return;
    }

    const current = data[key as keyof RoutineData] as RoutineItem || { completed: false, note: "" };

    if (current.completed) {
      setExpandedRoutine(expandedRoutine === key ? null : key);
    } else {
      updateSection(key as keyof RoutineData, { ...current, completed: true });
      setExpandedRoutine(key);
    }
  };

  const updateNote = (key: keyof RoutineData, note: string) => {
    const current = data[key] as RoutineItem || { completed: false, note: "" };
    updateSection(key, { ...current, note });
  };

  const toggleCompleted = (key: keyof RoutineData) => {
    if (key === "canta") return;
    const current = data[key] as RoutineItem || { completed: false, note: "" };
    updateSection(key, { ...current, completed: !current.completed });
  };

  const toggleBagItem = (bagType: "okul" | "spor", item: string) => {
    const canta = data.canta as BagChecklist || { okul: {}, spor: {} };
    const newCanta = {
      ...canta,
      [bagType]: {
        ...canta[bagType],
        [item]: !canta[bagType]?.[item],
      },
    };
    updateSection("canta", newCanta);
  };

  const getBagProgress = (bagType: "okul" | "spor"): number => {
    const canta = data.canta as BagChecklist || { okul: {}, spor: {} };
    const items = bagType === "okul" ? OKUL_CANTASI : SPOR_CANTASI;
    const completed = items.filter((item) => canta[bagType]?.[item]).length;
    return completed;
  };

  return (
    <Card title="Genel Rutinler" icon={ListChecks}>
      {/* Navigation Button */}
      <button
        onClick={() => onNavigate ? onNavigate() : router.push("/routine")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Progress indicator */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
          <span>Günlük İlerleme</span>
          <span className="text-violet-400 font-bold">{completedCount}/{ROUTINES.length}</span>
        </div>
        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-violet-600 rounded-full transition-all duration-300"
            style={{ width: `${(completedCount / ROUTINES.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Routine List */}
      <div className="space-y-2">
        {ROUTINES.map((routine) => {
          const isExpanded = expandedRoutine === routine.key;
          const isCompleted = isRoutineCompleted(routine.key);

          // Special render for Çanta
          if (routine.key === "canta") {
            const canta = data.canta as BagChecklist || { okul: {}, spor: {} };
            const okulProgress = getBagProgress("okul");
            const sporProgress = getBagProgress("spor");

            return (
              <div key={routine.key} className="overflow-hidden">
                <button
                  onClick={() => toggleRoutine(routine.key)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                    isCompleted
                      ? "bg-violet-600/20 border border-violet-500/50"
                      : "bg-zinc-900 border border-zinc-800 hover:border-zinc-700"
                  } ${isExpanded ? "rounded-b-none" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                        isCompleted
                          ? "bg-violet-600 text-white"
                          : "bg-zinc-800 text-zinc-600"
                      }`}
                    >
                      {isCompleted && <Check className="w-4 h-4" />}
                    </div>
                    <span className={`font-medium ${isCompleted ? "text-white" : "text-zinc-400"}`}>
                      {routine.label}
                    </span>
                    <span className="text-xs text-zinc-500">
                      ({okulProgress}/{OKUL_CANTASI.length} + {sporProgress}/{SPOR_CANTASI.length})
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-500 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  />
                </button>

                {isExpanded && (
                  <div className="p-4 border border-t-0 rounded-b-xl bg-zinc-900/50 border-zinc-800 space-y-4">
                    {/* Okul Çantası */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Backpack className="w-4 h-4 text-red-400" />
                        <span className="text-sm font-bold text-red-400">Günlük Okul Çantası (Ali)</span>
                        <span className="text-xs text-zinc-500 ml-auto">{okulProgress}/{OKUL_CANTASI.length}</span>
                      </div>
                      <div className="space-y-1">
                        {OKUL_CANTASI.map((item) => (
                          <button
                            key={item}
                            onClick={() => toggleBagItem("okul", item)}
                            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-black/30 transition-all text-left"
                          >
                            <div
                              className={`w-5 h-5 rounded flex items-center justify-center transition-all flex-shrink-0 ${
                                canta.okul?.[item]
                                  ? "bg-green-500 text-white"
                                  : "bg-zinc-800 border border-zinc-700"
                              }`}
                            >
                              {canta.okul?.[item] && <Check className="w-3 h-3" />}
                            </div>
                            <span
                              className={`text-sm ${
                                canta.okul?.[item] ? "text-green-400" : "text-zinc-400"
                              }`}
                            >
                              {item}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Spor Çantası */}
                    <div className="pt-4 border-t border-zinc-800">
                      <div className="flex items-center gap-2 mb-3">
                        <Dumbbell className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-bold text-blue-400">Spor & Yüzme Çantası</span>
                        <span className="text-xs text-zinc-500 ml-auto">{sporProgress}/{SPOR_CANTASI.length}</span>
                      </div>
                      <div className="space-y-1">
                        {SPOR_CANTASI.map((item) => (
                          <button
                            key={item}
                            onClick={() => toggleBagItem("spor", item)}
                            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-black/30 transition-all text-left"
                          >
                            <div
                              className={`w-5 h-5 rounded flex items-center justify-center transition-all flex-shrink-0 ${
                                canta.spor?.[item]
                                  ? "bg-green-500 text-white"
                                  : "bg-zinc-800 border border-zinc-700"
                              }`}
                            >
                              {canta.spor?.[item] && <Check className="w-3 h-3" />}
                            </div>
                            <span
                              className={`text-sm ${
                                canta.spor?.[item] ? "text-green-400" : "text-zinc-400"
                              }`}
                            >
                              {item}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }

          // Normal routine render
          const item = data[routine.key] as RoutineItem || { completed: false, note: "" };

          return (
            <div key={routine.key} className="overflow-hidden">
              <div
                role="button"
                tabIndex={0}
                onClick={() => toggleRoutine(routine.key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleRoutine(routine.key);
                  }
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer ${
                  item.completed
                    ? "bg-violet-600/20 border border-violet-500/50"
                    : "bg-zinc-900 border border-zinc-800 hover:border-zinc-700"
                } ${isExpanded ? "rounded-b-none" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCompleted(routine.key as keyof RoutineData);
                    }}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                      item.completed
                        ? "bg-violet-600 text-white"
                        : "bg-zinc-800 text-zinc-600 hover:bg-zinc-700"
                    }`}
                  >
                    {item.completed && <Check className="w-4 h-4" />}
                  </button>
                  <span className={`font-medium ${item.completed ? "text-white" : "text-zinc-400"}`}>
                    {routine.label}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-500 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                />
              </div>

              {isExpanded && (
                <div className={`p-3 border border-t-0 rounded-b-xl transition-all ${
                  item.completed
                    ? "bg-violet-600/10 border-violet-500/50"
                    : "bg-zinc-900/50 border-zinc-800"
                }`}>
                  <textarea
                    value={item.note}
                    onChange={(e) => updateNote(routine.key as keyof RoutineData, e.target.value)}
                    placeholder={routine.placeholder}
                    className="w-full bg-black/50 border border-zinc-800 rounded-lg p-3 text-sm text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all resize-none min-h-[80px]"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export const RoutineCard = memo(RoutineCardComponent);
