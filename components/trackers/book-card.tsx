"use client";

import { useRouter } from "next/navigation";
import { BookOpen, Clock, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { RatingStars } from "@/components/ui/rating-stars";
import { Toggle } from "@/components/ui/toggle";
import { Counter } from "@/components/ui/counter";
import { BookData } from "@/types";
import { formatMinutes } from "@/lib/formatters";

interface BookCardProps {
  data: BookData;
  updateSection: (key: keyof BookData, value: any) => void;
}

export function BookCard({ data, updateSection }: BookCardProps) {
  const router = useRouter();
  const totalReadingMinutes =
    (parseInt(String(data.session_journey_1)) || 0) +
    (parseInt(String(data.session_journey_2)) || 0) +
    (parseInt(String(data.session_night)) || 0);

  return (
    <Card title="Derin Okuma & Flow" icon={BookOpen}>
      {/* Navigation Button */}
      <button
        onClick={() => router.push("/book")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="bg-black rounded-2xl p-5 border border-zinc-800 mb-6 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-violet-600"></div>
        <div className="flex items-center justify-center gap-2 mb-2 text-violet-400 font-bold text-xs uppercase tracking-widest">
          <Clock className="w-3 h-3" /> Toplam Süre
        </div>
        <div className="text-5xl font-black text-white tracking-tighter">
          {formatMinutes(totalReadingMinutes)}
        </div>
      </div>

      <div className="space-y-5 mb-6">
        <div>
          <Label>Yolculuk 1 (dk)</Label>
          <InputNumber
            value={data.session_journey_1}
            onChange={(v) => updateSection("session_journey_1", v)}
            placeholder="0"
          />
        </div>
        <div>
          <Label>Yolculuk 2 (dk)</Label>
          <InputNumber
            value={data.session_journey_2}
            onChange={(v) => updateSection("session_journey_2", v)}
            placeholder="0"
          />
        </div>
        <div>
          <Label>Gece Okuması (dk)</Label>
          <InputNumber
            value={data.session_night}
            onChange={(v) => updateSection("session_night", v)}
            placeholder="0"
          />
        </div>
      </div>

      <div className="mb-6 pt-4 border-t border-zinc-800/50">
        <Label>Kesinti Yönetimi</Label>
        <div className="grid grid-cols-3 gap-3 mt-3">
          <button
            onClick={() =>
              updateSection(
                "interruptions_zk",
                (data.interruptions_zk || 0) + 1
              )
            }
            className="p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col items-center gap-2 transition-all group"
          >
            <span className="text-xs font-bold text-zinc-500 group-hover:text-red-400">
              Zorunlu
            </span>
            <span className="font-black text-red-500 text-2xl">
              {data.interruptions_zk}
            </span>
          </button>
          <button
            onClick={() =>
              updateSection(
                "interruptions_fk",
                (data.interruptions_fk || 0) + 1
              )
            }
            className="p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col items-center gap-2 transition-all group"
          >
            <span className="text-xs font-bold text-zinc-500 group-hover:text-orange-400">
              Biyolojik
            </span>
            <span className="font-black text-orange-500 text-2xl">
              {data.interruptions_fk}
            </span>
          </button>
          <button
            onClick={() =>
              updateSection(
                "interruptions_kk",
                (data.interruptions_kk || 0) + 1
              )
            }
            className="p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col items-center gap-2 transition-all group"
          >
            <span className="text-xs font-bold text-zinc-500 group-hover:text-blue-400">
              Kognitif
            </span>
            <span className="font-black text-blue-500 text-2xl">
              {data.interruptions_kk}
            </span>
          </button>
        </div>
      </div>

      <div className="mb-5">
        <Counter
          label="Flow'a Dönüş"
          value={data.flow_recovery_count}
          onChange={(v) => updateSection("flow_recovery_count", v)}
        />
      </div>

      <div className="mb-5">
        <Toggle
          label="Bugün Flow'a Girdim"
          value={data.flow_state_achieved}
          onChange={(v) => updateSection("flow_state_achieved", v)}
        />
      </div>

      <div>
        <Label>Okuma Sonrası Mod</Label>
        <div className="flex justify-center mt-2">
          <RatingStars
            value={data.post_reading_mood}
            onChange={(v) => updateSection("post_reading_mood", v)}
          />
        </div>
      </div>
    </Card>
  );
}
