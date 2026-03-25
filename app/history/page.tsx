"use client";

import { useRouter } from "next/navigation";
import { Calendar, ArrowLeft } from "lucide-react";

export default function HistoryPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black text-zinc-200 p-4 md:p-8 font-sans selection:bg-violet-500/30 selection:text-white">
      <div className="max-w-md mx-auto">
        <button
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Dashboard</span>
        </button>

        <h1 className="text-3xl font-black mb-8 bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
          Geçmiş Kayıtlar
        </h1>

        <div className="text-center p-12 bg-zinc-900 rounded-2xl border border-zinc-800 border-dashed">
          <Calendar className="w-10 h-10 text-zinc-600 mx-auto mb-4" />
          <p className="text-zinc-500 font-medium">Henüz kayıt bulunamadı.</p>
          <p className="text-zinc-600 text-sm mt-2">
            Data persistence henüz implemente edilmedi.
          </p>
        </div>
      </div>
    </div>
  );
}
