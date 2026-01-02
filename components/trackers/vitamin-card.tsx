"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pill, Plus, Trash2, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { VitaminData } from "@/types";

interface VitaminCardProps {
  data: VitaminData;
  updateSection: (key: keyof VitaminData, value: any) => void;
}

export function VitaminCard({ data, updateSection }: VitaminCardProps) {
  const router = useRouter();
  const [supplementInput, setSupplementInput] = useState("");

  const handleAddSupplement = (textInput?: string) => {
    const inputToUse = textInput || supplementInput;
    if (!inputToUse || !inputToUse.trim()) return;

    const parts = inputToUse.split(",");
    const name = parts[0].trim();
    const dosage = parts.length > 1 ? parts[1].trim() : "";

    const newSupp = {
      id: Date.now(),
      name,
      dosage,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    updateSection("supplements", [...data.supplements, newSupp]);
    setSupplementInput("");
  };

  const handleRemoveSupplement = (id: number) => {
    updateSection(
      "supplements",
      data.supplements.filter((s) => s.id !== id)
    );
  };

  return (
    <Card title="Vitaminler & Supplementler" icon={Pill}>
      {/* Navigation Button */}
      <button
        onClick={() => router.push("/vitamin")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="mb-5">
        <Label>Hızlı Ekle</Label>
        <div className="flex gap-2 mt-2 flex-wrap">
          {["D Vitamini", "B Vitamini", "Omega 3", "Creatine", "Magnezyum"].map(
            (supp) => (
              <button
                key={supp}
                onClick={() => handleAddSupplement(supp)}
                className="px-3 py-2 rounded-lg text-xs font-bold bg-zinc-950 text-zinc-400 hover:bg-violet-600 hover:text-white transition-all border border-zinc-800 hover:border-violet-500"
              >
                + {supp}
              </button>
            )
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-800/50">
        <Label>Manuel Ekle (İsim, Dozaj)</Label>
        <div className="flex gap-3 mt-2">
          <input
            type="text"
            value={supplementInput}
            onChange={(e) => setSupplementInput(e.target.value)}
            placeholder="Örn: Çinko, 15mg"
            className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 text-white h-12 transition-all"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddSupplement();
            }}
          />
          <button
            onClick={() => handleAddSupplement()}
            className="bg-violet-600 rounded-xl text-white hover:bg-violet-500 transition-colors h-12 w-12 flex items-center justify-center shadow-lg shadow-violet-900/20"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <div className="mt-5">
          {data.supplements.length > 0 && (
            <div className="grid grid-cols-12 gap-2 text-[10px] text-zinc-600 mb-2 px-2 font-black tracking-widest uppercase">
              <div className="col-span-3">Saat</div>
              <div className="col-span-5">İsim</div>
              <div className="col-span-3 text-right">Dozaj</div>
              <div className="col-span-1"></div>
            </div>
          )}
          <div className="space-y-2">
            {data.supplements.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-2 items-center bg-zinc-950 p-3 rounded-lg border border-zinc-900 text-sm hover:border-zinc-700 transition-colors animate-fadeIn group"
              >
                <div className="col-span-3 text-zinc-500 font-mono text-xs">
                  {item.time}
                </div>
                <div className="col-span-5 text-zinc-300 truncate font-medium">
                  {item.name}
                </div>
                <div className="col-span-3 text-right text-violet-400 font-mono text-xs font-bold">
                  {item.dosage || "-"}
                </div>
                <div className="col-span-1 text-right flex justify-end">
                  <button
                    onClick={() => handleRemoveSupplement(item.id)}
                    className="text-zinc-700 group-hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {data.supplements.length === 0 && (
            <p className="text-xs text-zinc-700 text-center py-6 border border-dashed border-zinc-800 rounded-xl mt-2">
              Henüz ekleme yapılmadı.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
