"use client";

import { DetailPageLayout } from "@/components/layout/detail-page-layout";
import { VitaminCard } from "@/components/trackers/vitamin-card";
import { useDailyData } from "@/hooks/use-daily-data";
import { useSaveEntry } from "@/hooks/use-save-entry";
import { Toast } from "@/components/ui/toast";

export default function VitaminPage() {
  const today = new Date().toISOString().split("T")[0];
  const { data, updateSection } = useDailyData(today);
  const { saveEntry, isSaving, showToast, setShowToast } = useSaveEntry();

  const handleSave = async () => {
    await saveEntry(today, data);
  };

  return (
    <DetailPageLayout title="Vitaminler & Supplementler" onSave={handleSave} isSaving={isSaving}>
      <div className="space-y-6">
        {/* Tracker Card */}
        <VitaminCard
          data={data.vitamin}
          updateSection={(key, value) => updateSection("vitamin", key, value)}
        />

        {/* Notes Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
            Notlar
          </h3>
          <textarea
            placeholder="Supplement almanız neden bu şekildeydi? Notlarınızı buraya yazın..."
            className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all min-h-[120px] resize-none"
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
