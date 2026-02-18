"use client";

import { memo, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Moon,
  Heart,
  Wind,
  Activity,
  Thermometer,
  ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { RatingStars } from "@/components/ui/rating-stars";
import { SleepData } from "@/types";
import { formatMinutes, calculateSleepEfficiency } from "@/lib/formatters";

interface SleepCardProps {
  data: SleepData;
  updateSection: (key: keyof SleepData, value: any) => void;
  onNavigate?: () => void;
}

function SleepCardComponent({ data, updateSection, onNavigate }: SleepCardProps) {
  const router = useRouter();
  const efficiency = useMemo(
    () => calculateSleepEfficiency(data.total_sleep_time, data.time_in_bed),
    [data.total_sleep_time, data.time_in_bed]
  );

  return (
    <Card title="Uyku & Rejenerasyon" icon={Moon}>
      {/* Navigation Button */}
      <button
        onClick={() => onNavigate ? onNavigate() : router.push("/sleep")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* SCORE & EFFICIENCY HEADER */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 bg-black p-4 rounded-2xl border border-zinc-800 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-violet-600 to-indigo-600"></div>
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">
            Uyku Skoru
          </span>
          <input
            type="number"
            value={data.sleep_score}
            onChange={(e) => updateSection("sleep_score", e.target.value)}
            className="bg-transparent text-5xl font-black text-white w-24 text-center focus:outline-none"
          />
        </div>
        <div className="flex-1 bg-black p-4 rounded-2xl border border-zinc-800 flex flex-col items-center justify-center relative overflow-hidden">
          <div
            className={`absolute top-0 w-full h-1 ${
              efficiency >= 85 ? "bg-emerald-500" : "bg-amber-500"
            }`}
          ></div>
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">
            Verimlilik
          </span>
          <span
            className={`text-4xl font-black ${
              efficiency >= 85 ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            %{efficiency}
          </span>
        </div>
      </div>

      {/* TIME DATA */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <Label>Yatakta Geçen</Label>
          <InputNumber
            value={data.time_in_bed}
            onChange={(v) => updateSection("time_in_bed", v)}
            unit="dk"
          />
          <span className="text-xs text-zinc-500 ml-1 mt-1 block font-mono">
            {formatMinutes(data.time_in_bed)}
          </span>
        </div>
        <div>
          <Label>Toplam Uyku</Label>
          <InputNumber
            value={data.total_sleep_time}
            onChange={(v) => updateSection("total_sleep_time", v)}
            unit="dk"
          />
          <span className="text-xs text-zinc-500 ml-1 mt-1 block font-mono">
            {formatMinutes(data.total_sleep_time)}
          </span>
        </div>
      </div>

      {/* SLEEP STAGES */}
      <div className="mb-6 pt-4">
        <Label>Uyku Evreleri</Label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="bg-black p-3 rounded-xl border-l-2 border-l-red-500 border-t border-r border-b border-zinc-900">
            <span className="text-xs font-bold text-red-500 block mb-1">
              Uyanık
            </span>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                className="bg-transparent w-full text-white font-mono font-bold text-lg focus:outline-none"
                value={data.stage_awake}
                onChange={(e) => updateSection("stage_awake", e.target.value)}
              />
              <span className="text-xs text-zinc-600 font-bold">dk</span>
            </div>
          </div>
          <div className="bg-black p-3 rounded-xl border-l-2 border-l-blue-400 border-t border-r border-b border-zinc-900">
            <span className="text-xs font-bold text-blue-400 block mb-1">
              REM
            </span>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                className="bg-transparent w-full text-white font-mono font-bold text-lg focus:outline-none"
                value={data.stage_rem}
                onChange={(e) => updateSection("stage_rem", e.target.value)}
              />
              <span className="text-xs text-zinc-600 font-bold">dk</span>
            </div>
          </div>
          <div className="bg-black p-3 rounded-xl border-l-2 border-l-violet-400 border-t border-r border-b border-zinc-900">
            <span className="text-xs font-bold text-violet-400 block mb-1">
              Çekirdek
            </span>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                className="bg-transparent w-full text-white font-mono font-bold text-lg focus:outline-none"
                value={data.stage_core}
                onChange={(e) => updateSection("stage_core", e.target.value)}
              />
              <span className="text-xs text-zinc-600 font-bold">dk</span>
            </div>
          </div>
          <div className="bg-black p-3 rounded-xl border-l-2 border-l-purple-600 border-t border-r border-b border-zinc-900">
            <span className="text-xs font-bold text-purple-600 block mb-1">
              Derin
            </span>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                className="bg-transparent w-full text-white font-mono font-bold text-lg focus:outline-none"
                value={data.stage_deep}
                onChange={(e) => updateSection("stage_deep", e.target.value)}
              />
              <span className="text-xs text-zinc-600 font-bold">dk</span>
            </div>
          </div>
        </div>
      </div>

      {/* PHYSIOLOGICAL DATA */}
      <div className="mb-4 pt-2">
        <Label>Biyometrik Veriler</Label>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div>
            <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 mb-1">
              <Heart className="w-3 h-3 text-rose-500" /> Nabız
            </div>
            <InputNumber
              value={data.avg_heart_rate}
              onChange={(v) => updateSection("avg_heart_rate", v)}
              unit="bpm"
            />
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 mb-1">
              <Wind className="w-3 h-3 text-sky-500" /> Solunum
            </div>
            <InputNumber
              value={data.respiratory_rate}
              onChange={(v) => updateSection("respiratory_rate", v)}
              unit="br/min"
              step={0.1}
            />
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 mb-1">
              <Activity className="w-3 h-3 text-cyan-500" /> SpO2
            </div>
            <InputNumber
              value={data.spo2}
              onChange={(v) => updateSection("spo2", v)}
              unit="%"
            />
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 mb-1">
              <Thermometer className="w-3 h-3 text-orange-500" /> Isı
            </div>
            <InputNumber
              value={data.wrist_temp}
              onChange={(v) => updateSection("wrist_temp", v)}
              unit="°C"
              step={0.1}
            />
          </div>
        </div>
      </div>

      {/* SUBJECTIVE */}
      <div className="pt-4 border-t border-zinc-800/50">
        <Label>Sabah Enerjisi</Label>
        <div className="flex justify-center mt-3">
          <RatingStars
            value={data.morning_energy_score}
            onChange={(v) => updateSection("morning_energy_score", v)}
          />
        </div>
      </div>
    </Card>
  );
}

export const SleepCard = memo(SleepCardComponent);
