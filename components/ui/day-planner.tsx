"use client";

import { useState } from "react";
import { Plus, Trash2, Zap, Calendar } from "lucide-react";
import { DayActivity } from "@/types";

// Hazır gün şablonları
const DAY_TEMPLATES = {
  "yuzme-sabah": {
    name: "Sabah Yüzme Günü",
    color: "blue",
    activities: [
      { startTime: "05:45", endTime: "06:30", activity: "Sabah rutini" },
      { startTime: "08:00", endTime: "09:30", activity: "Yüzme" },
      { startTime: "09:30", endTime: "12:00", activity: "Ders + hafif yemek" },
      { startTime: "12:00", endTime: "13:00", activity: "Ara" },
      { startTime: "13:00", endTime: "19:40", activity: "Ders" },
      { startTime: "21:05", endTime: "23:00", activity: "Gece rutini" },
    ],
  },
  "spor-yuzme": {
    name: "Spor Önce Günü",
    color: "orange",
    activities: [
      { startTime: "08:00", endTime: "09:00", activity: "Kahve + ders/program" },
      { startTime: "09:00", endTime: "11:00", activity: "Spor" },
      { startTime: "11:00", endTime: "12:00", activity: "Yemek" },
      { startTime: "12:00", endTime: "13:30", activity: "Yüzme" },
      { startTime: "13:30", endTime: "19:00", activity: "Yemek + ders" },
      { startTime: "21:05", endTime: "23:00", activity: "Gece rutini" },
    ],
  },
  "starbucks": {
    name: "Starbucks Günü",
    color: "green",
    activities: [
      { startTime: "07:30", endTime: "08:00", activity: "Kalkış + yemek hazırlığı" },
      { startTime: "08:30", endTime: "12:30", activity: "Starbucks: kahve + ders" },
      { startTime: "12:30", endTime: "13:30", activity: "Yemek + ara" },
      { startTime: "14:00", endTime: "18:00", activity: "Ders bloğu 2" },
      { startTime: "21:05", endTime: "23:00", activity: "Gece rutini" },
    ],
  },
  "full-rush": {
    name: "Full Rush Günü (Tek Konu)",
    color: "red",
    activities: [
      { startTime: "06:00", endTime: "12:00", activity: "Tek konuya odaklı ders" },
      { startTime: "12:00", endTime: "13:00", activity: "Yemek" },
      { startTime: "13:00", endTime: "18:00", activity: "Aynı konu devam" },
    ],
  },
  "universite": {
    name: "Üniversite Ders Günü",
    color: "purple",
    activities: [
      { startTime: "05:45", endTime: "06:30", activity: "Sabah rutini" },
      { startTime: "09:30", endTime: "12:30", activity: "Ders (OR, Mekanik, Algoritma vs.)" },
      { startTime: "12:30", endTime: "13:30", activity: "Yemek + spor araya sıkıştırma" },
      { startTime: "15:00", endTime: "17:30", activity: "İkinci ders bloğu" },
      { startTime: "18:00", endTime: "19:30", activity: "Yüzme (opsiyonel)" },
    ],
  },
};

interface DayPlannerProps {
  activities: DayActivity[];
  onChange: (activities: DayActivity[]) => void;
}

const COLOR_PALETTE = [
  { id: "blue", bg: "bg-blue-500", label: "Mavi" },
  { id: "orange", bg: "bg-orange-500", label: "Turuncu" },
  { id: "red", bg: "bg-red-500", label: "Kırmızı" },
  { id: "violet", bg: "bg-violet-500", label: "Mor" },
  { id: "emerald", bg: "bg-emerald-500", label: "Yeşil" },
  { id: "amber", bg: "bg-amber-500", label: "Sarı" },
  { id: "pink", bg: "bg-pink-500", label: "Pembe" },
  { id: "cyan", bg: "bg-cyan-500", label: "Cyan" },
  { id: "zinc", bg: "bg-zinc-500", label: "Gri" },
];

type EditingField = "activity" | "startTime" | "endTime" | null;

