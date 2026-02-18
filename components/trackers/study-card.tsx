"use client";

import { useState, useEffect, useRef, memo, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  ChevronRight,
  Clock,
  Plus,
  Trash2,
  Check,
  BookOpen,
  Target,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  Flame,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { RatingStars } from "@/components/ui/rating-stars";
import { StudyData, StudySession } from "@/types";
import { formatMinutes } from "@/lib/formatters";

interface StudyCardProps {
  data: StudyData;
  updateSection: (key: keyof StudyData, value: any) => void;
  onNavigate?: () => void;
}

function StudyCardComponent({ data, updateSection, onNavigate }: StudyCardProps) {
  const router = useRouter();
  const [sessionInput, setSessionInput] = useState("");

  const defaultSessions = useMemo(() => [] as StudySession[], []);
  const sessions = data.sessions || defaultSessions;
  const defaultPlanOrder = [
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
  const planOrder = data.plan_order || defaultPlanOrder;
  const currentIndex = data.current_plan_index || 0;
  const todaySubject = planOrder[currentIndex % planOrder.length];

  const totalStudyMinutes = useMemo(
    () => (data.sessions || []).reduce((acc, s) => acc + (s.minutes || 0), 0),
    [data.sessions]
  );

  const completedSessions = useMemo(
    () => (data.sessions || []).filter((s) => s.completed).length,
    [data.sessions]
  );

  const targetMinutes = data.total_target_minutes || 120;
  const progressPercentage = Math.min((totalStudyMinutes / targetMinutes) * 100, 100);
  const isTargetReached = totalStudyMinutes >= targetMinutes;

  const todayStudied = totalStudyMinutes > 0;

  // Streak calculation — fetch yesterday once (localStorage first → API fallback)
  const [streak, setStreak] = useState(data.study_streak || 0);
  const yesterdayStudyRef = useRef<StudyData | null>(null);
  const [yesterdayLoaded, setYesterdayLoaded] = useState(false);

  useEffect(() => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    // localStorage first — catches unsaved sessions
    try {
      const saved = localStorage.getItem(`lifeos_${yesterdayStr}`);
      if (saved) {
        yesterdayStudyRef.current = JSON.parse(saved)?.study ?? null;
        setYesterdayLoaded(true);
        return;
      }
    } catch {}

    // API fallback
    fetch(`/api/entries?date=${yesterdayStr}`)
      .then((r) => r.json())
      .then((result) => { yesterdayStudyRef.current = result.data?.study ?? null; })
      .catch(() => {})
      .finally(() => setYesterdayLoaded(true));
  }, []); // fetch once on mount

  useEffect(() => {
    if (!yesterdayLoaded) return;

    const ys = yesterdayStudyRef.current;
    const yMinutes = (ys?.sessions || []).reduce(
      (acc: number, s: StudySession) => acc + (s.minutes || 0), 0
    );
    const yStreak = ys?.study_streak ?? 0;

    const newStreak = yMinutes > 0
      ? (todayStudied ? Math.max(yStreak, 1) + 1 : Math.max(yStreak, 1))
      : (todayStudied ? 1 : 0);

    setStreak(newStreak);
    updateSection("study_streak", newStreak);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayStudied, yesterdayLoaded]);

  const addSession = () => {
    const subject = sessionInput.trim() || todaySubject;
    const newSession: StudySession = {
      id: String(Date.now()),
      subject,
      minutes: 0,
      completed: false,
    };
    updateSection("sessions", [...sessions, newSession]);
    setSessionInput("");
  };

  const updateSessionMinutes = (id: string, minutes: number) => {
    const newSessions = sessions.map((s) =>
      s.id === id ? { ...s, minutes } : s
    );
    updateSection("sessions", newSessions);
  };

  const toggleSessionCompleted = (id: string) => {
    const newSessions = sessions.map((s) =>
      s.id === id ? { ...s, completed: !s.completed } : s
    );
    updateSection("sessions", newSessions);
  };

  const removeSession = (id: string) => {
    updateSection("sessions", sessions.filter((s) => s.id !== id));
  };

  const nextSubject = () => {
    const newIndex = (currentIndex + 1) % planOrder.length;
    updateSection("current_plan_index", newIndex);
  };

  const prevSubject = () => {
    const newIndex = (currentIndex - 1 + planOrder.length) % planOrder.length;
    updateSection("current_plan_index", newIndex);
  };

  return (
    <Card title="Ders Çalışma" icon={GraduationCap}>
      {/* Navigation Button */}
      <button
        onClick={() => (onNavigate ? onNavigate() : router.push("/study"))}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Today's Planned Subject */}
      <div className="bg-black rounded-2xl p-4 border border-zinc-800 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
            Bugünkü Ders
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={prevSubject}
              className="p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-white transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextSubject}
              className="p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-white transition-all"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-emerald-400" />
          <span className="text-2xl font-black text-white">{todaySubject}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {planOrder.map((subject, idx) => (
            <span
              key={subject}
              className={`text-[10px] px-2 py-0.5 rounded-full ${
                idx === currentIndex % planOrder.length
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50"
                  : "bg-zinc-800 text-zinc-500"
              }`}
            >
              {subject}
            </span>
          ))}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> Toplam Süre
          </span>
          <span className={isTargetReached ? "text-emerald-400 font-bold" : "text-violet-400 font-bold"}>
            {formatMinutes(totalStudyMinutes)} / {formatMinutes(targetMinutes)}
          </span>
        </div>
        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isTargetReached ? "bg-emerald-500" : "bg-violet-600"
            }`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        {isTargetReached && (
          <div className="mt-2 flex items-center gap-2 text-emerald-400 text-xs font-bold">
            <Target className="w-4 h-4" />
            Günlük hedef tamamlandı!
          </div>
        )}
      </div>

      {/* Streak */}
      {streak > 0 && (
        <div className={`flex items-center gap-2 mb-4 p-3 rounded-xl border ${
          todayStudied
            ? "bg-amber-500/10 border-amber-500/30"
            : "bg-zinc-900 border-zinc-800"
        }`}>
          <Flame className={`w-5 h-5 ${todayStudied ? "text-amber-400" : "text-zinc-600"}`} />
          <span className={`text-sm font-bold ${todayStudied ? "text-amber-300" : "text-zinc-500"}`}>
            {todayStudied ? `${streak} gün üst üste` : `${streak} günlük seri — bugün çalış!`}
          </span>
        </div>
      )}

      {/* Study Sessions */}
      <div className="space-y-2 mb-4">
        {sessions.map((session) => (
          <div
            key={session.id}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
              session.completed
                ? "bg-emerald-500/10 border-emerald-500/30"
                : "bg-zinc-900 border-zinc-800"
            }`}
          >
            <button
              onClick={() => toggleSessionCompleted(session.id)}
              className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all flex-shrink-0 ${
                session.completed
                  ? "bg-emerald-500 text-white"
                  : "bg-zinc-800 text-zinc-600 hover:bg-zinc-700"
              }`}
            >
              {session.completed && <Check className="w-4 h-4" />}
            </button>
            <span
              className={`flex-1 font-medium text-sm ${
                session.completed ? "text-emerald-300" : "text-zinc-300"
              }`}
            >
              {session.subject}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={session.minutes || ""}
                onChange={(e) =>
                  updateSessionMinutes(session.id, parseInt(e.target.value) || 0)
                }
                placeholder="0"
                className="w-16 bg-black border border-zinc-700 rounded-lg px-2 py-1 text-sm text-white text-center focus:outline-none focus:border-violet-500 font-mono"
              />
              <span className="text-xs text-zinc-500">dk</span>
              <button
                onClick={() => removeSession(session.id)}
                className="p-1 text-zinc-600 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Session */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={sessionInput}
          onChange={(e) => setSessionInput(e.target.value)}
          placeholder={`Ders adı (varsayılan: ${todaySubject})`}
          className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-violet-500 text-white"
          onKeyDown={(e) => {
            if (e.key === "Enter") addSession();
          }}
        />
        <button
          onClick={addSession}
          className="bg-violet-600 rounded-xl text-white hover:bg-violet-500 transition-colors px-4 flex items-center justify-center"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Ratings - Stacked */}
      <div className="space-y-3 pt-4 border-t border-zinc-800/50">
        <div>
          <Label>Odaklanma</Label>
          <div className="mt-2 flex justify-center">
            <RatingStars
              value={data.focus_score}
              onChange={(v) => updateSection("focus_score", v)}
            />
          </div>
        </div>
        <div>
          <Label>Anlama</Label>
          <div className="mt-2 flex justify-center">
            <RatingStars
              value={data.understanding_level}
              onChange={(v) => updateSection("understanding_level", v)}
            />
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      {sessions.length > 0 && (
        <div className="mt-4 pt-4 border-t border-zinc-800/50 flex items-center justify-between text-xs text-zinc-500">
          <span>
            {completedSessions}/{sessions.length} oturum tamamlandı
          </span>
          <span className="text-violet-400 font-bold">
            {formatMinutes(totalStudyMinutes)} çalışıldı
          </span>
        </div>
      )}
    </Card>
  );
}

export const StudyCard = memo(StudyCardComponent);
