"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, ChevronRight, Download, Loader2 } from "lucide-react";
import { convertToCSV, downloadCSV } from "@/lib/csv-export";
import { DailyEntry } from "@/types";

export default function HistoryPage() {
  const router = useRouter();
  const [savedDates, setSavedDates] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDates = async () => {
      setIsLoading(true);
      const allDates = new Set<string>();

      // 1. Load from database first
      try {
        const response = await fetch("/api/entries", { method: "PUT" });
        if (response.ok) {
          const result = await response.json();
          if (result.dates && Array.isArray(result.dates)) {
            result.dates.forEach((date: string) => {
              // Format date if it's ISO string
              const dateStr = date.split("T")[0];
              allDates.add(dateStr);
            });
          }
        }
      } catch (error) {
        console.error("Failed to load dates from database:", error);
      }

      // 2. Also check localStorage for any local-only data
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("lifeos_")) {
          const datePart = key.replace("lifeos_", "");
          allDates.add(datePart);
        }
      }

      // Sort dates (latest first)
      const sortedDates = Array.from(allDates).sort((a, b) => (a > b ? -1 : 1));
      setSavedDates(sortedDates);
      setIsLoading(false);
    };

    loadDates();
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

        {isLoading && (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
          </div>
        )}

        {!isLoading && savedDates.length === 0 && (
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
