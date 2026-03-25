"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { History, ArrowLeft, ArrowRight, LogOut, Save } from "lucide-react";
import { getCurrentUser, logout } from "@/lib/actions/auth";
import { getInitialState } from "@/lib/initial-state";
import { Toast } from "@/components/ui/toast";
import { DailyEntry } from "@/types";
import {
  SleepCard,
  BookCard,
  SportCard,
  SwimmingCard,
  VitaminCard,
  DietCard,
  RoutineCard,
  StudyCard,
} from "@/components/trackers";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; email: string; name: string } | null>(null);
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [showToast, setShowToast] = useState(false);
  const [data, setData] = useState<DailyEntry>(() => getInitialState(new Date().toISOString().split("T")[0]));

  // Load user info
  useEffect(() => {
    getCurrentUser().then(setUser);
  }, []);

  // Reset data when date changes
  useEffect(() => {
    setData(getInitialState(currentDate));
  }, [currentDate]);

  const updateSection = useCallback(
    <T extends Exclude<keyof DailyEntry, "date">>(
      section: T,
      key: keyof DailyEntry[T],
      value: any
    ) => {
      setData((prev) => ({
        ...prev,
        [section]: {
          ...(prev[section] as object),
          [key]: value,
        },
      }));
    },
    []
  );

  // Stable section-specific update callbacks
  const updateSleep = useCallback(
    (key: any, value: any) => updateSection("sleep", key, value),
    [updateSection]
  );
  const updateBook = useCallback(
    (key: any, value: any) => updateSection("book", key, value),
    [updateSection]
  );
  const updateSport = useCallback(
    (key: any, value: any) => updateSection("sport", key, value),
    [updateSection]
  );
  const updateSwimming = useCallback(
    (key: any, value: any) => updateSection("swimming", key, value),
    [updateSection]
  );
  const updateVitamin = useCallback(
    (key: any, value: any) => updateSection("vitamin", key, value),
    [updateSection]
  );
  const updateRoutine = useCallback(
    (key: any, value: any) => updateSection("routine", key, value),
    [updateSection]
  );
  const updateDiet = useCallback(
    (key: any, value: any) => updateSection("diet", key, value),
    [updateSection]
  );
  const updateStudy = useCallback(
    (key: any, value: any) => updateSection("study", key, value),
    [updateSection]
  );

  // Navigation callbacks
  const navigateToSleep = useCallback(() => router.push("/sleep"), [router]);
  const navigateToBook = useCallback(() => router.push("/book"), [router]);
  const navigateToSport = useCallback(() => router.push("/sport"), [router]);
  const navigateToSwimming = useCallback(() => router.push("/swimming"), [router]);
  const navigateToVitamin = useCallback(() => router.push("/vitamin"), [router]);
  const navigateToRoutine = useCallback(() => router.push("/routine"), [router]);
  const navigateToDiet = useCallback(() => router.push("/diet"), [router]);
  const navigateToStudy = useCallback(() => router.push("/study"), [router]);

  const changeDate = (offset: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + offset);
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  const handleSave = () => {
    console.log("Save triggered — persistence not yet implemented", { date: currentDate, data });
    setShowToast(true);
  };

  const handleLogout = async () => {
    if (confirm("Çıkış yapmak istediğinize emin misiniz?")) {
      await logout();
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-200 p-4 md:p-8 font-sans selection:bg-violet-500/30 selection:text-white">
      <header className="max-w-md mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-black tracking-tighter bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
              Habitat<span className="text-violet-600">.</span>
            </h1>
            {user && (
              <p className="text-xs text-zinc-500 mt-1">
                Hoş geldin, {user.name}
              </p>
            )}
          </div>

          <div className="flex gap-2">
            {/* Save Button */}
            <button
              onClick={handleSave}
              className="p-2.5 rounded-lg bg-violet-600 border border-violet-500 text-white hover:bg-violet-700 hover:border-violet-600 transition-all"
              title="Kaydet"
            >
              <Save className="w-5 h-5" />
            </button>

            {/* History Button */}
            <button
              onClick={() => router.push("/history")}
              className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700 transition-all"
              title="Geçmiş Kayıtlar"
            >
              <History className="w-5 h-5" />
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-red-400 hover:border-red-800 transition-all"
              title="Çıkış Yap"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Date Navigator */}
        <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 p-2 rounded-2xl shadow-sm ring-1 ring-inset ring-white/5">
          <button
            onClick={() => changeDate(-1)}
            className="p-3 hover:bg-black rounded-xl text-zinc-500 hover:text-white transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold text-violet-500 uppercase tracking-widest mb-1">
              TARİH SEÇİN
            </span>
            <input
              type="date"
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="bg-transparent text-white font-black font-mono text-xl focus:outline-none text-center cursor-pointer appearance-none"
            />
          </div>
          <button
            onClick={() => changeDate(1)}
            className="p-3 hover:bg-black rounded-xl text-zinc-500 hover:text-white transition-all"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto">
        <div className="space-y-6 animate-fadeIn pb-32">
          <SleepCard
            data={data.sleep}
            updateSection={updateSleep}
            onNavigate={navigateToSleep}
          />

          <BookCard
            data={data.book}
            updateSection={updateBook}
            onNavigate={navigateToBook}
          />

          <SportCard
            data={data.sport}
            updateSection={updateSport}
            onNavigate={navigateToSport}
          />

          <SwimmingCard
            data={data.swimming}
            updateSection={updateSwimming}
            onNavigate={navigateToSwimming}
          />

          <VitaminCard
            data={data.vitamin}
            updateSection={updateVitamin}
            onNavigate={navigateToVitamin}
          />

          <RoutineCard
            data={data.routine}
            updateSection={updateRoutine}
            onNavigate={navigateToRoutine}
          />

          <DietCard
            data={data.diet}
            updateSection={updateDiet}
            onNavigate={navigateToDiet}
          />

          <StudyCard
            data={data.study}
            updateSection={updateStudy}
            onNavigate={navigateToStudy}
          />
        </div>
      </main>

      {/* Toast Notification */}
      <Toast
        message="Veriler kaydedildi (local state)"
        show={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
}
