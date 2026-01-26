import { DailyEntry } from "@/types";

export function convertToCSV(date: string, data: DailyEntry): string {
  const rows: string[] = [];

  // Header
  rows.push("Section,Field,Value");

  // Sleep Data
  rows.push(`Sleep,Date,${date}`);
  rows.push(`Sleep,Sleep Score,${data.sleep.sleep_score}`);
  rows.push(`Sleep,Time in Bed (min),${data.sleep.time_in_bed}`);
  rows.push(`Sleep,Total Sleep Time (min),${data.sleep.total_sleep_time}`);
  rows.push(`Sleep,Stage Awake (min),${data.sleep.stage_awake}`);
  rows.push(`Sleep,Stage REM (min),${data.sleep.stage_rem}`);
  rows.push(`Sleep,Stage Core (min),${data.sleep.stage_core}`);
  rows.push(`Sleep,Stage Deep (min),${data.sleep.stage_deep}`);
  rows.push(`Sleep,Avg Heart Rate (bpm),${data.sleep.avg_heart_rate}`);
  rows.push(`Sleep,Respiratory Rate (br/min),${data.sleep.respiratory_rate}`);
  rows.push(`Sleep,SpO2 (%),${data.sleep.spo2}`);
  rows.push(`Sleep,Wrist Temperature (°C),${data.sleep.wrist_temp}`);
  rows.push(`Sleep,Morning Energy Score,${data.sleep.morning_energy_score}`);

  // Book Data
  data.book.sessions.forEach((session, idx) => {
    rows.push(`Book,Session ${idx + 1} Label,${session.label}`);
    rows.push(`Book,Session ${idx + 1} (min),${session.minutes}`);
  });
  rows.push(`Book,Session Night (min),${data.book.session_night}`);
  rows.push(`Book,Interruptions ZK,${data.book.interruptions_zk}`);
  rows.push(`Book,Interruptions FK,${data.book.interruptions_fk}`);
  rows.push(`Book,Interruptions KK,${data.book.interruptions_kk}`);
  rows.push(`Book,Flow Recovery Count,${data.book.flow_recovery_count}`);
  rows.push(`Book,Flow State Achieved,${data.book.flow_state_achieved}`);
  rows.push(`Book,Post Reading Mood,${data.book.post_reading_mood}`);
  rows.push(`Book,Streak Target,${data.book.streak_target}`);
  rows.push(`Book,Current Streak,${data.book.current_streak}`);

  // Sport Data
  rows.push(`Sport,Workout Type,${data.sport.workout_type}`);
  rows.push(`Sport,Set Quality,${data.sport.set_quality}`);
  rows.push(`Sport,Performance Trend,${data.sport.performance_trend}`);
  rows.push(`Sport,Energy Focus,${data.sport.energy_focus}`);

  // Swimming Data
  rows.push(`Swimming,Attended,${data.swimming.attended}`);
  rows.push(`Swimming,Duration (min),${data.swimming.duration}`);
  rows.push(`Swimming,Pre Swim Mood,${data.swimming.pre_swim_mood}`);
  rows.push(`Swimming,Post Swim Mood,${data.swimming.post_swim_mood}`);

  // Vitamin Data
  data.vitamin.supplements.forEach((supp, idx) => {
    rows.push(`Vitamin,Supplement ${idx + 1} Name,${supp.name}`);
    rows.push(`Vitamin,Supplement ${idx + 1} Dosage,${supp.dosage}`);
  });

  // Diet Data
  rows.push(`Diet,Morning Weight (kg),${data.diet.weight_morning}`);
  rows.push(`Diet,Evening Weight (kg),${data.diet.weight_evening}`);
  data.diet.meals.forEach((meal, idx) => {
    rows.push(`Diet,Meal ${idx + 1} Content,${meal.content}`);
    rows.push(`Diet,Meal ${idx + 1} Calories,${meal.calories}`);
  });
  rows.push(`Diet,Daily Plan Adherence,${data.diet.daily_plan_adherence}`);

  return rows.join("\n");
}

export function downloadCSV(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
