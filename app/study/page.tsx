"use client";

import { useState } from "react";
import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { StudyCard } from "@/components/trackers/study-card";
import { useDailyData } from "@/hooks/use-daily-data";
import { useSaveEntry } from "@/hooks/use-save-entry";
import { Toast } from "@/components/ui/toast";
import { Label } from "@/components/ui/label";
import {
  GraduationCap,
  FileText,
  Settings,
  Plus,
  Trash2,
  GripVertical,
  Check,
  X,
} from "lucide-react";

export default function StudyPage() {
  const today = new Date().toISOString().split("T")[0];
  const { data, updateSection } = useDailyData(today);
  const { saveEntry, isSaving, showToast, setShowToast } = useSaveEntry();
  const [newSubject, setNewSubject] = useState("");
  const [editingPlan, setEditingPlan] = useState(false);
  const [targetInput, setTargetInput] = useState("");

  const handleSave = async () => {
    await saveEntry(today, data);
  };

  const planOrder = data.study.plan_order || [
    "Signal & Systems",
    "Analysis of Algorithms II",
    "Computer Architecture",
    "Formal Languages & Automata",
    "Operating Systems",
    "System Simulation",
    "Human Resource Management",
    "Atatürk İlk. & İnkılap Trh II",
    "Türk Dili II",
    "Ekstra",
  ];

  const addSubjectToPlan = () => {
    if (!newSubject.trim()) return;
    const newPlan = [...planOrder, newSubject.trim()];
    updateSection("study", "plan_order", newPlan);
    setNewSubject("");
  };

  const removeSubjectFromPlan = (index: number) => {
    const newPlan = planOrder.filter((_, i) => i !== index);
    updateSection("study", "plan_order", newPlan);
    // Adjust current index if needed
    if (data.study.current_plan_index >= newPlan.length) {
      updateSection("study", "current_plan_index", 0);
    }
  };

  const moveSubject = (index: number, direction: "up" | "down") => {
    const newPlan = [...planOrder];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= newPlan.length) return;
    [newPlan[index], newPlan[newIndex]] = [newPlan[newIndex], newPlan[index]];
    updateSection("study", "plan_order", newPlan);
  };

  const setCurrentSubject = (index: number) => {
    updateSection("study", "current_plan_index", index);
  };

  return (
    <DetailPageLayout
      title="Ders Çalışma"
      onSave={handleSave}
      isSaving={isSaving}
    >
      <div className="space-y-6">
        {/* Main Tracker Card */}
        <StudyCard
          data={data.study}
          updateSection={(key, value) => updateSection("study", key, value)}
        />

        {/* Study Plan Configuration */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                Ders Planı Sırası
              </h3>
            </div>
            <button
              onClick={() => setEditingPlan(!editingPlan)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                editingPlan
                  ? "bg-violet-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              {editingPlan ? "Tamam" : "Düzenle"}
            </button>
          </div>

          <p className="text-xs text-zinc-500 mb-4">
            Dersler bu sırayla döngüsel olarak planlanır. Her gün bir sonraki
            derse geçilir.
          </p>

          {/* Plan Order List */}
          <div className="space-y-2 mb-4">
            {planOrder.map((subject, index) => (
              <div
                key={`${subject}-${index}`}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  index === data.study.current_plan_index % planOrder.length
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : "bg-black border-zinc-800"
                }`}
              >
                {editingPlan && (
                  <div className="flex flex-col gap-0.5">
                    <button
                      onClick={() => moveSubject(index, "up")}
                      disabled={index === 0}
                      className="text-zinc-600 hover:text-white disabled:opacity-30 transition-colors"
                    >
                      <GripVertical className="w-4 h-4 rotate-180" />
                    </button>
                    <button
                      onClick={() => moveSubject(index, "down")}
                      disabled={index === planOrder.length - 1}
                      className="text-zinc-600 hover:text-white disabled:opacity-30 transition-colors"
                    >
                      <GripVertical className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <span className="text-xs font-mono text-zinc-500 w-6">
                  {index + 1}.
                </span>

                <span
                  className={`flex-1 font-medium ${
                    index === data.study.current_plan_index % planOrder.length
                      ? "text-emerald-300"
                      : "text-zinc-300"
                  }`}
                >
                  {subject}
                </span>

                {index === data.study.current_plan_index % planOrder.length && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/50">
                    Bugün
                  </span>
                )}

                {editingPlan ? (
                  <button
                    onClick={() => removeSubjectFromPlan(index)}
                    className="p-1 text-zinc-600 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentSubject(index)}
                    className={`p-1 rounded transition-colors ${
                      index === data.study.current_plan_index % planOrder.length
                        ? "text-emerald-400"
                        : "text-zinc-600 hover:text-violet-400"
                    }`}
                    title="Bugünkü ders olarak ayarla"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add New Subject */}
          {editingPlan && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Yeni ders ekle..."
                className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-violet-500 text-white"
                onKeyDown={(e) => {
                  if (e.key === "Enter") addSubjectToPlan();
                }}
              />
              <button
                onClick={addSubjectToPlan}
                className="bg-violet-600 rounded-xl text-white hover:bg-violet-500 transition-colors px-4"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Daily Notes */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
              Günlük Çalışma Notları
            </h3>
          </div>
          <textarea
            value={data.study.notes || ""}
            onChange={(e) => updateSection("study", "notes", e.target.value)}
            placeholder="Bugün çalışırken öğrendiklerin, zorlandığın konular, ilerlemen..."
            className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-blue-500 focus:ring-blue-500/50 focus:ring-1 focus:outline-none transition-all min-h-[120px] resize-none"
          />
        </div>

        {/* Target Settings */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
              Hedef Ayarları
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Günlük Hedef (dakika)</Label>
              <input
                type="number"
                value={targetInput !== "" ? targetInput : (data.study.total_target_minutes || 120)}
                onChange={(e) => setTargetInput(e.target.value)}
                onBlur={() => {
                  const parsed = parseInt(targetInput);
                  updateSection("study", "total_target_minutes", parsed > 0 ? parsed : 120);
                  setTargetInput("");
                }}
                className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white font-mono text-lg focus:outline-none focus:border-amber-500 mt-2"
              />
            </div>
            <div>
              <Label>Mevcut Plan İndeksi</Label>
              <input
                type="number"
                value={data.study.current_plan_index || 0}
                onChange={(e) =>
                  updateSection(
                    "study",
                    "current_plan_index",
                    parseInt(e.target.value) || 0
                  )
                }
                min={0}
                max={planOrder.length - 1}
                className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white font-mono text-lg focus:outline-none focus:border-amber-500 mt-2"
              />
            </div>
          </div>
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
