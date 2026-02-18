"use client";

import { useState } from "react";
import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { useDailyData } from "@/hooks/use-daily-data";
import { useSaveEntry } from "@/hooks/use-save-entry";
import { Toast } from "@/components/ui/toast";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { Slider } from "@/components/ui/slider";
import { Plus, Trash2, Zap } from "lucide-react";
import { Meal, MealUnit } from "@/types";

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

type EditingField = "content" | "amount" | "fat" | "carb" | "protein" | "calories" | null;

export default function DietPage() {
  const today = new Date().toISOString().split("T")[0];
  const { data, updateSection } = useDailyData(today);
  const { saveEntry, isSaving, showToast, setShowToast } = useSaveEntry();

  const [mealInput, setMealInput] = useState("");
  const [showQuickFoods, setShowQuickFoods] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingField, setEditingField] = useState<EditingField>(null);
  const [editingValue, setEditingValue] = useState("");

  const handleSave = async () => {
    await saveEntry(today, data);
  };

  const meals = data.diet.meals;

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

    updateSection("diet", "meals", [...meals, newMeal]);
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
    updateSection("diet", "meals", [...meals, newMeal]);
  };

  const removeMeal = (id: number) => {
    updateSection("diet", "meals", meals.filter((m) => m.id !== id));
  };

  // Double-click editing
  const startEditing = (meal: Meal, field: EditingField) => {
    setEditingId(meal.id);
    setEditingField(field);
    if (field === "content") {
      setEditingValue(meal.content);
    } else if (field === "amount") {
      setEditingValue(meal.amount ? `${meal.amount} ${meal.unit || ""}`.trim() : "");
    } else if (field === "fat") {
      setEditingValue(meal.fat?.toString() || "0");
    } else if (field === "carb") {
      setEditingValue(meal.carb?.toString() || "0");
    } else if (field === "protein") {
      setEditingValue(meal.protein?.toString() || "0");
    } else if (field === "calories") {
      setEditingValue(meal.calories?.toString() || "0");
    }
  };

  const saveEditing = () => {
    if (editingId === null || !editingField) return;

    const updated = meals.map((m) => {
      if (m.id !== editingId) return m;

      if (editingField === "content") {
        return { ...m, content: editingValue.trim() || m.content };
      } else if (editingField === "amount") {
        const parts = editingValue.trim().split(/\s+/);
        const amount = parseFloat(parts[0].replace(",", ".")) || m.amount;
        const unit = (parts[1] as MealUnit) || m.unit;
        return { ...m, amount, unit };
      } else if (editingField === "fat") {
        return { ...m, fat: parseFloat(editingValue.replace(",", ".")) || 0 };
      } else if (editingField === "carb") {
        return { ...m, carb: parseFloat(editingValue.replace(",", ".")) || 0 };
      } else if (editingField === "protein") {
        return { ...m, protein: parseFloat(editingValue.replace(",", ".")) || 0 };
      } else if (editingField === "calories") {
        return { ...m, calories: parseFloat(editingValue.replace(",", ".")) || 0 };
      }
      return m;
    });

    updateSection("diet", "meals", updated);
    setEditingId(null);
    setEditingField(null);
    setEditingValue("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingField(null);
    setEditingValue("");
  };

  // Render editable cell
  const renderEditableCell = (
    meal: Meal,
    field: EditingField,
    value: string | number | undefined,
    className: string = "",
    isNumber: boolean = false
  ) => {
    if (editingId === meal.id && editingField === field) {
      return (
        <input
          type={isNumber ? "number" : "text"}
          value={editingValue}
          onChange={(e) => setEditingValue(e.target.value)}
          onBlur={saveEditing}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveEditing();
            if (e.key === "Escape") cancelEditing();
          }}
          autoFocus
          className={`w-full bg-black border border-violet-500 rounded px-1 py-0.5 text-xs text-white focus:outline-none ${isNumber ? "font-mono text-right" : ""}`}
        />
      );
    }
    return (
      <span
        className={`cursor-pointer hover:text-violet-400 transition-colors ${className}`}
        onDoubleClick={() => startEditing(meal, field)}
        title="Düzenlemek için çift tıklayın"
      >
        {value ?? "-"}
      </span>
    );
  };

  // Totals
  const totals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.calories || 0),
      fat: acc.fat + (meal.fat || 0),
      carb: acc.carb + (meal.carb || 0),
      protein: acc.protein + (meal.protein || 0),
    }),
    { calories: 0, fat: 0, carb: 0, protein: 0 }
  );

  return (
    <DetailPageLayout title="Beslenme & Kilo" onSave={handleSave} isSaving={isSaving}>
      <div className="space-y-6">
        {/* Weight & Adherence */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <Label>Sabah Kilo (kg)</Label>
              <InputNumber
                step={0.1}
                value={data.diet.weight_morning}
                onChange={(v) => updateSection("diet", "weight_morning", v)}
              />
            </div>
            <div>
              <Label>Akşam Kilo (kg)</Label>
              <InputNumber
                step={0.1}
                value={data.diet.weight_evening}
                onChange={(v) => updateSection("diet", "weight_evening", v)}
              />
            </div>
          </div>
          <div>
            <Label>Plana Sadakat</Label>
            <Slider
              value={data.diet.daily_plan_adherence}
              onChange={(v) => updateSection("diet", "daily_plan_adherence", v)}
              min={0}
              max={100}
            />
          </div>
        </div>

        {/* Add Meal Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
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
        </div>

        {/* Macro Table - with double-click editing */}
        {meals.length > 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-1 px-4 py-3 bg-zinc-950 border-b border-zinc-800 text-[10px] font-bold uppercase tracking-wider">
              <div className="col-span-2 text-zinc-500">Miktar</div>
              <div className="col-span-3 text-zinc-500">Yemek</div>
              <div className="col-span-1 text-yellow-500 text-right">Yağ</div>
              <div className="col-span-2 text-blue-500 text-right">Karb</div>
              <div className="col-span-1 text-red-500 text-right">Prot</div>
              <div className="col-span-2 text-violet-500 text-right">Kal</div>
              <div className="col-span-1"></div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-zinc-800">
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  className="grid grid-cols-12 gap-1 px-4 py-3 items-center hover:bg-zinc-800/50 transition-colors group"
                >
                  {/* Amount */}
                  <div className="col-span-2">
                    {renderEditableCell(
                      meal,
                      "amount",
                      meal.amount && meal.unit ? `${meal.amount} ${meal.unit}` : meal.time,
                      "text-xs text-zinc-500 font-mono"
                    )}
                  </div>

                  {/* Content */}
                  <div className="col-span-3">
                    {renderEditableCell(
                      meal,
                      "content",
                      meal.content,
                      "text-sm font-medium text-cyan-400 truncate block"
                    )}
                  </div>

                  {/* Fat */}
                  <div className="col-span-1 text-right">
                    {renderEditableCell(
                      meal,
                      "fat",
                      meal.fat?.toFixed(1),
                      "text-xs text-zinc-400 font-mono",
                      true
                    )}
                  </div>

                  {/* Carb */}
                  <div className="col-span-2 text-right">
                    {renderEditableCell(
                      meal,
                      "carb",
                      meal.carb?.toFixed(1),
                      "text-xs text-zinc-400 font-mono",
                      true
                    )}
                  </div>

                  {/* Protein */}
                  <div className="col-span-1 text-right">
                    {renderEditableCell(
                      meal,
                      "protein",
                      meal.protein?.toFixed(1),
                      "text-xs text-zinc-400 font-mono",
                      true
                    )}
                  </div>

                  {/* Calories */}
                  <div className="col-span-2 text-right">
                    {renderEditableCell(
                      meal,
                      "calories",
                      meal.calories,
                      "text-sm text-violet-400 font-mono font-bold",
                      true
                    )}
                  </div>

                  {/* Delete */}
                  <div className="col-span-1 flex justify-end">
                    <button
                      onClick={() => removeMeal(meal.id)}
                      className="p-1 text-zinc-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Table Footer - Totals */}
            <div className="grid grid-cols-12 gap-1 px-4 py-3 bg-zinc-950 border-t border-zinc-800 font-bold">
              <div className="col-span-2"></div>
              <div className="col-span-3 text-sm text-zinc-400 uppercase tracking-wider">Toplam</div>
              <div className="col-span-1 text-right text-sm text-yellow-500 font-mono">
                {totals.fat.toFixed(1)}
              </div>
              <div className="col-span-2 text-right text-sm text-blue-500 font-mono">
                {totals.carb.toFixed(1)}
              </div>
              <div className="col-span-1 text-right text-sm text-red-500 font-mono">
                {totals.protein.toFixed(1)}
              </div>
              <div className="col-span-2 text-right text-lg text-violet-400 font-mono">
                {totals.calories}
              </div>
              <div className="col-span-1"></div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-zinc-600 border border-dashed border-zinc-800 rounded-2xl">
            <p>Henüz yemek eklenmedi</p>
            <p className="text-xs mt-1">Yukarıdan yemek ekleyebilirsiniz</p>
          </div>
        )}
      </div>

      <Toast
        message="Veriler başarıyla kaydedildi!"
        show={showToast}
        onClose={() => setShowToast(false)}
      />
    </DetailPageLayout>
  );
}