export function DayPlanner({ activities, onChange }: DayPlannerProps) {
  const [newActivity, setNewActivity] = useState({ startTime: "", endTime: "", activity: "" });
  const [showTemplates, setShowTemplates] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<EditingField>(null);
  const [editingValue, setEditingValue] = useState("");
  const [colorPickerId, setColorPickerId] = useState<string | null>(null);

  const addActivity = () => {
    if (!newActivity.startTime || !newActivity.endTime || !newActivity.activity.trim()) return;

    const activity: DayActivity = {
      id: String(Date.now()),
      ...newActivity,
    };

    const updated = [...activities, activity].sort((a, b) => a.startTime.localeCompare(b.startTime));
    onChange(updated);
    setNewActivity({ startTime: "", endTime: "", activity: "" });
  };

  const removeActivity = (id: string) => {
    onChange(activities.filter((a) => a.id !== id));
  };

  const startEditing = (activity: DayActivity, field: EditingField) => {
    setEditingId(activity.id);
    setEditingField(field);
    if (field === "activity") setEditingValue(activity.activity);
    else if (field === "startTime") setEditingValue(activity.startTime);
    else if (field === "endTime") setEditingValue(activity.endTime);
  };

  const saveEditing = () => {
    if (editingId && editingField && editingValue.trim()) {
      const updated = activities.map((a) => {
        if (a.id !== editingId) return a;
        if (editingField === "activity") return { ...a, activity: editingValue.trim() };
        if (editingField === "startTime") return { ...a, startTime: editingValue };
        if (editingField === "endTime") return { ...a, endTime: editingValue };
        return a;
      });
      // Re-sort if time changed
      if (editingField === "startTime" || editingField === "endTime") {
        updated.sort((a, b) => a.startTime.localeCompare(b.startTime));
      }
      onChange(updated);
    }
    setEditingId(null);
    setEditingField(null);
    setEditingValue("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingField(null);
    setEditingValue("");
  };

  const setActivityColor = (activityId: string, color: string) => {
    onChange(
      activities.map((a) =>
        a.id === activityId ? { ...a, color } : a
      )
    );
    setColorPickerId(null);
  };

  const applyTemplate = (templateKey: string) => {
    const template = DAY_TEMPLATES[templateKey as keyof typeof DAY_TEMPLATES];
    if (!template) return;

    const newActivities: DayActivity[] = template.activities.map((a, i) => ({
      id: `${Date.now()}-${i}`,
      ...a,
    }));

    onChange(newActivities);
    setShowTemplates(false);
  };

  const clearAll = () => {
    onChange([]);
  };

  // Gantt chart helper
  const timeToMinutes = (time: string): number => {
    const [hours, mins] = time.split(":").map(Number);
    return hours * 60 + mins;
  };

  const getActivityPosition = (start: string, end: string) => {
    const dayStart = 5 * 60; // 05:00
    const dayEnd = 24 * 60; // 24:00
    const totalMinutes = dayEnd - dayStart;

    const startMins = Math.max(timeToMinutes(start), dayStart) - dayStart;
    const endMins = Math.min(timeToMinutes(end), dayEnd) - dayStart;

    const left = (startMins / totalMinutes) * 100;
    const width = ((endMins - startMins) / totalMinutes) * 100;

    return { left: `${left}%`, width: `${width}%` };
  };

  const getActivityColor = (activity: DayActivity): string => {
    // User-selected color takes priority
    if (activity.color) {
      const found = COLOR_PALETTE.find((c) => c.id === activity.color);
      if (found) return found.bg;
    }
    // Fallback to keyword-based color
    const lower = activity.activity.toLowerCase();
    if (lower.includes("yüzme")) return "bg-blue-500";
    if (lower.includes("spor")) return "bg-orange-500";
    if (lower.includes("odak") || lower.includes("konu")) return "bg-red-500";
    if (lower.includes("ders") || lower.includes("starbucks") || lower.includes("blok")) return "bg-violet-500";
    if (lower.includes("yemek") || lower.includes("ara")) return "bg-emerald-500";
    if (lower.includes("rutin")) return "bg-amber-500";
    if (lower.includes("kahve")) return "bg-yellow-600";
    return "bg-zinc-500";
  };

  const hours = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

  return (
    <div className="space-y-4">
      {/* Quick Templates */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowTemplates(!showTemplates)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            showTemplates
              ? "bg-violet-600 text-white"
              : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
          }`}
        >
          <Zap className="w-4 h-4" />
          Hızlı Ekle
        </button>
        {activities.length > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-zinc-500 hover:text-red-400 transition-colors"
          >
            Tümünü Temizle
          </button>
        )}
      </div>

      {showTemplates && (
        <div className="grid grid-cols-1 gap-2 p-3 bg-zinc-950 rounded-xl border border-zinc-800">
          {Object.entries(DAY_TEMPLATES).map(([key, template]) => (
            <button
              key={key}
              onClick={() => applyTemplate(key)}
              className={`flex items-center justify-between p-3 rounded-lg text-left transition-all border border-zinc-800 hover:border-${template.color}-500/50 bg-zinc-900 hover:bg-zinc-800`}
            >
              <div className="flex items-center gap-3">
                <Calendar className={`w-4 h-4 text-${template.color}-400`} />
                <span className="text-sm font-medium text-white">{template.name}</span>
              </div>
              <span className="text-xs text-zinc-500">{template.activities.length} etkinlik</span>
            </button>
          ))}
        </div>
      )}

      {/* Manual Add */}
      <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 space-y-3">
        <div className="grid grid-cols-12 gap-2">
          <input
            type="time"
            value={newActivity.startTime}
            onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })}
            className="col-span-3 bg-black border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
            placeholder="Başlangıç"
          />
          <input
            type="time"
            value={newActivity.endTime}
            onChange={(e) => setNewActivity({ ...newActivity, endTime: e.target.value })}
            className="col-span-3 bg-black border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
            placeholder="Bitiş"
          />
          <input
            type="text"
            value={newActivity.activity}
            onChange={(e) => setNewActivity({ ...newActivity, activity: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && addActivity()}
            className="col-span-5 bg-black border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
            placeholder="Etkinlik adı"
          />
          <button
            onClick={addActivity}
            className="col-span-1 bg-violet-600 hover:bg-violet-500 rounded-lg flex items-center justify-center transition-colors"
          >
            <Plus className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Activity List */}
      {activities.length > 0 && (
        <div className="space-y-2">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-lg group hover:border-zinc-700 transition-all relative"
            >
              <div className="flex items-center gap-3">
                {/* Color indicator - click to change */}
                <div className="relative">
                  <button
                    onClick={() => setColorPickerId(colorPickerId === activity.id ? null : activity.id)}
                    className={`w-3 h-8 rounded-full ${getActivityColor(activity)} hover:ring-2 hover:ring-white/30 transition-all`}
                    title="Renk değiştir"
                  />
                  {/* Color picker dropdown */}
                  {colorPickerId === activity.id && (
                    <div className="absolute left-6 top-0 z-10 p-2 bg-zinc-950 border border-zinc-700 rounded-lg shadow-xl flex gap-1.5 flex-wrap w-24">
                      {COLOR_PALETTE.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setActivityColor(activity.id, c.id)}
                          className={`w-5 h-5 rounded-full ${c.bg} hover:ring-2 hover:ring-white/50 transition-all ${activity.color === c.id ? "ring-2 ring-white" : ""}`}
                          title={c.label}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  {/* Activity name - double click to edit */}
                  {editingId === activity.id && editingField === "activity" ? (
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
                      className="bg-black border border-violet-500 rounded px-2 py-1 text-sm text-white focus:outline-none w-full"
                    />
                  ) : (
                    <div
                      className="text-sm font-medium text-white cursor-pointer hover:text-violet-400 transition-colors"
                      onDoubleClick={() => startEditing(activity, "activity")}
                      title="Düzenlemek için çift tıklayın"
                    >
                      {activity.activity}
                    </div>
                  )}
                  {/* Time - double click to edit */}
                  <div className="text-xs text-zinc-500 font-mono flex items-center gap-1">
                    {editingId === activity.id && editingField === "startTime" ? (
                      <input
                        type="time"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onBlur={saveEditing}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEditing();
                          if (e.key === "Escape") cancelEditing();
                        }}
                        autoFocus
                        className="bg-black border border-violet-500 rounded px-1 py-0.5 text-xs text-white focus:outline-none w-20"
                      />
                    ) : (
                      <span
                        className="cursor-pointer hover:text-violet-400 transition-colors"
                        onDoubleClick={() => startEditing(activity, "startTime")}
                        title="Başlangıç saatini düzenle"
                      >
                        {activity.startTime}
                      </span>
                    )}
                    <span>-</span>
                    {editingId === activity.id && editingField === "endTime" ? (
                      <input
                        type="time"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onBlur={saveEditing}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEditing();
                          if (e.key === "Escape") cancelEditing();
                        }}
                        autoFocus
                        className="bg-black border border-violet-500 rounded px-1 py-0.5 text-xs text-white focus:outline-none w-20"
                      />
                    ) : (
                      <span
                        className="cursor-pointer hover:text-violet-400 transition-colors"
                        onDoubleClick={() => startEditing(activity, "endTime")}
                        title="Bitiş saatini düzenle"
                      >
                        {activity.endTime}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => removeActivity(activity.id)}
                className="p-2 text-zinc-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Gantt Chart */}
      {activities.length > 0 && (
        <div className="mt-6 p-4 bg-zinc-950 rounded-xl border border-zinc-800">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">
            Günün Görünümü
          </h4>

          {/* Time axis */}
          <div className="relative mb-2">
            <div className="flex justify-between text-[10px] text-zinc-600 font-mono">
              {hours.filter((_, i) => i % 2 === 0).map((hour) => (
                <span key={hour}>{hour.toString().padStart(2, "0")}</span>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="relative h-12 bg-zinc-900 rounded-lg overflow-hidden">
            {/* Grid lines */}
            <div className="absolute inset-0 flex">
              {hours.map((hour, i) => (
                <div
                  key={hour}
                  className="flex-1 border-l border-zinc-800 first:border-l-0"
                />
              ))}
            </div>

            {/* Activities */}
            {activities.map((act) => {
              const pos = getActivityPosition(act.startTime, act.endTime);
              return (
                <div
                  key={act.id}
                  className={`absolute top-1 bottom-1 rounded ${getActivityColor(act)} opacity-80 hover:opacity-100 transition-opacity cursor-pointer`}
                  style={{ left: pos.left, width: pos.width, minWidth: "4px" }}
                  title={`${act.activity} (${act.startTime}-${act.endTime})`}
                >
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white truncate px-1">
                    {parseFloat(pos.width) > 8 ? act.activity : ""}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-3">
            {COLOR_PALETTE.slice(0, 6).map((item) => (
              <div key={item.id} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${item.bg}`} />
                <span className="text-[10px] text-zinc-500">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
