"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Utensils, Plus, Trash2, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { Slider } from "@/components/ui/slider";
import { DietData } from "@/types";

interface DietCardProps {
  data: DietData;
  updateSection: (key: keyof DietData, value: any) => void;
}

export function DietCard({ data, updateSection }: DietCardProps) {
  const router = useRouter();
  const [mealInput, setMealInput] = useState("");

  const handleAddMeal = () => {
    if (!mealInput.trim()) return;

    const parts = mealInput.split(",");
    const content = parts[0].trim();
    const calories = parts.length > 1 ? parseInt(parts[1].trim()) : "";

    const newMeal = {
      id: Date.now(),
      content,
      calories,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    updateSection("meals", [...data.meals, newMeal]);
    setMealInput("");
  };

  const handleRemoveMeal = (id: number) => {
    updateSection(
      "meals",
      data.meals.filter((m) => m.id !== id)
    );
  };

  const totalCalories = data.meals.reduce(
    (acc, curr) => acc + (parseInt(String(curr.calories)) || 0),
    0
  );

  return (
    <Card title="Beslenme & Kilo" icon={Utensils}>
      {/* Navigation Button */}
      <button
        onClick={() => router.push("/diet")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <Label>Sabah Kilo (kg)</Label>
          <InputNumber
            step={0.1}
            value={data.weight_morning}
            onChange={(v) => updateSection("weight_morning", v)}
          />
        </div>
        <div>
          <Label>Akşam Kilo (kg)</Label>
          <InputNumber
            step={0.1}
            value={data.weight_evening}
            onChange={(v) => updateSection("weight_evening", v)}
          />
        </div>
      </div>

      <div className="mb-6">
        <Label>Plana Sadakat</Label>
        <Slider
          value={data.daily_plan_adherence}
          onChange={(v) => updateSection("daily_plan_adherence", v)}
          min={0}
          max={100}
        />
      </div>

      <div className="mt-6 border-t border-zinc-800/50 pt-4">
        <Label>Öğün Ekle (İsim, Kalori)</Label>
        <div className="flex gap-3 mt-2">
          <input
            type="text"
            value={mealInput}
            onChange={(e) => setMealInput(e.target.value)}
            placeholder="Örn: Yumurta, 120"
            className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 text-white h-12 transition-all"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddMeal();
            }}
          />
          <button
            onClick={handleAddMeal}
            className="bg-violet-600 rounded-xl text-white hover:bg-violet-500 transition-colors h-12 w-12 flex items-center justify-center shadow-lg shadow-violet-900/20"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <div className="mt-5">
          {data.meals.length > 0 && (
            <div className="grid grid-cols-12 gap-2 text-[10px] text-zinc-600 mb-2 px-2 font-black tracking-widest uppercase">
              <div className="col-span-3">Saat</div>
              <div className="col-span-5">İçerik</div>
              <div className="col-span-3 text-right">Kalori</div>
              <div className="col-span-1"></div>
            </div>
          )}
          <div className="space-y-2">
            {data.meals.map((meal) => (
              <div
                key={meal.id}
                className="grid grid-cols-12 gap-2 items-center bg-zinc-950 p-3 rounded-lg border border-zinc-900 text-sm hover:border-zinc-700 transition-colors group"
              >
                <div className="col-span-3 text-zinc-500 font-mono text-xs">
                  {meal.time}
                </div>
                <div className="col-span-5 text-zinc-300 truncate font-medium">
                  {meal.content}
                </div>
                <div className="col-span-3 text-right text-violet-400 font-mono font-bold">
                  {meal.calories ? `${meal.calories}` : "-"}
                </div>
                <div className="col-span-1 text-right flex justify-end">
                  <button
                    onClick={() => handleRemoveMeal(meal.id)}
                    className="text-zinc-700 group-hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {data.meals.length === 0 && (
            <p className="text-xs text-zinc-700 text-center py-6 border border-dashed border-zinc-800 rounded-xl mt-2">
              Henüz öğün girilmedi.
            </p>
          )}

          {data.meals.length > 0 && (
            <div className="mt-4 text-right text-sm border-t border-zinc-800 pt-3 flex justify-end items-center gap-3">
              <span className="text-zinc-500 font-bold uppercase text-xs tracking-wider">
                Toplam
              </span>
              <span className="text-violet-400 font-black font-mono text-xl">
                {totalCalories}
              </span>
              <span className="text-xs text-zinc-600 font-bold">kcal</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
