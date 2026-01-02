"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, ChevronRight, Download } from "lucide-react";
import { convertToCSV, downloadCSV } from "@/lib/csv-export";
import { DailyEntry } from "@/types";

export default function HistoryPage() {
  const router = useRouter();
  const [savedDates, setSavedDates] = useState<string[]>([]);

  useEffect(() => {
    // Load all saved dates from localStorage
    const dates: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("lifeos_")) {
        const datePart = key.replace("lifeos_", "");
        if (!dates.includes(datePart)) dates.push(datePart);
      }
    }
    dates.sort((a, b) => (a > b ? -1 : 1)); // Latest first
    setSavedDates(dates);
  }, []);

  const handleExportCSV = (date: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation

    const savedData = localStorage.getItem(`lifeos_${date}`);
    if (!savedData) return;

    try {
      const data: DailyEntry = JSON.parse(savedData);
      const csv = convertToCSV(date, data);
      downloadCSV(`lifeos-${date}.csv`, csv);
    } catch (error) {
      console.error("CSV export error:", error);
      alert("CSV export hatası!");
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-200 p-4 md:p-8 font-sans selection:bg-violet-500/30 selection:text-white">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-black mb-8 bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
          Geçmiş Kayıtlar
        </h1>

        {savedDates.length === 0 && (
          <div className="text-center p-12 bg-zinc-900 rounded-2xl border border-zinc-800 border-dashed text-zinc-600">
            Henüz kayıt bulunamadı.
          </div>
        )}

        <div className="space-y-3">
          {savedDates.map((date) => (
            <div
              key={date}
              className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl hover:border-violet-500/50 hover:bg-zinc-800 transition-all flex justify-between items-center group"
            >
              <div
                onClick={() => router.push(`/dashboard?date=${date}`)}
                className="flex items-center gap-3 flex-1 cursor-pointer"
              >
                <Calendar className="w-5 h-5 text-violet-400" />
                <span className="font-mono text-lg text-white font-bold">
                  {date}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleExportCSV(date, e)}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-emerald-600 text-zinc-400 hover:text-white transition-all"
                  title="CSV olarak indir"
                >
                  <Download className="w-4 h-4" />
                </button>

                <button
                  onClick={() => router.push(`/dashboard?date=${date}`)}
                  className="p-2"
                >
                  <ChevronRight className="text-zinc-600 group-hover:text-violet-400 group-hover:translate-x-1 transition-all w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
