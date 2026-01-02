"use client";

import { useState } from "react";
import { DailyEntry } from "@/types";

export function useSaveEntry() {
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const saveEntry = async (date: string, data: DailyEntry) => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/entries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date,
          data,
        }),
      });

      if (!response.ok) {
        throw new Error("Kaydetme başarısız");
      }

      setShowToast(true);
      return true;
    } catch (error) {
      console.error("Save error:", error);
      alert("Kaydetme sırasında bir hata oluştu!");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    saveEntry,
    isSaving,
    showToast,
    setShowToast,
  };
}
