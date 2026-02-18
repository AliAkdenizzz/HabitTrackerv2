"use client";

import { useState, memo, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Utensils, Plus, Trash2, ChevronRight, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { Slider } from "@/components/ui/slider";
import { DietData, Meal, MealUnit } from "@/types";

// Hazır yemek veritabanı
const QUICK_FOODS = [
  { name: "Dana Köfte", unit: "adet" as MealUnit, amount: 6, fat: 20.34, carb: 10.95, protein: 27.15, calories: 343 },
  { name: "Avokado", unit: "g" as MealUnit, amount: 75, fat: 11.00, carb: 6.40, protein: 1.50, calories: 120 },
  { name: "Tam Buğday Ekmeği", unit: "adet" as MealUnit, amount: 1, fat: 2.48, carb: 23.64, protein: 3.86, calories: 128 },
  { name: "Zeytinyağı", unit: "g" as MealUnit, amount: 10, fat: 10.00, carb: 0, protein: 0, calories: 88 },
  { name: "Coco Pops", unit: "g" as MealUnit, amount: 200, fat: 8.67, carb: 160.01, protein: 12.67, calories: 787 },
  { name: "Ton Balık", unit: "g" as MealUnit, amount: 150, fat: 13.95, carb: 1.20, protein: 33.75, calories: 285 },
  { name: "Ceviz", unit: "adet" as MealUnit, amount: 1, fat: 3.26, carb: 0.69, protein: 0.76, calories: 30 },
  { name: "Whey Protein", unit: "porsiyon" as MealUnit, amount: 1, fat: 0.30, carb: 1.60, protein: 19.00, calories: 86 },
  { name: "Basmati Pilav", unit: "g" as MealUnit, amount: 100, fat: 0.33, carb: 30.01, protein: 3.16, calories: 139 },
  { name: "Tavuk (TD)", unit: "porsiyon" as MealUnit, amount: 1, fat: 37.70, carb: 65.10, protein: 52.00, calories: 984 },
  { name: "Muz", unit: "adet" as MealUnit, amount: 1, fat: 0.39, carb: 26.95, protein: 1.29, calories: 105 },
  { name: "Yumurta", unit: "adet" as MealUnit, amount: 1, fat: 5.30, carb: 0.56, protein: 6.29, calories: 78 },
  { name: "Tavuk Bonfile", unit: "g" as MealUnit, amount: 100, fat: 3.60, carb: 0, protein: 31.00, calories: 165 },
  { name: "Makarna", unit: "g" as MealUnit, amount: 100, fat: 1.10, carb: 74.00, protein: 11.00, calories: 356 },
];

interface DietCardProps {
  data: DietData;
  updateSection: (key: keyof DietData, value: any) => void;
  onNavigate?: () => void;
}

type EditingField = "content" | "amount" | null;

function DietCardComponent({ data, updateSection, onNavigate }: DietCardProps) {
  const router = useRouter();
  const [mealInput, setMealInput] = useState("");
  const [showQuickFoods, setShowQuickFoods] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingField, setEditingField] = useState<EditingField>(null);
  const [editingValue, setEditingValue] = useState("");

  // Parse input
  const parseInput = (input: string): Omit<Meal, "id" | "time"> | null => {
    const trimmed = input.trim();

    if (trimmed.includes("-")) {
      const parts = trimmed.split("-");
      if (parts.length >= 7) {
        const amount = parseFloat(parts[0].replace(",", ".")) || 1;
        const unit = parts[1].trim() as MealUnit;
        const name = parts[2].trim();
        const fat = parseFloat(parts[3].replace(",", ".")) || 0;
        const carb = parseFloat(parts[4].replace(",", ".")) || 0;
        const protein = parseFloat(parts[5].replace(",", ".")) || 0;
        const calories = parseFloat(parts[6].replace(",", ".")) || 0;

        return { content: name, calories, amount, unit, fat, carb, protein };
      }
    }

    const commaParts = trimmed.split(",");
    const content = commaParts[0].trim();
    const calories = commaParts.length > 1 ? parseInt(commaParts[1].trim()) : 0;

    return { content, calories, fat: 0, carb: 0, protein: 0 };
  };

  const handleAddMeal = () => {
    const parsed = parseInput(mealInput);
    if (!parsed || !parsed.content) return;

    const newMeal: Meal = {
      id: Date.now(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      ...parsed,
    };

    updateSection("meals", [...data.meals, newMeal]);
    setMealInput("");
  };

  const handleQuickAdd = (food: typeof QUICK_FOODS[0]) => {
    const newMeal: Meal = {
      id: Date.now(),
      content: food.name,
      calories: food.calories,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      amount: food.amount,
      unit: food.unit,
      fat: food.fat,
      carb: food.carb,
      protein: food.protein,
    };
    updateSection("meals", [...data.meals, newMeal]);
  };

  const handleRemoveMeal = (id: number) => {
    updateSection("meals", data.meals.filter((m) => m.id !== id));
  };

  // Double-click editing
  const startEditing = (meal: Meal, field: EditingField) => {
    setEditingId(meal.id);
    setEditingField(field);
    if (field === "content") {
      setEditingValue(meal.content);
    } else if (field === "amount") {
      setEditingValue(meal.amount ? `${meal.amount} ${meal.unit || ""}`.trim() : "");
    }
  };

  const saveEditing = () => {
    if (editingId === null || !editingField) return;

    const updated = data.meals.map((m) => {
      if (m.id !== editingId) return m;

      if (editingField === "content") {
        return { ...m, content: editingValue.trim() || m.content };
      } else if (editingField === "amount") {
        // Parse "100 g" or "2 adet" format
        const parts = editingValue.trim().split(/\s+/);
        const amount = parseFloat(parts[0].replace(",", ".")) || m.amount;
        const unit = (parts[1] as MealUnit) || m.unit;
        return { ...m, amount, unit };
      }
      return m;
    });

    updateSection("meals", updated);
    setEditingId(null);
    setEditingField(null);
    setEditingValue("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingField(null);
    setEditingValue("");
  };

  const totalCalories = useMemo(
    () => data.meals.reduce((acc, meal) => acc + (meal.calories || 0), 0),
    [data.meals]
  );

  return (
    <Card title="Beslenme & Kilo" icon={Utensils}>
      {/* Navigation Button */}
      <button
        onClick={() => onNavigate ? onNavigate() : router.push("/diet")}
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
        <div className="flex items-center justify-between mb-3">
          <Label>Öğün Ekle</Label>
          <button
            onClick={() => setShowQuickFoods(!showQuickFoods)}
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-all ${
              showQuickFoods
                ? "bg-violet-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            <Zap className="w-3 h-3" />
            Hızlı Ekle
          </button>
        </div>

        {/* Quick Foods Grid */}
        {showQuickFoods && (
          <div className="grid grid-cols-2 gap-2 mb-4 p-3 bg-zinc-950 rounded-xl border border-zinc-800 max-h-48 overflow-y-auto">
            {QUICK_FOODS.map((food, i) => (
              <button
                key={i}
                onClick={() => handleQuickAdd(food)}
                className="flex items-center justify-between p-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-left transition-all border border-zinc-800 hover:border-violet-600"
              >
                <span className="text-xs text-zinc-300 truncate flex-1">
                  {food.name}
                </span>
                <span className="text-xs font-mono text-violet-400 ml-2">
                  {food.calories}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Manual Input */}
        <div className="flex gap-3">
          <input
            type="text"
            value={mealInput}
            onChange={(e) => setMealInput(e.target.value)}
            placeholder="1-porsiyon-whey-0,3-1,6-19-86"
            className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 text-white h-12 transition-all font-mono"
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
        <p className="text-[10px] text-zinc-600 mt-1">
          Format: miktar-birim-isim-yağ-karb-prot-kal
        </p>

        {/* Meal List - Only Calories, with double-click edit */}
        <div className="mt-5">
          {data.meals.length > 0 && (
            <div className="grid grid-cols-12 gap-1 text-[10px] text-zinc-600 mb-2 px-2 font-black tracking-widest uppercase">
              <div className="col-span-3">Miktar</div>
              <div className="col-span-6">İçerik</div>
              <div className="col-span-2 text-right">Kalori</div>
              <div className="col-span-1"></div>
            </div>
          )}
          <div className="space-y-1">
            {data.meals.map((meal) => (
              <div
                key={meal.id}
                className="grid grid-cols-12 gap-1 items-center bg-zinc-950 p-2 rounded-lg border border-zinc-900 text-sm hover:border-zinc-700 transition-colors group"
              >
                {/* Amount - double click to edit */}
                <div className="col-span-3">
                  {editingId === meal.id && editingField === "amount" ? (
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onBlur={saveEditing}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEditing();
                        if (e.key === "Escape") cancelEditing();
                      }}
                      autoFocus
                      placeholder="100 g"
                      className="w-full bg-black border border-violet-500 rounded px-2 py-1 text-xs text-white focus:outline-none font-mono"
                    />
                  ) : (
                    <span
                      className="text-zinc-500 text-xs font-mono cursor-pointer hover:text-violet-400 transition-colors"
                      onDoubleClick={() => startEditing(meal, "amount")}
                      title="Düzenlemek için çift tıklayın"
                    >
                      {meal.amount && meal.unit ? `${meal.amount} ${meal.unit}` : meal.time}
                    </span>
                  )}
                </div>

                {/* Content - double click to edit */}
                <div className="col-span-6">
                  {editingId === meal.id && editingField === "content" ? (
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onBlur={saveEditing}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEditing();
                        if (e.key === "Escape") cancelEditing();
                      }}
                      autoFocus
                      className="w-full bg-black border border-violet-500 rounded px-2 py-1 text-xs text-white focus:outline-none"
                    />
                  ) : (
                    <span
                      className="text-zinc-300 text-xs truncate block cursor-pointer hover:text-violet-400 transition-colors"
                      onDoubleClick={() => startEditing(meal, "content")}
                      title="Düzenlemek için çift tıklayın"
                    >
                      {meal.content}
                    </span>
                  )}
                </div>

                <div className="col-span-2 text-right text-violet-400 font-mono font-bold text-xs">
                  {meal.calories}
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    onClick={() => handleRemoveMeal(meal.id)}
                    className="text-zinc-700 group-hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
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

          {/* Total Calories */}
          {data.meals.length > 0 && (
            <div className="mt-3 pt-3 border-t border-zinc-800 flex justify-end items-center gap-3 px-2">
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

export const DietCard = memo(DietCardComponent);
