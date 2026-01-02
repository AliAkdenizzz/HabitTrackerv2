"use client";

import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { BookCard } from "@/components/trackers/book-card";
import { useDailyData } from "@/hooks/use-daily-data";
import { useSaveEntry } from "@/hooks/use-save-entry";
import { Toast } from "@/components/ui/toast";

export default function BookPage() {
  const today = new Date().toISOString().split("T")[0];
  const { data, updateSection } = useDailyData(today);
  const { saveEntry, isSaving, showToast, setShowToast } = useSaveEntry();

  const handleSave = () => {
    saveEntry(today, data);
  };

  return (
    <DetailPageLayout title="Derin Okuma & Flow" onSave={handleSave} isSaving={isSaving}>
      <div className="space-y-6">
        {/* Tracker Card */}
        <BookCard
          data={data.book}
          updateSection={(key, value) => updateSection("book", key, value)}
        />

        {/* Book Thoughts Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
            Kitap Hakkında Düşünceler
          </h3>
          <textarea
            placeholder="Bu kitap size ne düşündürdü?"
            className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[120px] resize-none"
          />
        </div>

        {/* General Notes */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
            Genel Notlar & Eksikler
          </h3>
          <textarea
            placeholder="Eksikler, iyileştirmeler..."
            className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[80px] resize-none"
          />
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
