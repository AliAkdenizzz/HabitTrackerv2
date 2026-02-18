"use client";

import { memo } from "react";
import { useRouter } from "next/navigation";
import { Droplet, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputNumber } from "@/components/ui/input-number";
import { RatingStars } from "@/components/ui/rating-stars";
import { Toggle } from "@/components/ui/toggle";
import { SwimmingData } from "@/types";

interface SwimmingCardProps {
  data: SwimmingData;
  updateSection: (key: keyof SwimmingData, value: any) => void;
  onNavigate?: () => void;
}

function SwimmingCardComponent({ data, updateSection, onNavigate }: SwimmingCardProps) {
  const router = useRouter();

  return (
    <Card title="Yüzme" icon={Droplet}>
      {/* Navigation Button */}
      <button
        onClick={() => onNavigate ? onNavigate() : router.push("/swimming")}
        className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="mb-4">
        <Toggle
          label="Yüzmeye Gidildi"
          value={data.attended}
          onChange={(v) => updateSection("attended", v)}
        />
      </div>

      {data.attended && (
        <div className="space-y-6 pt-4 animate-fadeIn border-t border-zinc-800/50">
          <div>
            <Label>Giriş Modu</Label>
            <div className="flex justify-center mt-2">
              <RatingStars
                value={data.pre_swim_mood}
                onChange={(v) => updateSection("pre_swim_mood", v)}
                max={5}
              />
            </div>
          </div>

          <div>
            <Label>Süre (dk)</Label>
            <InputNumber
              value={data.duration}
              onChange={(v) => updateSection("duration", v)}
            />
          </div>

          <div>
            <Label>Çıkış Modu</Label>
            <div className="flex justify-center mt-2">
              <RatingStars
                value={data.post_swim_mood}
                onChange={(v) => updateSection("post_swim_mood", v)}
              />
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

export const SwimmingCard = memo(SwimmingCardComponent);
