"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { ReactNode } from "react";

interface DetailPageLayoutProps {
  children: ReactNode;
  title: string;
  onSave?: () => void;
  isSaving?: boolean;
}

export function DetailPageLayout({ children, title, onSave, isSaving }: DetailPageLayoutProps) {
  const router = useRouter();

  const handleBack = async () => {
    if (onSave) {
      await onSave();
    }
    router.back();
  };

  return (
    <div className="min-h-screen bg-black text-zinc-200 p-4 md:p-8 font-sans selection:bg-violet-500/30 selection:text-white">
      {/* Header with Back Button */}
      <div className="max-w-md mx-auto mb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handleBack}
            disabled={isSaving}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Geri</span>
          </button>

          {/* Save Button */}
          {onSave && (
            <button
              onClick={onSave}
              disabled={isSaving}
              className="p-2.5 rounded-lg bg-violet-600 border border-violet-500 text-white hover:bg-violet-700 hover:border-violet-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Veritabanına Kaydet"
            >
              <Save className={`w-5 h-5 ${isSaving ? "animate-pulse" : ""}`} />
            </button>
          )}
        </div>

        <h1 className="text-2xl font-black bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
          {title}
        </h1>
      </div>

      {/* Content */}
      <main className="max-w-md mx-auto pb-32">
        {children}
      </main>
    </div>
  );
}
