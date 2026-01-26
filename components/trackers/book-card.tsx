"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Clock, ChevronRight, Flame, Plus, Trash2, Check, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { RatingStars } from "@/components/ui/rating-stars";
import { Toggle } from "@/components/ui/toggle";
import { Counter } from "@/components/ui/counter";
import { BookData, ReadingSession } from "@/types";
import { formatMinutes } from "@/lib/formatters";

interface BookCardProps {
  data: BookData;
  updateSection: (key: keyof BookData, value: any) => void;
}

export function BookCard({ data, updateSection }: BookCardProps) {
  const router = useRouter();
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const clickBlockTimer = useRef<NodeJS.Timeout | null>(null);
  const [pressProgress, setPressProgress] = useState<string | null>(null);
  const [clickBlocked, setClickBlocked] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [editingStreakTarget, setEditingStreakTarget] = useState(false);
  const [tempStreakTarget, setTempStreakTarget] = useState("");

  const handleLongPressStart = (field: "interruptions_fk" | "interruptions_kk") => {
    setClickBlocked(true);
    // 0.5 saniye sonra progress başlasın
    clickBlockTimer.current = setTimeout(() => {
      setPressProgress(field);
      longPressTimer.current = setTimeout(() => {
        updateSection(field, 0);
        setPressProgress(null);
      }, 3000); // 3 saniye
    }, 500);
  };

  const handleLongPressEnd = (field: "interruptions_fk" | "interruptions_kk") => {
    if (clickBlockTimer.current) {
      clearTimeout(clickBlockTimer.current);
      clickBlockTimer.current = null;
    }
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    // Eğer progress başlamamışsa (0.5sn içinde bıraktıysa) sayıyı artır
    if (!pressProgress && clickBlocked) {
      updateSection(field, (data[field] || 0) + 1);
    }
    setPressProgress(null);
    setClickBlocked(false);
  };

  // Session management
  const sessions = data.sessions || [{ id: "1", label: "Yolculuk", minutes: 0 }];

  const updateSessionMinutes = (id: string, minutes: number) => {
    const newSessions = sessions.map((s) =>
      s.id === id ? { ...s, minutes } : s
    );
    updateSection("sessions", newSessions);
  };

  const updateSessionLabel = (id: string, label: string) => {
    const newSessions = sessions.map((s) =>
      s.id === id ? { ...s, label } : s
    );
    updateSection("sessions", newSessions);
    setEditingSessionId(null);
  };

  const addSession = () => {
    const newId = String(Date.now());
    const newSessions = [...sessions, { id: newId, label: `Yolculuk ${sessions.length + 1}`, minutes: 0 }];
    updateSection("sessions", newSessions);
  };

  const removeSession = (id: string) => {
    if (sessions.length <= 1) return;
    const newSessions = sessions.filter((s) => s.id !== id);
    updateSection("sessions", newSessions);
  };

  const handleDoubleClick = (session: ReadingSession) => {
    setEditingSessionId(session.id);
    setEditingLabel(session.label);
  };

  const totalReadingMinutes =
    sessions.reduce((acc, s) => acc + (parseInt(String(s.minutes)) || 0), 0) +
    (parseInt(String(data.session_night)) || 0);

  const streakTarget = data.streak_target || 75;
  const isStreakDay = totalReadingMinutes >= streakTarget;

  const handleStreakTargetDoubleClick = () => {
    setTempStreakTarget(String(streakTarget));
    setEditingStreakTarget(true);
  };

  const saveStreakTarget = () => {
    const newTarget = parseInt(tempStreakTarget) || 75;
    updateSection("streak_target", newTarget);
    setEditingStreakTarget(false);
  };

  return (
    <Card title="Derin Okuma & Flow" icon={BookOpen}>
      {/* Navigation Button */}
      <button
        onClick={() => router.push("/book")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="bg-black rounded-2xl p-5 border border-zinc-800 mb-6 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-violet-600"></div>
        <div className="flex items-center justify-center gap-2 mb-2 text-violet-400 font-bold text-xs uppercase tracking-widest">
          <Clock className="w-3 h-3" /> Toplam Süre
        </div>
        <div className="text-5xl font-black text-white tracking-tighter">
          {formatMinutes(totalReadingMinutes)}
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {sessions.map((session) => (
          <div key={session.id} className="group">
            <div className="flex items-center justify-between mb-1">
              {editingSessionId === session.id ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={editingLabel}
                    onChange={(e) => setEditingLabel(e.target.value)}
                    className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm text-white flex-1"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") updateSessionLabel(session.id, editingLabel);
                      if (e.key === "Escape") setEditingSessionId(null);
                    }}
                  />
                  <button
                    onClick={() => updateSessionLabel(session.id, editingLabel)}
                    className="p-1 text-green-500 hover:text-green-400"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingSessionId(null)}
                    className="p-1 text-red-500 hover:text-red-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Label
                  onDoubleClick={() => handleDoubleClick(session)}
                  className="cursor-pointer hover:text-violet-400 transition-colors select-none"
                  title="Çift tıkla düzenle"
                >
                  {session.label} (dk)
                </Label>
              )}
              {sessions.length > 1 && editingSessionId !== session.id && (
                <button
                  onClick={() => removeSession(session.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-zinc-600 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <InputNumber
              value={session.minutes}
              onChange={(v) => updateSessionMinutes(session.id, Number(v) || 0)}
              placeholder="0"
            />
          </div>
        ))}

        <button
          onClick={addSession}
          className="w-full py-2 border border-dashed border-zinc-700 hover:border-violet-500 rounded-xl text-zinc-500 hover:text-violet-400 transition-all flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Yolculuk Ekle
        </button>

        <div>
          <Label>Gece Okuması (dk)</Label>
          <InputNumber
            value={data.session_night}
            onChange={(v) => updateSection("session_night", v)}
            placeholder="0"
          />
        </div>
      </div>

      <div className="mb-6 pt-4 border-t border-zinc-800/50">
        <Label>Kesinti Yönetimi</Label>
        <div className="grid grid-cols-3 gap-3 mt-3">
          <button
            onClick={() =>
              updateSection(
                "interruptions_zk",
                (data.interruptions_zk || 0) + 1
              )
            }
            className="p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col items-center gap-2 transition-all group"
          >
            <span className="text-xs font-bold text-zinc-500 group-hover:text-red-400">
              Zorunlu
            </span>
            <span className="font-black text-red-500 text-2xl">
              {data.interruptions_zk}
            </span>
          </button>
          <button
            onMouseDown={() => handleLongPressStart("interruptions_fk")}
            onMouseUp={() => handleLongPressEnd("interruptions_fk")}
            onMouseLeave={() => handleLongPressEnd("interruptions_fk")}
            onTouchStart={() => handleLongPressStart("interruptions_fk")}
            onTouchEnd={() => handleLongPressEnd("interruptions_fk")}
            className={`p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col items-center gap-2 transition-all group relative overflow-hidden ${
              pressProgress === "interruptions_fk" ? "border-orange-500" : ""
            }`}
          >
            {pressProgress === "interruptions_fk" && (
              <div className="absolute bottom-0 left-0 h-1 bg-orange-500 animate-[progress_3s_linear]" style={{ width: "100%" }} />
            )}
            <span className="text-xs font-bold text-zinc-500 group-hover:text-orange-400">
              Biyolojik
            </span>
            <span className="font-black text-orange-500 text-2xl">
              {data.interruptions_fk}
            </span>
          </button>
          <button
            onMouseDown={() => handleLongPressStart("interruptions_kk")}
            onMouseUp={() => handleLongPressEnd("interruptions_kk")}
            onMouseLeave={() => handleLongPressEnd("interruptions_kk")}
            onTouchStart={() => handleLongPressStart("interruptions_kk")}
            onTouchEnd={() => handleLongPressEnd("interruptions_kk")}
            className={`p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col items-center gap-2 transition-all group relative overflow-hidden ${
              pressProgress === "interruptions_kk" ? "border-blue-500" : ""
            }`}
          >
            {pressProgress === "interruptions_kk" && (
              <div className="absolute bottom-0 left-0 h-1 bg-blue-500 animate-[progress_3s_linear]" style={{ width: "100%" }} />
            )}
            <span className="text-xs font-bold text-zinc-500 group-hover:text-blue-400">
              Kognitif
            </span>
            <span className="font-black text-blue-500 text-2xl">
              {data.interruptions_kk}
            </span>
          </button>
        </div>
      </div>

      <div className="mb-5">
        <Counter
          label="Flow'a Dönüş"
          value={data.flow_recovery_count}
          onChange={(v) => updateSection("flow_recovery_count", v)}
        />
      </div>

      <div className="mb-5">
        <Toggle
          label="Bugün Flow'a Girdim"
          value={data.flow_state_achieved}
          onChange={(v) => updateSection("flow_state_achieved", v)}
        />
      </div>

      <div className="mb-6">
        <Label>Okuma Sonrası Mod</Label>
        <div className="flex justify-center mt-2">
          <RatingStars
            value={data.post_reading_mood}
            onChange={(v) => updateSection("post_reading_mood", v)}
          />
        </div>
      </div>

      {/* Streak Display */}
      <div className="pt-4 border-t border-zinc-800/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Okuma Streak</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Hedef:</span>
            {editingStreakTarget ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={tempStreakTarget}
                  onChange={(e) => setTempStreakTarget(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveStreakTarget();
                    if (e.key === "Escape") setEditingStreakTarget(false);
                  }}
                  className="w-16 bg-zinc-800 border border-orange-500 rounded-lg px-2 py-1 text-xs text-center text-orange-400 font-bold focus:outline-none"
                />
                <button onClick={saveStreakTarget} className="p-1 text-green-500 hover:text-green-400">
                  <Check className="w-3 h-3" />
                </button>
                <button onClick={() => setEditingStreakTarget(false)} className="p-1 text-red-500 hover:text-red-400">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <span
                onDoubleClick={handleStreakTargetDoubleClick}
                className="text-xs text-orange-400 font-bold cursor-pointer hover:text-orange-300 transition-colors"
                title="Çift tıkla düzenle"
              >
                {streakTarget} dk
              </span>
            )}
          </div>
        </div>
        <div className={`flex items-center justify-between p-4 rounded-xl ${
          isStreakDay
            ? "bg-gradient-to-r from-orange-900/30 to-amber-900/30 border border-orange-700/50"
            : "bg-zinc-950 border border-zinc-800"
        }`}>
          <div className="flex items-center gap-3">
            <Flame className={`w-6 h-6 ${isStreakDay ? "text-orange-400" : "text-zinc-600"}`} />
            <div>
              <div className={`text-sm font-bold ${isStreakDay ? "text-orange-300" : "text-zinc-500"}`}>
                {isStreakDay ? "Streak Günü!" : "Hedefe ulaş!"}
              </div>
              <div className="text-xs text-zinc-600">
                {totalReadingMinutes}/{streakTarget} dk
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-black ${isStreakDay ? "text-orange-400" : "text-zinc-600"}`}>
              {data.current_streak || 0}
            </span>
            <Flame className={`w-5 h-5 ${isStreakDay ? "text-orange-400 animate-pulse" : "text-zinc-700"}`} />
          </div>
        </div>
      </div>
    </Card>
  );
}
