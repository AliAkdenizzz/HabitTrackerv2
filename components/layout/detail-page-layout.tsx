"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ReactNode } from "react";

interface DetailPageLayoutProps {
  children: ReactNode;
  title: string;
}

export function DetailPageLayout({ children, title }: DetailPageLayoutProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black text-zinc-200 p-4 md:p-8 font-sans selection:bg-violet-500/30 selection:text-white">
      {/* Header with Back Button */}
      <div className="max-w-md mx-auto mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Geri</span>
        </button>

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
