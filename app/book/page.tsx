"use client";

import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { BookCard } from "@/components/trackers/book-card";
import { useDailyData } from "@/hooks/use-daily-data";
import { useSaveEntry } from "@/hooks/use-save-entry";
import { Toast } from "@/components/ui/toast";
import { BookOpen, HelpCircle, FileText, MessageCircle, BookMarked } from "lucide-react";

export default function BookPage() {
  const today = new Date().toISOString().split("T")[0];
  const { data, updateSection } = useDailyData(today);
  const { saveEntry, isSaving, showToast, setShowToast } = useSaveEntry();

  const handleSave = async () => {
    await saveEntry(today, data);
  };

  const sections = [
    {
      key: "understanding" as const,
      title: "Bugün Okuduğundan Ne Anladın?",
      placeholder: "Okuduklarının özeti, ana fikirler, önemli noktalar...",
      icon: BookOpen,
      color: "violet",
    },
    {
      key: "prediction" as const,
      title: "Devamında Ne Olacağını Düşünüyorsun?",
      placeholder: "Tahminlerin, beklentilerin...",
      icon: MessageCircle,
      color: "blue",
    },
    {
      key: "questions" as const,
      title: "Aklına Gelen Sorular",
      placeholder: "Merak ettiklerin, anlamadığın kısımlar, araştırmak istediklerin...",
      icon: HelpCircle,
      color: "amber",
    },
    {
      key: "unknown_words" as const,
      title: "Bilmediğin Kelimeler",
      placeholder: "Yeni kelimeler ve anlamları...",
      icon: BookMarked,
      color: "emerald",
    },
    {
      key: "general_notes" as const,
      title: "Genel Notlar & Eksikler",
      placeholder: "Diğer notlar, eksikler, iyileştirmeler...",
      icon: FileText,
      color: "zinc",
    },
  ];

  const colorClasses: Record<string, { icon: string; focus: string }> = {
    violet: {
      icon: "text-violet-400",
      focus: "focus:border-violet-500 focus:ring-violet-500/50",
    },
    blue: {
      icon: "text-blue-400",
      focus: "focus:border-blue-500 focus:ring-blue-500/50",
    },
    amber: {
      icon: "text-amber-400",
      focus: "focus:border-amber-500 focus:ring-amber-500/50",
    },
    emerald: {
      icon: "text-emerald-400",
      focus: "focus:border-emerald-500 focus:ring-emerald-500/50",
    },
    zinc: {
      icon: "text-zinc-400",
      focus: "focus:border-zinc-500 focus:ring-zinc-500/50",
    },
  };

  return (
    <DetailPageLayout title="Derin Okuma & Flow" onSave={handleSave} isSaving={isSaving}>
      <div className="space-y-6">
        {/* Tracker Card */}
        <BookCard
          data={data.book}
          updateSection={(key, value) => updateSection("book", key, value)}
        />

        {/* Reading Reflection Sections */}
        {sections.map((section) => {
          const colors = colorClasses[section.color];
          const Icon = section.icon;

          return (
            <div
              key={section.key}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5"
            >
              <div className="flex items-center gap-2 mb-3">
                <Icon className={`w-4 h-4 ${colors.icon}`} />
                <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                  {section.title}
                </h3>
              </div>
              <textarea
                value={data.book[section.key] || ""}
                onChange={(e) => updateSection("book", section.key, e.target.value)}
                placeholder={section.placeholder}
                className={`w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 ${colors.focus} focus:ring-1 focus:outline-none transition-all min-h-[100px] resize-none`}
              />
            </div>
          );
        })}
      </div>

      <Toast
        message="Veriler başarıyla kaydedildi!"
        show={showToast}
        onClose={() => setShowToast(false)}
      />
    </DetailPageLayout>
  );
}
